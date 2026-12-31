/*! Open Historia — made worlds: the pools where the Liss lie at noon © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A pool with a soft, lobed rim of white stone; the water glows from its floor. In it dishes like open shells stand in a spiral, each a little higher than the last, and the water runs down from one to the next; over the highest
// a great shell stands with a pearl of light before it. Lilies float between. And `cabana`: a shell to sit under, at the edge of the garden. In metres, a pool for one 15 wide to each side. worlds/liss-city.js puts them up.
import { shell } from "./kitSeven.js";
import { leafy } from "./leaves.js";
import { hash, mix } from "./noise.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), UP = () => [0, 1, 0], WHITE = { white: true };
const PEARL = "#eef1ee", GOLD = "#c79a4a", SOFT = "#ffe2b0", GLOW = "#19d6d0", DEEP = "#173f49", LEAF = blend([[0, "#0c2a2b", 0.8], [0.45, "#1c5350"], [0.8, "#4d837a"], [1, "#a3bfb2"]]), tone = (hex, k) => blend([[0, hex, k], [1, hex, k]])(0);
/** The floor under the water, from the middle (0) to the rim (1). */
const DEPTH = blend([[0, "#0a6f80", 0.34], [0.55, "#12a3a8", 0.30], [0.85, "#4fdcd2", 0.34], [1, "#b8fff2", 0.44]]);

