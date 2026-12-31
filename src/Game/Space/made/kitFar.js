/*! Open Historia — made worlds: the towers of the Liss that stand out in the water, as one sees them from afar © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Hundreds of them stand round the city, so what counts is the outline: round and soft, each kind different from the next, and few triangles from far off. A lily on its stem, two ribbons that wind round a core of glass, an arch with gardens
// hung in it, pearls on a stem, a bud of white petals. 1 high, 1 wide to each side at the widest; the lowest part stands under water. worlds/liss-city.js says where (`districts`).
import { mix } from "./noise.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), PEARL = "#eef1ee", GOLD = "#c8963f", GLOW = "#19d6d0", SOFT = "#ffe2b0", WARM = "#ffc77c", tone = (hex, k = 1) => { const on = blend([[0, hex, k], [1, hex, k]])(0); return () => on; };
/** Windows of a hull: a white wall with glass where it opens, rows of glass, white alone, glass in waves. */
const OPEN = 0, ROWS = 1, WHITE = 2, WAVES = 4;
/** A round body: `ring(a, y)` how far out it lies; from y0 to y1. */
const body = (n, fine, ring, y0, y1, around, up, style, more = {}) => n.sheet((u, v) => { const a = -u * TURN, y = mix(y0, y1, v), r = ring(a, y); return [Math.cos(a) * r, y, Math.sin(a) * r]; }, less(around, fine, fine > 0.15 ? 10 : 7), less(up, fine, 2), tone(PEARL), OF.hull, { skin: (u) => [u * TURN, style], ...more });
/** Its foot: it widens where it goes into the water. */
const foot = (y) => 0.55 * Math.max(0, 1 - y / 0.12) ** 2;
/** A line of light or a golden edge along a way: `at(t)` gives [x, y, z]. As thin as `w`, drawn even from far off. */
const line = (n, fine, at, w, dye, kind, steps = 40) => (fine > 0.3 ? n.sheet((u, v) => { const [x, y, z] = at(v), c = u * TURN; return [x + Math.cos(c) * w, y, z + Math.sin(c) * w]; }, fine > 0.6 ? 5 : 3, less(steps, fine * 0.9, 6), dye, kind, { flip: true }) : n.sheet((u, v) => { const [x, y, z] = at(v), l = Math.hypot(x, z) || 1, o = (u - 0.5) * 2.4 * w; return [(x - (z / l) * o) * 1.03, y, (z + (x / l) * o) * 1.03]; }, 1, less(steps, fine * 0.8, 4), dye, kind));
/** A pearl: a ball pressed flat, windows round it, a white cap above and below. */
const pearl = (n, fine, x, y, z, r, h, style = ROWS) => {
  const S = less(30, fine, fine > 0.15 ? 11 : 6), at = (u, e, o = 1) => { const a = -u * TURN; return [x + Math.cos(a) * Math.cos(e) * r * o, y + Math.sin(e) * h, z + Math.sin(a) * Math.cos(e) * r * o]; }; n.sheet((u, v) => at(u, mix(-1.45, 1.45, v)), S, fine > 0.15 ? less(16, fine, 4) : 2, tone(PEARL), OF.hull, { skin: (u) => [u * TURN, style] });
  if (fine > 0.15) { for (const [e0, e1] of [[-1.5, -0.55], [0.62, 1.55]]) n.sheet((u, v) => at(u, mix(e0, e1, v), 1.03), S, fine > 0.3 ? less(6, fine, 2) : 1, PEARL, OF.shell); n.sheet((u, v) => { const a = -u * TURN, c = v * TURN, q = r * (1.03 + 0.045 * Math.cos(c)); return [x + Math.cos(a) * q, y + Math.sin(c) * h * 0.05, z + Math.sin(a) * q]; }, S, fine > 0.3 ? less(5, fine, 3) : 1, GOLD, OF.metal); }
  n.sheet((u, v) => { const a = -u * TURN, q = r * 1.045; return [x + Math.cos(a) * q, y - h * (0.16 + 0.05 * v), z + Math.sin(a) * q]; }, S, 1, GLOW, OF.light);
};
/** A petal: `at(s, v)` gives a point of it, s from -1 to 1 across; white outside, lit glass inside, gold round its edge. */
const petal = (n, fine, at, wide, tall, { inside = ROWS, outside = OPEN, k = 0, lit = fine > 0.15 } = {}) => {
  const U = less(wide, fine, 2), V = less(tall, fine, 3); n.sheet((u, v) => at(u * 2 - 1, v, 0), U, V, tone(PEARL), OF.hull, { flip: true, skin: (u) => [u * 1.1 + k, outside] }); if (fine > 0.3) n.sheet((u, v) => at(u * 2 - 1, v, -0.018), U, V, tone(PEARL), OF.hull, { skin: (u) => [u * 1.1 + k, inside] });
  /* (Its edge: gold, and by night light runs along it: far off it is what one sees of the tower.) */ const edge = (t) => (t < 0.45 ? at(-1, t / 0.45, 0) : t > 0.55 ? at(1, (1 - t) / 0.45, 0) : at((t - 0.5) * 20, 1, 0)); if (fine > 0.3) line(n, fine, edge, 0.014, GOLD, OF.metal, 36); if (lit) line(n, fine, fine > 0.3 ? (t) => edge(t).map((c, i) => (i === 1 ? c + 0.002 : c * 1.018)) : edge, fine > 0.3 ? 0.006 : 0.010, WARM, OF.light, 36);
};

