/*! Open Historia — made worlds: what Ismere is built of, the Liss' town under glass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ribs of its domes, the shell over its door, the covered way, a small bridge, the rail by the water, and the beds its food grows in. All else in it is the capital's: kitCanal.js, kitLiss.js, street/laid.js. Metres.
import { leafy } from "./leaves.js";
import { clamp, hash, mix, step } from "./noise.js";
import { blend, createNet, OF } from "./net.js";
import { GREAT, shellOf, SMALL, WALK, walkAt } from "./shellGlass.js";
import { along, bent, wall } from "./solids.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), UP = () => [0, 1, 0], PEARL = "#efe9dc", GOLD = "#b98a3e", GLOW = "#19d6d0", SOFT = "#ffe2b0", WARM = "#ffc070", STONE = "#c3cbcb";
const LEAF = blend([[0, "#0f2f22", 0.8], [0.45, "#2c6140"], [0.8, "#6f9a5c"], [1, "#b9c98a"]]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };

/** The ribs of a dome, the rings that tie them, a line of light under each rib and the kerb its glass stands in. `stout`: how thick a rib is. */
const ribs = (form, stout) => (fine) => {
  const n = createNet(), dome = shellOf(form), { lobes } = form, nv = less(46, Math.sqrt(fine), 12), sides = fine > 0.5 ? 8 : fine > 0.12 ? 5 : 3, hue = blend([[0, "#cfc4b0"], [0.5, PEARL], [1, "#fbf7ee"]]);
  for (let k = 0; k <= lobes; k += 1) {
    const u = k / lobes, on = (t) => { const [p, up] = dome.at(u, t), a = dome.at(u, Math.min(1, t + 0.004))[0], b = dome.at(u, Math.max(0, t - 0.004))[0], side = unit(cross(up, a.map((c, i) => c - b[i]))); return [p, up, side, stout * mix(0.42, 1, step(0, 0.22, t)) * mix(1, 0.62, t)]; };
    n.sheet((a, t) => { const [p, up, side, w] = on(t), q = a * TURN, x = Math.sign(Math.cos(q)) * Math.abs(Math.cos(q)) ** 0.7 * w * 0.5, y = (Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** 0.7 * 0.8 - 0.25) * w; return p.map((c, i) => c + side[i] * x + up[i] * y); }, sides, nv, (a) => hue(0.5 + 0.5 * Math.sin(a * TURN)), OF.shell);
    if (fine > 0.1) n.sheet((a, t) => { const [p, up, side, w] = on(0.02 + 0.97 * t), x = (a - 0.5) * 0.17 * stout; return p.map((c, i) => c + side[i] * x - up[i] * w * 1.09); }, 1, nv, SOFT, OF.light, { skin: () => [0, 1] });
  }
  const ties = form.r > 60 ? [0.17, 0.25, 0.33, 0.41, 0.50, 0.59, 0.67, 0.75, 0.83] : [0.3, 0.5, 0.7], thick = stout * 0.16;
  if (fine > 0.05) for (const t of ties) n.sheet((u, a) => { const [p, up] = dome.at(u, t), q = dome.at(u, Math.min(1, t + 0.01))[0], long = unit(q.map((c, i) => c - p[i])), b = a * TURN; return p.map((c, i) => c + (long[i] * Math.cos(b) + up[i] * Math.sin(b)) * thick); }, lobes * (fine > 0.5 ? 6 : fine > 0.12 ? 3 : 2), fine > 0.5 ? 5 : 3, GOLD, OF.metal);
  // (The kerb follows the bows of the glass; inside it runs a thin turquoise line.)
  const tall = form.r > 60 ? 0.62 : 0.42, foot = [[-0.42, -0.8], [-0.42, tall], [0.42, tall + 0.02], [0.5, tall * 0.6], [0.5, -0.8]], m = lobes * (fine > 0.3 ? 6 : 3), edge = (u, o) => { const [p, up] = dome.at(u, 1), l = Math.hypot(up[0], up[2]) || 1; return [p[0] + (up[0] / l) * o, p[2] + (up[2] / l) * o]; };
  n.sheet((u, v) => { const s = Math.max(0, Math.min(3, Math.floor(v * 4 - 1e-6))), k = v * 4 - s, [a, b] = [foot[s], foot[s + 1]], [x, z] = edge(u, mix(a[0], b[0], k)); return [x, mix(a[1], b[1], k), z]; }, m, 4, PEARL, OF.shell); if (fine > 0.1) n.sheet((u, v) => { const [x, z] = edge(u, -0.44); return [x, tall - 0.16 + v * 0.05, z]; }, m, 1, GLOW, OF.light); return n.done();
};
const rim = (form) => { const dome = shellOf(form); return bent((t) => { const [p] = dome.at(t, 1); return [p[0], p[2]]; }, form.lobes * 3, 1.1); };

