// The ears of a face put together (mixed.js): real ones, cut from the head they are of (tools/scene-maker-heads/mixing/ears.py) and sewn onto the shared mesh where its own were. Pure.
// An ear keeps its form; only the skin that came with it, a finger's breadth all round (`far`: 0 on the ear, 1 at its edge), is drawn to the edge it is sewn to. The whole of it takes the colour of the skin there.
import { normals } from "./figure.js";

const BY = 64, TURN = 2 * Math.PI, BEND = .15, UNDER = .025, WIDE = .12;   // (BEND: how far from its edge the skin takes the slope of what it is sewn to; UNDER, WIDE: a hem under the edge, that no light comes through)
const hold = (v) => Math.min(1, Math.max(0, v)), soft = (x) => x * x * (3 - 2 * x);
/** The middle of a ring of places, and which way from it each of them is, seen from the side. */
const round = (P, ring) => { const mid = [0, 0, 0]; let all = 0; for (let j = 0; j < ring.length; j++) { const a = ring[j] * 3, b = ring[(j + 1) % ring.length] * 3, l = Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]); all += l; for (let c = 0; c < 3; c++) mid[c] += l * (P[a + c] + P[b + c]) / 2; } for (let c = 0; c < 3; c++) mid[c] /= all; return mid; };
const way = (mid, y, z) => (Math.atan2(y - mid[1], z - mid[2]) + TURN) % TURN;
/** For a ring: at(way) gives [j, t]: between which two of its places that way goes out, and how far along; the furthest out where it goes through more than once. */
const crossing = (P, ring, mid) => (a) => { const s = Math.sin(a), c = Math.cos(a); let best = null, far = -1; for (let j = 0; j < ring.length; j++) { const p = ring[j] * 3, q = ring[(j + 1) % ring.length] * 3, py = P[p + 1] - mid[1], pz = P[p + 2] - mid[2], qy = P[q + 1] - mid[1], qz = P[q + 2] - mid[2], u = py * c - pz * s, v = qy * c - qz * s; if (u < 0 === v < 0) continue; const t = u / (u - v), out = (py + (qy - py) * t) * s + (pz + (qz - pz) * t) * c; if (out > far) { far = out; best = [j, t]; } } return best ?? [0, 0]; };
/** The parts of the two ears in one ear file. */
const sides = (E) => E.sides ??= (() => { let v = 0, i = 0, r = 0; return E.meta.ears.map(([m, t, n]) => { const s = { from: v, many: m, tri: i, tris: t, ring: Array.from(E.ring.subarray(r, r + n)) }; v += m; i += t; r += n; return s; }); })();