/** A lily on its stem: a slim waisted tower that opens at the top in two rings of petals round a bulb of glass, where their gardens are. */
const lily = ({ many = 6, twist = 0.5 } = {}) => (fine) => {
  const n = createNet(), rich = fine > 0.15, stem = (a, y) => 0.25 + foot(y) + 0.10 * (y / 0.7) ** 3 - 0.06 * Math.sin(Math.min(1, y / 0.7) * Math.PI) + 0.022 * Math.cos(a * many + y * 5 * twist); body(n, fine, stem, 0, 0.72, 40, 30, WAVES);
  for (const [T, [from, to, far, high, wide]] of [[0, [0.58, 0.86, 1.0, 0.0, 0.62]], [1, [0.64, 0.97, 0.66, 0.0, 0.50]]]) { if (!rich && T) continue; for (let k = 0; k < many; k += 1) { const a0 = ((k + T * 0.5) / many) * TURN; petal(n, fine, (s, v, o) => { const w = Math.sin(Math.PI * (0.16 + 0.80 * v)) ** 0.7, a = a0 + s * wide * w * (1.05 - 0.25 * v), r = mix(0.30, far, v ** 1.35) + o * 2 - 0.05 * s * s * v, y = mix(from, to, Math.sin(v * 1.45) / Math.sin(1.45)) - 0.035 * v ** 4 + high; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, 8, 14, { k: k * 1.3, outside: T ? WHITE : OPEN }); } }
  pearl(n, fine, 0, 0.80, 0, 0.34, 0.135); if (rich) { n.bar([0, 0.93, 0], [0, 1.0, 0], 0.022, 0.006, less(8, fine, 3), GOLD, OF.metal); for (let k = 0; k < 3; k += 1) line(n, fine, (t) => { const y = mix(0.06, 0.64, t), a = (k / 3) * TURN + y * 5 * twist, r = stem(a, y) + 0.006; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, 0.012, GLOW, OF.light, 30); }
  else line(n, fine, (t) => [stem(0, t * 0.6), t * 0.6 + 0.04, 0], 0.012, GLOW, OF.light, 30); return n.done();
};
/** Two white ribbons that wind up round a core of glass and close over it. */
const spiral = ({ turns = 0.85, hand = 1, bands = 2 } = {}) => (fine) => {
  const n = createNet(), out = (y) => 0.30 + 0.66 * Math.sin(Math.PI * (0.10 + 0.86 * y)) ** 0.9 * (1 - 0.35 * y), core = (a, y) => (out(y) - 0.13) * (0.80 - 0.10 * y) + foot(y) * 0.6; body(n, fine, core, 0, 0.965, 30, 26, ROWS); body(n, fine, (_, y) => core(0, 0.965) * Math.sqrt(Math.max(0, 1 - ((y - 0.965) / 0.03) ** 2)), 0.965, 0.995, 24, 10, WHITE);
  for (let k = 0; k < bands; k += 1) {
    const way = (y) => (k / bands) * TURN + hand * turns * TURN * y, half = (y) => (0.95 / (bands / 2)) * (0.62 + 0.38 * Math.cos(y * 2.2)) * (1 - 0.6 * y ** 5), at = (u, v) => { const y = v * 0.985, c = u * TURN, a = way(y) + hand * Math.cos(c) * half(y) * 0.80, r = out(y) + Math.sin(c) * (0.075 - 0.03 * y) - 0.05 * Math.cos(c) ** 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    n.sheet((u, v) => at(u, v), less(24, fine, 5), less(56, fine, 7), tone(PEARL), OF.hull, { flip: hand > 0, skin: (u) => [u * 4 + k, u > 0.5 ? ROWS : OPEN] }); for (const [u, dye, kind] of fine > 0.15 ? [[0.0, GOLD, OF.metal], [0.5, GLOW, OF.light]] : [[0.5, GLOW, OF.light]]) line(n, fine, (t) => at(u, t), kind === OF.metal ? 0.020 : 0.013, dye, kind, 60);
  }
  return n.done();
};
/** An arch as high as a tower, slimmer to the top; round gardens hang in it, one over the other, and a pearl under its crown. */
const arch = ({ wide = 0.74, floors = 4 } = {}) => (fine) => {
  const n = createNet(), rich = fine > 0.15, on = (t) => [-Math.cos(t * Math.PI) * wide * (1 - 0.10 * Math.sin(t * Math.PI)), 0.955 * Math.sin(t * Math.PI) ** 0.72, 0], thick = (t) => 1 - 0.62 * Math.sin(t * Math.PI) ** 1.4;
  const at = (u, t) => { const e = 1e-3, p = on(t), a = on(Math.max(0, t - e)), b = on(Math.min(1, t + e)), dx = b[0] - a[0], dy = (b[1] - a[1]) * 5, l = Math.hypot(dx, dy) || 1, c = u * TURN, w = 0.24 * thick(t), h = 0.44 * thick(t); return [p[0] - (dy / l) * Math.cos(c) * w, p[1] + ((dx / l) * Math.cos(c) * w) / 5, Math.sin(c) * h]; };
  n.sheet((u, v) => at(u, v), less(26, fine, 5), less(76, fine, 9), tone(PEARL), OF.hull, { flip: true, skin: (u, v) => [v < 0.5 ? u * TURN : u * TURN + 2, Math.abs(Math.cos(u * TURN)) > 0.72 ? OPEN : ROWS] }); for (const [u, dye, kind] of rich ? [[0.25, GOLD, OF.metal], [0.75, GOLD, OF.metal], [0.5, GLOW, OF.light]] : [[0.5, GLOW, OF.light]]) line(n, fine, (t) => at(u, t), kind === OF.metal ? 0.016 : 0.013, dye, kind, 70);
  for (let k = 0; k < (rich ? floors : 2); k += 1) { const y = 0.16 + (k * 0.50) / floors, t = Math.asin(Math.min(1, (y / 0.955) ** (1 / 0.72))) / Math.PI, r = Math.abs(on(t)[0]) - 0.24 * thick(t) + 0.03; n.lathe([[y - 0.022, r * 0.45], [y - 0.006, r * 0.95], [y, r], [y + 0.004, r * 0.97], [y + 0.004, 0]], less(30, fine, 6), PEARL, OF.shell); if (rich) { n.lathe([[y - 0.004, r * 1.004], [y + 0.004, r * 1.012]], less(30, fine, 8), GOLD, OF.metal); n.lathe([[y + 0.005, r * 0.84], [y + 0.022, r * 0.66], [y + 0.026, r * 0.30], [y + 0.026, 0]], less(24, fine, 7), "#3f8f78", OF.leaf, { skin: () => [1, 0] }); } }
  pearl(n, fine, 0, 0.775, 0, 0.25, 0.062); if (rich) n.bar([0, 0.83, 0], [0, 0.93, 0], 0.012, 0.012, 4, GOLD, OF.metal); return n.done();
};
/** Pearls on a stem, each a quarter of a town; between them bridges of glass wind round it. */
const pearls = ({ set = [[0.17, 0.74, 0.085], [0.385, 0.98, 0.11], [0.60, 0.72, 0.082], [0.765, 0.50, 0.057], [0.885, 0.32, 0.036]] } = {}) => (fine) => {
  const n = createNet(), rich = fine > 0.15; body(n, fine, (_, y) => 0.20 - 0.13 * y + foot(y), 0, 0.93, 20, 14, WAVES); for (const [k, [y, r, h]] of set.entries()) if (rich || k < 4) pearl(n, fine, Math.cos(k * 2.3) * 0.10, y, Math.sin(k * 2.3) * 0.10, r * 0.9, h, k % 2 ? OPEN : ROWS);
  n.lathe([[0.92, 0.05], [0.955, 0.10], [0.98, 0.08], [1.0, 0]], less(16, fine, 5), SOFT, OF.light, { flip: true }); if (rich) for (const s of [0, Math.PI]) line(n, fine, (t) => { const y = mix(0.05, 0.86, t), a = s + y * 9, r = 0.42 * (1 - 0.6 * y) + 0.10; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, 0.020, PEARL, OF.shell, 90); return n.done();
};
/** A bud: white petals that lie over one another round a body of glass, and bend outwards at their tips. */
const bud = ({ many = 5, tiers = 3, curl = 0.16 } = {}) => (fine) => {
  const n = createNet(), rich = fine > 0.15, r_ = (y) => 0.34 + 0.40 * Math.sin(Math.PI * Math.min(1, 0.16 + y * 0.80)) ** 0.9 * (1 - 0.30 * y); body(n, fine, (_, y) => r_(y) * 0.80 * Math.sqrt(Math.max(0, 1 - Math.max(0, (y - 0.80) / 0.16) ** 2)) + foot(y) * 0.6, 0, 0.96, 30, 24, ROWS);
  for (let T = 0; T < tiers; T += 1) { const from = 0.02 + T * 0.24, to = Math.min(0.99, from + 0.46); for (let k = 0; k < many; k += 1) { const a0 = ((k + T * 0.5) / many) * TURN, at = (s, v, o) => { const w = Math.sin(Math.PI * (0.22 + 0.72 * v)) ** 0.6, a = a0 + s * (TURN / many) * 0.60 * w, y = mix(from, to, v) - 0.03 * s * s * v, r = r_(mix(from, to, v)) * (0.90 + 0.05 * (tiers - T)) + 0.05 + o + curl * Math.max(0, v - 0.55) ** 1.5 * 2.2 - 0.04 * s * s; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; petal(n, fine, at, 8, 14, { k: k + T * 2, outside: T % 2 ? WHITE : OPEN, lit: rich || T === tiers - 1 }); if (fine > 0.3 && T) line(n, fine, (t) => at(0, t * 0.70, 0.008), 0.007, GLOW, OF.light, 20); } }
  return n.done();
};

const HIGH = [170, 620, 2000, 30000];
export const farShapes = () => ({ lily0: [lily(), HIGH, true, 0], lily1: [lily({ many: 5, twist: -0.8 }), HIGH, true, 0], spiral0: [spiral(), HIGH, true, 0], spiral1: [spiral({ hand: -1, turns: 0.6, bands: 3 }), HIGH, true, 0], arch0: [arch(), HIGH, true, 0], pearls0: [pearls(), HIGH, true, 0], pearls1: [pearls({ set: [[0.24, 0.98, 0.11], [0.46, 0.78, 0.09], [0.64, 0.58, 0.067], [0.79, 0.42, 0.048], [0.90, 0.28, 0.032]] }), HIGH, true, 0], bud0: [bud(), HIGH, true, 0], bud1: [bud({ many: 4, tiers: 2, curl: 0.30 }), HIGH, true, 0] });
