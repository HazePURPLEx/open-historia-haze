// One garment under another: a shirt under a jacket, trousers under a coat, a shirt's tails in the trousers. Where the outer one lies over it, the inner one is kept
// inside it, drawn in a little, and what is well under it is not drawn at all. Pure sums, at rest; which point is under which is worked out once for each pair.
import { atOnce } from "./steps.js";

const CELL = .03, FAR = .075, key = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), c = (v) => Math.floor(v / CELL);
const soft = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** How far every point of a garment is from its nearest open edge, in metres (.08 at most). Points of its own turned-in hems give -1. */
export const rims = (pos, tri, hems) => {
  const n = pos.length / 3, own = new Uint8Array(n), edges = new Map(), out = new Float32Array(n).fill(.08); if (hems) for (const i of hems) own[i] = 1;
  for (let t = 0; t < tri.length; t += 3) { if (own[tri[t]] || own[tri[t + 1]] || own[tri[t + 2]]) continue; for (let e = 0; e < 3; e++) { const a = tri[t + e], b = tri[t + (e + 1) % 3], k = a < b ? a * 65536 + b : b * 65536 + a; edges.set(k, (edges.get(k) || 0) + 1); } }
  const grid = new Map(), step = .08; for (const [k, many] of edges) if (many === 1) for (const p of [Math.floor(k / 65536), k % 65536]) { const o = p * 3, q = key(Math.floor(pos[o] / step), Math.floor(pos[o + 1] / step), Math.floor(pos[o + 2] / step)); const l = grid.get(q); if (l) l.push(p); else grid.set(q, [p]); }
  for (let i = 0; i < n; i++) { if (own[i]) { out[i] = -1; continue; } const o = i * 3, x = Math.floor(pos[o] / step), y = Math.floor(pos[o + 1] / step), z = Math.floor(pos[o + 2] / step); let best = .0064; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) for (const p of grid.get(key(x + a, y + b, z + d)) ?? []) best = Math.min(best, (pos[p * 3] - pos[o]) ** 2 + (pos[p * 3 + 1] - pos[o + 1]) ** 2 + (pos[p * 3 + 2] - pos[o + 2]) ** 2); out[i] = Math.sqrt(best); }
  return out;
};
/** A garment's outer side as one calm surface, for what lies under it to go by: with every seam, button and pocket of a found garment pressed through, the shirt under it tore. Its points go in to
 *  the cloth's own middle, never out, and which way it faces is evened; its open edges stay where they are. `side`: { pos, tri, rims }; `ring`: kept from one time to the next. */
export const calmed = (pos, nor, side, rounds = 14) => {
  const { tri, rims: R } = side, n = pos.length / 3;
  const ring = side.ring ??= (() => { const all = Array.from({ length: n }, () => new Set()); for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const a = tri[t + e], b = tri[t + (e + 1) % 3]; if (R[a] < 0 || R[b] < 0) continue; all[a].add(b); all[b].add(a); } const at = new Uint32Array(n + 1), to = []; all.forEach((l, i) => { for (const j of l) to.push(j); at[i + 1] = to.length; }); return { at, to: Uint32Array.from(to), own: Float32Array.from(R, (r) => (r < 0 ? 0 : r < .006 ? .05 : 1)) }; })();
  const even = (from) => { let a = Float32Array.from(from), b = new Float32Array(a.length); for (let k = 0; k < rounds; k++) { for (let i = 0; i < n; i++) { let x = a[i * 3] * ring.own[i], y = a[i * 3 + 1] * ring.own[i], z = a[i * 3 + 2] * ring.own[i], w = ring.own[i]; for (let e = ring.at[i]; e < ring.at[i + 1]; e++) { const j = ring.to[e], v = ring.own[j]; x += a[j * 3] * v; y += a[j * 3 + 1] * v; z += a[j * 3 + 2] * v; w += v; } if (!w) { b[i * 3] = a[i * 3]; b[i * 3 + 1] = a[i * 3 + 1]; b[i * 3 + 2] = a[i * 3 + 2]; continue; } b[i * 3] = x / w; b[i * 3 + 1] = y / w; b[i * 3 + 2] = z / w; } [a, b] = [b, a]; } return a; };
  const N = even(nor), P = even(pos), out = Float32Array.from(pos);
  for (let i = 0; i < n; i++) { const o = i * 3, l = Math.hypot(N[o], N[o + 1], N[o + 2]) || 1; for (let c = o; c < o + 3; c++) N[c] /= l; const d = Math.max(-.012, Math.min(0, (P[o] - pos[o]) * N[o] + (P[o + 1] - pos[o + 1]) * N[o + 1] + (P[o + 2] - pos[o + 2]) * N[o + 2])) * soft(R[i] / .02); for (let c = 0; c < 3; c++) out[o + c] += N[o + c] * d; }
  return { pos: out, nor: N };
};
/** For each point of the inner garment, the point of the outer one it lies under, how surely (0..1), and how far in from that one's edge (metres). */
export const pairUp = (inner, outer) => atOnce(pairing(inner, outer));
/** The same a little at a time: next() until it is done. */
export const pairing = function* (inner, outer) {
  const { pos, nor, free, tri } = inner, P = outer.pos, N = outer.nor, R = outer.rims, n = pos.length / 3, grid = new Map(), to = new Int32Array(n).fill(-1), sure = new Float32Array(n), draw = new Float32Array(n), deep = new Float32Array(n);
  for (let j = 0; j < P.length / 3; j++) { if (R[j] < 0) continue; const k = key(c(P[j * 3]), c(P[j * 3 + 1]), c(P[j * 3 + 2])), l = grid.get(k); if (l) l.push(j); else grid.set(k, [j]); }
  const reach = Math.ceil(FAR / CELL); let over = null;
  for (let i = 0; i < n; i++) {
    if (i % 128 === 127) yield; const apart = (free && (!outer.loose || inner.hood) && free[i >> 3] & (1 << (i & 7))) || (outer.sleeveless && inner.arm?.[i]); const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], X = c(x), Y = c(y), Z = c(z); let best = 9, at = -1;
    for (let a = X - reach; a <= X + reach; a++) for (let b = Y - reach; b <= Y + reach; b++) for (let e = Z - reach; e <= Z + reach; e++) for (const j of grid.get(key(a, b, e)) ?? []) {
      const q = j * 3, dx = x - P[q], dy = y - P[q + 1], dz = z - P[q + 2], face = nor[o] * N[q] + nor[o + 1] * N[q + 1] + nor[o + 2] * N[q + 2]; if (face < (outer.loose && !inner.arm?.[i] ? .6 : .1)) continue;   // (a jacket's front edge faces across: gone by, it would push the shirt sideways)
      const along = dx * N[q] + dy * N[q + 1] + dz * N[q + 2], side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along)); if (Math.abs(along) > FAR || side > (outer.loose ? .06 : .035)) continue; const d = side * 1.6 + Math.abs(along) * .5 + (1 - face) * .01; if (d < best) { best = d; at = j; }
    }
    if (at < 0) continue; const q = at * 3, dx = x - P[q], dy = y - P[q + 1], dz = z - P[q + 2], along = dx * N[q] + dy * N[q + 1] + dz * N[q + 2], side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along));
    to[i] = at; const past = side - Math.max(.010, R[at]); sure[i] = 1 - soft(past / (outer.loose ? .045 : .02)); deep[i] = sure[i] > .99 ? Math.max(0, R[at] - side) : 0; if (apart) { if (outer.sleeveless && free && free[i >> 3] & (1 << (i & 7)) && !inner.tie?.[i]) (over ??= []).push(i, at); to[i] = -1; deep[i] = 0; }   // (a sleeve beside a waistcoat, or a collar under a lapel, keeps its place)
    draw[i] = sure[i] * (free && free[i >> 3] & (1 << (i & 7)) ? (inner.tie?.[i] ? 1 : .12) : 1 - (outer.loose ? 1 : .75) * soft((-along - .004) / .008));   // (a collar drawn in as far as the shirt is would sink into the shirt, but a tie goes in under a waistcoat; what already lies well inside needs little, or a cuff sinks into the wrist; under a jacket that stands off, `loose`, nothing: one looks in there)
  }
  // in an armpit cloth folds every way: a point with nearly all its neighbours well under is under too
  if (tri && !outer.sleeveless) { const many = new Uint16Array(n), under = new Uint16Array(n), sum = new Float32Array(n); for (let k = 0; k < 6; k++) { yield; many.fill(0); under.fill(0); sum.fill(0); for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const a = tri[t + e]; for (const b of [tri[t + (e + 1) % 3], tri[t + (e + 2) % 3]]) { many[a]++; if (deep[b] > .02) { under[a]++; sum[a] += deep[b]; } } } let any = false; for (let i = 0; i < n; i++) if (deep[i] <= .02 && many[i] && under[i] >= many[i] * .55 && !(free && free[i >> 3] & (1 << (i & 7)))) { deep[i] = sum[i] / under[i]; sure[i] = 1; if (!outer.loose) draw[i] = 1; any = true; } if (!any) break; } }
  // a cuff or a hem that looks out from under the outer one keeps its edge: drawn in there, it would pass the strip folded under it, and that would show
  if (inner.rims) for (let i = 0; i < n; i++) if (deep[i] < .02 && inner.rims[i] >= 0) draw[i] *= soft((inner.rims[i] - .016) / .014);
  // the shirt under a tie goes in as far as the tie does, or it would show through it where the two go in under a waistcoat
  const B = inner.behind; if (B && inner.tie) for (let k = 0; k < B.length; k += 4) if (inner.tie[B[k]]) for (let e = 1; e < 4; e++) draw[B[k + e]] = Math.max(draw[B[k + e]], draw[B[k]]);
  // a garment with a lining of its own (`lined`: how much of each of the three points before it): the lining goes in, and is left out, as the cloth before it, or it came out through it
  if (B && inner.lined) for (let k = 0, m = 0; k < B.length; k += 4, m += 3) { let d = 0, h = 0; for (let e = 0; e < 3; e++) { const p = inner.lined[m + e] / 255; d += draw[B[k + e + 1]] * p; h += deep[B[k + e + 1]] * p; } draw[B[k]] = d; deep[B[k]] = h; }
  return { to, sure, draw, deep, over };
};
/** Moves the inner garment's points (in place) inside the outer one, as both are now, at least `gap` metres under it. */
export const inside = (pair, pos, P, N, gap = .003) => {
  const { to, sure } = pair; let any = false;
  for (let i = 0; i < to.length; i++) { const j = to[i]; if (j < 0) continue; const o = i * 3, q = j * 3, s = (pos[o] - P[q]) * N[q] + (pos[o + 1] - P[q + 1]) * N[q + 1] + (pos[o + 2] - P[q + 2]) * N[q + 2] + gap; if (s <= 0) continue; const k = Math.min(s, .06) * sure[i]; pos[o] -= N[q] * k; pos[o + 1] -= N[q + 1] * k; pos[o + 2] -= N[q + 2] * k; any = true; }
  return any;
};
/** Loose cloth hangs a little way out, so what is pressed in under a jacket would come out through its hem and its front edges with a jump. This is how much each point goes with
 *  what is covered: the points under the jacket with themselves, those that look out within `far` metres of them less and less (not sleeves, nor anything over the height `high`,
 *  where the neckline would sink into the skin). [point, the covered points it goes with, how much with each]. */
