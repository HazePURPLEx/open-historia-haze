/*! Open Historia — made worlds: the Liss' home world as a model of light, over the basin in the hall of the seven © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The true coasts: the same height of the ground that the ball from space is drawn with (world/homesGl.js, 15: `reef`, with the noise of world/globeGl.js), reckoned here once, as the shape is made. Its land lies on it in layers of gold and white,
// each a little higher than the one below; the shoals round it in turquoise; and each place one can go to (planet/liss.js) stands on it as a point of light. For kitSeven.js. In metres round the middle of the hall.
import { clamp, mix } from "./noise.js";
import { blend, createNet, OF } from "./net.js";
import { PLACES, pointOf } from "./planet/liss.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), GOLD = "#c79a4a", GLOW = "#19d6d0", SOFT = "#ffe2b0";
export const BALL = { y: 10.6, r: 5.1 };

// The noise of the shaders, number for number.
const lot = (x, y, z) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519 | 0); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; }, bend = (f) => f * f * f * (f * (f * 6 - 15) + 10);
const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = bend(x - i), g = bend(y - j), at = (c) => mix(mix(lot(i, j, c), lot(i + 1, j, c), f), mix(lot(i, j + 1, c), lot(i + 1, j + 1, c), f), g); return mix(at(k), at(k + 1), bend(z - k)); };
const sum = (x, y, z, many, used = many) => { let s = 0, a = 0.5, t = 0; for (let n = 0; n < many; n += 1) { s += a * (n < used ? noise(x, y, z) : 0.5); t += a; a *= 0.5; [x, y, z] = [x * 1.6 + y * 1.2 + 7.1, -x * 1.2 + y * 1.6 + 3.3, z * 2.01 + 1.7]; } return s / t; };
const near = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let far = 9, its = null; for (let a = i - 1; a < i + 2; a += 1) for (let b = j - 1; b < j + 2; b += 1) for (let c = k - 1; c < k + 2; c += 1) { const d = (a + lot(a, b, c) - x) ** 2 + (b + lot(a + 71, b + 13, c + 5) - y) ** 2 + (c + lot(a + 17, b + 131, c + 47) - z) ** 2; if (d < far) { far = d; its = [a, b, c]; } } const [a, b, c] = its; return [Math.sqrt(far), lot(a + 311, b + 7, c + 91), lot(a + 382, b + 20, c + 96)]; };
/** How high the ground is at a point of the ball (size 1): under .55 sea, over .578 land. (Without its two finest sizes: at this size they are dust.) */
export const heightAt = ([x, y, z]) => { const [a, b, c] = [0, 9, 17].map((o, n) => [x, y, z][n] + (sum(x * 3 + o, y * 3 + o, z * 3 + o, 4) - 0.5) * 0.5), [d, own, there] = near(a * 3.1, b * 3.1, c * 3.1), ring = there < 0.3 ? 0 : Math.exp(-(((d - 0.2 - 0.16 * own) / 0.055) ** 2)); return sum(a * 2.4 + 5, b * 2.4 + 5, c * 2.4 + 5, 6, 5) * 0.62 + 0.34 * sum(x * 13, y * 13, z * 13, 5, 2) + ring * 0.17 - 0.03; };

/** A ball of even triangles, `n` to an edge of the twenty: { points, tris }. */
const even = (n) => {
  const g = (1 + Math.sqrt(5)) / 2, C = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]], points = [], tris = [], known = new Map();
  const put = (p) => { const l = Math.hypot(...p), q = p.map((v) => v / l), key = q.map((v) => Math.round(v * 1e5)).join(); let k = known.get(key); if (k === undefined) { k = points.push(q) - 1; known.set(key, k); } return k; };
  for (const [a, b, c] of [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]) {
    const at = (i, j) => put([0, 1, 2].map((k) => (C[a][k] * (n - i - j) + C[b][k] * i + C[c][k] * j) / n));
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n - i; j += 1) { tris.push([at(i, j), at(i + 1, j), at(i, j + 1)]); if (i + j < n - 1) tris.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); }
  }
  return { points, tris };
};

// (How it hangs: their city looks to the door, and a little down to who stands below.)
const A = (() => { const [x, , z] = pointOf(PLACES[0]); return Math.atan2(x, z); })() - 0.12, LEAN = 0.30;
const hung = ([x, y, z], r = 1) => { const a = x * Math.cos(A) - z * Math.sin(A), b = z * Math.cos(A) + x * Math.sin(A); return [a * r, (y * Math.cos(LEAN) - b * Math.sin(LEAN)) * r, (b * Math.cos(LEAN) + y * Math.sin(LEAN)) * r]; };
const LAMP = (() => { const v = [-0.45, 0.72, 0.53], l = Math.hypot(...v); return v.map((c) => c / l); })();

