/*! Open Historia — buildings everybody knows, which the map has only as plain blocks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map says how wide and how high a tower is, not that it has a clock or a point. Those here are built by hand at their real places, to their real sizes, in the stead of the map's blocks (`clears`: so far
// round it), and some houses only get walls of another kind (`as`). Beside the picture (make.js).
import { block, face, lin, MADE, quad } from "./houses.js";
import { middleOf, onNet } from "./pieces.js";

const METAL = 2, SAND = lin("#cdb793"), WEATHERED = lin("#a8936c"), GOLD = lin("#b98a2c"), IRON = lin("#343b43"), DARK = lin("#0c0e10"), BLUE = lin("#1a2f55"), DIAL = lin("#e6e0cd"), PALE = lin("#d3c9b6"), STEEL = lin("#c9d2d6");
// Four corners, whichever way they go round, seen from the side `n` points to.
const plate = (b, p, n, c, kind, uv) => { const u = p[2].map((v, k) => v - p[0][k]), w = p[1].map((v, k) => v - p[0][k]), over = (u[1] * w[2] - u[2] * w[1]) * n[0] + (u[2] * w[0] - u[0] * w[2]) * n[1] + (u[0] * w[1] - u[1] * w[0]) * n[2]; if (over < 0) quad(b, [...p].reverse(), n, c, kind, 0.2, [...uv].reverse()); else quad(b, p, n, c, kind, 0.2, uv); };
/** What a landmark is put together from, round a middle and turned: across (`a`) and along (`d`) in metres, heights over its foot. */
const kit = (b, X, foot, Z, turn) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = (a, d) => [X + a * c - d * s, Z + a * s + d * c];
  const me = {
    at, box: (a, d, hw, hd, y0, y1, kind, colour, luck = 0.2) => { const [x, z] = at(a, d); block(b, x, z, hw, hd, foot + y0, foot + y1, turn, kind, colour, luck); return me; },
    /** Four leaning sides, from half as wide as `h0` at y0 to `h1` at y1. */
    lean(h0, y0, h1, y1, kind, colour, luck = 0.2) { const ring = (h, y) => [[h, h], [-h, h], [-h, -h], [h, -h]].map(([p, q]) => { const [x, z] = at(p, q); return [x, foot + y, z]; }), low = ring(h0, y0), top = ring(h1, y1); for (let n = 0; n < 4; n += 1) { const m = (n + 1) % 4; face(b, [low[n], low[m], top[m], top[n]], colour, kind, luck); } return me; },
    /** Something round, its width going with its height: [[y, r], …], about `a`, `d`. */
    lathe(a, d, rows, kind, colour, sides = 12, luck = 0.2) { const [x, z] = at(a, d); for (let n = 1; n < rows.length; n += 1) { const [y0, r0] = rows[n - 1], [y1, r1] = rows[n], k = Math.hypot(y1 - y0, r0 - r1) || 1, up = (r0 - r1) / k, out = (y1 - y0) / k; let was = null; for (let q = 0; q <= sides; q += 1) { const t = (q / sides) * Math.PI * 2, cx = Math.cos(t), cz = Math.sin(t), row = [[r0, y0], [r1, y1]].map(([r, y]) => b.point(x + cx * r, foot + y, z + cz * r, cx * out, up, cz * out, colour, kind, luck, -t * Math.max(r0, r1), y)); if (was) { b.three(was[0], was[1], row[1]); b.three(was[0], row[1], row[0]); } was = row; } } return me; },
    /** A bar from one point to another, four-sided. */
    bar(from, to, r, kind, colour) { const w = [from, to].map(([a, y, d]) => { const [x, z] = at(a, d); return [x, foot + y, z]; }), v = w[1].map((q, n) => q - w[0][n]), l = Math.hypot(...v) || 1, u = v.map((q) => q / l), side = Math.abs(u[1]) < 0.9 ? [u[2], 0, -u[0]] : [1, 0, 0], sl = Math.hypot(...side), p = side.map((q) => q / sl), o = [u[1] * p[2] - u[2] * p[1], u[2] * p[0] - u[0] * p[2], u[0] * p[1] - u[1] * p[0]], ends = [p, o, p.map((q) => -q), o.map((q) => -q)]; for (let n = 0; n < 4; n += 1) { const f = ends[n], g = ends[(n + 1) % 4], normal = f.map((q, k) => (q + g[k]) * Math.SQRT1_2); plate(b, [w[0].map((q, k) => q + f[k] * r), w[0].map((q, k) => q + g[k] * r), w[1].map((q, k) => q + g[k] * r), w[1].map((q, k) => q + f[k] * r)], normal, colour, kind, [[0, 0], [r, 0], [r, l], [0, l]]); } return me; },
    /** What is laid on a wall: `side` 0 to 3, `out` from the middle; corners [across, up] in turn as one stands before it. */
    laid(side, out, corners, kind, colour) { const t = (side * Math.PI) / 2, p = corners.map(([u, y]) => { const [x, z] = at(Math.cos(t) * out + Math.sin(t) * u, Math.sin(t) * out - Math.cos(t) * u); return [x, foot + y, z]; }), [ox, oz] = at(Math.cos(t), Math.sin(t)); plate(b, p, [ox - X, 0, oz - Z], colour, kind, corners); return me; },
    round: (h) => [[h, h], [-h, h], [-h, -h], [h, -h]].flatMap(([p, q]) => at(p, q)),
  }; return me;
};