const goingWith = (pair, side, high, far = .09) => pair.with ??= (() => {
  const { sure, to } = pair, P = side.pos, N = side.nor, cell = far / 3, at = (v) => Math.floor(v / cell), grid = new Map(), out = [], covered = (i) => to[i] >= 0 && sure[i] > .99;
  const skip = (i) => side.arm?.[i] || (side.free && side.free[i >> 3] & (1 << (i & 7))) || P[i * 3 + 1] > high + .05;
  for (let i = 0; i < sure.length; i++) if (covered(i) && !skip(i)) { const k = key(at(P[i * 3]), at(P[i * 3 + 1]), at(P[i * 3 + 2])), l = grid.get(k); if (l) l.push(i); else grid.set(k, [i]); }
  for (let i = 0; i < sure.length; i++) {
    if (skip(i)) continue; const o = i * 3, up = 1 - soft((P[o + 1] - high) / .05); if (covered(i)) { out.push([i, [i], [up]]); continue; } const X = at(P[o]), Y = at(P[o + 1]), Z = at(P[o + 2]), all = [];
    for (let a = X - 3; a <= X + 3; a++) for (let b = Y - 3; b <= Y + 3; b++) for (let e = Z - 3; e <= Z + 3; e++) for (const j of grid.get(key(a, b, e)) ?? []) { const q = j * 3; if (N[o] * N[q] + N[o + 1] * N[q + 1] + N[o + 2] * N[q + 2] < .1) continue; const d = Math.hypot(P[o] - P[q], P[o + 1] - P[q + 1], P[o + 2] - P[q + 2]); if (d < far) all.push([d, j]); }
    if (!all.length) continue; const near = all.reduce((m, v) => Math.min(m, v[0]), 9), broad = .008 + near * .6, few = all.filter((v) => v[0] < near + broad * 2), of = few.map((v) => Math.exp(-(((v[0] - near) / broad) ** 2))), sum = of.reduce((m, v) => m + v, 0), much = (1 - soft(near / far)) * up;
    if (much > .01) out.push([i, few.map((v) => v[1]), of.map((v) => v / sum * much)]); }
  return out;
})();
/** What looks out from under the jacket goes in with what is under it. `was`: the points before `inside`. */
export const easeOut = (pair, side, was, pos, high) => {
  // a jacket's hem is rounded under: pressed along that, a hem would go up as well as in, here more and there less, and look torn. So it goes level
  for (let o = 0; o < pos.length; o += 3) { const x = pos[o] - was[o], y = pos[o + 1] - was[o + 1], z = pos[o + 2] - was[o + 2], flat = x * x + z * z; if (!y || !flat) continue; const much = 1 - soft((was[o + 1] - high) / .05), more = 1 + much * soft(pair.deep[o / 3] / .01) * Math.min(.6, y * y / flat); pos[o] = was[o] + x * more; pos[o + 1] -= y * much; pos[o + 2] = was[o + 2] + z * more; }
  const list = goingWith(pair, side, high), by = list.map(([i, from, of]) => { const g = [0, 0, 0]; if (from[0] !== i) from.forEach((j, k) => { for (let c = 0; c < 3; c++) g[c] += (pos[j * 3 + c] - was[j * 3 + c]) * of[k] * (pair.to[i] < 0 ? 1 : 1 - pair.sure[i]); }); return g; });
  list.forEach(([i], n) => { for (let c = 0; c < 3; c++) pos[i * 3 + c] += by[n][c]; });
};
/** The bones of a garment, `own`, where some of its points share those of another, `outer`: `list` has [the point, points of the other one, how much of each]. */
export const sharing = (own, outer, list, same = []) => {
  const I = own.I.slice(), W = own.W.slice(), as = new Map(same);
  for (const [i, from, of] of list) {
    const all = new Map(), add = (g, p, k) => { for (let c = p * 4; c < p * 4 + 4; c++) if (g.W[c]) { const b = as.get(g.I[c]) ?? g.I[c]; all.set(b, (all.get(b) ?? 0) + g.W[c] * k); } }; add(own, i, 1 - of.reduce((m, v) => m + v, 0)); from.forEach((j, k) => add(outer, j, of[k]));
    const most = [...all].sort((a, b) => b[1] - a[1]), fifth = most[4]?.[1] ?? 0, four = most.slice(0, 4).map(([b, v], c) => [b, v - (c ? fifth : 0)]), sum = four.reduce((m, v) => m + v[1], 0); let left = 255; for (let c = 3; c >= 0; c--) { const v = four[c]; I[i * 4 + c] = v ? v[0] : 0; left -= W[i * 4 + c] = v && c ? Math.round(v[1] / sum * 255) : 0; } W[i * 4] = left; }
  return { I, W };
};
/** The front of a loose top hangs from the thighs; under a jacket it moves as the jacket does, or it would come through it with every step. Its bones and their shares (`own`, `outer`:
 *  { I, W }, four for each point), worked out once for each pair. `same`: bones counted as another, [from, to]. Four are kept, and what the fifth has is taken off them all: with
 *  that one simply left out, two points side by side that leave out a different one would part, and the hem would look torn. */