const lagoon = (seed) => (fine) => {
  const n = createNet(), rich = fine > 0.3, near = fine > 0.6, N = less(120, fine, 24), edge = (a) => 14.0 + 0.62 * Math.cos(a * 5 + seed) + 0.28 * Math.cos(a * 3 + seed * 2.1), level = 0.36, on = (a, o, y) => { const r = edge(a) + o; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  const rim = (rows, dye, kind, more = {}) => n.sheet((u, v) => { const [o, y] = rows[Math.round(v * (rows.length - 1))]; return on(-u * TURN, o, y); }, N, rows.length - 1, dye, kind, more);
  rim([[0.85, 0], [0.98, 0.10], [0.98, 0.30], [0.78, 0.50], [0.40, 0.58], [0.05, 0.52], [-0.12, 0.38], [-0.30, 0.06]], PEARL, OF.shell); rim([[1.0, 0.06], [1.01, 0.12]], GLOW, OF.light); if (rich) rim([[0.62, 0.545], [0.52, 0.60], [0.40, 0.595]], GOLD, OF.metal);
  n.sheet((u, v) => { const a = u * TURN, r = edge(a) * v; return [Math.cos(a) * r, 0.06, Math.sin(a) * r]; }, N, less(8, fine, 3), (u, v) => DEPTH(v).map((c) => c * (0.92 + 0.10 * Math.sin(u * 44 + v * 9))), OF.light, { ...WHITE, face: UP }); n.sheet((u, v) => { const a = u * TURN, r = edge(a) * v; return [Math.cos(a) * r, level, Math.sin(a) * r]; }, N, 2, "#9fe9e2", OF.glass, { face: UP, skin: () => [0, 9] });
  // The dishes: lobed like shells, white below, water in them that glows, a lip of gold; where one hangs over the next the water falls.
  const DISH = Array.from({ length: 6 }, (_, k) => { const a = seed * 1.3 + k * 1.02, r = 7.6 - k * 1.05; return { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.62 + k * 0.40, r: 3.15 - k * 0.10, a }; });
  for (const [k, { x, z, y, r, a }] of DISH.entries()) {
    const F = 9, lobed = (c) => r * (1 - 0.07 * (1 - Math.abs(Math.sin(c * F * 0.5)))), S = less(F * 8, fine, 12), dish = (rows, dye, kind, more = {}) => n.sheet((u, v) => { const c = -u * TURN, [q, h] = rows[Math.round(v * (rows.length - 1))], w = lobed(c) * q; return [x + Math.cos(c) * w, y + h, z + Math.sin(c) * w]; }, S, rows.length - 1, dye, kind, more);
    dish([[0.16, -y], [0.18, -0.55], [0.45, -0.34], [0.86, -0.06], [1.0, 0.10], [0.985, 0.15], [0.92, 0.10], [0.80, 0.0]], PEARL, OF.shell); if (rich) dish([[1.005, 0.09], [1.025, 0.13], [1.0, 0.17], [0.975, 0.15]], GOLD, OF.metal); if (rich) dish([[0.90, -0.045], [0.93, -0.020]], GLOW, OF.light);
    n.sheet((u, v) => { const c = u * TURN, w = lobed(c) * 0.93 * v; return [x + Math.cos(c) * w, y + 0.02, z + Math.sin(c) * w]; }, S, less(3, fine, 1), (_, v) => DEPTH(0.35 + v * 0.65), OF.light, { ...WHITE, face: UP }); n.sheet((u, v) => { const c = u * TURN, w = lobed(c) * 0.955 * v; return [x + Math.cos(c) * w, y + 0.09, z + Math.sin(c) * w]; }, S, 1, "#9fe9e2", OF.glass, { face: UP, skin: () => [0, 9] });
    if (rich) { const to = k ? DISH[k - 1] : { x: Math.cos(a) * 12, z: Math.sin(a) * 12, y: level - 0.02 }, b = Math.atan2(to.z - z, to.x - x), foot = k ? to.y + 0.10 : level; for (const [w0, o, h] of [[0.42, 0, 1], [0.30, 0.9, 0.9], [0.26, -0.95, 0.9]]) n.sheet((u, v) => { const c = b + o + (u - 0.5) * w0 * h, w = r * (1.01 + 0.10 * Math.sqrt(v)), low = Math.abs(o) > 0.5 ? level : foot; return [x + Math.cos(c) * w, mix(y + 0.14, low, v), z + Math.sin(c) * w]; }, less(6, fine, 2), less(5, fine, 2), "#dff2f0", OF.glass, { skin: (u) => [u * 1.6 + k, 12] }); }
  }
  // Over the highest a great shell, a pearl in it.
  { const { x, z, y, a } = DISH[5], c = Math.cos(a), s = Math.sin(a), at = (p, q, o) => [x - c * 1.5 + c * o - s * p, y + 0.05 + q, z - s * 1.5 + s * o + c * p]; shell(n, fine, at, 2.7, 5.4, 11, 0); const [px, , pz] = at(0, 0, 1.55), ball = (r, h) => Array.from({ length: 9 }, (_, j) => { const e = (j / 8) * Math.PI; return [h - Math.cos(e) * r, Math.max(0, Math.sin(e)) * r]; }); n.lathe(ball(0.62, y + 0.95), less(24, fine, 8), "#fff0d8", OF.light, { x: px, z: pz, flip: true }); if (rich) n.lathe([[y + 0.10, 0.60], [y + 0.24, 0.50], [y + 0.36, 0.58], [y + 0.42, 0.50]], less(20, fine, 8), GOLD, OF.metal, { x: px, z: pz, flip: true }); }
  // Lilies: round leaves with a cut in them, and flowers with a small light within.
  if (rich) for (let k = 0; k < less(26, fine, 10); k += 1) { const a = hash(k, seed, 1) * TURN, r = 9.9 + 3.0 * hash(k, seed, 2), x = Math.cos(a) * r, z = Math.sin(a) * r; if (DISH.some((d) => Math.hypot(d.x - x, d.z - z) < d.r + 0.7)) continue; const w = 0.34 + 0.34 * hash(k, seed, 3), t = hash(k, seed, 4) * TURN; n.sheet((u, v) => { const c = t + 0.25 + u * (TURN - 0.5); return [x + Math.cos(c) * w * v, level + 0.02 + 0.05 * v ** 4, z + Math.sin(c) * w * v]; }, less(14, fine, 7), 2, (_, v) => LEAF(0.45 + 0.4 * v), OF.leaf, { face: UP, skin: () => [1, 0] });
    if (k % 3 === 0) { for (const [m, len, lean] of [[8, 0.36, 0.9], [6, 0.30, 0.45]]) for (let j = 0; j < m; j += 1) { const b = t + (j / m) * TURN, c = Math.cos(b), s = Math.sin(b); n.sheet((u, v) => { const q = (u - 0.5) * 0.22 * Math.sin(Math.PI * Math.min(1, 0.18 + v * 0.82)), g = len * v * Math.sin(lean), h = len * v * Math.cos(lean) + 0.06 * v * v; return [x + c * g - s * q, level + 0.06 + h, z + s * g + c * q]; }, 2, less(4, fine, 2), (_, v) => tone(["#ffe9d6", "#f4fffb"][k % 2], 0.30 + 0.30 * v), OF.light, WHITE); } n.lathe([[level + 0.06, 0.02], [level + 0.14, 0.09], [level + 0.24, 0.07], [level + 0.27, 0]], 8, SOFT, OF.light, { x, z, flip: true }); } }
  void near; return n.done();
};

/** A shell to sit under: it stands at the back, the seat is put before it by the world. Its foot is at 0, 0, and it opens to -z. */
const cabana = (fine) => {
  const n = createNet(), rich = fine > 0.3; shell(n, fine, (x, y, o) => [x, y + 0.35, -o], 3.7, 5.9, 11, 0, 3.4);
  n.lathe([[0, 1.15], [0.10, 1.15], [0.16, 1.02], [0.46, 0.80], [0.60, 0.52], [0.63, 0]], less(24, fine, 7), PEARL, OF.shell, { flip: true }); if (rich) { n.lathe([[0.10, 1.14], [0.13, 1.19], [0.19, 1.15], [0.20, 1.0]], less(24, fine, 7), GOLD, OF.metal, { flip: true }); n.lathe([[0.02, 1.165], [0.07, 1.168]], less(24, fine, 7), GLOW, OF.light); }
  for (const s of [-1, 1]) { const x = s * 2.9, z = 0.1; n.lathe([[0, 0.52], [0.28, 0.72], [0.46, 0.78], [0.52, 0.72], [0.46, 0.66], [0.42, 0]], less(18, fine, 6), s > 0 ? DEEP : PEARL, OF.shell, { x, z, flip: true }); if (rich) n.lathe([[0.49, 0.77], [0.53, 0.81], [0.57, 0.75], [0.53, 0.71]], less(18, fine, 6), GOLD, OF.metal, { x, z, flip: true }); leafy(n, OF, [x, 0.95, z], 0.82, { many: less(22, fine, 6), size: 0.74 / Math.sqrt(Math.max(0.35, fine)), flat: 1.05, seed: 3 + s, hue: (v) => LEAF(0.2 + v * 0.8), low: -0.3, name: s > 0 ? "frond" : "fine" }); }
  if (rich) for (const [x, y, z, r] of [[-0.55, 4.0, -2.9, 0.20], [0.35, 3.6, -3.1, 0.26]]) { const S = less(10, fine, 5), o = { x, z }; n.bar([x, y + r, z], [x, 5.6, z], 0.012, 0.012, 3, GOLD, OF.metal); n.lathe([[y + r * 1.5, r * 0.1], [y + r * 1.2, r * 0.5], [y + r, r * 0.6]], S, GOLD, OF.metal, o); n.lathe([[y + r, r * 0.56], [y + r * 0.45, r * 0.97], [y - r * 0.15, r], [y - r * 0.7, r * 0.62], [y - r * 0.95, 0]], S, SOFT, OF.light, { ...o, flip: true }); }
  return n.done();
};

export const poolShapes = () => ({ lagoon0: [lagoon(0), [60, 170, 700, 4000], true, 15.6], lagoon1: [lagoon(2.4), [60, 170, 700, 4000], true, 15.6], cabana: [cabana, [40, 120, 500, 2500], true, [[0, 0, 1.3], [-2.9, 0.1, 0.9], [2.9, 0.1, 0.9]]] });
