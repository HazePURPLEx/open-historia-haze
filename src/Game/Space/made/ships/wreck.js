/*! Open Historia — the Fate Engine's ships: what flies off one that is hit, and the missile that hit it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shaped from the same clay and drawn with the same surface as the ships (look.js): a torn plate with its ribs, a length of frame, a lump of what was inside, and a missile. In metres, each about 12.8 long: two of a battle's lengths. Who throws them about says how large each is.
import { hash, mix } from "../noise.js";
import { HULL } from "./clay.js";

const SKIN = "#85868a", UNDER = "#4c4c52", RIB = "#7d776c", DARK = "#36363b", PALE = "#a9a8a2", BAND = "#8a3a1c", LONG = 12.8;
// A sheet with a ragged edge, bent, thick enough to have one: its outside painted, its inside bare, its edge where it tore bright metal. `at`: its middle, `lies`: how it is turned, from [across, up, out] to the piece's own.
const torn = (c, seed, [wide, high], bend, thick, lies = (p) => p) => {
  const round = c.less(15, 7), edge = Array.from({ length: round }, (_, n) => { const a = (n / round) * Math.PI * 2, square = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), r = Math.min(1.25, square) * mix(0.6, 1.04, hash(n, seed, 1)); return [Math.cos(a) * r * wide, Math.sin(a) * r * high]; });
  const put = ([x, y], k) => lies([x, y, (bend * (x * x * 0.9 + x * y * 0.5)) / wide + k * thick * 0.5]), skin = (p) => [p[0] + 3, p[1] + p[2] * 0.5 + 2];
  for (const k of [1, -1]) { const hue = k > 0 ? SKIN : UNDER, kind = k > 0 ? HULL.plate : HULL.stone; for (let n = 0; n < round; n += 1) { const a = edge[n], b = edge[(n + 1) % round], a2 = a.map((v) => v * 0.5), b2 = b.map((v) => v * 0.5), from = put([a2[0], a2[1]], -k * 20), how = { skin }; c.face([put([0, 0], k), put(a2, k), put(b2, k)], hue, kind, from, how); c.face([put(a2, k), put(a, k), put(b, k), put(b2, k)], hue, kind, from, how); } }
  const middle = put([0, 0], 0); for (let n = 0; n < round; n += 1) { const a = edge[n], b = edge[(n + 1) % round]; c.face([put(a, 1), put(a, -1), put(b, -1), put(b, 1)], RIB, HULL.edge, middle); }
};
const PLATE = { long: LONG, grain: 1.6, shape: (c) => {
  torn(c, 31, [5.6, 4.3], 0.5, 0.34); for (const y of [-2.1, 0.1, 2.2]) c.line([[-3.9, y, 0.1], [0.3, y, -0.5], [4, y, 0.2]], 0.16, RIB, { over: 0 }); c.line([[-0.3, -3.5, -0.6], [0.1, 4.6, -0.65]], 0.12, RIB, { over: 0.3 }); return c;
} };
const FRAME = { long: LONG, grain: 1.6, shape: (c) => {
  const posts = [[-1.3, -1.05], [1.3, -1.05], [1.3, 1.05], [-1.3, 1.05]]; posts.forEach(([x, y], n) => { const [u, v] = posts[(n + 1) % 4]; c.bar([x, y, -6.4 + 3 * hash(n, 8, 1)], [x + 0.5 * hash(n, 8, 2), y, 6.4 - 4.2 * hash(n, 8, 3)], 0.17, RIB); for (let k = 0; k < 3; k += 1) { const z = -3.8 + k * 2.7; c.bar([x, y, z], [u, v, z], 0.12, RIB); if (hash(n, k, 4) < 0.7) c.line([[x, y, z], [u, v, z + 2.7]], 0.08, UNDER, { over: 0.3 }); } });
  torn(c, 8, [2.1, 3.1], 0.5, 0.2, ([x, y, z]) => [z + 1.5, x + 0.3, y - 1]); return c;
} };
const LUMP = { long: LONG, grain: 1.6, shape: (c) => {
  c.block([0, 0.1, -0.2], [5.4, 4.3, 6], DARK, { cut: 1, slim: 0.3, back: 0.25, rims: true, r: 0.09, rim: RIB }).block([-2.3, 0, 0.7], [1.9, 2.8, 3.2], UNDER, { cut: 0.4 });
  c.round([1.9, 1.4], [[-4.8, 0], [-4.8, 0.58], [3.5, 0.58], [3.5, 0]], 9, RIB, HULL.edge); c.round([-1.3, 2.3], [[-3.2, 0], [-3.2, 0.32], [5.1, 0.32], [5.1, 0]], 7, UNDER, HULL.edge); c.works(1, 16, [-2.6, 2.4], [-1.5, 1.4], () => 2.6, UNDER, 5, { size: 0.35, deep: 0.45 }).works(-1, 12, [-2.6, 2.4], [-1.5, 1.4], () => 2.6, RIB, 6, { size: 0.35, deep: 0.35 });
  torn(c, 5, [3.5, 2.7], -0.7, 0.25, ([x, y, z]) => [x - 0.6, y - 0.6, z + 2.9]); return c;
} };
// A missile: a dark nose, a pale body with a band round it, four fins and four small ones, and its nozzle.
const ROCKET = { long: LONG, grain: 6, shape: (c) => {
  c.round([0, 0], [[-6.5, 0], [-6.2, 0.2], [-5.2, 0.48], [-4, 0.61]], 12, DARK, HULL.stone).round([0, 0], [[-4, 0.61], [5.1, 0.61], [5.1, 0]], 12, PALE, HULL.stone).round([0, 0], [[-2.7, 0.64], [-2.1, 0.64]], 12, BAND, HULL.stone).round([0, 0], [[5.1, 0.42], [6.1, 0.55], [5.6, 0.1]], 12, RIB, HULL.edge);
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.block([x * 1.15, y * 1.15, 4], [x ? 1.15 : 0.12, y ? 1.15 : 0.12, 1.9], DARK, { kind: HULL.stone, cut: 0.03 }); if (c.fine > 0.3) c.block([x * 0.9, y * 0.9, -0.6], [x ? 0.65 : 0.1, y ? 0.65 : 0.1, 1.4], PALE, { kind: HULL.stone, cut: 0.03 }); } return c;
} };
export const PIECES = Object.freeze({ plate: { ...PLATE, engines: [], lamps: [] }, frame: { ...FRAME, engines: [], lamps: [] }, lump: { ...LUMP, engines: [], lamps: [] }, rocket: { ...ROCKET, engines: [], lamps: [] } });
/** What a torn hull scatters, as often as each comes. */
export const SCRAPS = Object.freeze(["plate", "plate", "frame", "lump"]);