export const movesWith = (pair, side, own, outer, high, same = []) => pair.bones ??= (() => {
  const list = goingWith(pair, side, high), led = sharing(own, outer, list.map(([i, from, of]) => [i, from.map((j) => pair.to[j]), of]), same);
  for (const [i, , of] of list) pair.draw[i] *= Math.max(.4, 1 - of.reduce((m, v) => m + v, 0));   // (moving as the jacket does, it needs drawing in less: all of it would show a hoodie's band through the cloth that hangs over it)
  const B = side.behind; if (B) for (let k = 0; k < B.length; k += 4) if (side.pos[B[k] * 3 + 1] < high) for (let e = 1; e < 4; e++) pair.draw[B[k]] = Math.max(pair.draw[B[k]], pair.draw[B[k + e]]);   // (the strip inside the hem at least as far in as the cloth before it; not a collar's)
  return led;
})();
/** And on a lap it goes where the jacket goes, all its layers alike (`to`, `outer`: as from Tie.lap, four numbers for each point; `to` is changed in place). */
export const laidWith = (pair, side, to, outer, high) => { for (const [i, from, of] of goingWith(pair, side, high)) { const own = 1 - of.reduce((m, v) => m + v, 0); for (let c = i * 4; c < i * 4 + 3; c++) { let v = to[c] * own; from.forEach((j, k) => { v += outer[pair.to[j] * 4 + c - i * 4] * of[k]; }); to[c] = v; } } };
/** A loose top that goes in to a skirt: from the waistband down it moves as the skirt does there, bones and lap, and over it (`far` metres) less and less, or a gap opens between the two when
 *  they sit. `edge`: how high the waistband is at a point ((x, z) => y), `skip`: sleeves. [point, the skirt's points it goes with, how much with each]. */
export const intoSkirt = (pos, skip, P, edge, far = .075, many = 4) => {
  const side = .02, at = (v) => Math.floor(v / side), grid = new Map(), out = []; for (let j = 0; j < P.length / 3; j++) { const o = j * 3, k = key(at(P[o]), at(P[o + 1]), at(P[o + 2])), l = grid.get(k); if (l) l.push(j); else grid.set(k, [j]); }
  for (let i = 0; i < pos.length / 3; i++) {
    const o = i * 3, x = pos[o], z = pos[o + 2], top = edge(x, z), much = 1 - soft((pos[o + 1] - top - .004) / far); if (skip?.[i] || much <= .01 || pos[o + 1] < top - .20) continue;
    const y = Math.min(pos[o + 1], top - .004), X = at(x), Y = at(y), Z = at(z); let best = []; for (let r = 2; r < 5 && best.length < many; r++) { best = []; for (let a = X - r; a <= X + r; a++) for (let b = Y - r; b <= Y + r; b++) for (let c_ = Z - r; c_ <= Z + r; c_++) for (const j of grid.get(key(a, b, c_)) ?? []) best.push([(P[j * 3] - x) ** 2 + (P[j * 3 + 1] - y) ** 2 + (P[j * 3 + 2] - z) ** 2, j]); }
    if (!best.length) continue; best = best.sort((a, b) => a[0] - b[0]).slice(0, many); const of = best.map(([d]) => 1 / (d + .00002)), sum = of.reduce((m, v) => m + v, 0); out.push([i, best.map((b) => b[1]), of.map((v) => v / sum * much)]);
  }
  return out;
};
/** A close top goes in to a skirt whose waistband is as thick as cloth is (`lined`): at the height of the band it lies `gap` inside the band's inner side, all the way round, and against it, where the band stands off the waist too; and from the band up it comes out again to where it was, evenly.
 *  (It lay before the band in some places and behind it in others: the edge was jagged, and the inside of the band showed.) `z0`: the middle of the waist, `high`: how high the band ends. `pos` is changed in place. */
