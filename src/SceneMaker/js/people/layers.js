// One garment under another: a shirt under a jacket, trousers under a coat, a shirt's tails in the trousers. Where the outer one lies over it, the inner one is kept
// inside it, drawn in a little, and what is well under it is not drawn at all. Pure sums, at rest; which point is under which is worked out once for each pair.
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
/** For each point of the inner garment, the point of the outer one it lies under, how surely (0..1), and how far in from that one's edge (metres). */
export const pairUp = (inner, outer) => {
  const { pos, nor, free, tri } = inner, P = outer.pos, N = outer.nor, R = outer.rims, n = pos.length / 3, grid = new Map(), to = new Int32Array(n).fill(-1), sure = new Float32Array(n), draw = new Float32Array(n), deep = new Float32Array(n);
  for (let j = 0; j < P.length / 3; j++) { if (R[j] < 0) continue; const k = key(c(P[j * 3]), c(P[j * 3 + 1]), c(P[j * 3 + 2])), l = grid.get(k); if (l) l.push(j); else grid.set(k, [j]); }
  const reach = Math.ceil(FAR / CELL); let over = null;
  for (let i = 0; i < n; i++) {
    const apart = (free && free[i >> 3] & (1 << (i & 7))) || (outer.sleeveless && inner.arm?.[i]); const o = i * 3, x = pos[o], y = pos[o + 1], z = pos[o + 2], X = c(x), Y = c(y), Z = c(z); let best = 9, at = -1;
    for (let a = X - reach; a <= X + reach; a++) for (let b = Y - reach; b <= Y + reach; b++) for (let e = Z - reach; e <= Z + reach; e++) for (const j of grid.get(key(a, b, e)) ?? []) {
      const q = j * 3, dx = x - P[q], dy = y - P[q + 1], dz = z - P[q + 2], face = nor[o] * N[q] + nor[o + 1] * N[q + 1] + nor[o + 2] * N[q + 2]; if (face < .1) continue;
      const along = dx * N[q] + dy * N[q + 1] + dz * N[q + 2], side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along)); if (Math.abs(along) > FAR || side > .035) continue; const d = side * 1.6 + Math.abs(along) * .5 + (1 - face) * .01; if (d < best) { best = d; at = j; }
    }
    if (at < 0) continue; const q = at * 3, dx = x - P[q], dy = y - P[q + 1], dz = z - P[q + 2], along = dx * N[q] + dy * N[q + 1] + dz * N[q + 2], side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - along * along));
    to[i] = at; const past = side - Math.max(.010, R[at]); sure[i] = 1 - soft(past / .02); deep[i] = sure[i] > .99 ? Math.max(0, R[at] - side) : 0; if (apart) { if (outer.sleeveless && free && free[i >> 3] & (1 << (i & 7)) && !inner.tie?.[i]) (over ??= []).push(i, at); to[i] = -1; deep[i] = 0; }   // (a sleeve beside a waistcoat, or a collar under a lapel, keeps its place)
    draw[i] = sure[i] * (free && free[i >> 3] & (1 << (i & 7)) ? (inner.tie?.[i] ? 1 : .12) : 1 - .75 * soft((-along - .004) / .008));   // (a collar drawn in as far as the shirt is would sink into the shirt, but a tie goes in under a waistcoat; what already lies well inside needs little, or a cuff sinks into the wrist)
  }
  // in an armpit cloth folds every way: a point with nearly all its neighbours well under is under too
  if (tri && !outer.sleeveless) { const many = new Uint16Array(n), under = new Uint16Array(n), sum = new Float32Array(n); for (let k = 0; k < 6; k++) { many.fill(0); under.fill(0); sum.fill(0); for (let t = 0; t < tri.length; t += 3) for (let e = 0; e < 3; e++) { const a = tri[t + e]; for (const b of [tri[t + (e + 1) % 3], tri[t + (e + 2) % 3]]) { many[a]++; if (deep[b] > .02) { under[a]++; sum[a] += deep[b]; } } } let any = false; for (let i = 0; i < n; i++) if (deep[i] <= .02 && many[i] && under[i] >= many[i] * .55 && !(free && free[i >> 3] & (1 << (i & 7)))) { deep[i] = sum[i] / under[i]; sure[i] = draw[i] = 1; any = true; } if (!any) break; } }
  // a cuff or a hem that looks out from under the outer one keeps its edge: drawn in there, it would pass the strip folded under it, and that would show
  if (inner.rims) for (let i = 0; i < n; i++) if (deep[i] < .02 && inner.rims[i] >= 0) draw[i] *= soft((inner.rims[i] - .016) / .014);
  // the shirt under a tie goes in as far as the tie does, or it would show through it where the two go in under a waistcoat
  const B = inner.behind; if (B && inner.tie) for (let k = 0; k < B.length; k += 4) if (inner.tie[B[k]]) for (let e = 1; e < 4; e++) draw[B[k + e]] = Math.max(draw[B[k + e]], draw[B[k]]);
  return { to, sure, draw, deep, over };
};
/** Moves the inner garment's points (in place) inside the outer one, as both are now, at least `gap` metres under it. */
export const inside = (pair, pos, P, N, gap = .003) => {
  const { to, sure } = pair; let any = false;
  for (let i = 0; i < to.length; i++) { const j = to[i]; if (j < 0) continue; const o = i * 3, q = j * 3, s = (pos[o] - P[q]) * N[q] + (pos[o + 1] - P[q + 1]) * N[q + 1] + (pos[o + 2] - P[q + 2]) * N[q + 2] + gap; if (s <= 0) continue; const k = Math.min(s, .06) * sure[i]; pos[o] -= N[q] * k; pos[o + 1] -= N[q + 1] * k; pos[o + 2] -= N[q + 2] * k; any = true; }
  return any;
};
/** A shirt's collar lies on a waistcoat, not in it: where any of it isn't `gap` metres over it, all the layers of it there come up together, less where the waistcoat ends. */
export const above = (pair, pos, P, N, gap = .004) => {
  const { over, sure } = pair; if (!over) return false; const n = over.length / 2;
  const near = pair.near ??= Array.from({ length: n }, (_, k) => { const o = over[k * 2] * 3, l = []; for (let e = 0; e < n; e++) { const q = over[e * 2] * 3; if ((pos[o] - pos[q]) ** 2 + (pos[o + 1] - pos[q + 1]) ** 2 + (pos[o + 2] - pos[q + 2]) ** 2 < .000225) l.push(e); } return l; });
  const lift = new Float32Array(n); for (let k = 0; k < n; k++) { const o = over[k * 2] * 3, q = over[k * 2 + 1] * 3; lift[k] = Math.min(.03, Math.max(0, gap - (pos[o] - P[q]) * N[q] - (pos[o + 1] - P[q + 1]) * N[q + 1] - (pos[o + 2] - P[q + 2]) * N[q + 2])) * sure[over[k * 2]]; }
  const most = lift.map((_, k) => near[k].reduce((m, e) => Math.max(m, lift[e]), 0));
  for (let k = 0; k < n; k++) { let m = 0, x = 0, y = 0, z = 0; for (const e of near[k]) { const q = over[e * 2 + 1] * 3; m += most[e]; x += N[q]; y += N[q + 1]; z += N[q + 2]; } if (!m) continue; m /= near[k].length * (Math.hypot(x, y, z) || 1); const o = over[k * 2] * 3; pos[o] += x * m; pos[o + 1] += y * m; pos[o + 2] += z * m; }
  return true;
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
/** How much each corner is drawn in (0..1), and which triangles are left out. */
export const hidden = (pair, V, I, well = .030) => {
  const inner = new Float32Array(V.length), gone = new Uint8Array(I.length / 3), { draw, deep } = pair; for (let v = 0; v < V.length; v++) inner[v] = draw[V[v]];
  for (let t = 0; t < I.length; t += 3) gone[t / 3] = Math.min(deep[V[I[t]]], deep[V[I[t + 1]]], deep[V[I[t + 2]]]) > well ? 1 : 0; return { inner, gone };
};
