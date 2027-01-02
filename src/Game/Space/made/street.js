/*! Open Historia — made worlds: what stands in the streets of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Benches that hang over a plate of light, lamps like stalks of lilies, low lanterns, the sign of a halt and the teleporter: white shells with gold where they end, light where something floats. Lengths in metres.
import { mix } from "./noise.js";
import { HALTSIGN, TELERING } from "./doings/liss/solid.js";
import { createNet, OF } from "./net.js";
import { wall } from "./solids.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), UP = () => [0, 1, 0];
// (Gold is lit from within a little: by night all that is mirrored in the street is turquoise, and metal would turn green.)
const WHITE = "#f6f3ea", GOLD = "#4d3212", GLOW = "#19d6d0", SEA = "#8ff5ea", WARM = "#ffc070", SOFT = "#ffe2b0", DEEP = "#0d2a2e", CREAM = "#f3e6cf";
/** A line bent through points: (t from 0 to 1) => a point. */
const bent = (points) => (t) => { const m = points.length - 1, s = Math.max(0, Math.min(1, t)) * m, i = Math.min(m - 1, Math.floor(s)), f = s - i, g = (k) => points[Math.max(0, Math.min(m, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return b.map((v, n) => 0.5 * (2 * v + (c[n] - a[n]) * f + (2 * a[n] - 5 * v + 4 * c[n] - d[n]) * f * f + (3 * v - a[n] - 3 * c[n] + d[n]) * f ** 3)); };
/** A round bar along at(t), r(t) thick. `side`: a way that is never the way it goes. `shut`: its end is its beginning. */
const bar = (n, at, r, around, many, dye, kind, { side = [0, 0, 1], shut = false, ...more } = {}) => {
  const thick = typeof r === "function" ? r : () => r, on = (t) => at(shut ? ((t % 1) + 1) % 1 : Math.max(0, Math.min(1, t)));
  return n.sheet((u, v) => { const p = on(v), a = on(v + 0.004), b = on(v - 0.004), d = a.map((q, k) => q - b[k]), l = Math.hypot(...d) || 1, w = d.map((q) => q / l), s = typeof side === "function" ? side(v, p) : side, e = [w[1] * s[2] - w[2] * s[1], w[2] * s[0] - w[0] * s[2], w[0] * s[1] - w[1] * s[0]], m = Math.hypot(...e) || 1, x = e.map((q) => q / m), y = [x[1] * w[2] - x[2] * w[1], x[2] * w[0] - x[0] * w[2], x[0] * w[1] - x[1] * w[0]], c = u * TURN, k = thick(v); return p.map((q, j) => q + (x[j] * Math.cos(c) + y[j] * Math.sin(c)) * k); }, around, many, dye, kind, { flip: true, ...more });
};
/** A ring that lies flat at height y. */
const ring = (n, fine, y, r, thick, dye, kind, x = 0, z = 0, many = 48) => n.sheet((u, v) => { const c = v * TURN, a = u * TURN, q = r + Math.cos(c) * thick; return [x + Math.cos(a) * q, y + Math.sin(c) * thick, z + Math.sin(a) * q]; }, less(many, fine, 12), less(7, fine, 3), dye, kind);
/** A round plate seen from above (`s` 1) or below (-1), from r0 to r1. */
const plate = (n, fine, y, r0, r1, dye, kind, s = 1, x = 0, z = 0, many = 48) => n.sheet((u, v) => { const a = u * TURN, r = mix(r0, r1, v); return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; }, less(many, fine, 12), 1, dye, kind, { face: () => [0, s, 0] });

/** A bench for two, its back to +z: a shell with a ribbed seat laid into it, held over the ground by nothing but light. */
const bench = (fine) => {
  const n = createNet(), line = bent([[-0.38, 0.40], [-0.27, 0.455], [-0.05, 0.435], [0.13, 0.425], [0.245, 0.49], [0.315, 0.65], [0.375, 0.83], [0.44, 0.97]]), half = (t) => 1.12 * (1 - Math.abs(2 * t - 1) ** 7) ** (1 / 5);
  // (A place on it: x to its side, t from its front edge to the top of its back, `o`: so far under the seat.)
  const on = (x, t, o = 0) => { const [z, y] = line(t), a = line(Math.min(1, t + 0.01)), b = line(Math.max(0, t - 0.01)), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, dz = (a[0] - b[0]) / l, dy = (a[1] - b[1]) / l; return [x, y - dz * o, z + dy * o - 0.13 * (x / 1.12) ** 2]; };
  n.sheet((u, v) => { const x = (u * 2 - 1) * half(v), k = Math.sqrt(Math.max(0, 1 - (u * 2 - 1) ** 2)) * Math.sin(Math.PI * Math.min(1, Math.max(0, v))) ** 0.6; return on(x, v, 0.018 + 0.125 * k); }, less(26, fine, 6), less(20, fine, 7), WHITE, OF.shell, { flip: true });
  n.sheet((u, v) => on((u * 2 - 1) * half(v), v, 0.012), less(12, fine, 3), less(16, fine, 6), "#1d4d50", OF.plain);
  if (fine > 0.3) { const many = 15; for (let k = 0; k < many; k += 1) { const t0 = 0.035 + (0.93 * k) / many, t1 = t0 + 0.93 / many - 0.011, w = half((t0 + t1) / 2) - 0.035; n.sheet((u, v) => on((u * 2 - 1) * w, mix(t0, t1, v), 0.010 - 0.026 * Math.sin(Math.PI * v) ** 0.45), less(12, fine, 4), 5, CREAM, OF.shell); } }
  // (Gold all round its edge.)
  const edge = (q) => { const a = q * TURN, t = 0.5 - 0.5 * Math.cos(a), s = Math.sin(a) < 0 ? -1 : 1; return on(s * half(Math.min(0.99999, Math.max(0.00001, t))), t, 0.012); };
  bar(n, edge, 0.014, less(7, fine, 3), less(120, fine, 24), GOLD, OF.light, { shut: true, side: (v, p) => [p[0] * 0.4, p[1] - 0.6, p[2]] });
  // (Under it a keel of light, and the plate it hangs over.)
  n.sheet((u, v) => { const a = u * TURN; return [Math.cos(a) * 0.55 * v, 0.262, -0.06 + Math.sin(a) * 0.05 * v]; }, less(28, fine, 8), 1, SEA, OF.light, { face: () => [0, -1, 0] });
  const foot = (rows, dye, kind) => n.sheet((u, v) => { const t = v * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(t)), y = mix(rows[i][0], rows[i + 1][0], t - i), r = mix(rows[i][1], rows[i + 1][1], t - i), a = -u * TURN; return [Math.cos(a) * (0.62 + r), y, -0.06 + Math.sin(a) * (0.12 + r)]; }, less(40, fine, 10), rows.length - 1, dye, kind);
  foot([[0, 0.17], [0.03, 0.165], [0.05, 0.12], [0.052, 0.04]], WHITE, OF.shell); foot([[0.050, 0.075], [0.057, 0.06], [0.050, 0.045]], GOLD, OF.light); foot([[0.052, 0.038], [0.054, 0.012]], GLOW, OF.light); foot([[0.052, 0.012], [0.052, -0.119]], WHITE, OF.shell); return n.done();
};

/** A lamp 5.4 high: a stalk that bends over, two leaves where it does, and under its tip a bowl of light that hangs by nothing. Its light falls at x 1.45. */
const mast = (fine) => {
  const n = createNet(), at = bent([[0, 0.1, 0], [-0.07, 1.2, 0], [-0.10, 2.5, 0], [0.02, 3.8, 0], [0.38, 4.85, 0], [0.92, 5.32, 0], [1.45, 5.30, 0]]), m = less(12, fine, 5);
  n.lathe([[0, 0.24], [0.03, 0.235], [0.06, 0.20], [0.16, 0.12], [0.34, 0.088], [0.5, 0.08]], less(20, fine, 7), WHITE, OF.shell); ring(n, fine, 0.055, 0.215, 0.012, GOLD, OF.light, 0, 0, 24); bar(n, at, (t) => 0.082 * (1 - t) ** 0.7 + 0.020, m, less(36, fine, 9), WHITE, OF.shell);
  for (const t of [0.12, 0.135, 0.60]) bar(n, (v) => at(t + v * 0.006), (v) => 0.082 * (1 - t) ** 0.7 + 0.030 + 0 * v, m, 1, GOLD, OF.light);
  // (Light down the side that looks to the way.)
  n.sheet((u, v) => { const t = mix(0.17, 0.585, v), p = at(t), r = 0.082 * (1 - t) ** 0.7 + 0.023; return [p[0] + r, p[1], (u - 0.5) * 0.024]; }, 1, less(20, fine, 5), GLOW, OF.light, { face: () => [1, 0, 0] });
  for (const s of [-1, 1]) { const leaf = bent([[0.03, 3.85, s * 0.03], [0.10, 4.35, s * 0.17], [0.42, 4.95, s * 0.25], [0.95, 5.32, s * 0.19], [1.45, 5.42, s * 0.05]]); bar(n, leaf, (t) => 0.026 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.84)) + 0.006, less(8, fine, 4), less(26, fine, 7), WHITE, OF.shell, { side: [0, 0, 1] }); }
  n.lathe([[4.94, 0.02], [4.95, 0.20], [4.99, 0.33], [5.05, 0.39], [5.055, 0.36], [5.03, 0.2], [5.02, 0.02]], less(30, fine, 9), WHITE, OF.shell, { x: 1.45 }); ring(n, fine, 5.052, 0.385, 0.014, GOLD, OF.light, 1.45, 0, 32); plate(n, fine, 4.938, 0, 0.215, SOFT, OF.light, -1, 1.45, 0, 28); plate(n, fine, 5.04, 0.05, 0.33, SEA, OF.light, 1, 1.45, 0, 28); ring(n, fine, 5.20, 0.10, 0.010, SEA, OF.light, 1.45, 0, 20); return n.done();
};