// The strokes of the numbers on a clock: I a bar, V and X two that lean, each [how far to the side at the foot, at the top], in parts of their height.
const STROKES = { I: [[0, 0]], V: [[0, -0.24], [0, 0.24]], X: [[-0.24, 0.24], [0.24, -0.24]] }, WIDTH = { I: 0.24, V: 0.6, X: 0.62 }, HOURS = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
/** A clock on each side: `y`: its middle, `r`: its half. It stands at twenty to seven. */
const clock = (k, out, y, r) => {
  const spin = (a, u, v) => [Math.cos(a) * u + Math.sin(a) * v, y - Math.sin(a) * u + Math.cos(a) * v], bar = (side, over, a, u0, v0, u1, v1, w, kind, colour) => { const l = Math.hypot(u1 - u0, v1 - v0) || 1, nx = ((v1 - v0) / l) * w * 0.5, ny = (-(u1 - u0) / l) * w * 0.5; k.laid(side, out + over, [[u0 - nx, v0 - ny], [u0 + nx, v0 + ny], [u1 + nx, v1 + ny], [u1 - nx, v1 - ny]].map(([p, q]) => spin(a, p, q)), kind, colour); }, disc = (side, over, rr, colour, kind) => { for (let n = 0; n < 20; n += 1) { const [a, m, c] = [n, n + 0.5, n + 1].map((q) => (q * Math.PI) / 10); k.laid(side, out + over, [spin(0, 0, 0), spin(a, 0, rr), spin(m, 0, rr), spin(c, 0, rr)], kind, colour); } };
  const ring = (side, over, rr, w, colour) => { for (let n = 0; n < 60; n += 1) { const a = (n * Math.PI) / 30, c = ((n + 1) * Math.PI) / 30; k.laid(side, out + over, [spin(a, 0, rr - w), spin(a, 0, rr), spin(c, 0, rr), spin(c, 0, rr - w)], MADE.plain, colour); } };
  for (let side = 0; side < 4; side += 1) {
    disc(side, 0.02, r, GOLD, METAL); disc(side, 0.05, r * 0.955, BLUE, MADE.plain); disc(side, 0.08, r * 0.915, DIAL, MADE.dial); ring(side, 0.1, r * 0.775, r * 0.014, BLUE); ring(side, 0.1, r * 0.575, r * 0.014, BLUE); ring(side, 0.1, r * 0.3, r * 0.01, BLUE);
    for (let n = 0; n < 60; n += 1) bar(side, 0.1, (n * Math.PI) / 30, 0, r * (n % 5 ? 0.85 : 0.79), 0, r * 0.905, r * (n % 5 ? 0.012 : 0.03), MADE.plain, BLUE);
    for (let n = 0; n < 24; n += 1) bar(side, 0.095, (n * Math.PI) / 12, 0, r * 0.3, 0, r * 0.57, r * 0.007, MADE.plain, BLUE);
    HOURS.forEach((text, n) => { const tall = r * 0.165, all = [...text].reduce((sum, one) => sum + WIDTH[one], 0); let u = -all / 2; for (const one of text) { for (const [foot, top] of STROKES[one]) bar(side, 0.1, (n * Math.PI) / 6, (u + WIDTH[one] / 2 + foot) * tall, r * 0.675 - tall / 2, (u + WIDTH[one] / 2 + top) * tall, r * 0.675 + tall / 2, r * 0.024, MADE.plain, BLUE); u += WIDTH[one]; } });
    bar(side, 0.14, ((6 + 40 / 60) * Math.PI) / 6, 0, -r * 0.13, 0, r * 0.5, r * 0.06, MADE.plain, BLUE); bar(side, 0.18, (40 * Math.PI) / 30, 0, -r * 0.18, 0, r * 0.86, r * 0.035, MADE.plain, BLUE);
  }
};

