/*! Open Historia — swords, as they look in the hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each is drawn lying down, the point forwards and the cutting edge below (kit.js: f, y, x), 0 in the middle of the grip; `sword` stands it up in his fist. Two are built after shapes the owner found
// (public/space-age/arms/CREDITS.txt); what stood on the black one as letters are small constellations of our own. Millimetres.
import { KIND, builder, soft } from "./kit.js";
import { bolts, both, GLOW, lamp, round } from "./pieces.js";

// How the grip lies in the fist of hands.js: its middle, and how far it leans from upright.
export const FIST = Object.freeze([-35.5, -61]), LEAN = 0.238; const UP = [Math.sin(LEAN), Math.cos(LEAN)];
const stood = ([x, y, z]) => { const f = -z; return [x, FIST[1] + f * UP[1] + y * UP[0], -(FIST[0] + f * UP[0] - y * UP[1])]; };
/** Stands it up in his fist: `work(b)` draws it lying down, `tip` is where its point is. */
export const sword = (work, tip, dot = "") => { const b = builder(); b.moved(stood, () => work(b)); const [, y, z] = stood([0, 0, -tip]); return { body: b, parts: {}, muzzle: [-z, y], sight: [y, 0], dot, eject: null, down: null, hold: "none", fore: [0, 0] }; };
/** A blade ground to an edge above and below: rows of [f, upper edge, upper ridge, lower ridge, lower edge, half as thick], from the point to the guard. */
const ground = (b, stuff, rows, edge = 0.35) => b.of(stuff).skin(rows.map(([f, a, c, d, e, t]) => ({ f, ring: [[-edge, a], [edge, a], [t, c], [t, d], [edge, e], [-edge, e], [-t, d], [-t, c]] })));
/** A thorn: from a foot [f, y, half as wide, half as thick] along points to a tip. */
const thorn = (b, stuff, spots) => b.of(stuff).skin(spots.map(([f, y, w, t]) => ({ f, ring: [[0, y + w], [t * 0.7, y + w * 0.5], [t, y - w * 0.2], [0, y - w], [-t, y - w * 0.2], [-t * 0.7, y + w * 0.5]] })));
export const grip = (b, stuff, f0, f1, r, turns, band) => { b.of(stuff).turn([[f0, r - 1.6], [(f0 + f1) / 2, r], [f1, r - 1.2]], { many: 28 }); const step = (f1 - f0) / turns; for (let n = 0; n < turns; n += 1) { const f = f0 + n * step; b.of(band).moved(([x, y, z]) => [x, y, z - y * 0.32], (c) => c.turn([[f + 2, r - 2], [f + 3, r + 0.7], [f + step - 3, r + 1.5], [f + step - 1.4, r + 0.5], [f + step - 1, r - 2]], { many: 28 })); } };

const PLAIN_STEEL = { color: "#aab0b6", rough: 0.2, metal: 0.98, kind: KIND.metal, wear: 0 }, DARK_STEEL = { color: "#4a4e53", rough: 0.34, metal: 0.9, kind: KIND.metal, wear: 0.4 };
export const PLAIN_SWORD = () => sword((b) => {
  ground(b, PLAIN_STEEL, [[720, 0, -0.5, -1, -1.5, 0.3], [668, 13, 3, -5, -16, 2.2], [600, 19, 6, -6, -21, 2.8], [90, 23, 7, -7, -25, 3.6], [78, 23, 7, -7, -25, 3.6]]); both(2.7, 0.5, (x0, x1) => b.of("dark").side(soft([[560, 3], [100, 4], [100, -4], [560, -3]], 2.5), x0, x1, { b: 0.2 }));
  b.of(DARK_STEEL).side(soft([[92, 26], [74, 62], [62, 62], [64, 20], [64, -20], [62, -66], [74, -66], [92, -28]], 5), -9, 9, { b: 3 }); bolts(b, [[78, 0]], 9, 4); grip(b, "polymer", -62, 64, 14.4, 7, "rubber"); b.of(DARK_STEEL).turn([[-60, 13], [-64, 17], [-78, 18], [-86, 14], [-88, 0.1]], { many: 28 });
}, 720);