/** A low lantern: a bud on a white foot, its cap hangs over the light. */
const lantern = (fine) => { const n = createNet(), m = less(20, fine, 7); n.lathe([[0, 0.13], [0.025, 0.125], [0.07, 0.07], [0.3, 0.045], [0.58, 0.05], [0.72, 0.085], [0.78, 0.115], [0.785, 0.09], [0.775, 0.02]], m, WHITE, OF.shell); ring(n, fine, 0.782, 0.108, 0.008, GOLD, OF.light, 0, 0, 20); n.lathe([[0.79, 0.03], [0.82, 0.062], [0.86, 0.066], [0.895, 0.03], [0.90, 0.005]], m, SOFT, OF.light); n.lathe([[0.905, 0.02], [0.915, 0.125], [0.93, 0.13], [0.965, 0.095], [0.99, 0.04], [1.0, 0.004]], m, WHITE, OF.shell); ring(n, fine, 0.922, 0.13, 0.007, GOLD, OF.light, 0, 0, 20); return n.done(); };

/** The sign of a halt: two bows of white that part and meet again, between them a disc with the train's picture and the line with its four stops. Both its sides are read. */
const haltSign = (fine) => {
  const n = createNet(), m = less(24, fine, 8), S = 26; n.lathe([[0, 0.40], [0.03, 0.395], [0.055, 0.34], [0.075, 0.16], [0.16, 0.06], [0.2, 0.0]], m, WHITE, OF.shell); ring(n, fine, 0.052, 0.355, 0.012, GOLD, OF.light, 0, 0, 30);
  for (const s of [-1, 1]) { const at = bent([[s * 0.03, 0.08, 0], [s * 0.13, 0.6, 0], [s * 0.235, 1.3, 0], [s * 0.36, 2.1, 0], [s * 0.44, 2.7, 0], [s * 0.33, 3.25, 0], [s * 0.04, 3.62, 0]]); bar(n, at, (t) => 0.052 * Math.sin(Math.PI * (0.10 + 0.82 * t)) ** 0.7 + 0.008, less(10, fine, 5), less(34, fine, 9), WHITE, OF.shell); n.sheet((u, v) => { const p = at(mix(0.06, 0.95, v)), t = mix(0.06, 0.95, v), r = 0.052 * Math.sin(Math.PI * (0.10 + 0.82 * t)) ** 0.7 + 0.011; return [p[0] - s * r, p[1], (u - 0.5) * 0.020]; }, 1, less(28, fine, 7), GLOW, OF.light, { face: () => [-s, 0, 0] }); bar(n, (v) => at(0.085 + v * 0.012), 0.047, less(10, fine, 5), 1, GOLD, OF.light); }
  // (The disc.)
  const Y = 2.72; n.sheet((u, v) => { const a = v * TURN, c = u * TURN, r = 0.315 + Math.cos(c) * 0.020; return [Math.cos(a) * r, Y + Math.sin(a) * r, Math.sin(c) * 0.030]; }, less(8, fine, 4), less(S * 1.6, fine, 12), GOLD, OF.light, { flip: true });
  for (const s of [-1, 1]) {
    const face = { face: () => [0, 0, s] }, patch = (x0, x1, y0, y1, dye, o, k = 5) => n.sheet((u, v) => { const a = u * TURN, c = Math.cos(a), q = Math.sin(a), r = (Math.abs(c) ** k + Math.abs(q) ** k) ** (-1 / k) * v; return [(x0 + x1) / 2 + ((x1 - x0) / 2) * c * r, Y + (y0 + y1) / 2 + ((y1 - y0) / 2) * q * r, s * o]; }, less(24, fine, 8), 1, dye, dye === DEEP ? OF.shell : OF.light, face);
    n.sheet((u, v) => { const a = u * TURN; return [Math.cos(a) * 0.31 * v, Y + Math.sin(a) * 0.31 * v, s * 0.012]; }, less(S, fine, 10), 1, DEEP, OF.shell, face);
    if (fine > 0.2) { patch(-0.165, 0.165, -0.085, 0.10, SEA, 0.016); patch(-0.135, -0.055, -0.01, 0.065, DEEP, 0.019); patch(-0.035, 0.045, -0.01, 0.065, DEEP, 0.019); patch(0.065, 0.135, -0.01, 0.065, DEEP, 0.019); patch(-0.19, 0.19, -0.135, -0.118, WARM, 0.016); }
    // (The line: four stops, one under the other.)
    n.sheet((u, v) => [(u - 0.5) * 0.17 * (1 + 0.25 * v), mix(1.18, 2.22, v), s * 0.010], 1, 1, DEEP, OF.shell, face); n.sheet((u, v) => [(u - 0.5) * 0.012, mix(1.28, 2.12, v), s * 0.014], 1, 1, SEA, OF.light, face); for (let k = 0; k < 4; k += 1) n.sheet((u, v) => { const a = u * TURN; return [Math.cos(a) * 0.026 * v, 1.28 + k * 0.28 + Math.sin(a) * 0.026 * v, s * 0.017]; }, less(12, fine, 6), 1, k === 3 ? WARM : SEA, OF.light, face);
  }
  return n.done();
};

