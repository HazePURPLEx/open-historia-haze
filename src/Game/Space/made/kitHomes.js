/*! Open Historia — made worlds: homes to buy, as one sees them from far off, and what of them is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Near by a home is drawn all of it, shaped and lit beforehand (inside/insides.js `homes`); so the first net of each shape here is empty, and the next takes over where that one ends (box.near in scripts/space-age/made-worlds/inside/homes.py).
// Walls and glass are solid as written here; what stands in a home comes from homes.py by itself (homeStops.js).
// Metres, the way in at -z; x runs the other way than in homes.py.
import { HOME_STOPS } from "./homeStops.js";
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
const SHORE = [
  // Its walls, the glass at both ends beside the open doors, the long beds outside, the two by the way in.
  ...both([wall(5.2, -6.95, 5.65, 7.15), wall(1.3, -6.3, 5.2, -6.1), wall(2.66, 6.3, 5.2, 6.5), wall(5.85, -6.9, 6.8, 7.1), along([2.4, -7.35], [4.6, -7.6], 0.72)]),
  ...HOME_STOPS.shore,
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
const foot = (e, from, to, many, off = 0) => bent((t) => { const p = fan(0.5 + e * 0.5, from + (to - from) * t); return [p[0] + e * off, p[2]]; }, many, 0.5), panes = (from, to, many) => bent((t) => { const s = ((from + (to - from) * t) * Math.PI) / 2; return [9.15 * Math.sin(s), 3.2 - 5.6 * Math.cos(s)]; }, many, 0.2), ring = (r, a0, a1, many, thick) => bent((t) => { const a = a0 + (a1 - a0) * t; return [Math.sin(a) * r, -Math.cos(a) * r]; }, many, thick);
const VILLA = [
  ...[-1, 1].flatMap((e) => [...foot(e, 0.05, 1.03, 14), ...bent((t) => { const p = fan(0.5 + e * 0.5, 0.3 + 0.67 * t); return [p[0] + e * 0.95, p[2] + 0.55]; }, 6, 0.98)]), [0, 9, 1.8], ...both([...panes(0.107, 1.0, 12), ...bent((t) => [8.6 - 2.4 * t, 0.15 - 2.6 * t], 5, 0.8), ...bent((t) => [9.7 + 0.15 * t, 2.7 - 2.3 * t], 5, 0.62), ...bent((t) => [2.2 + 5.2 * t, 8.15 - 2.6 * t * t], 7, 0.5)]),
  ...turned([...ring(12.8, -1.44, -0.26, 14, 4.7)]), ...HOME_STOPS.villa,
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
  // (The wall between the living room and the bed; then what stands in it and about it.)
  ...turned([wall(-X, 3.3, -1.3, 3.66), wall(0.3, 3.3, X, 3.66)]), ...HOME_STOPS.flats,
];
/** As kitLiss.js has them. */
export const homeShapes = () => ({ "home-shore": [later(shore), [HOME_NEAR, 420, 1500, 5000], true, SHORE], "home-villa": [later(villa), [HOME_NEAR, 420, 1500, 5000], true, VILLA], "home-flats": [later(flats), [HOME_NEAR, 420, 1500, 5000], true, FLATS] });