const elizabethTower = (b, x, foot, z, full) => {
  const k = kit(b, x, foot, z, Math.atan2(1, 13.2)), S = MADE.stone; k.box(0, 0, 6, 6, -2, 49, MADE.gothic, SAND);
  for (const a of [-6, 6]) for (const d of [-6, 6]) k.box(a, d, 0.85, 0.85, -2, 65, S, SAND).lathe(a, d, [[65, 0.85], [66.2, 0.6], [70, 0.06]], S, SAND, 8);
  if (full) for (let n = -4; n <= 4; n += 1) for (const f of [-1, 1]) k.box(n * 1.2, f * 6.05, 0.13, 0.2, 4, 48, S, SAND).box(f * 6.05, n * 1.2, 0.2, 0.13, 4, 48, S, SAND); for (let y = 6; y < 48; y += 8.2) k.box(0, 0, 6.35, 6.35, y, y + 0.42, S, WEATHERED);
  k.box(0, 0, 6.6, 6.6, 47.6, 48.6, S, WEATHERED).box(0, 0, 6.95, 6.95, 48.6, 50, S, SAND).box(0, 0, 6.7, 6.7, 50, 62.2, S, SAND).box(0, 0, 7.05, 7.05, 62.2, 63, S, GOLD);
  if (full) { for (const f of [-1, 1]) for (const e of [-1, 1]) { const y = e < 0 ? 51.5 : 60.8; k.box(e * 4.05, f * 6.75, 0.2, 0.14, 51.6, 60.9, METAL, GOLD).box(f * 6.75, e * 4.05, 0.14, 0.2, 51.6, 60.9, METAL, GOLD).box(0, f * 6.75, 4.25, 0.14, y, y + 0.35, METAL, GOLD).box(f * 6.75, 0, 0.14, 4.25, y, y + 0.35, METAL, GOLD); } clock(k, 6.7, 56.2, 3.75); } else for (let side = 0; side < 4; side += 1) k.laid(side, 6.8, [[-3.6, 52.6], [3.6, 52.6], [3.6, 59.8], [-3.6, 59.8]], 14, DIAL);
  k.box(0, 0, 5.6, 5.6, 63, 67.4, 14, DARK); for (let n = -5; n <= 5; n += full ? 1 : 2) for (const f of [-1, 1]) k.box(n * 1.18, f * 6.1, 0.2, 0.3, 63, 67, S, SAND).box(f * 6.1, n * 1.18, 0.3, 0.2, 63, 67, S, SAND);
  k.box(0, 0, 6.8, 6.8, 67, 67.9, S, GOLD).lean(6.6, 67.9, 3.5, 77.5, MADE.slate, IRON); if (full) for (const y of [70, 73]) for (const n of [-1, 0, 1]) for (const f of [-1, 1]) { const h = 6.6 - ((y - 67.9) / 9.6) * 3.1; k.box(n * 2.1, f * (h - 0.25), 0.42, 0.45, y, y + 1.3, METAL, GOLD).box(f * (h - 0.25), n * 2.1, 0.45, 0.42, y, y + 1.3, METAL, GOLD); }
  k.box(0, 0, 3.75, 3.75, 77.3, 77.9, S, GOLD).box(0, 0, 2.7, 2.7, 77.9, 82, 14, DARK); for (let n = -3; n <= 3; n += full ? 1 : 2) for (const f of [-1, 1]) k.box(n * 1.02, f * 3.1, 0.15, 0.2, 77.9, 81.8, S, GOLD).box(f * 3.1, n * 1.02, 0.2, 0.15, 77.9, 81.8, S, GOLD);
  k.box(0, 0, 3.6, 3.6, 81.8, 82.4, S, GOLD).lean(3.4, 82.4, 0.25, 93, MADE.slate, IRON).lathe(0, 0, [[92.6, 0.3], [93.4, 0.5], [94, 0.2], [96.3, 0.05]], METAL, GOLD, 10); return k.round(6.9);
};
const shard = (b, x, foot, z) => { const k = kit(b, x, foot, z, 0.5), glass = lin("#7f96a1"); for (let n = 0; n < 24; n += 1) { const y = n * 12.6, h = (33 - n * 1.22) * Math.SQRT1_2; k.box(0, 0, h, h, n ? y : -3, y + 12.6, MADE.glass, glass, 0.31); } k.bar([-2, 300, 0], [-0.5, 309.6, 0], 0.7, METAL, STEEL).bar([2, 300, 1], [1, 305, 0.5], 0.7, METAL, STEEL); return k.round(23); };
const gherkin = (b, x, foot, z) => { const k = kit(b, x, foot, z, 0), rows = Array.from({ length: 19 }, (_, n) => { const t = n / 18; return [t * 180, 28.5 * Math.sin(Math.PI * (0.31 + 0.69 * t)) ** 0.72 + 0.01]; }); k.lathe(0, 0, [[-3, rows[0][1]], ...rows], MADE.glass, lin("#4d666c"), 36, 0.4); return Array.from({ length: 12 }, (_, n) => [x + Math.cos((n * Math.PI) / 6) * 23, z + Math.sin((n * Math.PI) / 6) * 23]).flat(); };
/** The wheel on the bank: its rim, its spokes and the thirty-two cabins on it, held from one side by two legs. */
const eye = (b, x, foot, z, full) => {
  const k = kit(b, x, foot, z, -1.446), R = 60, MID = 73, spot = (a, r, d) => [Math.cos(a) * r, MID + Math.sin(a) * r, d], N = full ? 64 : 32; for (let n = 0; n < N; n += 1) { const a = (n / N) * Math.PI * 2, c = ((n + 1) / N) * Math.PI * 2; for (const d of [-1.4, 1.4]) k.bar(spot(a, R, d), spot(c, R, d), 0.38, METAL, STEEL); k.bar(spot(a, R - 3, 0), spot(c, R - 3, 0), 0.32, METAL, STEEL); if (full) k.bar(spot(a, R, -1.4), spot(c, R - 3, 0), 0.14, METAL, STEEL).bar(spot(a, R, 1.4), spot(c, R - 3, 0), 0.14, METAL, STEEL).bar(spot(a, R, -1.4), spot(a, R, 1.4), 0.16, METAL, STEEL); k.bar(spot(a, 1.6, n % 2 ? 5 : -5), spot(a, R - 3, 0), 0.055, METAL, STEEL); }
  for (let n = 0; n < 32; n += 1) { const a = (n / 32) * Math.PI * 2, [p, y] = spot(a, R + 2.6, 0); k.lathe(p, 0, [[y - 1.9, 0.2], [y - 1.5, 1.3], [y - 0.6, 1.9], [y + 0.6, 1.9], [y + 1.5, 1.3], [y + 1.9, 0.2]], MADE.glass, lin("#9fb2ba"), full ? 12 : 6, 0.3); }
  k.bar([0, MID, -7], [0, MID, 9], 1.7, METAL, STEEL); for (const s of [-1, 1]) k.bar([s * 11, 0, 26], [s * 0.8, MID, 8.5], 1.25, METAL, STEEL); return k.round(6);
};