/** A teleporter: steps of white and gold round a pool of dark glass with light in it, and three horns that lean in over it, rings of light between them. One steps in from any side. */
const telering = (fine) => {
  const n = createNet(), m = less(56, fine, 14); n.lathe([[0, 2.02], [0.035, 2.03], [0.055, 1.98], [0.06, 1.80], [0.095, 1.78], [0.115, 1.72], [0.12, 1.50], [0.112, 1.46]], m, WHITE, OF.shell); ring(n, fine, 0.052, 1.985, 0.014, GOLD, OF.light); ring(n, fine, 0.115, 1.735, 0.012, GOLD, OF.light); ring(n, fine, 0.115, 1.475, 0.012, GOLD, OF.light); n.lathe([[0.012, 2.034], [0.030, 2.040]], m, GLOW, OF.light); n.lathe([[0.066, 1.803], [0.088, 1.788]], m, GLOW, OF.light);
  plate(n, fine, 0.112, 0, 1.47, DEEP, OF.shell); for (const [r, w] of [[1.34, 0.022], [0.92, 0.014], [0.40, 0.03]]) plate(n, fine, 0.118, r, r + w, SEA, OF.light); if (fine > 0.2) for (let k = 0; k < 24; k += 1) { const a = (k / 24) * TURN, c = Math.cos(a), s = Math.sin(a), long = k % 2 ? 1.06 : 1.27; n.sheet((u, v) => { const r = mix(0.97, long, v), w = (u - 0.5) * 0.030 * (1 - v * 0.7); return [c * r - s * w, 0.118, s * r + c * w]; }, 1, 1, k % 2 ? SEA : WARM, OF.light, { face: UP }); }
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * TURN + 0.52, at = (t) => { const r = 1.72 - 1.25 * t ** 2.4, b = a + 0.5 * t; return [Math.cos(b) * r, 0.10 + 3.3 * t, Math.sin(b) * r]; }, wide = (t) => 0.105 * (1 - t) ** 0.6 + 0.014, side = [-Math.sin(a), 0, Math.cos(a)];
    bar(n, at, wide, less(14, fine, 5), less(30, fine, 7), WHITE, OF.shell, { side }); n.lathe([[0.10, 0.20], [0.13, 0.19], [0.17, 0.145], [0.24, 0.12]], less(18, fine, 6), WHITE, OF.shell, { x: at(0.02)[0], z: at(0.02)[2] }); for (const [t, w] of [[0.045, 0.010], [0.40, 0.012], [0.965, 0.012]]) bar(n, (v) => at(t + v * w), wide(t) + 0.011, less(14, fine, 5), 1, GOLD, OF.light, { side });
    n.sheet((u, v) => { const t = mix(0.07, 0.95, v), p = at(t), l = Math.hypot(p[0], p[2]) || 1, w = wide(t) + 0.006, c = (u - 0.5) * 0.026; return [p[0] - (p[0] / l) * w - (p[2] / l) * c, p[1], p[2] - (p[2] / l) * w + (p[0] / l) * c]; }, 1, less(26, fine, 6), GLOW, OF.light, { face: (u, v) => { const p = at(v), l = Math.hypot(p[0], p[2]) || 1; return [-p[0] / l, 0, -p[2] / l]; } });
  }
  for (const [y, r] of [[1.42, 1.40], [2.35, 1.10], [2.98, 0.74]]) { ring(n, fine, y, r, 0.015, SEA, OF.light); ring(n, fine, y + 0.035, r + 0.035, 0.013, GOLD, OF.light); } return n.done();
};

/** For a kit of shapes (kitCanal.js), as that has them; it goes last, for some of these stand in the place of plainer ones. */
export const streetShapes = () => ({ bench: [bench, [24, 70, 200, 700], true, [wall(-1.12, -0.42, 1.12, 0.46)]], mast: [mast, [45, 160, 900], true, 0.2], lantern: [lantern, [30, 120, 700], false, 0.11], haltsign: [haltSign, [45, 200], true, HALTSIGN], telering: [telering, [45, 160, 900], true, TELERING] });