export const intoBand = (pos, skip, P, z0, high, gap = .009, deep = .05, far = .06, n = 72) => {
  const angle = (x, z) => ((Math.atan2(x, z - z0) / 6.2831853 + 1) % 1) * n; let inner = new Float32Array(n).fill(9);
  for (let i = 0; i < P.length; i += 3) { if (P[i + 1] < high - deep) continue; const a = Math.round(angle(P[i], P[i + 2])) % n; inner[a] = Math.min(inner[a], Math.hypot(P[i], P[i + 2] - z0)); }
  for (let k = 0; k < n && inner.some((v) => v > 8); k++) inner = inner.map((v, i) => (v > 8 ? Math.min(inner[(i + 1) % n], inner[(i + n - 1) % n]) : v)); if (inner[0] > 8) return false;
  for (let k = 0; k < 2; k++) inner = inner.map((v, i) => Math.min(v, inner[(i + 1) % n], inner[(i + n - 1) % n])); for (let k = 0; k < 8; k++) inner = inner.map((v, i) => (inner[(i + 1) % n] + v * 2 + inner[(i + n - 1) % n]) / 4); let moved = false;
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1]; if (skip?.[i / 3] || y < high - .16 || y > high + far) continue; const x = pos[i], z = pos[i + 2] - z0, r = Math.hypot(x, z), a = angle(x, pos[i + 2]), q = Math.floor(a), to = inner[q % n] + (inner[(q + 1) % n] - inner[q % n]) * (a - q) - gap; if (Math.abs(r - to) < .0005) continue;
    const k = 1 - (r - to) / r * (1 - soft((y - high - .004) / (r > to ? far : far * .6))); pos[i] = x * k; pos[i + 2] = z0 + z * k; moved = true;
  }
  return moved;
};
/** The same on a lap (`to`, `skirt`: four numbers for each point; `to` is changed in place). */
export const skirtLap = (to, skirt, list) => { for (const [i, from, of] of list) { const own = 1 - of.reduce((m, v) => m + v, 0); for (let c = 0; c < 4; c++) { let v = to[i * 4 + c] * own; from.forEach((j, k) => { v += skirt[j * 4 + c] * of[k]; }); to[i * 4 + c] = v; } } };
/** A shirt's collar lies on a waistcoat, not in it: where any of it isn't `gap` metres over it, all the layers of it there come up together, less where the waistcoat ends. */
export const above = (pair, pos, P, N, gap = .004) => {
  const { over, sure } = pair; if (!over) return false; const n = over.length / 2;
  const near = pair.near ??= Array.from({ length: n }, (_, k) => { const o = over[k * 2] * 3, l = []; for (let e = 0; e < n; e++) { const q = over[e * 2] * 3; if ((pos[o] - pos[q]) ** 2 + (pos[o + 1] - pos[q + 1]) ** 2 + (pos[o + 2] - pos[q + 2]) ** 2 < .000225) l.push(e); } return l; });
  const lift = new Float32Array(n); for (let k = 0; k < n; k++) { const o = over[k * 2] * 3, q = over[k * 2 + 1] * 3; lift[k] = Math.min(.03, Math.max(0, gap - (pos[o] - P[q]) * N[q] - (pos[o + 1] - P[q + 1]) * N[q + 1] - (pos[o + 2] - P[q + 2]) * N[q + 2])) * sure[over[k * 2]]; }
  const most = lift.map((_, k) => near[k].reduce((m, e) => Math.max(m, lift[e]), 0));
  for (let k = 0; k < n; k++) { let m = 0, x = 0, y = 0, z = 0; for (const e of near[k]) { const q = over[e * 2 + 1] * 3; m += most[e]; x += N[q]; y += N[q + 1]; z += N[q + 2]; } if (!m) continue; m /= near[k].length * (Math.hypot(x, y, z) || 1); const o = over[k * 2] * 3; pos[o] += x * m; pos[o + 1] += y * m; pos[o + 2] += z * m; }
  return true;
};
/** A hood that is down lies on the back of whatever is worn over the top it is sewn to: a jacket or a coat came through it, in rags. Where any of it isn't `gap` metres over the outer one all its layers go out
 *  together, evenly, so that it keeps its shape; in front, where it goes in at the neck, it stays. `P0`, `N0`: the outer garment as it was made, by which each point finds its place on it once (`list`: [point, the
 *  outer one's point, how much of the way it goes]), and near which others it is. `pos` is changed in place.
 *  The other way about (`under`, `way` -1) a wide collar goes in under a jacket, whose shoulders it came through, but for its edge along the jacket's own, which one sees. */
const SPREAD = .05;   // (metres: how far round it a lift is evened out)
export const hoodOf = ({ pos, free, meta }) => (meta?.hooded && free ? Array.from({ length: pos.length / 3 }, (_, i) => i).filter((i) => free[i >> 3] & (1 << (i & 7))) : null);   // (`hooded`: its file says so; what else is sewn on at a neck is a collar)
export const placesOn = (own, R, P0, N0, rims, under = false) => {
  const grid = new Map(), out = []; for (let j = 0; j < P0.length / 3; j++) { if (rims[j] < 0) continue; const k = key(c(P0[j * 3]), c(P0[j * 3 + 1]), c(P0[j * 3 + 2])), l = grid.get(k); if (l) l.push(j); else grid.set(k, [j]); }
  for (const i of own) { const o = i * 3, X = c(R[o]), Y = c(R[o + 1]), Z = c(R[o + 2]); let best = 9, at = -1; for (let a = X - 2; a <= X + 2; a++) for (let b = Y - 2; b <= Y + 2; b++) for (let e = Z - 2; e <= Z + 2; e++) for (const j of grid.get(key(a, b, e)) ?? []) { const q = j * 3, d = Math.hypot(R[o] - P0[q], R[o + 1] - P0[q + 1], R[o + 2] - P0[q + 2]); if (d < best && (under || N0[q + 2] < .5)) { best = d; at = j; } } if (at >= 0) out.push([i, at, under ? soft((rims[at] - .003) / .012) : 1 - soft((R[o + 2] + .03) / .05)]); }
  const near = out.map(([i]) => { const l = []; out.forEach(([j], e) => { if (Math.hypot(R[i * 3] - R[j * 3], R[i * 3 + 1] - R[j * 3 + 1], R[i * 3 + 2] - R[j * 3 + 2]) < SPREAD) l.push(e); }); return Uint16Array.from(l); }); return { list: out, near };
};
export const movedOut = ({ list, near }, pos, P, N, gap = .005, way = 1) => {
  const lift = list.map(([i, j, share]) => { const o = i * 3, q = j * 3; return share * Math.min(.05, Math.max(0, gap - way * ((pos[o] - P[q]) * N[q] + (pos[o + 1] - P[q + 1]) * N[q + 1] + (pos[o + 2] - P[q + 2]) * N[q + 2]))); }), most = near.map((l) => l.reduce((m, e) => Math.max(m, lift[e]), 0)); if (!lift.some((v) => v > 0)) return false;
  const go = list.map((_, k) => { let m = 0, x = 0, y = 0, z = 0; for (const e of near[k]) { const q = list[e][1] * 3; m += most[e]; x += N[q]; y += N[q + 1]; z += N[q + 2]; } m *= way / near[k].length / (Math.hypot(x, y, z) || 1); return [x * m, y * m, z * m]; });
  list.forEach(([i], k) => { for (let c = 0; c < 3; c++) pos[i * 3 + c] += near[k].reduce((t, e) => t + go[e][c], 0) / near[k].length; }); return true;
};
/** A wide skirt hangs from the waist: standing and walking it goes only partly with the thighs in it, or its hem would jump up over the one in front and hang in points beside it. `part`: how much of the way its hem goes with them; `sat` (0 to 1): how far they sit, when it goes all the way. `legs`: which bones are a leg's; `root`: the bone of the hips, which has the rest. `whole`: a little of a leg gives way as much as all of it (a top, whose front has only a share of them). */
export const hanging = ({ I, W }, legs, root, part, sat, whole = false) => {
  const J = I.slice(), V = W.slice();
  for (let o = 0; o < J.length; o += 4) { let leg = 0, all = 0; for (let c = 0; c < 4; c++) { all += W[o + c]; if (legs[I[o + c]]) leg += W[o + c]; } if (!leg) continue; const share = leg / all, k = 1 - (1 - part) * (1 - sat) * (whole ? 1 : share * share); let free = all; for (let c = 0; c < 4; c++) if (legs[I[o + c]]) { V[o + c] = Math.round(W[o + c] * k); free -= V[o + c]; } else free -= W[o + c]; let to = -1; for (let c = 0; c < 4; c++) if (W[o + c] && I[o + c] === root) to = c; if (to < 0) for (let c = 0; c < 4; c++) if (!W[o + c]) { to = c; J[o + c] = root; V[o + c] = 0; break; } if (to < 0) for (let c = 0; c < 4; c++) if (!legs[I[o + c]]) to = c; if (to >= 0) V[o + to] += free; }
  return { I: J, W: V };
};
/** The weight of a cape on wide short sleeves: they lie closer round the arms (from `a` to `b`, left and right), by `much` of what they stand off. `share`: how far each point is the left and the right arm's (0 to 1), so that nothing breaks at the shoulder. */
export const weighed = (pos, share, arms, much = .45) => {
  arms.forEach(([a, b], side) => { const D = b.map((v, c) => v - a[c]), L = Math.hypot(...D), of = share[side], out = (o) => { const k = ((pos[o] - a[0]) * D[0] + (pos[o + 1] - a[1]) * D[1] + (pos[o + 2] - a[2]) * D[2]) / L / L, v = [0, 1, 2].map((c) => pos[o + c] - a[c] - D[c] * k); return [v, Math.hypot(...v)]; }, near = []; for (let i = 0; i < of.length; i++) if (of[i] > .9) near.push(out(i * 3)[1]); if (!near.length) return; const least = near.sort((p, q) => p - q)[near.length * .1 | 0];
    for (let i = 0; i < of.length; i++) { if (of[i] <= 0) continue; const o = i * 3, [v, r] = out(o), k = much * of[i] * of[i] * (3 - 2 * of[i]) * Math.max(0, r - least) / r; for (let c = 0; c < 3; c++) pos[o + c] -= v[c] * k; } });
};
/** Trousers in a long boot end at the height `y` (`rest`: how they were cut): what reaches further down is drawn up to it along the cloth, so that no long points of it stand in front of the boot. */
export const endAt = (rest, pos, tri, y) => {
  const sum = new Map(), was = pos.slice(); let any = false;
  for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) for (const f of [(e + 1) % 3, (e + 2) % 3]) { const a = tri[t + e] * 3, b = tri[t + f] * 3; if (rest[a + 1] >= y || rest[b + 1] < y) continue; const k = (rest[b + 1] - y) / (rest[b + 1] - rest[a + 1]), s = sum.get(a) ?? [0, 0, 0, 0]; for (let c = 0; c < 3; c++) s[c] += was[b + c] + (was[a + c] - was[b + c]) * k; s[3]++; sum.set(a, s); any = true; }
  for (const [a, s] of sum) for (let c = 0; c < 3; c++) pos[a + c] = s[c] / s[3];
  return any;
};
/** Trousers go down into a long boot: from `far` above its top they close in evenly on the leg, round the boot's own top edge, so that they gather there without a crease
 *  (`cut`: the boot as it was made, `high`: its top there; P: as it is now). Points are moved in place. */