/** The shell over the door, at the hinge of the great dome: a fan of pearl standing upright, a high arch through its foot. It looks both ways; the way goes through it from south to north. */
const DOOR = { half: 3.2, high: 5.4, deep: 4.2 }, archAt = (a) => { const b = Math.PI * (1 - a), c = Math.cos(b); return [Math.sign(c) * Math.abs(c) ** 0.62 * DOOR.half, Math.sin(b) ** 0.72 * DOOR.high]; };
const hinge = (fine) => {
  const n = createNet(), FANS = 13, big = 14.5, hue = blend([[0, "#cbb79a"], [0.35, PEARL], [0.8, "#fbf6ea"], [1, "#e8c9a0"]]), at = (u, v, o) => { const a = Math.PI * (1 - u), k = Math.abs(Math.sin(u * FANS * Math.PI)), [x0, y0] = archAt(u), far = big * (0.93 + 0.07 * k ** 0.7), x1 = Math.cos(a) * far * 0.98, y1 = Math.sin(a) * far, w = v ** 0.9; return [mix(x0, x1, w), Math.max(-0.4, mix(y0, y1, w)), o + (0.35 + 1.15 * v) * (k ** 0.8 - 0.4) * 0.8 * (o < 0 ? -1 : 1) + (o < 0 ? -1 : 1) * 2.1 * v * v]; }, nu = FANS * less(8, Math.sqrt(fine), 2), nv = less(16, Math.sqrt(fine), 4);
  for (const s of [1, -1]) { n.sheet((u, v) => at(u, v, s * DOOR.deep * 0.5), nu, nv, (u, v) => { const g = 0.70 + 0.30 * Math.abs(Math.sin(u * FANS * Math.PI)) ** 0.6; return hue(v).map((c) => c * g); }, OF.shell, { flip: s > 0 }); if (fine > 0.1) for (let k = 1; k < FANS; k += 1) n.sheet((q, v) => { const [x, y, z] = at(k / FANS, 0.06 + v * 0.9, s * DOOR.deep * 0.5); return [x + (q - 0.5) * 0.11, y, z + s * 0.07]; }, 1, 14, SOFT, OF.light); }
  n.sheet((u, v) => { const a = at(u, 1, DOOR.deep * 0.5), b = at(u, 1, -DOOR.deep * 0.5), k = Math.sin(v * Math.PI); return a.map((c, i) => mix(c, b[i], v) * (i < 2 ? 1 + 0.018 * k : 1)); }, nu, 4, GOLD, OF.metal);
  n.sheet((u, v) => { const [x, y] = archAt(u); return [x, y, mix(-DOOR.deep * 0.5 - 0.05, DOOR.deep * 0.5 + 0.05, v)]; }, less(40, fine, 12), 2, PEARL, OF.shell, { flip: true });
  for (const z of [-1, 1]) { n.rope(Array.from({ length: less(30, fine, 10) + 1 }, (_, k, m = less(30, fine, 10)) => { const [x, y] = archAt(k / m); return [x * 1.02, y * 1.015, z * (DOOR.deep * 0.5 + 0.05)]; }), 0.16, 6, GOLD, OF.metal); n.sheet((u, v) => { const [x, y] = archAt(u); return [x * 0.985, y * 0.985, z * (DOOR.deep * 0.5 - 0.5) + (v - 0.5) * 0.12]; }, less(40, fine, 12), 1, GLOW, OF.light); }
  n.sheet((u, v) => [mix(-DOOR.half, DOOR.half, u), 0.02, mix(-DOOR.deep * 0.6, DOOR.deep * 0.6, v)], 1, 1, STONE, OF.paved, { face: UP, flip: true }); return n.done();
};
const BY_DOOR = [-1, 1].flatMap((s) => [wall(s * DOOR.half, -2.6, s * 14, 2.6)]);