// The violet one: a long shard, chipped along both edges, a second one lying in it, held by black thorns.
const SHARD = { color: "#6a24e0", rough: 0.12, metal: 0.05, kind: KIND.shard, wear: 0 }, HEART = { color: "#9a3cff", rough: 0.08, metal: 0, kind: KIND.shard, wear: 0 }, RIND = { color: "#ab86f0", rough: 0.12, metal: 0.55, kind: KIND.pearl, wear: 0 }, THORN = { color: "#19171d", rough: 0.42, metal: 0.75, kind: KIND.metal, wear: 0.35 }, SEAM = GLOW("#5a1cff");
export const RIFT = () => {
  const K = 610, C = -0.735, p = (u, v) => [(u - C) * K, v * K], tip = (0.95 - C) * K;
  return sword((b) => {
    const rows = [[0.95, 0.086, 0.085, 0.084, 0.083, 0.001], [0.8, 0.056, 0.043, 0.014, -0.002, 0.007], [0.66, 0.048, 0.03, -0.016, -0.036, 0.011], [0.55, 0.052, 0.034, -0.058, -0.088, 0.012], [0.505, 0.054, 0.036, -0.075, -0.131, 0.012], [0.47, 0.071, 0.045, -0.07, -0.099, 0.013], [0.37, 0.085, 0.058, -0.052, -0.072, 0.014], [0.3, 0.062, 0.042, -0.05, -0.076, 0.014], [0.2, 0.056, 0.038, -0.064, -0.095, 0.014], [0.1, 0.047, 0.032, -0.05, -0.073, 0.014], [0.03, 0.05, 0.034, -0.046, -0.066, 0.014], [0, 0.092, 0.05, -0.046, -0.08, 0.014], [-0.1, 0.074, 0.052, -0.034, -0.05, 0.015], [-0.2, 0.046, 0.034, -0.044, -0.06, 0.015], [-0.27, 0.07, 0.044, -0.036, -0.054, 0.015], [-0.34, 0.062, 0.042, -0.044, -0.09, 0.015], [-0.4, 0.08, 0.044, -0.034, -0.052, 0.015], [-0.52, 0.03, 0.024, -0.02, -0.028, 0.014]];
    ground(b, SHARD, rows.map(([u, ...v]) => [p(u, 0)[0], ...v.map((n) => n * K)]), 0.5);
    // (Its edges are paler, as chipped stone is: a thin rind that looks out a little on either side.)
    for (const [at, to] of [[1, 2], [4, 3]]) b.of(RIND).skin(rows.slice(0, -1).map(([u, ...v]) => { const e = v[at - 1] * K, r = e + (v[to - 1] * K - e) * 0.42, t = v[4] * K * 0.42 + 0.55, s = Math.sign(e - r) || 1; return { f: p(u, 0)[0], ring: [[0, e + s * 1.1], [0.6, e], [t, r], [-t, r], [-0.6, e]] }; }));
    // The second one in it, and the line of light round that.
    const heart = [[0.6, 0.012, 0.008], [0.47, 0.024, -0.042], [0.37, 0.044, -0.03], [0.2, 0.016, -0.05], [0.05, 0.021, -0.036], [-0.07, 0.044, -0.03], [-0.18, 0.026, -0.044], [-0.3, 0.027, -0.03], [-0.46, 0.03, -0.022]], ring = [...heart.map(([u, a]) => p(u, a)), ...[...heart].reverse().map(([u, , c]) => p(u, c))];
    both(6.6, 5.4, (x0, x1) => b.of(HEART).side(ring, x0, x1, { b: 3.6 })); both(6.4, 2.2, (x0, x1) => b.of(SEAM).side(ring.map(([f, y], n) => [f + (n === 0 ? 5 : 0), y + (n < heart.length ? 2.2 : -2.2)]), x0, x1, { b: 0 }));
    // Splinters that stand off the edges.
    for (const [from, to, w] of [[[0.36, 0.07], [0.445, 0.098], 0.02], [[-0.02, 0.066], [0.086, 0.126], 0.026], [[-0.17, -0.045], [0.006, -0.121], 0.024]]) thorn(b, SHARD, [[...p(from[0], from[1]), w * K, 7], [...p((from[0] * 2 + to[0]) / 3, (from[1] * 1.7 + to[1] * 1.3) / 3), w * K * 0.72, 5], [...p((from[0] + to[0] * 2) / 3, (from[1] * 0.9 + to[1] * 2.1) / 3), w * K * 0.4, 3], [...p(...to), 0.3, 0.2]]);
    // What holds it: two long prongs along the stone, four horns, a knot between them.
    for (const s of [-1, 1]) { thorn(b, THORN, [[...p(-0.56, 0.02 * s), 13, 17], [...p(-0.47, 0.05 * s), 12, 15], [...p(-0.43, 0.034 * s), 8, 13], [...p(-0.34, 0.012 * s), 1.2, 12]]); thorn(b, THORN, [[...p(-0.57, 0.05 * s), 17, 14], [...p(-0.5, 0.08 * s), 14, 12], [...p(-0.44, 0.098 * s), 9, 8], [...p(-0.4, 0.114 * s), 6, 6], [...p(-0.315, 0.13 * s), 0.4, 0.4]]); thorn(b, THORN, [[...p(-0.5, 0.075 * s), 13, 11], [...p(-0.57, 0.112 * s), 12, 9], [...p(-0.65, 0.131 * s), 6, 6], [...p(-0.75, 0.132 * s), 0.4, 0.4]]); thorn(b, THORN, [[...p(-0.545, 0.104 * s), 8, 7], [...p(-0.51, 0.128 * s), 5, 5], [...p(-0.475, 0.15 * s), 0.4, 0.4]]); }
    b.of(THORN).skin([[-0.47, 0.012, 13], [-0.52, 0.05, 20], [-0.57, 0.062, 21], [-0.61, 0.03, 18], [-0.63, 0.024, 16]].map(([u, h, t]) => ({ f: p(u, 0)[0], ring: [[0, h * K], [t * 0.8, h * K * 0.5], [t, 0], [t * 0.8, -h * K * 0.5], [0, -h * K], [-t * 0.8, -h * K * 0.5], [-t, 0], [-t * 0.8, h * K * 0.5]] }))); const eye = soft([p(-0.51, 0), p(-0.545, 0.022), p(-0.59, 0), p(-0.545, -0.022)], 3); lamp(b, eye, 23.6, SEAM, 2.4);
    grip(b, THORN, p(-0.9, 0)[0], p(-0.62, 0)[0], 14.4, 6, THORN); for (const s of [-1, 0, 1]) thorn(b, THORN, [[...p(-0.89, 0.004 * s), 9, 11], [...p(-0.92, 0.016 * s), 6, 7], [...p(-0.965 + 0.02 * Math.abs(s), 0.026 * s), 0.4, 0.4]]); b.of(SEAM).turn([[p(-0.625, 0)[0], 16], [p(-0.625, 0)[0], 17.2], [p(-0.63, 0)[0], 17.2], [p(-0.63, 0)[0], 16]], { many: 28 });
  }, tip, "#a04bff");
};