export const intoBoot = (pos, cut, P, high, far = .13, gap = .014) => {
  const turns = 24, legs = [-1, 1].map((side) => {
    const ring = (from, to) => { let x = 0, y = 0, z = 0, n = 0; const all = []; for (let o = 0; o < cut.length; o += 3) if (cut[o] * side > 0 && cut[o + 1] > from && cut[o + 1] <= to) { x += P[o]; y += P[o + 1]; z += P[o + 2]; n++; all.push(o); } return n && { x: x / n, y: y / n, z: z / n, all }; };
    const top = ring(high - .03, high), low = ring(high - .13, high - .10); if (!top || !low) return null; const h = Math.max(.02, top.y - low.y), sx = (top.x - low.x) / h, sz = (top.z - low.z) / h, wide = new Float32Array(turns).fill(9);
    for (const o of top.all) { const x = P[o] - top.x - sx * (P[o + 1] - top.y), z = P[o + 2] - top.z - sz * (P[o + 1] - top.y), k = Math.floor((Math.atan2(z, x) / 6.2831853 + .5) * turns) % turns; wide[k] = Math.min(wide[k], Math.hypot(x, z)); }
    for (let k = 0; k < turns; k++) if (wide[k] === 9) for (let d = 1; d < turns; d++) { const w = Math.min(wide[(k + d) % turns], wide[(k + turns - d) % turns]); if (w < 9) { wide[k] = w; break; } }
    let y = -9; for (const o of top.all) y = Math.max(y, P[o + 1]); return { x: top.x, y: top.y, z: top.z, sx, sz, wide, edge: y };
  });
  for (let o = 0; o < pos.length; o += 3) { const leg = legs[pos[o] > 0 ? 1 : 0]; if (!leg) continue; const up = pos[o + 1] - leg.edge; if (up >= far) continue;
    const cx = leg.x + leg.sx * (pos[o + 1] - leg.y), cz = leg.z + leg.sz * (pos[o + 1] - leg.y), x = pos[o] - cx, z = pos[o + 2] - cz, r = Math.hypot(x, z), a = (Math.atan2(z, x) / 6.2831853 + .5) * turns - .5 + turns, k = Math.floor(a), t = a - k;
    const w = leg.wide[k % turns] * (1 - t) + leg.wide[(k + 1) % turns] * t - gap; if (r <= w) continue; const m = 1 - soft((up - .01) / (far - .01)), to = (r + (w - r) * m) / r; pos[o] = cx + x * to; pos[o + 2] = cz + z * to; }
};
/** A wide sleeve goes into a coat's narrower one: inside it all of it, lining and all, is pressed in evenly, and past the cuff it opens again within `far` metres.
 *  `arm`, `by`: which points of the two are sleeves; `bones`: for each arm [elbow, wrist]; `skin`: the body's points, which it stays over. Points of `pos` are moved in place; those from the cuff on are told to `free`. */