/** Layer by layer: from which height on, how far out it lies, its colour below and above, its edge. */
const LAYERS = [[0.505, 0.006, ["#0b6a74", 0.26], ["#1c9c9f", 0.32], ["#2cc3c0", 0.40]], [0.548, 0.012, ["#2a9c98", 0.34], ["#62c9ba", 0.40], ["#8ff0de", 0.50]], [0.568, 0.030, ["#8a5a22", 0.36], ["#c8923f", 0.46], ["#ffcf7a", 0.62]], [0.602, 0.052, ["#b98238", 0.42], ["#e6bd74", 0.52], ["#ffe0a4", 0.66]], [0.640, 0.076, ["#d8bd8c", 0.50], ["#fff2da", 0.62], ["#fff8ea", 0.74]]];
const between = ([lo, k0], [hi, k1]) => blend([[0, lo, k0], [1, hi, k1]]);

export const world = (fine) => {
  const n = createNet(), rich = fine > 0.3, { y: Y, r: R } = BALL, { points, tris } = even(fine > 0.6 ? 36 : fine > 0.3 ? 24 : fine > 0.15 ? 16 : 8), high = points.map(heightAt), up = (p) => [p[0], p[1] + Y, p[2]];
  // How the ground leans at each point, for the light on it.
  const lean = points.map(() => [0, 0, 0]); for (const [a, b, c] of tris) { const [A_, B, C] = [a, b, c].map((k) => points[k].map((v) => v * (1 + Math.max(0.40, high[k]) * 0.62))), u = B.map((v, k) => v - A_[k]), w = C.map((v, k) => v - A_[k]), d = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const k of [a, b, c]) for (let i = 0; i < 3; i += 1) lean[k][i] += d[i]; }
  const lit = lean.map((v) => { const h = hung(v), l = Math.hypot(...h) || 1; return 0.58 + 0.42 * Math.max(-0.4, (h[0] * LAMP[0] + h[1] * LAMP[1] + h[2] * LAMP[2]) / l); }), faces = points.map((p) => hung(p));
  // The sea: deep and dark, paler the shallower.
  const sea = blend([[0, "#03222d", 0.24], [0.45, "#053f4c", 0.27], [0.8, "#086470", 0.28], [1, "#0e8088", 0.30]]); n.mesh(faces.map((p) => up(p.map((v) => v * R))), faces, high.map((h, k) => sea((h - 0.30) / 0.21).map((c) => c * (0.55 + 0.6 * lit[k]))), tris.flat());
  // What lies higher than a layer's height, cut out along that height, and the edge it stands on.
  LAYERS.forEach(([from, out, low, top, rim], L) => {
    if (fine < 0.15 && L !== 2) return; const dye = between(low, top), edge_ = between([rim[0], rim[1] * 0.55], rim), P = [], F = [], H = [], T = [], old = new Map(), cut = new Map(), next = LAYERS[L + 1]?.[0] ?? from + 0.09, below = L ? LAYERS[L - 1][1] : 0, side = new Map();
    const add = (p, l, h) => { F.push(p); P.push(up(p.map((v) => v * R * (1 + out)))); H.push(dye(clamp((h - from) / (next - from))).map((c) => c * (0.35 + 0.75 * l))); return P.length - 1; }, own = (k) => { if (!old.has(k)) old.set(k, add(faces[k], lit[k], high[k])); return old.get(k); };
    const on = (a, b) => { const key = a < b ? a * 1e5 + b : b * 1e5 + a; if (!cut.has(key)) { const t = (from - high[a]) / (high[b] - high[a]), q = faces[a].map((v, i) => mix(v, faces[b][i], t)), l = Math.hypot(...q); cut.set(key, add(q.map((v) => v / l), mix(lit[a], lit[b], t), from)); } return cut.get(key); };
    const wall = (k) => { if (!side.has(k)) { const p = F[k]; side.set(k, P.length); for (const [o, t] of [[out, 1], [below, 0]]) { P.push(up(p.map((v) => v * R * (1 + o)))); F.push(p); H.push(edge_(t)); } } return side.get(k); };
    for (const tri of tris) { const over = tri.map((k) => high[k] >= from), many = over.filter(Boolean).length; if (!many) continue; if (many === 3) { T.push(...tri.map(own)); continue; }
      const s = many === 1 ? over.indexOf(true) : over.indexOf(false), [a, b, c] = [tri[s], tri[(s + 1) % 3], tri[(s + 2) % 3]], p = on(a, b), q = on(a, c); if (many === 1) T.push(own(a), p, q); else { const [b_, c_] = [own(b), own(c)]; T.push(p, b_, c_, p, c_, q); }
      if (rich && L > 1) { const [i, j] = many === 1 ? [wall(q), wall(p)] : [wall(p), wall(q)]; T.push(i, i + 1, j, j, i + 1, j + 1, i, j, i + 1, j, j + 1, i + 1); } }
    n.mesh(P, F, H, T);
  });
  // Hours and breadths, thin as thread, over the sea.
  const at = (lng, lat, r = 1) => hung([Math.cos(lat) * Math.cos(lng) * r, Math.sin(lat) * r, Math.cos(lat) * Math.sin(lng) * r]), S = less(72, fine, 16), dim = blend([[0, GLOW, 0.32], [1, GLOW, 0.32]])(0);
  if (rich) { for (let k = 0; k < 12; k += 1) n.sheet((u, v) => up(at((k / 12) * TURN + ((u - 0.5) * 0.007) / Math.max(0.2, Math.cos((v - 0.5) * 2.8)), (v - 0.5) * 2.8, R * 1.004)), 1, less(30, fine, 10), dim, OF.light); for (const e of [-1, -0.5, 0, 0.5, 1]) n.sheet((u, v) => up(at(u * TURN, e + (v - 0.5) * 0.007, R * 1.004)), S, 1, dim, OF.light); }
  // The places: a bead of light on a thread; their city has the upright ring.
  for (const [k, one] of PLACES.entries()) {
    const d = hung(pointOf(one)), city = k === 0, long = city ? 0.62 : 0.40, foot = up(d.map((v) => v * R * 1.03)), head = up(d.map((v) => v * (R * 1.03 + long))), q = city ? 0.13 : 0.085, wild = one.kind === "wild"; if (rich) n.bar(foot, head, 0.012, 0.012, 3, SOFT, OF.light);
    n.sheet((u, v) => { const a = u * TURN, e = (v - 0.5) * Math.PI; return [head[0] + Math.cos(a) * Math.cos(e) * q, head[1] + Math.sin(e) * q, head[2] + Math.sin(a) * Math.cos(e) * q]; }, less(12, fine, 5), less(7, fine, 4), wild ? "#7ff5e6" : "#fff1cf", OF.light, { flip: true });
    const x = Math.hypot(d[0], d[2]) > 0.05 ? [d[2], 0, -d[0]] : [1, 0, 0], l = Math.hypot(...x), e1 = x.map((v) => v / l), e2 = [d[1] * e1[2] - d[2] * e1[1], d[2] * e1[0] - d[0] * e1[2], d[0] * e1[1] - d[1] * e1[0]], round = (r, w, o, dye) => n.sheet((u, v) => { const a = u * TURN, c = v * TURN, m = r + Math.cos(c) * w; return up([0, 1, 2].map((i) => d[i] * (R * (1 + o) + Math.sin(c) * w) + (e1[i] * Math.cos(a) + e2[i] * Math.sin(a)) * m)); }, less(28, fine, 9), less(5, fine, 3), dye, OF.light, { flip: true });
    if (rich) round(city ? 0.36 : 0.22, 0.014, 0.036, wild ? GLOW : SOFT);
    if (city && rich) n.sheet((u, v) => { const a = u * TURN, c = v * TURN, m = 0.42 + Math.cos(c) * 0.026; return up([0, 1, 2].map((i) => d[i] * (R * 1.03 + long + Math.cos(a) * m) + e1[i] * Math.sin(a) * m + e2[i] * Math.sin(c) * 0.026)); }, less(40, fine, 12), less(6, fine, 3), "#fff8e6", OF.light);
  }
  // Two rings of gold round it, with small lamps on them.
  for (const [r, tilt, w] of [[6.5, 0.42, 0.10], [7.5, -0.26, 0.07]]) { const ring = (u, q, o) => { const a = u * TURN; return [Math.cos(a) * q, Y + Math.sin(a) * q * Math.sin(tilt) + o, Math.sin(a) * q * Math.cos(tilt)]; }; n.sheet((u, v) => { const c = v * TURN; return ring(u, r + Math.cos(c) * w, Math.sin(c) * w); }, less(144, fine, 24), less(8, fine, 3), GOLD, OF.metal, { flip: true }); for (const t of [0.12, 0.47, 0.8]) { const p = ring(t, r, 0), q = w * 2.6; n.lathe(Array.from({ length: 8 }, (_, j) => { const a = (j / 7) * Math.PI; return [p[1] - Math.cos(a) * q, Math.max(0, Math.sin(a)) * q]; }), less(16, fine, 6), SOFT, OF.light, { x: p[0], z: p[2], flip: true }); } }
  return n.done();
};
