/*! Open Historia — made worlds: homes to buy, as one sees them from far off, and what of them is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Near by a home is drawn all of it, shaped and lit beforehand (inside/insides.js `homes`); so the first net of each shape here is empty, and the next takes over where that one ends (box.near in scripts/space-age/made-worlds/inside/homes.py).
// Metres, the way in at -z; x runs the other way than in homes.py.
import { createNet, OF } from "./net.js";
import { along, bent, wall } from "./solids.js";

const less = (many, fine, least) => Math.max(least, Math.round(many * Math.sqrt(fine))), both = (rows) => rows.flatMap((one) => [one, Array.isArray(one) ? [-one[0], ...one.slice(1)] : { ...one, x: -one.x, turn: -(one.turn || 0) }]);
/** What cottages.py and homes.py have, x the other way round. */
export const turned = (rows) => rows.map((one) => (Array.isArray(one) ? [-one[0], ...one.slice(1)] : { ...one, x: -one.x, turn: -(one.turn || 0) }));
const PEARL = "#f4efe4", GOLD = "#d9b56a", GLOW = "#8ff4ee", WARM = "#ffcf8f";
/** How far one sees all of a home: as insides.js has it. */
export const HOME_NEAR = 150;
const nothing = () => createNet().bar([0, -3, 0], [0, -3.1, 0], 0.01, 0.01, 3, PEARL).done();
/** Only from far off: `make` for what comes after it. */
const later = (make) => (fine) => (fine > 0.99 ? nothing() : make(fine));