export const intoCuff = (pos, arm, P, by, bones, skin, free = null, far = .10, gap = .004) => {
  const step = .01, turns = 24, low = -.06, NT = 48; let any = false;
  for (const [A, B] of bones) {
    const side = Math.sign(A[0]), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], len = Math.hypot(...d), x = d.map((v) => v / len), h = Math.hypot(x[0], x[1]), u = [x[1] / h, -x[0] / h, 0], v = [-x[2] * u[1], x[2] * u[0], x[0] * u[1] - x[1] * u[0]];
    const see = (Q, i) => { const o = i * 3, a = Q[o] - A[0], b = Q[o + 1] - A[1], c = Q[o + 2] - A[2], t = a * x[0] + b * x[1] + c * x[2], p = a * u[0] + b * u[1], q = a * v[0] + b * v[1] + c * v[2]; return [t, Math.hypot(p, q), (Math.atan2(q, p) / (2 * Math.PI) + .5) * turns]; };
    const mine = (Q, on, i) => on[i] && Q[i * 3] * side > 0, cuff = new Float32Array(NT).fill(9); let end = -9;
    for (let i = 0; i < by.length; i++) if (mine(P, by, i)) { const [t, r] = see(P, i), k = Math.floor((t - low) / step); if (r > .12) continue; if (t > end) end = t; if (k >= 0 && k < NT) cuff[k] = Math.min(cuff[k], r); }
    if (end < .03) continue; const last = Math.min(NT - 1, Math.floor((end - low) / step)); for (let k = 0, near = 9; k <= last; k++) { if (cuff[k] < 9) near = cuff[k]; else cuff[k] = near; } for (let k = last - 1; k >= 0; k--) if (cuff[k] === 9) cuff[k] = cuff[k + 1];
    let wide = new Float32Array(NT * turns); const all = []; for (let i = 0; i < arm.length; i++) if (mine(pos, arm, i)) { const s = see(pos, i), k = Math.floor((s[0] - low) / step); if (k < 0) continue; all.push([i, ...s]); const g = Math.min(k, NT - 1) * turns + Math.floor(s[2]) % turns; wide[g] = Math.max(wide[g], s[1]); }
    let flesh = new Float32Array(NT * turns); for (let i = 0; i < skin.length / 3; i++) if (skin[i * 3] * side > 0) { const s = see(skin, i), k = Math.floor((s[0] - low) / step); if (k < 0 || k >= NT || s[1] > .075) continue; const g = k * turns + Math.floor(s[2]) % turns; flesh[g] = Math.max(flesh[g], s[1]); }
    const at = (W, k, a) => W[Math.max(0, Math.min(NT - 1, k)) * turns + (a + turns) % turns];
    const spread = (W) => W.map((_, g) => { const k = Math.floor(g / turns), a = g % turns; let m = 0; for (let e = -1; e < 2; e++) for (let b = -1; b < 2; b++) m = Math.max(m, at(W, k + e, a + b)); return m; }); wide = spread(spread(wide)); flesh = spread(flesh);
    const even = (W) => W.map((w, g) => { const k = Math.floor(g / turns), a = g % turns; return (w * 2 + at(W, k - 1, a) + at(W, k + 1, a) + at(W, k, a - 1) + at(W, k, a + 1)) / 6; }); wide = even(even(even(wide))); flesh = even(even(flesh));
    const read = (W, t, a) => { const K = Math.max(0, (t - low) / step - .5), k = Math.floor(K), f = K - k, s = a - .5 + turns, j = Math.floor(s), g = s - j; return (at(W, k, j) * (1 - g) + at(W, k, j + 1) * g) * (1 - f) + (at(W, k + 1, j) * (1 - g) + at(W, k + 1, j + 1) * g) * f; };
    // what lies between the skin and the widest cloth is all pressed together by the same share, so that every layer keeps its place
    for (const [i, t, r, a] of all) {
      if (t > end - .012) free?.(i); const under = read(flesh, t, a) + .002, most = Math.max(under + .002, read(wide, t, a)); if (r <= under) continue; const K = Math.max(0, (Math.min(t, end) - low) / step - .5), k = Math.min(last, Math.floor(K)), c = cuff[k] + (cuff[Math.min(last, k + 1)] - cuff[k]) * (K - Math.floor(K));
      const s = Math.min(1, Math.max(.003, c - gap - under) / (most - under)), go = 1 - (1 - s) * soft((t - low) / .05) * (1 - soft((t - end - .004) / far)); if (go >= 1) continue; any = true; const to = (under + (r - under) * go) / r, o = i * 3; for (let e = 0; e < 3; e++) { const on = A[e] + x[e] * t; pos[o + e] = on + (pos[o + e] - on) * to; }
    }
  }
  return any;
};
/** Whether a place on her arm is below the cuff of a jacket whose sleeves are shorter than the arm (or a little way up inside it): a long sleeve under it is pushed up in there, and what looks out is her own arm.
 *  `P`: the jacket's points on the usual body, `arm`: which of them are sleeves; `elbow` and `wrist` those of the left arm. Null where its sleeves reach the wrist. */