/** The iron tower of Paris: four legs of lattice that lean in on each other, three floors, an arch between every two legs. Its corners point north, east, south and west. */
const eiffelTower = (b, x, foot, z, full) => {
  const k = kit(b, x, foot, z, Math.PI / 4), I = MADE.iron, C = lin("#7a624a"), D = lin("#5f4b39"), S = MADE.stone, mix = (rows, y) => { let n = 1; while (n < rows.length - 1 && rows[n][0] < y) n += 1; const [y0, a, c] = rows[n - 1], [y1, d, e] = rows[n], t = (y - y0) / (y1 - y0); return [a + (d - a) * t, c + (e - c) * t]; };
  // (From the middle to the outside of a leg, and to its inside, at every height.)
  const LEG = [[0, 62.5, 37.5], [15, 54.4, 31.6], [30, 47.2, 26.4], [45, 40.6, 21.8], [57.6, 35.4, 18.4], [75, 29.6, 14.8], [95, 24.2, 11.4], [115.7, 19.6, 8.6]], UP = [[115.7, 18.4, 8], [135, 15.4, 5.4], [155, 12.9, 3], [175, 11, 1], [195, 9.4, 0.2], [235, 7, 0.1], [276, 5.1, 0]], step = full ? 7.2 : 14.4, thick = full ? 0.62 : 0.85, thin = full ? 0.26 : 0.5;
  for (const s of [-1, 1]) for (const t of [-1, 1]) { const at = (y, n) => { const [o, i] = mix(LEG, y), [u, v] = [[o, o], [i, o], [i, i], [o, i]][n]; return [u * s, y, v * t]; }; for (const [u, v] of [[60.5, 60.5], [39.5, 60.5], [39.5, 39.5], [60.5, 39.5]]) k.box(u * s, v * t, 3.6, 3.6, -2, 3.4, S, PALE); for (let y = 1; y < 115; y += step) { const top = Math.min(115.7, y + step); for (let n = 0; n < 4; n += 1) { const m = (n + 1) % 4; k.bar(at(y, n), at(top, n), thick, I, C).bar(at(y, n), at(top, m), thin, I, C).bar(at(y, m), at(top, n), thin, I, C).bar(at(top, n), at(top, m), thin, I, D); } } }
  for (let y = 115.7; y < 275; y += step * 1.12) { const top = Math.min(276, y + step * 1.12), [o0, i0] = mix(UP, y), [o1, i1] = mix(UP, top); for (const s of [-1, 1]) for (const t of [-1, 1]) { k.bar([o0 * s, y, o0 * t], [o1 * s, top, o1 * t], thick * 0.9, I, C); if (i0 > 0.5) k.bar([i0 * s, y, o0 * t], [i1 * s, top, o1 * t], thin * 1.3, I, C).bar([o0 * s, y, i0 * t], [o1 * s, top, i1 * t], thin * 1.3, I, C); } for (const s of [-1, 1]) for (const [p, q] of [[(u, v, w) => [u, v, w], 1], [(u, v, w) => [w, v, u], 1]]) k.bar(p(-o0 * q, y, o0 * s), p(o1, top, o1 * s), thin, I, C).bar(p(o0, y, o0 * s), p(-o1, top, o1 * s), thin, I, C).bar(p(-o1, top, o1 * s), p(o1, top, o1 * s), thin, I, D); }
  // (The two lower floors go round a hole; each has a gallery with small arches under it.)
  const floor = (y, h, w, high) => { for (const f of [-1, 1]) k.box(0, f * (h - w / 2), h, w / 2, y, y + high, I, C).box(f * (h - w / 2), 0, w / 2, h - w, y, y + high, I, C); for (const f of [-1, 1]) k.box(0, f * h, h + 0.7, 0.35, y + high, y + high + 1.2, I, D).box(f * h, 0, 0.35, h + 0.7, y + high, y + high + 1.2, I, D); if (full) for (let u = -h + 1.5; u < h; u += 2.4) for (const f of [-1, 1]) k.box(u, f * (h + 0.12), 0.2, 0.2, y - 1.6, y + high, I, D).box(f * (h + 0.12), u, 0.2, 0.2, y - 1.6, y + high, I, D); };
  floor(55.6, 36.2, 14, 4.2); floor(113.6, 20.6, 9, 3.6); k.box(0, 0, 14, 0.1, 58, 58.2, I, D).box(0, 0, 8.4, 8.4, 274.5, 279.5, I, C).box(0, 0, 9, 9, 279.5, 280.3, I, D).box(0, 0, 5.2, 5.2, 280.3, 287, I, C).lathe(0, 0, [[287, 4.6], [290, 3.8], [293, 2], [296, 1.4], [301, 1.2]], I, C, 12).bar([0, 300, 0], [0, 330, 0], 0.55, I, D);
  const N = full ? 28 : 14; for (const f of [-1, 1]) for (const turned of [false, true]) { const p = (a, r) => { const u = Math.cos(a) * r, y = 13 + Math.sin(a) * r * 0.99, d = f * (mix(LEG, Math.max(0, y))[0] - 0.8); return turned ? [d, y, u] : [u, y, d]; }; for (let n = 0; n < N; n += 1) { const a = 0.05 + (n / N) * (Math.PI - 0.1), c = 0.05 + ((n + 1) / N) * (Math.PI - 0.1); k.bar(p(a, 37), p(c, 37), 0.5, I, C).bar(p(a, 41), p(c, 41), 0.42, I, C).bar(p(a, 37), p(c, 41), 0.2, I, D).bar(p(a, 41), p(a, 37), 0.2, I, D); } }
  return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([s, t]) => [[64, 64], [36, 64], [36, 36], [64, 36]].flatMap(([u, v]) => k.at(u * s, v * t)));
};