/** The house with the bent roof: its shell, the lit glass at both ends, light along the rims. */
const W = 5.2, SPRING = 2.35, HIGH = 5.15, bow = (u, o) => { const a = Math.PI * (1 - Math.max(0, Math.min(1, (u - 0.14) / 0.72))), c = Math.cos(a), x = Math.sign(c) * Math.abs(c) ** 0.74 * (W + o); return u < 0.14 ? [x, (SPRING * u) / 0.14] : u > 0.86 ? [x, (SPRING * (1 - u)) / 0.14] : [x, SPRING + (HIGH + o - SPRING) * Math.max(0, Math.sin(a)) ** 0.86]; };
const lip = (u, e) => { const k = Math.max(0, Math.min(1, (bow(u, 0)[1] - 0.4) / (HIGH - 0.4))) ** 1.5; return e < 0 ? -6.95 - 1.75 * k : 7.15 + 2.1 * k; };
const shore = (fine) => {
  const n = createNet(), M = less(24, fine, 8); n.sheet((u, v) => { const [x, y] = bow(u, 0.45); return [x, y, lip(u, -1) + (lip(u, 1) - lip(u, -1)) * v]; }, M, 1, PEARL, OF.shell, { face: (u) => { const a = Math.PI * (1 - u); return [Math.cos(a), Math.sin(a), 0]; } });
  for (const e of [-1, 1]) {
    n.sheet((u, v) => { const [x, y] = bow(u, 0.45 * v); return [x, y, lip(u, e)]; }, M, 1, PEARL, OF.shell, { face: () => [0, 0, e] }); n.sheet((u, v) => { const [x, y] = bow(u, -0.12 + 0.1 * v); return [x, y, lip(u, e) + e * 0.02]; }, M, 1, GLOW, OF.light, { face: () => [0, 0, e] }); n.sheet((u, v) => { const [x, y] = bow(u, -0.02); return [x * v, y * v, e < 0 ? -6.2 : 6.4]; }, M, 1, WARM, OF.lamp, { face: () => [0, 0, e] });
    n.sheet((u, v) => { const [x, y] = bow(u, -0.02); return [x, y, (e < 0 ? -6.2 : 6.4) + (lip(u, e) - (e < 0 ? -6.2 : 6.4)) * v]; }, M, 1, "#e6d5b4", OF.shell, { face: (u) => { const a = Math.PI * (1 - u); return [-Math.cos(a), -Math.sin(a), 0]; } }); n.bar([-5.1, 3.02, e < 0 ? -6.24 : 6.44], [5.1, 3.02, e < 0 ? -6.24 : 6.44], 0.1, 0.1, 4, GOLD, OF.metal);
  }
  return n.done();
};
const lounger = (x, z, a) => along([x - Math.sin(a), z - Math.cos(a)], [x + Math.sin(a), z + Math.cos(a)], 0.76), seat = (x, z) => [x, z, 0.42];
const SHORE = [
  // Its walls, the glass at both ends beside the open doors, the long beds outside, the two by the way in.
  ...both([wall(5.2, -6.95, 5.65, 7.15), wall(1.3, -6.3, 5.2, -6.1), wall(2.66, 6.3, 5.2, 6.5), wall(5.85, -6.9, 6.8, 7.1), along([2.4, -7.35], [4.6, -7.6], 0.72)]),
  // As homes.py has them: kitchen and its island, the round table, the screen, the bed, the bath, sofa and seats, plants; then what stands behind the house.
  ...turned([wall(-5.2, -5.7, -4.52, -1.74), wall(-2.56, -4.92, -1.54, -2.52), ...[-4.35, -3.72, -3.09].map((z) => [-1.12, z, 0.2]), [2.75, -3.85, 0.82], ...[0, 1, 2, 3].map((n) => { const a = (n * Math.PI) / 2 + 0.78; return seat(2.75 + Math.cos(a) * 1.22, -3.85 + Math.sin(a) * 1.22); }), along([5.2, -1.42], [3.2, -1.7], 0.2), along([3.2, -1.7], [2.43, -0.68], 0.2), wall(2.95, -0.24, 5.2, 1.8), [4.72, -0.64, 0.27], [4.72, 2.2, 0.27], wall(2.14, -0.02, 2.56, 1.58), [3.55, 4.55, 1.1], [2.02, 5.35, 0.28],
    ...bent((t) => { const a = (0.5 - t) * 1.6; return [-2.75 - Math.sin(a) * 2, 2.6 - Math.cos(a) * 2]; }, 6, 0.86), [-2.7, 3.1, 0.62], seat(-4.2, 4.3), seat(-1.4, 4.35), ...[[4.62, -5.55], [4.65, -2.15], [4.75, 3.05], [4.78, 5.85], [-4.7, 5.75], [-4.7, 4.85], [-4.72, 1.0]].map(([x, z]) => [x, z, 0.28]), lounger(-5.6, 11.4, -0.42), lounger(5.6, 11.4, 0.42), [5.0, 9.6, 0.31], [-5.0, 9.4, 0.47]]),
];
/** The villa under the shell: eleven parts that rise from a hinge at the back and lean out over the terrace. (homes.py `fan`, `front`.) */
const PARTS = 11, fan = (a, t, o = 0) => { const b = (a - 0.5) * Math.PI, s = Math.sin(b), c = Math.max(0, Math.cos(b)), h = 0.02 + 8.7 * c ** 0.92, p = [0, 1, 2].map((k) => (1 - t) ** 2 * [0, 0, 8.6][k] + 2 * t * (1 - t) * [8.4 * s, h * 1.07, 9.4 - 1.2 * s * s][k] + t * t * [9.6 * s, h, 3 - 10.2 * c][k]), d = [p[0], p[1] - 1.2, p[2] - 1.5], l = Math.hypot(...d) || 1; return p.map((v, k) => v + (o * d[k]) / l); };
const villa = (fine) => {
  const n = createNet(), each = fine > 0.2 ? 5 : 3, M = PARTS * each, swell = (a) => Math.abs(Math.sin(a * PARTS * Math.PI)) ** 0.62, rim = (a) => 1 + 0.055 * swell(a), out = (k) => (u, v) => { const p = fan(u, v), d = [p[0], p[1] - 1.2, p[2] - 1.5], l = Math.hypot(...d) || 1; return d.map((q) => (k * q) / l); };
  n.sheet((u, v) => fan(u, v * rim(u), 0.1 + 0.26 * swell(u)), M, less(12, fine, 5), PEARL, OF.shell, { face: out(1) }); n.sheet((u, v) => fan(u, 0.05 + v * 0.95 * rim(u), -0.16), M, less(10, fine, 4), "#6e6046", OF.lamp, { face: out(-1), flip: true }); n.sheet((u, v) => fan(u, rim(u) - 0.02 * v, -0.18), M, 1, GLOW, OF.light, { face: () => [0, 0, -1] });
  if (fine > 0.2) for (let k = 1; k < PARTS; k += 1) n.sheet((u, v) => fan(k / PARTS + (u - 0.5) * 0.006, 0.12 + 0.86 * v, 0.16), 1, 10, GOLD, OF.metal, { face: out(1) }); n.lathe([[0, 1.8], [0.75, 1.55], [1.15, 1.05], [1.4, 0]], less(20, fine, 7), PEARL, OF.shell, { z: 9 });
  const pool = (u, r, y) => { const a = 1.4 - 1.1 * u; return [Math.sin(a) * r, y, -Math.cos(a) * r]; }; n.sheet((u, v) => pool(u, 10.9 + 3.8 * v, 0.34), less(16, fine, 5), 1, "#35c2bd", OF.glass, { face: () => [0, 1, 0], skin: () => [0, 9] }); n.sheet((u, v) => pool(u, 10.6, 0.36 * v), less(16, fine, 5), 1, PEARL, OF.shell, { face: () => [0, 0, 1] });
  return n.done();
};
const foot = (e, from, to, many, off = 0) => bent((t) => { const p = fan(0.5 + e * 0.5, from + (to - from) * t); return [p[0] + e * off, p[2]]; }, many, 0.5), panes = (from, to, many) => bent((t) => { const s = ((from + (to - from) * t) * Math.PI) / 2; return [9.15 * Math.sin(s), 3.2 - 5.6 * Math.cos(s)]; }, many, 0.2), chairs = (x, z, r, many, from) => Array.from({ length: many }, (_, n) => { const a = (n * Math.PI * 2) / many + from; return seat(x + Math.cos(a) * r, z + Math.sin(a) * r); }), ring = (r, a0, a1, many, thick) => bent((t) => { const a = a0 + (a1 - a0) * t; return [Math.sin(a) * r, -Math.cos(a) * r]; }, many, thick);
const VILLA = [
  ...[-1, 1].flatMap((e) => [...foot(e, 0.05, 1.03, 14), ...bent((t) => { const p = fan(0.5 + e * 0.5, 0.3 + 0.67 * t); return [p[0] + e * 0.95, p[2] + 0.55]; }, 6, 0.98)]), [0, 9, 1.8], ...both([...panes(0.107, 1.0, 12), ...bent((t) => [8.6 - 2.4 * t, 0.15 - 2.6 * t], 5, 0.8), ...bent((t) => [9.7 + 0.15 * t, 2.7 - 2.3 * t], 5, 0.62), ...bent((t) => [2.2 + 5.2 * t, 8.15 - 2.6 * t * t], 7, 0.5)]),
  ...turned([...ring(12.8, -1.44, -0.26, 14, 4.7), ...bent((t) => { const a = (0.5 - t) * 1.72; return [Math.sin(a) * 2.5, 2.95 + Math.cos(a) * 2.5 + 0.0]; }, 7, 0.9), [0, 2.7, 0.72], seat(-1.75, 1.75), seat(1.75, 1.75), along([-5.3, 5.1], [-5.3 + 2.1 * Math.sin(0.35), 5.1 - 2.1 * Math.cos(0.35)], 2.0), [-6.65, 3.9, 0.27], [-3.85, 5.0, 0.27], [-5.0, 0.45, 1.1], [-3.45, -0.45, 0.28], along([5.55 - 1.7 * Math.cos(0.62) - 0.3 * Math.sin(0.62), 5.05 + 1.7 * Math.sin(0.62) - 0.3 * Math.cos(0.62)], [5.55 + 1.7 * Math.cos(0.62) - 0.3 * Math.sin(0.62), 5.05 - 1.7 * Math.sin(0.62) - 0.3 * Math.cos(0.62)], 0.86), [4.6, 2.9, 0.9], ...[2.3, 3.14, 3.98, 4.8].map((a) => [4.6 + Math.sin(a) * 1.28, 2.9 + Math.cos(a) * 1.28, 0.2]), ...[[7.7, 2.3], [2.6, 6.9], [-2.5, 6.8], [-7.7, 2.2], [3.1, -0.95]].map(([x, z]) => [x, z, 0.28]), [5.45, -0.15, 0.48], [6.3, 0.55, 0.16], [4.98, -0.98, 0.22], [4.35, 0.28, 0.27], [5.7, -5.0, 0.95], ...chairs(5.7, -5.0, 1.35, 5, 0.3), lounger(-2.6, -8.6, 0.45), lounger(-0.6, -9.6, 0.15), [-1.65, -8.6, 0.3]]),
];
/** The round house with the planted balconies: four storeys, white bands round each. (homes.py `oval`, `corners`, `balcony`.) */
const LEVELS = [3.5, 6.75, 10, 13.25], SIDES = 14, oval = (a, wide, deep) => { const c = Math.cos(a), s = Math.sin(a); return [Math.sign(s) * Math.abs(s) ** 0.82 * wide, 3 - Math.sign(c) * Math.abs(c) ** 0.82 * deep]; }, balcony = (a, n, o = 0) => { const k = 1 + 0.035 * Math.cos(a * 5 + n * 1.9); return oval(a, (12.6 + o) * k, (8.5 + o) * k); };
const flats = (fine) => {
  const n = createNet(), M = less(48, fine, 12), T = Math.PI * 2, out = (a) => { const [x, z] = oval(a, 1, 1), l = Math.hypot(x, z - 3) || 1; return [x / l, 0, (z - 3) / l]; };
  n.sheet((u, v) => { const [x, z] = oval(u * T, 10.6, 6.5); return [x, v * 13.2, z]; }, M, 1, "#d9cfbd", OF.shell, { face: (u) => out(u * T) });
  for (const [k, y] of LEVELS.entries()) {
    n.sheet((u, v) => { const [x, z] = balcony(u * T, k, v < 0.5 ? 0.1 : 0.05); return [x, y - 0.34 + 1.18 * v, z]; }, M, 1, PEARL, OF.shell, { face: (u) => out(u * T) }); n.sheet((u, v) => { const [x, z] = balcony(u * T, k, -0.16); return [x, y - 0.42 + 0.1 * v, z]; }, M, 1, GLOW, OF.light, { face: (u) => out(u * T) });
    n.sheet((u, v) => { const [x, z] = balcony(u * T, k, 0), w = 0.72 + 0.28 * v; return [x * w, y - 0.36, 3 + (z - 3) * w]; }, M, 1, "#e9d9b8", OF.shell, { face: () => [0, -1, 0] }); n.sheet((u, v) => { const [x, z] = balcony(u * T, k, -0.1); return [x * v, y + (k === 3 ? 0.3 : 0), 3 + (z - 3) * v]; }, M, 1, k === 3 ? "#3f6a44" : "#cfccc2", k === 3 ? OF.leaf : OF.shell, { face: () => [0, 1, 0], ...(k === 3 ? { skin: () => [1, 0] } : {}) });
    for (let i = 0; i < SIDES; i += 1) { const a = ((i + 0.02) / SIDES) * T, [x, z] = oval(a, 10.75, 6.65), [p, , q] = out(a), w = (i + k) % 3 ? 1.2 : 0.85, y0 = (k ? LEVELS[k - 1] : 0) + 0.1; n.sheet((u, v) => { const s = 2 * u - 1; return [x - q * s * w, y0 + 2.5 * v * (0.6 + 0.4 * Math.sqrt(Math.max(0, 1 - s * s))), z + p * s * w]; }, less(6, fine, 2), 1, "#ffbf6e", OF.lamp, { face: () => [p, 0, q] }); }
  }
  return n.done();
};
const edges = (() => { const at = [], long = [0]; for (let k = 0; k <= 2000; k += 1) { at.push(oval((k / 2000) * Math.PI * 2, 10.6, 6.5)); if (k) long.push(long[k - 1] + Math.hypot(at[k][0] - at[k - 1][0], at[k][1] - at[k - 1][1])); } return Array.from({ length: SIDES }, (_, i) => at[Math.max(0, long.findIndex((l) => l >= (((i - 0.5) / SIDES + 1) % 1) * long.at(-1)))]); })();
const X = edges[2][0], FLATS = [
  ...edges.flatMap((a, i) => (i === 0 ? [] : [along(a, edges[(i + 1) % SIDES], i === 1 || i === 13 ? 0.2 : 0.5)])), ...both([wall(X, edges[2][1], X + 0.3, 7.1), [edges[1][0], edges[1][1], 0.12], ...bent((t) => [1.9 + 6.4 * t, -7.2 + 1.9 * t * t], 7, 0.9), ...bent((t) => [10.9 + 0.5 * Math.sin(Math.PI * t), -1.8 + 8.6 * t], 7, 0.94)]), wall(-X, 7.1, X, 7.4), ...[0.62, 1.45, 2.3, Math.PI, 3.98, 4.83, 5.66].map((a) => [...balcony(a, 0, -0.45), 0.28]),
  // (Living room: kitchen, table, low cupboard, the wall with the books, seats. Behind the arch: bed on the right, bath behind its screen on the left.)
  ...turned([wall(-X, -1.2, -X + 0.78, 2.1), [-2.7, 0.2, 0.74], ...chairs(-2.7, 0.2, 1.1, 4, 0.78), wall(-4.78, 2.78, -2.42, 3.3), wall(-X, 3.3, -1.3, 3.66), wall(0.3, 3.02, X, 3.66), ...bent((t) => { const a = (0.5 - t) * 1.52; return [3.05 + Math.sin(a) * 1.9, 0.37 + Math.cos(a) * 1.9]; }, 5, 0.86), [3.05, 0.35, 0.58], [X - 0.95, -1.05, 0.48], [X - 0.42, -0.35, 0.22], [X - 0.4, -1.72, 0.16], [1.18, -0.62, 0.29],
    wall(1.77, 4.85, 3.73, 7.1), wall(1.95, 4.28, 3.55, 4.68), [1.33, 6.68, 0.26], [4.17, 6.68, 0.26], wall(X - 0.2, 4.25, X, 5.25), along([-0.75, 7.0], [-0.95, 4.75], 0.34), [-3.55, 5.45, 1.1], wall(-X, 4.75, -X + 0.55, 6.05), [-1.78, 6.42, 0.26], ...[[-X + 0.5, 2.78], [X - 0.5, 2.7], [-X + 0.55, -1.75], [-0.35, 6.55], [-5.35, 6.55], [1.05, 4.15], [5.35, 6.55]].map(([x, z]) => [x, z, 0.28]), lounger(3.0, -5.15, 0.3), lounger(4.7, -5.15, 0.45), [-3.6, -4.9, 0.42], seat(-3.6 + 0.86 * Math.cos(0.4), -4.9 + 0.86 * Math.sin(0.4)), seat(-3.6 + 0.86 * Math.cos(3.5), -4.9 + 0.86 * Math.sin(3.5))]),
];
/** As kitLiss.js has them. */
export const homeShapes = () => ({ "home-shore": [later(shore), [HOME_NEAR, 420, 1500, 5000], true, SHORE], "home-villa": [later(villa), [HOME_NEAR, 420, 1500, 5000], true, VILLA], "home-flats": [later(flats), [HOME_NEAR, 420, 1500, 5000], true, FLATS] });