export const belowCuff = (P, arm, elbow, wrist, up = .035) => {
  const d = wrist.map((v, c) => v - elbow[c]), l = Math.hypot(...d), along = (x, y, z) => ((Math.abs(x) - elbow[0]) * d[0] + (y - elbow[1]) * d[1] + (z - elbow[2]) * d[2]) / l;
  let end = -9; for (let i = 0; i < arm.length; i++) if (arm[i]) end = Math.max(end, along(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); if (end < 0 || end > l - .04) return null;
  return (x, y, z, more = 0) => { const t = along(x, y, z); return t > end - up - more && Math.hypot(Math.abs(x) - elbow[0] - d[0] * t / l, y - elbow[1] - d[1] * t / l, z - elbow[2] - d[2] * t / l) < .11; };
};
/** How much each corner is drawn in (0..1), and which triangles are left out. */
export const hidden = (pair, V, I, well = .030) => {
  const inner = new Float32Array(V.length), gone = new Uint8Array(I.length / 3), { draw, deep } = pair; for (let v = 0; v < V.length; v++) inner[v] = draw[V[v]];
  for (let t = 0; t < I.length; t += 3) gone[t / 3] = Math.min(deep[V[I[t]]], deep[V[I[t + 1]]], deep[V[I[t + 2]]]) > (typeof well === "function" ? well(V[I[t]]) : well) ? 1 : 0; return { inner, gone };
};
/** Beside the open edge of a jacket that stands off what is under it goes in unevenly, one point far and the next not at all: a hoodie had dents there, and the edge of its pocket was torn. What isn't surely under the jacket goes in as
 *  far as the cloth round it does, all layers alike. `was`, `pos`: before and after; `nor`, `arm`: only with what faces the same way, and never a sleeve with the body. `pos` is changed in place. */
export const evenly = (pair, was, pos, nor, arm, r = .055) => {
  const n = pos.length / 3, { sure } = pair, at = (v) => Math.floor(v / r), grid = new Map(), by = new Float32Array(n * 3); let any = false; for (let i = 0; i < n * 3; i++) { by[i] = pos[i] - was[i]; if (by[i]) any = true; } if (!any) return;
  for (let i = 0; i < n; i++) { const k = key(at(was[i * 3]), at(was[i * 3 + 1]), at(was[i * 3 + 2])), l = grid.get(k); if (l) l.push(i); else grid.set(k, [i]); }
  for (let turn = 0; turn < 2; turn++) { const from = by.slice(); for (let i = 0; i < n; i++) { const keep = soft((sure[i] - .75) / .25); if (keep >= 1) continue; const o = i * 3, X = at(was[o]), Y = at(was[o + 1]), Z = at(was[o + 2]); let sum = 0, x = 0, y = 0, z = 0;
    for (let a = X - 1; a <= X + 1; a++) for (let b = Y - 1; b <= Y + 1; b++) for (let e = Z - 1; e <= Z + 1; e++) for (const j of grid.get(key(a, b, e)) ?? []) { const q = j * 3; if (arm && !arm[i] !== !arm[j]) continue; const d = Math.hypot(was[o] - was[q], was[o + 1] - was[q + 1], was[o + 2] - was[q + 2]); if (d >= r || nor[o] * nor[q] + nor[o + 1] * nor[q + 1] + nor[o + 2] * nor[q + 2] < .4) continue; const w = (1 - d / r) ** 2; sum += w; x += from[q] * w; y += from[q + 1] * w; z += from[q + 2] * w; }
    if (!sum) continue; by[o] = from[o] * keep + x / sum * (1 - keep); by[o + 1] = from[o + 1] * keep + y / sum * (1 - keep); by[o + 2] = from[o + 2] * keep + z / sum * (1 - keep); } }
  for (let i = 0; i < n * 3; i++) pos[i] = was[i] + by[i];
};
/** The bows and the buckle of something worn next to the skin (`pieces` in its file: each hangs from one place of the cloth) stand off it, and came through what is worn over it: each is there whole, or left out
 *  whole where the place it hangs from is well under. `gone`: a flag for every triangle, changed in place. */
export const wholePieces = (gone, deep, behind, W, V, I, well = .008) => {
  const many = new Map(), at = new Map(), place = (k) => `${behind[k + 1]} ${behind[k + 2]} ${behind[k + 3]} ${W[k / 4 * 3]} ${W[k / 4 * 3 + 1]}`; for (let k = 0; k < behind.length; k += 4) many.set(place(k), (many.get(place(k)) ?? 0) + 1);
  for (let k = 0; k < behind.length; k += 4) if (many.get(place(k)) > 5) at.set(behind[k], Math.min(deep[behind[k + 1]], deep[behind[k + 2]], deep[behind[k + 3]]) > well ? 1 : 0);
  for (let t = 0; t < gone.length; t++) { const a = at.get(V[I[t * 3]]); if (a !== undefined && at.has(V[I[t * 3 + 1]]) && at.has(V[I[t * 3 + 2]])) gone[t] = a; } return gone;
};
/** Trousers go down from a belly that has grown in a slant to the thighs. Laid on the skin all the way, they went in under it and folded over themselves, and a shirt came through. Only above where the
 *  legs part, and nothing moves on the usual body (`hang`: Tie.hang). `hip`: [how high the hip joint is, how far forward], both on the usual body. */
export const slanting = (from, to, hip, hang) => {
  const n = from.length / 3, low = hip[0] - .16, own = to.slice(), legs = new Uint8Array(n); for (let i = 0; i < n; i++) if (from[i * 3 + 1] < low - .02) legs[i] = 1;
  hang(from, to, hip[1], hip[0] + .16, [.16, .5], legs);
  for (let i = 0; i < n; i++) { const k = soft((from[i * 3 + 1] - low) / .08); for (let c = i * 3; c < i * 3 + 3; c++) to[c] = own[c] + (to[c] - own[c]) * k; }
};
/** Trousers with a belt, a buckle and a chain of their own (`belted` in their file) are never pressed in under what is worn over them: that crumpled the metal. What is over them goes out instead, over one smooth
 *  round shape that holds all of it. `P`: the trousers' points now, `pos`: the other's, changed in place; `z0`: the middle of the hips, from the back to the front; `skip`: its sleeves; `reach`: how far down from the belt there is something to go out over. */
export const overBelt = (pos, P, z0, skip = null, gap = .003, reach = .20) => {
  const NA = 120, step = .005; let top = -9; for (let i = 1; i < P.length; i += 3) if (P[i] > top) top = P[i]; const low = top - reach, NY = Math.ceil((top + .02 - low) / step) + 1, at = (B, a, y) => (y < 0 || y >= NY ? 0 : B[y * NA + (a + NA) % NA]);
  let G = new Float32Array(NA * NY); for (let i = 0; i < P.length; i += 3) { const y = Math.round((P[i + 1] - low) / step); if (y < 0 || y >= NY) continue; const x = P[i], z = P[i + 2] - z0, k = y * NA + (Math.round(Math.atan2(x, z) / (2 * Math.PI) * NA) + NA) % NA, r = Math.hypot(x, z); if (r > G[k]) G[k] = r; }
  const each = (f) => { const B = new Float32Array(G.length); for (let y = 0; y < NY; y++) for (let a = 0; a < NA; a++) B[y * NA + a] = f(a, y); G = B; };
  for (let k = 0; k < 2; k++) each((a, y) => { let m = 0; for (let e = -1; e < 2; e++) for (let b = -1; b < 2; b++) m = Math.max(m, at(G, a + b, y + e)); return m; });
  for (let k = 0; k < 5; k++) each((a, y) => { const up = at(G, a, y + 1) || at(G, a, y), down = at(G, a, y - 1) || at(G, a, y); return (at(G, a, y) * 2 + up + down + at(G, a - 1, y) + at(G, a + 1, y)) / 6; });
  let any = false; const n = pos.length / 3, out = new Float32Array(n);
  for (let i = 0; i < n; i++) { if (skip?.[i]) continue; const o = i * 3, Y = (pos[o + 1] - low) / step, x = pos[o], z = pos[o + 2] - z0, r = Math.hypot(x, z); if (Y < 0 || Y > NY - 1.001 || r > .3 || r < .02) continue; const A = (Math.atan2(x, z) / (2 * Math.PI) * NA + NA) % NA, a = Math.floor(A), y = Math.floor(Y), u = A - a, v = Y - y, R = (at(G, a, y) * (1 - u) + at(G, a + 1, y) * u) * (1 - v) + (at(G, a, y + 1) * (1 - u) + at(G, a + 1, y + 1) * u) * v, go = R + gap - r; if (go > 0) { out[i] = go; any = true; } }
  if (any) for (let i = 0; i < n; i++) if (out[i]) { const o = i * 3, x = pos[o], z = pos[o + 2] - z0, r = Math.hypot(x, z); pos[o] += x / r * out[i]; pos[o + 2] += z / r * out[i]; }
  return any;
};
/** Stockings lie close to the leg from the hem of the skirt or dress over them up (`hem`, on the usual body, as `cut` is), or their folds and the band at their top come through it on a lap: `gap` metres off the skin, and
 *  of what they stood out over that only a tenth is left. They begin to close in a little below it. Points are moved in place. */
export const closer = (pos, cut, tie, { pos: B, nor: N }, hem, gap = .002, far = .06) => {
  const { start, ix, we } = tie;
  for (let i = 0; i < pos.length / 3; i++) {
    const much = soft((cut[i * 3 + 1] - hem + .03) / far), at = [0, 0, 0], n = [0, 0, 0]; if (!much) continue; let sum = 0;
    for (let j = start[i]; j < start[i + 1]; j++) { sum += we[j]; for (let c = 0; c < 3; c++) { at[c] += B[ix[j] * 3 + c] * we[j]; n[c] += N[ix[j] * 3 + c] * we[j]; } }
    const long = Math.hypot(...n); if (!sum || !long) continue; let off = 0; for (let c = 0; c < 3; c++) off += (pos[i * 3 + c] - at[c] / sum) * n[c] / long;
    if (off > gap) for (let c = 0; c < 3; c++) pos[i * 3 + c] -= n[c] / long * (off - gap) * .9 * much;
  }
};
/** Below its buttons a long coat is open in front, so that it goes along with a step: a narrow slit, straight on down from the edge of the side that laps over (`laps`: how far to their left that is, as it was made, and `slit` how high up it ends: the left side lies on the right one).
 *  Here the edge that laps over is laid in one straight line from there to the hem (`LEAN`, and `MORE` below: from the hip down as much further over as their legs, a little apart when they stand, take it back, the outer one of the two furthest; the line above the slit goes along), a little proud of the other, and the other goes on in under it, `PAST` it at the most, so that whoever stands with their legs apart shows no gap. What is further to
 *  the side goes along less and less. And its front hangs: seen from the side it stood out before them like a tent. `rest`: as it was made, pos: as it is now, moved in place; `kept`: the edges, found once for each coat. */
const PAST = .065, AHEAD = .007, STEP = .02, OVER = .015, DOWN = .08, LEAN = .026, MORE = .018, HANGS = .02, REACH = .14;
export const slitShut = (rest, pos, mid, hip, { laps, slit }, kept = {}) => {
  const e = kept.edges ??= (() => { let low = 9; for (let i = 1; i < rest.length; i += 3) low = Math.min(low, rest[i]); const all = Math.floor((slit - low) / STEP), at = [new Int32Array(all).fill(-1), new Int32Array(all).fill(-1)];
    for (let i = 0; i < rest.length; i += 3) { const r = Math.round((rest[i + 1] - low) / STEP); if (r >= all || rest[i + 2] < mid + .02) continue; const x = rest[i] - laps, s = x >= 0 ? 0 : 1, b = at[s][r]; if (b < 0 || Math.abs(x) < Math.abs(rest[b] - laps)) at[s][r] = i; }
    let rows = 0; while (rows < all && at.every((l) => l[rows] >= 0)) rows++; return { low, rows, at }; })();
  const { low, rows, at } = e; if (rows < 4) return; const top = slit, line = (pos[at[0][rows - 1]] + pos[at[1][rows - 1]]) / 2, off = at.map((ids, s) => Array.from({ length: rows + 1 }, (_, r) => (s ? -1 : 1) * (pos[ids[Math.min(r, rows - 1)]] - line)));
  const of = (l, y) => { const q = Math.min(rows - .001, Math.max(0, (y - low) / STEP)), r = Math.floor(q); return l[r] + (l[r + 1] - l[r]) * (q - r); };
  { const far = (r) => Math.max(...at.map((l) => pos[l[r] + 2])), z0 = far(rows - 1), out = Math.max(0, far(1) - z0) / ((rows - 2) * STEP); for (let i = 0; i < rest.length; i += 3) { const y = top - rest[i + 1]; if (y <= 0 || rest[i + 2] < mid) continue; pos[i + 2] -= (out + HANGS) * y * soft((pos[i + 2] - mid) / Math.max(.05, z0 + out * y - mid)); } }   // (evenly, and as much for its inside as for its outside)
  const lean = (y) => LEAN * soft((hip + .01 - y) / Math.max(.05, hip + .01 - slit)) + MORE * (laps < 0 ? 1 : .3) * soft((slit - y) / .16);
  for (let i = 0; i < rest.length; i += 3) {
    const y = rest[i + 1]; if (y > Math.max(top + OVER, hip) || rest[i + 2] < mid - .02) continue; const s = rest[i] >= laps ? 0 : 1, sign = s ? -1 : 1, gap = of(off[s], y), d = sign * (pos[i] - line), below = Math.max(0, top - y), up = soft((top + OVER - y) / OVER), way = soft((rest[i + 2] - mid + .02) / .05);
    const by = gap + (s ? PAST * Math.min(1, below / DOWN) : 0), most = (1 - soft((d - gap) / REACH)) * way; pos[i] -= sign * by * most * (y > top ? up * Math.min(1, Math.max(0, d) / Math.max(.004, gap)) : 1); pos[i] -= lean(y) * most * (s ? 1 - Math.min(1, below / DOWN) : 1); pos[i + 2] += (s ? -1 : 1) * AHEAD * (1 - soft((d - gap - (s ? 0 : PAST)) / .08)) * way * soft(below / .05);
  }
  // (and under it the other side keeps to its shape: where the front goes round to the side it came out through it)
  const cols = 24, WIDE = .012, fore = new Float32Array((rows + 2) * cols).fill(9), cell = (i) => { const c = Math.floor((pos[i] - line) / WIDE) + 8, r = Math.floor((rest[i + 1] - low) / STEP); return c < 0 || c >= cols || r < 0 || r > rows + 1 ? -1 : r * cols + c; };
  for (let i = 0; i < rest.length; i += 3) if (rest[i] >= laps && rest[i + 2] > mid + .02) { const k = cell(i); if (k >= 0) fore[k] = Math.min(fore[k], pos[i + 2]); }
  for (let k = 0; k < 3; k++) { const was = fore.slice(); for (let r = 0; r < rows + 2; r++) for (let c = 0; c < cols; c++) if (was[r * cols + c] > 8) for (const q of [c - 1, c + 1]) if (q >= 0 && q < cols) fore[r * cols + c] = Math.min(fore[r * cols + c], was[r * cols + q]); }
  for (let i = 0; i < rest.length; i += 3) if (rest[i] < laps && rest[i + 1] < top && rest[i + 2] > mid) { const k = cell(i); if (k >= 0 && fore[k] < 8 && pos[i] > line - LEAN - MORE) pos[i + 2] -= Math.max(0, pos[i + 2] - fore[k] + .004) * (pos[i] > line + .002 ? 1 : soft((top - rest[i + 1]) / .03)); }
};
/** How far a thigh is lifted as in sitting (0 to 1): how level it lies, and for whoever lies down, whose thighs are level however straight they are, no further than it is bent from the hips. `hips`, `thigh`: where the two bones are (matrixWorld.elements). */
export const sits = (hips, thigh) => {
  const level = 1 - thigh[5], long = Math.hypot(hips[4], hips[5], hips[6]) * Math.hypot(thigh[4], thigh[5], thigh[6]) || 1, bent = 1 - (hips[4] * thigh[4] + hips[5] * thigh[5] + hips[6] * thigh[6]) / long;
  return level + (Math.min(level, bent) - level) * (1 - soft((hips[5] - .3) / .4));
};
/** Which corners of a long coat (`V`: the point each is at) are drawn behind the rest of it (0 to 255, `inner` in materials.js): the edge that goes in under the other. */
export const slitUnder = (rest, V, mid, { laps, slit }) => Uint8Array.from(V, (v) => rest[v * 3] >= laps || rest[v * 3 + 2] < mid ? 0 : 255 * soft((slit - rest[v * 3 + 1] - .04) / .05) * (1 - soft((laps - rest[v * 3] - (laps > 0 ? .12 : .05)) / .06)));
/** And when they sit: a long coat lies on the lap as it is cut (`apart`: from where `slitShut` put it back to there), but for the side under the slit, which still goes a little way on in below the other, or the lap showed between the two. `to`: Tie.onLap's, four numbers a point. */
export const slitSat = (rest, to, apart, mid, { laps, slit }) => {
  for (let i = 0; i < rest.length; i += 3) {
    const below = slit - rest[i + 1], o = i / 3 * 4, under = rest[i] < laps; for (let e = 0; e < 3; e++) to[o + e] += apart[i + e]; if (below < 0 || rest[i + 2] < mid) continue; const deep = soft(below / .03) * (1 - soft(Math.abs(rest[i] - laps) / (laps > 0 ? .06 : .09)));
    if (under) to[o] -= apart[i] * (1 - (laps > 0 ? .9 * soft(below / .20) : .85 * soft(below / .14))); to[o + 2] += (under ? -.003 : laps > 0 ? .008 : .022) * deep;
  }
};