/** What each place of the ears has for neighbours: [where they start, they]. */
const web = (E) => E.web ??= (() => { const n = E.at.length / 3, set = Array.from({ length: n }, () => new Set()); for (let t = 0; t < E.I.length; t += 3) { const [a, b, c] = [0, 1, 2].map((k) => E.place[E.I[t + k]]); set[a].add(b).add(c); set[b].add(a).add(c); set[c].add(a).add(b); } const from = new Uint32Array(n + 1), to = []; set.forEach((s, i) => { for (const j of s) if (j !== i) to.push(j); from[i + 1] = to.length; }); return [from, Uint32Array.from(to)]; })();
/** `v` (three numbers to a place) spread evenly over the places where `free` is set, from those round them. */
const spread = (E, v, free, times) => { const [from, to] = web(E), at = []; free.forEach((f, p) => { if (f && from[p + 1] > from[p]) at.push(p); }); for (let i = 0; i < times; i++) for (let q = 0; q < at.length; q++) { const p = at[i & 1 ? at.length - 1 - q : q], a = from[p], b = from[p + 1]; for (let c = 0; c < 3; c++) { let sum = 0; for (let j = a; j < b; j++) sum += v[to[j] * 3 + c]; v[p * 3 + c] = sum / (b - a); } } return v; };
/** Another's ears, laid where this head's own were: turned and sized so that the edge of the skin that came with each lies as the edge there does (`P`: its places). So they are as large, and stand at the slant, as this head's ears are. */
const fitted = (E, H, P) => {
  const frame = (P, ring, m) => { const n = [0, 0, 0]; for (let j = 0; j < ring.length; j++) { const p = ring[j] * 3, q = ring[(j + 1) % ring.length] * 3, u = m.map((v, c) => P[p + c] - v), v = m.map((w, c) => P[q + c] - w); for (let c = 0; c < 3; c++) n[c] += (u[(c + 1) % 3] * v[(c + 2) % 3] - u[(c + 2) % 3] * v[(c + 1) % 3]) / 2; } const area = Math.hypot(...n), x = n.map((v) => v / area), up = [-x[1] * x[0], 1 - x[1] * x[1], -x[1] * x[2]], l = Math.hypot(...up), y = up.map((v) => v / l); return { area, axes: [x, y, [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]] }; };
  const at = new Float32Array(E.at.length), nor = new Int8Array(E.nor.length); let r = 0;
  sides(E).forEach((s, side) => {
    const ring = Array.from(H.ring.subarray(r, r + H.meta.rings[side])); r += ring.length; const its = round(E.at, s.ring), mid = round(P, ring), a = frame(E.at, s.ring, its), b = frame(P, ring, mid), by = Math.sqrt(b.area / a.area), R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => a.axes.reduce((sum, x, k) => sum + b.axes[k][i] * x[j], 0))), turned = (v) => R.map((w) => w[0] * v[0] + w[1] * v[1] + w[2] * v[2]);
    for (let i = s.from; i < s.from + s.many; i++) { const o = E.place[i] * 3; at.set(turned(its.map((v, c) => E.at[o + c] - v)).map((v, c) => v * by + mid[c]), o); nor.set(turned([E.nor[i * 3], E.nor[i * 3 + 1], E.nor[i * 3 + 2]]).map((v) => Math.max(-127, Math.min(127, Math.round(v)))), i * 3); }
  });
  return { ...E, at, nor, was: undefined };
};
/** `data`: a head as mixShape gives it; `S`: the shared mesh; `H`: where the ears go on it (shared.<who>.ears.bin); `E`: the ears (<head>.ears.bin); `own`: they are this head's own, and stay as they are on it. Gives the same head with these ears, and `ears`: what `earsOn` needs for the pictures. `skull`: the head as it was, for hair and hats: they lie on it as if its ears were as small as anybody's (`far`: which of the corners after those are ear, 0, and not the skin round it). */
export const withEars = (S, H, data, E, own = false) => {
  const m = S.place.length, corner = S.corner ??= (() => { const c = new Int32Array(S.at.length / 3).fill(-1); S.I.forEach((i, t) => { if (!(H.gone[(t / 3 | 0) >> 3] >> ((t / 3 | 0) & 7) & 1)) c[S.place[i]] = i; }); return c; })();
  const P = new Float32Array(S.at.length); for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) P[S.place[i] * 3 + c] = data.pos[i * 3 + c];
  if (!own) E = fitted(E, H, P);
  const n = E.at.length / 3, at = Float32Array.from(E.at), turn = new Float32Array(n * 3), tri = E.tri ??= Uint32Array.from(E.I, (i) => E.place[i]), far = new Float32Array(n), was = E.was ??= normals(E.at, tri, new Float32Array(n * 3)); E.place.forEach((p, i) => { far[p] = E.far[i] / 255; });
  const off = new Float32Array(n * 3), free = new Uint8Array(n), hem = { pos: [], nor: [], uv: [], I: [] }, all = m + E.place.length, sewn = []; let r = 0;
  sides(E).forEach((s, side) => {
    const ring = Array.from(H.ring.subarray(r, r + H.meta.rings[side])); r += ring.length; const mid = round(P, ring), its = round(E.at, s.ring), out = crossing(P, ring, mid), SKIN = E.meta.skin;
    // where on the edge each way goes to, and how far the edge of the skin has to be drawn for it, in BY ways
    const to = Array.from({ length: BY * 4 }, (_, i) => { const [j, t] = out(i / BY / 4 * TURN), a = ring[j], b = ring[(j + 1) % ring.length]; return { at: [0, 1, 2].map((c) => P[a * 3 + c] * (1 - t) + P[b * 3 + c] * t), nor: [0, 1, 2].map((c) => data.nor[corner[a] * 3 + c] * (1 - t) + data.nor[corner[b] * 3 + c] * t), uv: [corner[a], corner[b], t] }; });
    const edge = crossing(E.at, s.ring, its), draw = to.map((q, i) => { const [j, t] = edge(i / BY / 4 * TURN), a = s.ring[j] * 3, b = s.ring[(j + 1) % s.ring.length] * 3; return q.at.map((v, c) => v - E.at[a + c] * (1 - t) - E.at[b + c] * t); }), near = (l, a, c) => { const x = a / TURN * l.length, i = x | 0, f = x - i; return l[i % l.length][c] * (1 - f) + l[(i + 1) % l.length][c] * f; };
    const mine = new Set(); for (let i = s.from; i < s.from + s.many; i++) mine.add(E.place[i]); const nors = to.map((q) => q.nor), ats = to.map((q) => q.at), onEdge = new Set(s.ring);
    for (const p of mine) { const o = p * 3, a = way(its, E.at[o + 1], E.at[o + 2]), k = soft(far[p]); for (let c = 0; c < 3; c++) { off[o + c] = onEdge.has(p) ? near(ats, a, c) - E.at[o + c] : near(draw, a, c) * k; turn[o + c] = near(nors, a, c) / 127; } free[p] = far[p] && !onEdge.has(p) ? 1 : 0; }
    sewn.push({ side, to, its, mine, mid });
    // the skin between the ear and that edge goes with both, evenly; close to the edge it goes on as the skin of the head does there
    const its_ = free.map((f, p) => f && mine.has(p) ? 1 : 0), L = to.length; spread(E, off, its_, 60);
    for (const p of mine) for (let c = 0; c < 3; c++) at[p * 3 + c] = E.at[p * 3 + c] + off[p * 3 + c]; if (!own) spread(E, at, its_, 40);
    for (const p of mine) { const o = p * 3; if (!free[p]) continue; const away = (1 - far[p]) * SKIN, k = soft(hold(1 - away / (own ? BEND : 2 * BEND))); if (!k) continue; const j = Math.round(way(mid, at[o + 1], at[o + 2]) / TURN * L) % L, on = ats[j], N = nors[j], up = [0, 1, 2].reduce((sum, c) => sum + (at[o + c] - on[c]) * N[c], 0) / (N[0] ** 2 + N[1] ** 2 + N[2] ** 2); for (let c = 0; c < 3; c++) at[o + c] -= up * N[c] * k; }
    // the hem: a little further out than the edge, and under the skin there
    const first = new Map(); for (let i = s.from; i < s.from + s.many; i++) { const p = E.place[i]; if (onEdge.has(p) && !first.has(p)) first.set(p, i); }
    const start = all + hem.pos.length / 3; s.ring.forEach((p) => { const o = p * 3, i = first.get(p), y = at[o + 1] - mid[1], z = at[o + 2] - mid[2], l = Math.hypot(y, z) || 1, N = [0, 1, 2].map((c) => turn[o + c]), d = [0, y / l, z / l], on = d[1] * N[1] + d[2] * N[2]; for (const h of [0, 1]) { hem.pos.push(...[0, 1, 2].map((c) => at[o + c] + h * ((d[c] - on * N[c]) * WIDE - N[c] * UNDER))); hem.nor.push(...N.map((v) => Math.round(v * 127))); hem.uv.push(i); } });
    for (let j = 0; j < s.ring.length; j++) { const a = start + j * 2, b = start + (j + 1) % s.ring.length * 2; hem.I.push(a, a + 1, b, b, a + 1, b + 1, a, b, a + 1, b, b + 1, a + 1); }
  });
  const now = normals(at, tri, new Float32Array(n * 3)), k = E.place.length, more = hem.pos.length / 3, pos = new Float32Array((all + more) * 3), nor = new Int8Array((all + more) * 3), uv = new Uint16Array((all + more) * 2), dark = new Uint8Array(all + more), { tile: W, size, room } = H.meta;
  pos.set(data.pos); nor.set(data.nor); uv.set(data.uv); if (data.dark) dark.set(data.dark); const spot = E.spot = new Float32Array(k * 2);
  sides(E).forEach((s, side) => { for (let i = s.from; i < s.from + s.many; i++) { const o = E.place[i] * 3, w = soft(E.far[i] / 255) ** 2, N = [0, 1, 2].map((c) => (E.nor[i * 3 + c] / 127 + now[o + c] - was[o + c]) * (1 - w) + turn[o + c] * w), l = Math.hypot(...N) || 1, x = E.uv[i * 2] / 65535 * W, y = E.uv[i * 2 + 1] / 65535 * W * 2, low = y >= W ? 1 : 0, [X, Y] = room[side * 2 + low]; for (let c = 0; c < 3; c++) { pos[(m + i) * 3 + c] = at[o + c]; nor[(m + i) * 3 + c] = Math.round(N[c] / l * 127); } uv[(m + i) * 2] = Math.round((x + X) / size * 65535); uv[(m + i) * 2 + 1] = Math.round((y - low * W + Y) / size * 65535); dark[m + i] = E.dark[i]; spot[i * 2] = x + side * W; spot[i * 2 + 1] = y; } });
  pos.set(hem.pos, all * 3); nor.set(hem.nor, all * 3); hem.uv.forEach((i, j) => { uv[(all + j) * 2] = uv[(m + i) * 2]; uv[(all + j) * 2 + 1] = uv[(m + i) * 2 + 1]; });
  const kept = []; for (let t = 0; t < S.I.length; t += 3) if (!(H.gone[(t / 3) >> 3] >> ((t / 3) & 7) & 1)) kept.push(S.I[t], S.I[t + 1], S.I[t + 2]);
  const I = new Uint32Array(kept.length + E.I.length + hem.I.length); I.set(kept); for (let t = 0; t < E.I.length; t++) I[kept.length + t] = E.I[t] + m; I.set(hem.I, kept.length + E.I.length);
  return { data: { ...data, pos, nor, uv, dark, I, skull: { I: S.I, many: m, far: E.far } }, ears: { E, sewn, uv: S.uv, H } };
};