/** Where they stand: [lng, lat]. `high`: how high something may still stand on them. */
export const LANDMARKS = Object.freeze([
  { name: "Elizabeth Tower", at: [-0.12458, 51.500695], clears: 8.6, high: 96, build: elizabethTower },
  { name: "The Shard", at: [-0.0865, 51.5045], clears: 31, high: 300, build: shard },
  { name: "30 St Mary Axe", at: [-0.0803, 51.5145], clears: 27, high: 180, build: gherkin },
  { name: "London Eye", at: [-0.11968, 51.50334], clears: 0, along: { half: 72, wide: 36, turn: -1.446, over: 5 }, high: 135, build: eye },
  { name: "Eiffel Tower", at: [2.2945, 48.85826], clears: 78, high: 300, build: eiffelTower },
]);
/** Houses that have pointed windows between ribs, and the stone they are of: between [west, south, east, north]. */
export const POINTED = Object.freeze([{ name: "Palace of Westminster", in: [-0.12625, 51.4975, -0.1222, 51.50085], as: SAND }, { name: "Westminster Abbey", in: [-0.129, 51.49875, -0.12625, 51.50015], as: PALE }]);

const RAD = Math.PI / 180, spotOf = ([lng, lat]) => { const c = Math.cos(lat * RAD); return onNet(Math.sin(lng * RAD) * c, Math.sin(lat * RAD), Math.cos(lng * RAD) * c); };
/** The landmarks in a piece as it was read, the map's own blocks of them taken out of it: [{ x, z, build, high }]. */
export const marksIn = (piece, i, j, wide) => {
  const found = []; for (const { at, clears, along, build, high } of LANDMARKS) {
    const [a, b] = spotOf(at), x = (a - i) * wide, z = (b - j) * wide; if (x < -100 || z < -100 || x > wide + 100 || z > wide + 100) continue; if (x >= 0 && z >= 0 && x < wide && z < wide) found.push({ x, z, build, high });
    piece.houses = piece.houses.filter(({ rings, low, high: tall }) => { const [mx, mz] = middleOf(rings[0]), dx = mx - x, dz = mz - z; if (Math.hypot(dx, dz) < clears) return false; if (!along) return true; const c = Math.cos(along.turn), s = Math.sin(along.turn); return !(Math.abs(dx * c + dz * s) < along.half && Math.abs(-dx * s + dz * c) < along.wide && low > along.over && tall > along.over + 1); });
  }
  for (const { in: [west, south, east, north], as } of POINTED) { const [a, b] = spotOf([west, north]), [c, d] = spotOf([east, south]); if (c < i || a > i + 1 || d < j || b > j + 1) continue; for (const one of piece.houses) { const [mx, mz] = middleOf(one.rings[0]), u = i + mx / wide, v = j + mz / wide; if (u > a && u < c && v > b && v < d) one.as = as; } }
  return found;
};