/** Eight metres of the covered way: a floor, three thin ribs, a kerb with light in it on both sides. Its glass is in panes.js. */
const walk = (fine) => {
  const n = createNet(), H = WALK.half; n.sheet((u, v) => [mix(-H + 0.3, H - 0.3, u), 0, mix(-4.05, 4.05, v)], 1, 1, STONE, OF.paved, { face: UP, flip: true });
  for (const s of [-1, 1]) { n.block((a, b, c) => [s * mix(H - 0.42, H + 0.22, a), mix(-1.2, 0.46, b), mix(-4.05, 4.05, c)], [0.64, 1.6, 8.1], 0.06, () => [0.86, 0.80, 0.70], OF.shell); n.sheet((u, v) => [s * (H - 0.43), 0.10 + v * 0.05, mix(-4.05, 4.05, u)], 1, 1, GLOW, OF.light, { face: () => [-s, 0, 0] }); }
  for (const z of [-4, 0, 4]) { if (z > 3) continue; n.sheet((a, u) => { const b = a * TURN, [x, y] = walkAt(u, 0.10 * Math.sin(b)); return [x, y + 0.02, z + 0.12 * Math.cos(b)]; }, fine > 0.3 ? 7 : 4, less(26, Math.sqrt(fine), 8), PEARL, OF.shell); if (fine > 0.2) n.sheet((u, v) => { const [x, y] = walkAt(u, -0.12); return [x, y, z + (v - 0.5) * 0.06]; }, 22, 1, SOFT, OF.light); } return n.done();
};
/** A small bridge over the canal, from bank to bank along x, five metres wide. */
export const SPAN = 17, bowed = (x) => 2.5 * Math.cos(Math.min(1, Math.abs(x) / SPAN) * Math.PI * 0.5) ** 1.35;
const bridge = (fine) => {
  const n = createNet(), N = less(36, fine, 10), at = (u) => mix(-SPAN, SPAN, u); n.sheet((u, v) => [at(u), bowed(at(u)) + 0.02, mix(-2.5, 2.5, v)], N, 1, "#b9c2c3", OF.paved, { flip: true }); n.sheet((u, v) => { const x = mix(-11.6, 11.6, u); return [x, bowed(x) - 0.45 - 0.5 * (x / 11.6) ** 2, mix(-2.5, 2.5, v)]; }, N, 1, "#d6d6cc", OF.shell);
  for (const s of [-1, 1]) {
    n.sheet((u, v) => { const x = at(u), y = bowed(x), low = Math.abs(x) < 11.6 ? y - 0.45 - 0.5 * (x / 11.6) ** 2 : -0.6; return [x, mix(Math.min(low, y - 0.05), y + 0.08, v), s * (2.56 + 0.22 * Math.sin(v * Math.PI))]; }, N, less(4, fine, 2), PEARL, OF.shell, { flip: s < 0 }); n.sheet((u, v) => [at(u), bowed(at(u)) - 0.12 + v * 0.05, s * 2.80], N, 1, SOFT, OF.light);
    const top = (u) => { const x = at(u); return [x, bowed(x) + 0.96, s * 2.6]; }; n.sheet((u, v) => { const [x, y, z] = top(u), b = v * TURN; return [x, y + 0.05 * Math.sin(b), z + 0.06 * Math.cos(b)]; }, N, 5, GOLD, OF.metal); n.sheet((u, v) => { const [x, y, z] = top(u); return [x, y - 0.09 + v * 0.03, z - s * 0.03]; }, N, 1, WARM, OF.light);
    if (fine > 0.2) for (let k = 0; k < 23; k += 1) { const x = -SPAN + 0.7 + k * 1.482; for (const q of [-1, 1]) n.rope([[x, bowed(x), s * 2.6], [x + q * 0.42, bowed(x) + 0.6, s * 2.6], [x + q * 0.60, bowed(x + q * 0.6) + 0.94, s * 2.6]], 0.022, 4, PEARL, OF.shell); }
  } return n.done();
};
const SIDES = [-1, 1].flatMap((s) => Array.from({ length: 49 }, (_, k) => { const x = -SPAN + 0.4 + k * 0.69; return [x, s * 2.6, 0.3, bowed(x) - 0.3]; }));
/** Four metres of the low rail by the water, along x: small fans of gold between pearl posts. */
const rail = (fine) => {
  const n = createNet(); for (const x of [-2, 2]) if (x < 0 || fine > 0.05) n.lathe([[0, 0.10], [0.1, 0.07], [0.8, 0.05], [0.92, 0.09], [1.0, 0.10], [1.08, 0.01]], less(9, fine, 4), PEARL, OF.shell, { x: x * 0.999 }); n.bar([-2, 0.93, 0], [2, 0.93, 0], 0.04, 0.04, fine > 0.3 ? 6 : 3, GOLD, OF.metal); n.sheet((u, v) => [mix(-1.95, 1.95, u), 0.87 + v * 0.025, 0.012], 1, 1, WARM, OF.light); n.bar([-2, 0.10, 0], [2, 0.10, 0], 0.03, 0.03, 4, GOLD, OF.metal);
  if (fine > 0.12) for (const x of [-1.33, 0, 1.33]) for (let k = 0; k < 7; k += 1) { const a = (k / 6 - 0.5) * 2.1; n.bar([x, 0.12, 0], [x + Math.sin(a) * 0.62, 0.12 + Math.cos(a) * 0.76, 0], 0.010, 0.014, 3, GOLD, OF.metal); } return n.done();
};
/** Eight metres of the shelf between the walk and the water, along z, the water to the east: two broad steps of pale stone, reeds and round leaves in a trough by the wall, a line of light under the last edge. */
const shelf = (fine) => {
  const n = createNet(), stone = (x0, x1, y0, y1) => n.block((a, b, c) => [mix(x0, x1, a), mix(y0, y1, b), mix(-4, 4, c)], [x1 - x0, y1 - y0, 8], 0.04, () => [0.70, 0.69, 0.64], OF.plain); n.as("stone"); stone(-1.95, -0.4, -1.3, -0.72); stone(-0.4, 1.0, -1.5, -1.05); stone(1.0, 2.15, -2.2, -1.38); n.as(null); n.sheet((u, v) => [2.17, -1.52 + v * 0.05, mix(-4, 4, u)], 1, 1, SOFT, OF.light, { face: () => [1, 0, 0] });
  const reed = blend([[0, "#123c34"], [0.6, "#3f8a6c"], [1, "#a9cfa0"]]), many = less(9, Math.sqrt(fine), 3); for (let k = 0; k < many; k += 1) { const z = -3.7 + (7.4 * (k + 0.5 * hash(k, 1, 7))) / many, r = 0.34 + 0.18 * hash(k, 2, 7); leafy(n, OF, [-1.45 + 0.2 * hash(k, 3, 7), -0.62 + r * 0.7, z], r, { many: less(15, fine, 4), size: 0.46 / Math.sqrt(Math.max(0.3, fine)), flat: 1.2, seed: 60 + k, hue: (v) => reed(0.2 + v * 0.8) }); } return n.done();
};
/** The end of the canal, 29 metres along x: a wall of stone with a lit edge over the water. */
const end = () => { const n = createNet(); n.sheet((u, v) => [mix(-14.6, 14.6, u), mix(-5, 0.06, v), 0], 1, 1, "#8f9a9c", OF.shell, { face: () => [0, 0, 1] }); n.sheet((u, v) => [mix(-14.6, 14.6, u), -0.26 + v * 0.07, 0.03], 1, 1, SOFT, OF.light, { face: () => [0, 0, 1] }); n.block((a, b, c) => [mix(-14.6, 14.6, a), mix(-0.12, 0.16, b), mix(-0.5, 0.16, c)], [29, 0.3, 0.6], 0.04, () => [0.86, 0.80, 0.70], OF.shell); return n.done(); };
/** A bed of what the town eats, ten metres along x, raised to the hip: a long shell of pearl, thick green in it with fruit, and over it a thin line of sun on two stalks. `sort`: 0 round gold fruit, 1 tall blue ears, 2 red leaves. */
const crop = (sort) => (fine) => {
  const n = createNet(), seed = 5 + sort * 7, W = 0.95, half = (u) => W * Math.sin(Math.PI * clamp(u * 0.94 + 0.03)) ** 0.28, side = blend([[0, "#b9a88c"], [0.6, PEARL], [1, "#fffaf0"]]), nu = less(30, fine, 8);
  for (const s of [-1, 1]) n.sheet((u, v) => { const w = half(u), k = 0.05 * Math.abs(Math.sin(u * 15 * Math.PI)); return [mix(-5, 5, u), v * 0.82, s * (w * (0.62 + 0.38 * v ** 0.6) + k * v)]; }, nu * 2, less(5, fine, 2), (_, v) => side(v), OF.shell, { flip: s < 0 }); n.as("gravel"); n.sheet((u, v) => [mix(-4.95, 4.95, u), 0.74, mix(-1, 1, v) * half(u) * 0.97], nu, 2, "#4a3524", OF.plain, { face: UP, flip: true }); n.as(null); for (const s of [-1, 1]) n.rope(Array.from({ length: nu + 1 }, (_, k) => [mix(-5, 5, k / nu), 0.83, s * (half(k / nu) + 0.03)]), 0.035, 4, GOLD, OF.metal);
  const dye = sort === 2 ? blend([[0, "#4a1420", 0.9], [0.5, "#a23a3c"], [1, "#e79a6a"]]) : sort === 1 ? blend([[0, "#143a3c", 0.9], [0.6, "#3f8a84"], [1, "#b8d8bc"]]) : LEAF, many = less(sort === 1 ? 22 : 13, Math.sqrt(fine), 5);
  for (let k = 0; k < many; k += 1) for (const s of sort === 1 ? [-0.5, 0, 0.5] : [-0.36, 0.36]) { const u = (k + 0.5 + 0.3 * (hash(k, s * 4 + 9, seed) - 0.5)) / many, x = mix(-4.6, 4.6, u), z = s * half(u) * 1.1, tall = (sort === 1 ? 0.95 : 0.52) * (0.8 + 0.5 * hash(k, s * 4 + 5, seed)); leafy(n, OF, [x, 0.76 + tall * 0.5, z], tall * 0.62, { many: less(sort === 1 ? 9 : 16, fine, 4), size: (sort === 1 ? 0.55 : 0.42) / Math.sqrt(Math.max(0.3, fine)), flat: sort === 1 ? 1.5 : 0.8, seed: seed * 9 + k * 3 + s * 4 + 9, hue: (v) => dye(0.15 + v * 0.85) });
    if (fine > 0.25 && sort !== 2) for (let q = 0; q < (sort ? 1 : 3); q += 1) { const a = q * 2.3 + k, y = 0.76 + tall * (sort ? 1.25 : 0.5 + 0.3 * hash(k, q, seed)), r = sort ? 0.05 : 0.085, o = sort ? 0 : tall * 0.62; n.lathe(sort ? [[y - 0.16, 0.01], [y - 0.05, r], [y + 0.12, r * 0.7], [y + 0.24, 0.005]] : [[y - r, 0.01], [y - r * 0.5, r * 0.85], [y + r * 0.3, r], [y + r, 0.01]], less(8, fine, 5), sort ? "#6f8fd0" : "#f0a83c", OF.shell, { x: x + Math.cos(a) * o, z: z + Math.sin(a) * o }); } }
  const lamp = (u) => [mix(-4.4, 4.4, u), 2.35 + 0.35 * Math.sin(Math.PI * u), 0]; for (const s of [0, 1]) n.rope([[s ? 4.75 : -4.75, 0.3, 0], [s ? 4.95 : -4.95, 1.5, 0], lamp(s)], 0.035, 5, GOLD, OF.metal); n.rope(Array.from({ length: 11 }, (_, k) => lamp(k / 10)), 0.05, 5, PEARL, OF.shell); n.sheet((u, v) => { const [x, y] = lamp(u); return [x, y - 0.06, (v - 0.5) * 0.09]; }, 12, 1, "#ffe9c4", OF.light, { face: () => [0, -1, 0] }); return n.done();
};
/** Where the watch sits, by the door: a tall narrow shell with an open front (to -z), a seat and a thin eye of light over it. */
const watch = (fine) => {
  const n = createNet(), hue = blend([[0, "#cbb79a"], [0.4, PEARL], [1, "#fbf6ea"]]), at = (u, v, o) => { const a = (u - 0.5) * 2 * mix(2.35, 1.5, v), r = (1.7 + o) * (1 - 0.55 * v ** 2.4) * (1 + 0.05 * Math.abs(Math.sin(u * 9 * Math.PI))); return [Math.sin(a) * r, v * 4.6, Math.cos(a) * r - 0.9 * v ** 3]; }; for (const s of [1, -1]) n.sheet((u, v) => at(u, v, s * 0.07), less(54, fine, 12), less(14, fine, 5), (u, v) => hue(v).map((c) => c * (0.76 + 0.24 * Math.abs(Math.sin(u * 9 * Math.PI)))), OF.shell, { flip: s > 0 });
  for (const u of [0, 1]) n.rope(Array.from({ length: 13 }, (_, k) => at(u, k / 12, 0)), 0.08, 5, GOLD, OF.metal); n.sheet((u, v) => at(u, 0.72 + v * 0.012, -0.12), less(30, fine, 8), 1, WARM, OF.light); n.lathe([[4.35, 0.02], [4.5, 0.22], [4.8, 0.26], [5.05, 0.16], [5.1, 0.01]], less(16, fine, 6), GLOW, OF.lamp, { z: -0.9 + 0.8 }); n.sheet((u, v) => { const a = (u - 0.5) * 2.6, r = mix(1.45, 0.95, v); return [Math.sin(a) * r, 0.48, Math.cos(a) * r]; }, 12, 1, "#8b6847", OF.plain, { face: UP, flip: true }); n.lathe([[0, 1.75], [0.08, 1.75], [0.08, 0.01]], less(28, fine, 8), STONE, OF.plain); return n.done();
};
const FAR = [260, 900, 2600, 30000], NEAR = [40, 140, 700];
export const ismereShapes = () => ({
  bigshell: [ribs(GREAT, 1.15), [420, 1200, 30000], true, rim(GREAT)], smallshell: [ribs(SMALL, 0.42), [90, 320, 1200, 30000], true, rim(SMALL)], hinge: [hinge, FAR, true, BY_DOOR], icewalk: [walk, [70, 260, 1200, 6000], true, [-1, 1].map((s) => along([s * WALK.half, -4], [s * WALK.half, 4], 0.7))],
  bow: [bridge, [70, 240, 900, 4000], true, SIDES], waterrail: [rail, [26, 90, 420], false, [wall(-2, -0.1, 2, 0.1)]], shelf: [shelf, [30, 100, 420, 3000], true, 0], canalend: [end, [3000], false, [wall(-14.6, -0.5, 14.6, 0.16)]], watch: [watch, NEAR, true, bent((t) => { const a = (t - 0.5) * 4.7; return [Math.sin(a) * 1.7, Math.cos(a) * 1.7]; }, 10, 0.3)],
  crop0: [crop(0), [22, 70, 240, 900], true, [wall(-5, -0.95, 5, 0.95)]], crop1: [crop(1), [22, 70, 240, 900], true, [wall(-5, -0.95, 5, 0.95)]], crop2: [crop(2), [22, 70, 240, 900], true, [wall(-5, -0.95, 5, 0.95)]],
});