const LIN = Float32Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2), back = (l) => Math.round(255 * hold(l) ** (1 / 2.2));
/** Their pictures (`colour`, `slopes`: ImageData of <head>.ears-c and -n) put into those of the face, `base`, where these have nothing. `by`: her colours in the skin they go on (`toned` in mixed.js). */
export const earsOn = ({ E, sewn, uv, H }, base, { colour, slopes }, by) => {
  const size = base.colour.width, { tile: W, room } = H.meta, wide = colour.width, high = colour.height, C = base.colour.data, its = colour.data, gain = new Float32Array(wide * high * 3), at = (d, w, x, y) => { const o = (Math.min(w - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)))) * 4; return [d[o], d[o + 1], d[o + 2]]; }, more = new Float32Array(E.at.length);
  for (const { side, to, its: mid, mine } of sewn) {
    // at each way out: how much lighter the face is there than the skin that came with the ear
    const s = sides(E)[side], sum = new Float32Array(to.length * 3), many = new Float32Array(to.length), first = new Map(); for (let i = s.from; i < s.from + s.many; i++) if (!first.has(E.place[i])) first.set(E.place[i], i);
    const there = to.map(({ uv: [a, b, t] }) => { const p = [a, b].map((i) => at(C, size, uv[i * 2] / 65535 * size - .5, uv[i * 2 + 1] / 65535 * size - .5).map((v) => LIN[v])); return p[0].map((v, c) => v * (1 - t) + p[1][c] * t); });
    for (const p of s.ring) { const i = first.get(p), here = at(its, wide, E.spot[i * 2] - .5, E.spot[i * 2 + 1] - .5), j = Math.floor(way(mid, E.at[p * 3 + 1], E.at[p * 3 + 2]) / TURN * to.length) % to.length; for (let c = 0; c < 3; c++) sum[j * 3 + c] += Math.log((there[j][c] + .004) / (by[c][here[c]] + .004)); many[j]++; }
    const L = to.length, even = Array.from({ length: L }, (_, j) => { let n = 0; const v = [0, 0, 0]; for (let e = -14; e <= 14; e++) { const q = (j + e + L) % L, w = many[q] * Math.exp(-((e / 6) ** 2)); n += w; for (let c = 0; c < 3; c++) if (many[q]) v[c] += sum[q * 3 + c] / many[q] * w; } return n ? v.map((x) => x / n) : v; });
    // that at the edge, and evenly from there over the whole ear: it is lit and coloured as the skin that it grows out of
    const mean = [0, 1, 2].map((c) => even.reduce((sum, v) => sum + v[c], 0) / L), edge = new Set(s.ring), free = new Uint8Array(E.at.length / 3); for (const p of mine) { const a = way(mid, E.at[p * 3 + 1], E.at[p * 3 + 2]) / TURN * L, i = a | 0, f = a - i, on = edge.has(p); free[p] = on ? 0 : 1; for (let c = 0; c < 3; c++) more[p * 3 + c] = on ? even[i % L][c] * (1 - f) + even[(i + 1) % L][c] * f : mean[c]; }
    spread(E, more, free, 60);
  }
  // that, over every triangle of their picture (a little past its edges)
  for (let t = 0; t < E.I.length; t += 3) { const [a, b, c] = [E.I[t], E.I[t + 1], E.I[t + 2]], [ax, ay, bx, by_, cx, cy] = [a, b, c].flatMap((i) => [E.spot[i * 2] - .5, E.spot[i * 2 + 1] - .5]), D = (by_ - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(D) < 1e-6) continue; const g = [a, b, c].map((i) => E.place[i] * 3); if (!g.some((q) => more[q] || more[q + 1] || more[q + 2])) continue;
    for (let y = Math.max(0, Math.floor(Math.min(ay, by_, cy)) - 1); y <= Math.min(high - 1, Math.max(ay, by_, cy) + 2); y++) for (let x = Math.max(0, Math.floor(Math.min(ax, bx, cx)) - 1); x <= Math.min(wide - 1, Math.max(ax, bx, cx) + 2); x++) { let u = ((by_ - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, v = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D; const w = 1 - u - v, o = (y * wide + x) * 3, inside = u >= 0 && v >= 0 && w >= 0; if (!inside && gain[o] + gain[o + 1] + gain[o + 2]) continue; u = hold(u); v = hold(v); const q = hold(1 - u - v), l = u + v + q; for (let k = 0; k < 3; k++) gain[o + k] = (more[g[0] + k] * u + more[g[1] + k] * v + more[g[2] + k] * q) / l; } }
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) { const side = x >= W ? 1 : 0, low = y >= W ? 1 : 0, [X, Y] = room[side * 2 + low], o = (y * wide + x) * 4, q = ((y - low * W + Y) * size + x - side * W + X) * 4; for (let c = 0; c < 3; c++) { C[q + c] = back(by[c][its[o + c]] * Math.exp(gain[(y * wide + x) * 3 + c])); base.slopes.data[q + c] = slopes.data[o + c]; } }
};