// The black one: a broad blade with a sunk middle where small constellations shine, edges of light, a guard like two horns.
const NIGHT = { color: "#12132a", rough: 0.24, metal: 0.8, kind: KIND.metal, wear: 0.1 }, HONED = { color: "#74768a", rough: 0.2, metal: 0.97, kind: KIND.metal, wear: 0.2 }, SOOTED = { color: "#1d1f24", rough: 0.36, metal: 0.85, kind: KIND.metal, wear: 0.5 }, STAR = GLOW("#5a1cff"), LEATHER = { color: "#1b1a1c", rough: 0.8, metal: 0, kind: KIND.polymer, wear: 0 };
// Each a handful of stars, [f, y, size], and which of them are joined.
const SIGNS = Object.freeze([
  [[[-9, -9, 2.2], [0, 9, 1.6], [9, -4, 2.6]], [[0, 1], [1, 2]]], [[[-10, 5, 1.6], [-2, -7, 2.6], [4, 6, 1.6], [11, -3, 2]], [[0, 1], [1, 2], [2, 3]]], [[[0, 0, 3], [-9, 8, 1.5], [9, 8, 1.5], [0, -11, 1.8]], [[0, 1], [0, 2], [0, 3]]], [[[-9, 0, 1.6], [0, 8, 2.2], [9, 0, 1.6], [0, -8, 2.2]], [[0, 1], [1, 2], [2, 3], [3, 0]]],
  [[[-11, -7, 2], [-4, 2, 1.5], [4, 2, 1.5], [11, 9, 2.4]], [[0, 1], [1, 2], [2, 3]]], [[[-8, 9, 1.6], [-8, -9, 1.6], [3, 0, 2.8], [12, 0, 1.4]], [[0, 2], [1, 2], [2, 3]]], [[[-7, -8, 2.4], [-7, 8, 1.6], [8, 4, 2]], [[0, 1], [1, 2], [2, 0]]], [[[-11, 0, 1.4], [-3, 9, 1.8], [-3, -9, 1.8], [9, 0, 2.6]], [[0, 1], [0, 2], [1, 3]]],
]);
export const sign = (b, n, [f, y], w, k = 1, stuff = STAR) => { const [stars, joins] = SIGNS[n % SIGNS.length]; both(w - 0.3, 0.55, (x0, x1) => { b.of(stuff); for (const [df, dy, r] of stars) b.side(round(f + df * k, y + dy * k, r * k, 12), x0, x1, { b: 0 }); for (const [i, j] of joins) { const [a, c] = [stars[i], stars[j]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), u = [((c[1] - a[1]) / l) * 0.45, (-(c[0] - a[0]) / l) * 0.45]; b.side([[a[0] + u[0], a[1] + u[1]], [c[0] + u[0], c[1] + u[1]], [c[0] - u[0], c[1] - u[1]], [a[0] - u[0], a[1] - u[1]]].map(([df, dy]) => [f + df * k, y + dy * k]), x0, x1, { b: 0 }); } }); };
export const RUNE = () => {
  const K = 600, C = -0.665, p = (u, v) => [(u - C) * K, v * K], tip = (0.95 - C) * K, mirrored = (half) => [...half, ...[...half].reverse().map(([f, y]) => [f, -y])];
  return sword((b) => {
    const rows = [[0.95, 0.001, 0.0006, 0.001], [0.86, 0.034, 0.012, 0.009], [0.8, 0.053, 0.034, 0.014], [0.4, 0.071, 0.041, 0.017], [0, 0.09, 0.045, 0.02], [-0.05, 0.093, 0.045, 0.021], [-0.062, 0.101, 0.047, 0.021], [-0.11, 0.1, 0.05, 0.023], [-0.15, 0.14, 0.055, 0.024], [-0.2, 0.108, 0.055, 0.025], [-0.24, 0.1, 0.055, 0.025], [-0.34, 0.08, 0.05, 0.025]];
    ground(b, HONED, rows.map(([u, e, r, t]) => [p(u, 0)[0], e * K, r * K, -r * K, -e * K, t * K]), 0.5);
    const rim = mirrored(rows.slice(1).map(([u, e]) => p(u, e + 0.0026))); b.of(STAR).side([p(0.955, 0), ...rim], -0.75, 0.75, { b: 0 });
    // The dark middle, the stars on it, and the metal folded round its lower end.
    for (const s of [-1, 1]) b.of(NIGHT).skin([[0.79, 0.022, 0.0142], [0.4, 0.036, 0.0172], [0, 0.041, 0.0202], [-0.24, 0.044, 0.0252], [-0.34, 0.046, 0.0252]].map(([u, h, t]) => ({ f: p(u, 0)[0], ring: [[0, h * K], [s * (t * K + 0.5), h * K], [s * (t * K + 0.5), -h * K], [0, -h * K]] })));
    for (let n = 0; n < 10; n += 1) { const u = 0.68 - n * 0.092, t = 0.0142 + ((0.79 - u) / 1.03) * 0.011; sign(b, n, p(u, 0), t * K + 0.6, 1.12); }
    for (const s of [-1, 1]) both(12.6, 3, (x0, x1) => b.of(SOOTED).side([p(0, 0.044 * s), p(-0.06, 0.066 * s), p(-0.15, 0.084 * s), p(-0.21, 0.072 * s), p(-0.27, 0.066 * s), p(-0.27, 0.034 * s), p(-0.15, 0.045 * s)], x0, x1, { b: 1.4 }));
    // The guard: a shield in the middle, two horns swept forwards, a star on it.
    for (const s of [-1, 1]) { b.of(SOOTED).side(soft([p(-0.25, 0.03 * s), p(-0.29, 0.1 * s), p(-0.3, 0.15 * s), p(-0.272, 0.228 * s), p(-0.31, 0.2 * s), p(-0.345, 0.168 * s), p(-0.355, 0.14 * s), p(-0.4, 0.1 * s), p(-0.41, 0.082 * s), p(-0.47, 0.05 * s), p(-0.5, 0.036 * s), p(-0.52, 0)], 1.2), -14, 14, { b: 6 }); both(13.6, 0.9, (x0, x1) => b.of(STAR).side([p(-0.262, 0.05 * s), p(-0.3, 0.092 * s), p(-0.312, 0.15 * s), p(-0.318, 0.15 * s), p(-0.31, 0.09 * s), p(-0.268, 0.044 * s)], x0, x1, { b: 0 })); }
    both(12, 7, (x0, x1) => b.of(NIGHT).side(soft([p(-0.245, 0), p(-0.32, 0.085), p(-0.36, 0.078), p(-0.4, 0.036), p(-0.5, 0), p(-0.4, -0.036), p(-0.36, -0.078), p(-0.32, -0.085)], 4), x0, x1, { b: 2.6 }));
    const star = Array.from({ length: 16 }, (_, n) => { const a = n * 0.3927, r = n % 4 === 0 ? (n % 8 === 0 ? 44 : 25) : n % 2 ? 4.6 : 11; return [p(-0.345, 0)[0] + Math.cos(a) * r, Math.sin(a) * r]; }); both(18.8, 0.8, (x0, x1) => b.of(STAR).side(star, x0, x1, { b: 0 })); both(18.8, 1.1, (x0, x1) => b.of(SOOTED).side(round(p(-0.345, 0)[0], 0, 19.5, 40), x0, x1, { b: 0.3, holes: [round(p(-0.345, 0)[0], 0, 17.4, 40)] }));
    grip(b, LEATHER, p(-0.805, 0)[0], p(-0.505, 0)[0], 15, 6, LEATHER); b.of(HONED).turn([[p(-0.5, 0)[0], 14], [p(-0.5, 0)[0], 18], [p(-0.515, 0)[0], 18.6], [p(-0.52, 0)[0], 16]], { many: 32 }).turn([[p(-0.8, 0)[0], 14], [p(-0.803, 0)[0], 24], [p(-0.812, 0)[0], 24], [p(-0.818, 0)[0], 14]], { many: 32 });
    const kite = [p(-0.81, 0.012), p(-0.862, 0.073), p(-0.95, 0), p(-0.862, -0.073), p(-0.81, -0.012)], hole = [p(-0.838, 0.012), p(-0.862, 0.041), p(-0.912, 0), p(-0.862, -0.041), p(-0.838, -0.012)]; b.of(SOOTED).side(kite, -8, 8, { b: 3.6, holes: [hole] }); b.of(STAR).side(hole.map(([f, y]) => [f, y * 1.04]), -1, 1, { b: 0, holes: [hole.map(([f, y]) => [p(-0.868, 0)[0] + (f - p(-0.868, 0)[0]) * 0.86, y * 0.86])] });
  }, tip, "#a04bff");
};
export const BLADES = Object.freeze({ rift: RIFT, rune: RUNE });
