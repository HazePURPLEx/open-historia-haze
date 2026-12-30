/*! Open Historia — how a plot of homes lies on a world that has grown green: a few white houses round a stream, among trees © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// After a model of a small town in a park (Meshy, CC0). ground/houses.js asks for it where the air is open and the land green; the map (buildings.js) and whoever walks there (walk/greenTown.js) lay it out from the same lines.
// Metres here, from the middle of the plot: x east, z south. A plot is one of four that are the mirror of each other, and what stands at two of its places changes too, by `hash` alone. Pure.
import { hash } from "./land.js";

// Two towers and the market or the glasshouse, five low houses. (All of them clear of the lines below.)
const TOWERS = [["rings", -20, -27, 7.5, 7.5, 7], ["arch", 10, -30, 7, 5.6, 10]], LOW = [[29, -22, 6.6, 4.8], [-41, -10, 6.4, 4.4], [10.5, 28.6, 6.8, 4.8], [-34, 32, 6, 4.4], [33, 28.3, 6, 4.8]];
// (From the middle of a plot to its side, inside the kerb.)
const EDGE = 54.8;
const LINES = {
  stream: [[-46, 18, 2.2], [-40, 18.5, 3.4], [-32, 17.5, 3.6], [-22, 12.5, 3.6], [-12, 5.5, 4.6], [-2, 2.5, 5.2], [8, 3, 4.6], [18, 8, 3.8], [27, 9.5, 3.4], [36, 6.5, 3.4], [44, 1, 2.2]],
  paths: [[[0, 53], [0, 38], [-0.5, 24], [-1, 12], [-1.5, 0], [-3.5, -12], [-4.5, -28], [-4.5, -53]], [[-57, 1], [-46, 0.5], [-32, -3], [-18, -8.5], [-3, -10.5], [12, -11.5], [28, -11], [42, -13], [54, -12]], [[-54, 13], [-49, 25], [-38, 24.8], [-24, 21.5], [-12, 16], [-1, 13.8], [12, 17.5], [26, 17], [38, 14.5], [48, 9], [57, 4]], [[31, 16.4], [32.5, 2], [34, -11.8]], [[-0.2, 40], [5, 41.5], [10, 43]]],
};
// (Between two of the low houses, and on the small square at the end of the last path, nothing grows.)
const SQUARE = [15.5, 43, 6.2], FREE = [SQUARE, [22.2, 25.5, 4.6], [22.2, 30.5, 4.6]];
/** How wide a path is, to each side of its middle. */
export const PATH = 1.25;
const sideOf = (at) => [hash(at, 1, 141) < 0.5 ? -1 : 1, hash(at, 2, 141) < 0.5 ? -1 : 1];
// A soft line through some points: [[x, z, …], …], about a metre and a half apart.
const soft = (rows, every = 1.6) => {
  const out = [], P = (n) => rows[Math.max(0, Math.min(rows.length - 1, n))];
  for (let n = 0; n < rows.length - 1; n += 1) { const [a, b, c, d] = [P(n - 1), P(n), P(n + 1), P(n + 2)], many = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / every)); for (let k = 0; k < many; k += 1) { const t = k / many; out.push(b.map((v, m) => 0.5 * (2 * v + (c[m] - a[m]) * t + (2 * a[m] - 5 * v + 4 * c[m] - d[m]) * t * t + (3 * v - a[m] - 3 * c[m] + d[m]) * t * t * t))); } }
  out.push([...rows.at(-1)]); return out;
};
const drawn = { stream: soft(LINES.stream), paths: LINES.paths.map((one) => soft(one)) };
/** The stream [[x, z, half its width], …], the paths [[[x, z], …], …] and where a path goes over the stream: { x, z, turn, half } (`turn` along the path, `half` how far it reaches); its small square and the ground that stays free: [x, z, r]. */
export const linesOn = (at) => {
  const [fx, fz] = sideOf(at), flip = (row) => row.map(([x, z, ...more]) => [x * fx, z * fz, ...more]), stream = flip(drawn.stream), paths = drawn.paths.map(flip);
  const bridges = [paths[0], paths[3]].map((path) => { const wet = path.filter(([x, z]) => stream.some(([a, c, r]) => Math.hypot(x - a, z - c) < r + 0.5)), [a, b] = [wet[0], wet.at(-1)]; return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, turn: Math.atan2(b[1] - a[1], b[0] - a[0]), half: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 1.6 }; });
  return { stream, paths, bridges, square: flip([SQUARE])[0], free: flip(FREE) };
};
/** What stands there: [{ kind, x, z, w, d: half its width and depth, floors, luck, look }]; `look` 1 where its door looks south, and 0 north. */
export const standsOnGreen = (at) => {
  const [fx, fz] = sideOf(at), glassy = hash(at, 3, 141) < 0.5, put = (kind, x, z, w, d, floors, n) => ({ kind, x: x * fx, z: z * fz, w, d, floors, luck: hash(at, n, 142), look: (z > 3 ? -1 : 1) * fz > 0 ? 1 : 0 });
  return [...TOWERS.map(([kind, x, z, w, d, floors], n) => put(kind, x, z, w, d, floors + Math.floor(hash(at, n, 143) * 3), n)), glassy ? put("glasshouse", -14, 31.5, 8.5, 8.5, 1, 2) : put("hall", -15, 31, 8.4, 5.2, 1, 2), ...LOW.map(([x, z, w, d], n) => put("villa", x, z, w, d, hash(at, n, 144) < 0.3 ? 3 : 2, n + 3))];
};
/** How far a spot is from the nearest line of a kind, less how wide that is there. */
export const besideLine = (rows, x, z, wide = 0) => { let best = Infinity; for (const row of rows) { const a = x - row[0], c = z - row[1], r = row[2] ?? wide, reach = best + r; if (a < reach && -a < reach && c < reach && -c < reach) best = Math.min(best, Math.hypot(a, c) - r); } return best; };
/** Whether something `r` wide can stand at x, z, and what that is worked out by: { edge, house, path, clear(x, z, r) }, each how far off that is (`path`, `house`: under 0 on it). */
export const roomOnGreen = (at) => {
  const { stream, paths, free } = linesOn(at), homes = standsOnGreen(at), house = (x, z) => Math.min(...homes.map((one) => Math.hypot(Math.max(0, Math.abs(x - one.x) - one.w), Math.max(0, Math.abs(z - one.z) - one.d)))), edge = (x, z) => Math.min(EDGE - Math.abs(z), EDGE - (Math.abs(x) * 0.866 + Math.abs(z) * 0.5)), path = (x, z) => Math.min(...paths.map((row) => besideLine(row, x, z, PATH)));
  return { edge, house, path, clear: (x, z, r) => edge(x, z) > r && house(x, z) > r && path(x, z) > r * 0.6 && besideLine(stream, x, z) > r * 0.6 + 0.4 && free.every(([a, c, q]) => Math.hypot(x - a, z - c) > q + r * 0.6) };
};
/** Its trees, thicker towards the edge: [{ x, z, r }]. */
export const treesOnGreen = (at, { clear } = roomOnGreen(at)) => { const stand = []; for (let n = 0; n < 420 && stand.length < 58; n += 1) { const a = hash(n, at, 154) * 6.283, k = 57 * hash(n, at, 155) ** 0.42, x = Math.cos(a) * k, z = Math.sin(a) * k, r = 1.2 + 1.9 * hash(n, at, 156) ** 1.3; if (clear(x, z, r * 0.55 + 0.6) && !stand.some((one) => Math.hypot(one.x - x, one.z - z) < (one.r + r) * 0.62)) stand.push({ x, z, r }); } return stand; };
/** Wind wheels in a row at the south of a plot of power, where the air is thick and the world green: [[x, z], …], how high their middle is and how long a blade. */
export const WHEELS = Object.freeze({ at: [[-26, 51.5], [0, 51.5], [26, 51.5]], high: 27, blade: 11.6 });
