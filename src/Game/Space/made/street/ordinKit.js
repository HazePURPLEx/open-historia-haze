/*! Open Historia — made worlds: the shapes of the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Black walls with upright ribs and thin lines of cold light, a tram of bare metal that floats over its track, an armoury behind one long window, bridges, galleries. Straight and exact, nothing for comfort, no colour.
// Metres. Whatever stands along the street is made for its east side: its front lies at x 0 and looks to -x. createMade gets all of it as `shapes` (street/ordin.js).
import { hash, mix } from "../noise.js";
import { createNet, OF } from "../net.js";
import { wall } from "../solids.js";
import { ARMOURY, BRIDGES, SQUARE, TRAM, TREE } from "./ordinPlan.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
export const HUES = Object.freeze({ wall: "#333b42", rib: "#454e56", deep: "#15191d", steel: "#8c939a", pale: "#aab2b9", dark: "#3b4147", black: "#15181b", light: "#cfe8ff", glass: "#0e151b", inside: "#c9d2d8", seat: "#5d656c", skin: "#9aa3aa" });
const H = HUES;
/** A block from corner to corner. `no`: sides that are never seen: "w", "e" (x), "n", "s" (z), "t", "b". */
const box = (n, [x0, y0, z0], [x1, y1, z1], dye, kind = OF.plain, no = "", more = {}) => {
  const side = (name, at, face) => { if (!no.includes(name)) n.sheet(at, 1, 1, dye, kind, { face: () => face, ...more }); };
  side("n", (u, v) => [mix(x1, x0, u), mix(y0, y1, v), z0], [0, 0, -1]); side("s", (u, v) => [mix(x0, x1, u), mix(y0, y1, v), z1], [0, 0, 1]); side("w", (u, v) => [x0, mix(y0, y1, v), mix(z0, z1, u)], [-1, 0, 0]); side("e", (u, v) => [x1, mix(y0, y1, v), mix(z1, z0, u)], [1, 0, 0]);
  side("t", (u, v) => [mix(x0, x1, u), y1, mix(z1, z0, v)], [0, 1, 0]); side("b", (u, v) => [mix(x0, x1, u), y0, mix(z0, z1, v)], [0, -1, 0]);
};
/** A flat line of light from a to b, `w` wide along `to`. */
const line = (n, a, b, w, to, dye = H.light) => n.sheet((u, v) => a.map((c, k) => mix(c, b[k], v) + to[k] * (u - 0.5) * w), 1, 1, dye, OF.light);
/** A white panel with light behind it: bright, but no lamp. */
const panel = (n, at, dye = "#626d75") => n.sheet(at, 1, 1, dye, OF.light, { white: true });

// ---- The walls of the street: 12 metres wide, 16 deep ----
const block = (high, own, { foot = 0, sets = [] } = {}) => (fine) => {
  const n = createNet(), ribs = fine > 0.6 ? 13 : fine > 0.3 ? 9 : fine > 0.15 ? 5 : 0, step = ribs ? 12 / ribs : 12, lit = [2 + Math.floor(hash(own, 1, 9) * 3), 8 + Math.floor(hash(own, 2, 9) * 3)];
  n.as("stone", true); box(n, [0.55, foot, -6], [16, high, 6], H.wall, OF.plain, "eb"); n.as(null);
  for (let k = 0; k < ribs; k += 1) {
    const z = -6 + (k + 0.5) * step, top = high * (sets[0] && k > ribs * 0.55 ? sets[0] : 1) + (hash(k, own, 3) > 0.7 ? 1.6 : 0.5), out = k % 3 === 1 ? 0 : 0.2; box(n, [out, foot, z - 0.15], [0.56, top, z + 0.15], k % 3 === 1 ? H.rib : H.wall, OF.plain, "eb");
    // (Between some ribs a strip of black glass from the foot to the top.)
    if (fine > 0.3 && hash(k, own, 5) > 0.62) n.sheet((u, v) => [0.50, mix(foot + 7, high - 3, v), mix(z + step - 0.17, z + 0.17, u)], 1, 1, H.deep, OF.metal, { face: () => [-1, 0, 0] });
  }
  // (Seams from storey to storey, close by.)
  if (fine > 0.6) for (let y = foot + 9; y < Math.min(high, 72); y += 9) box(n, [0.30, y - 0.07, -6], [0.56, y + 0.07, 6], H.deep, OF.plain, "ens");
  // (The lines stand a hand before the ribs: behind them they would come and go as one walks by.)
  for (const [k, at] of lit.entries()) { if (hash(own, 6 + k, 9) > (k ? 0.25 : 0.7)) continue; const z = -6 + at * (12 / 13), y0 = foot + 7 + 16 * hash(own, k, 11), y1 = high * (0.55 + 0.42 * hash(own, k, 12)); if (fine > 0.3) box(n, [0.19, y0 - 0.3, z - 0.10], [0.5, y1 + 0.3, z + 0.10], H.deep, OF.metal, "eb"); line(n, [0.10, y0, z], [0.10, y1, z], 0.085, [0, 0, 1]); }
  return n.done();
};
/** What stands far off in the rain: 1 wide to each side, 1 high. */
const mono = (own) => (fine) => {
  const n = createNet(), rows = [[1, 0, 0.62 + 0.2 * hash(own, 1, 21), 0], [0.74, 0.5, 0.86, 0.1 - 0.2 * hash(own, 2, 21)], [0.42, 0.8, 1, 0.16 - 0.3 * hash(own, 3, 21)]]; for (const [w, y0, y1, x] of rows) box(n, [x - w, y0, -w], [x + w, y1, w], own % 2 ? H.wall : H.rib, OF.shell, "b");
  if (fine > 0.15) for (let k = 0; k < 4; k += 1) { const a = k % 2 ? -1 : 1, s = 1.004, z = -0.7 + 1.4 * hash(own, k, 23), y1 = 0.34 + 0.28 * hash(own, k, 24); if (k < 2) line(n, [a * s, 0.02, z], [a * s, y1, z], 0.020, [0, 0, 1]); else line(n, [z, 0.06, a * s], [z, y1, a * s], 0.020, [1, 0, 0]); } const [w, , y1, x] = rows[2]; line(n, [x - w * 1.01, 0.82, 0], [x - w * 1.01, y1, 0], 0.018, [0, 0, 1]); line(n, [x, 0.82, w * 1.01], [x, y1, w * 1.01], 0.018, [1, 0, 0]); line(n, [x, 0.82, -w * 1.01], [x, y1, -w * 1.01], 0.018, [1, 0, 0]); return n.done();
};
/** The foot of a wall that no shop is in: plates of steel, a tall shut door with a line of light over it. 12 wide, to 6.4 high, 0.9 before the ribs. */
const footing = (fine) => {
  const n = createNet(); box(n, [-0.35, 0, -6], [0.6, 6.0, 6], H.dark, OF.shell, "eb"); box(n, [-0.62, 6.0, -6], [0.6, 6.5, 6], H.black, OF.shell, "e"); line(n, [-0.50, 5.985, -6], [-0.50, 5.985, 6], 0.07, [1, 0, 0]);
  if (fine > 0.3) { for (const z of [-4, 4]) { box(n, [-0.42, 0.5, z - 1.55], [-0.34, 5.4, z + 1.55], H.black, OF.shell, "e"); if (fine > 0.6) for (let k = 1; k < 4; k += 1) box(n, [-0.44, 0.5 + k * 1.22, z - 1.55], [-0.41, 0.53 + k * 1.22, z + 1.55], H.steel, OF.metal, "ens"); } box(n, [-0.5, 0, -1.5], [-0.34, 4.5, -1.3], H.steel, OF.metal, "eb"); box(n, [-0.5, 0, 1.3], [-0.34, 4.5, 1.5], H.steel, OF.metal, "eb"); box(n, [-0.5, 4.3, -1.3], [-0.34, 4.5, 1.3], H.steel, OF.metal, "e"); n.sheet((u, v) => [-0.37, mix(0, 4.3, v), mix(1.3, -1.3, u)], 1, 1, H.black, OF.metal, { face: () => [-1, 0, 0] }); line(n, [-0.43, 4.22, -1.25], [-0.43, 4.22, 1.25], 0.07, [0, 1, 0]); line(n, [-0.375, 0.02, 0], [-0.375, 4.2, 0], 0.025, [0, 0, 1]); } return n.done();
};

// ---- The armoury: one bay, 2.4 wide, its glass at x 0, its back at 1.2 ----
const rifle = (n, x, y, z, fine) => {
  const b = (y0, y1, w, d0, d1, dye, kind = OF.shell) => box(n, [x + d0, y + y0, z - w], [x + d1, y + y1, z + w], dye, kind, "e"); b(0, 0.26, 0.030, -0.10, 0.02, H.black); b(0.24, 0.62, 0.036, -0.07, 0.03, H.dark); b(0.62, 0.86, 0.026, -0.05, 0.02, H.black); if (fine > 0.3) { b(0.86, 1.10, 0.011, -0.025, -0.003, H.steel, OF.metal); b(0.36, 0.50, 0.020, -0.24, -0.06, H.black); b(0.44, 0.66, 0.016, 0.03, 0.09, H.black); b(0.20, 0.30, 0.017, -0.18, -0.06, H.dark); }
};
const bay = (sort) => (fine) => {
  const n = createNet(), { bay: w, deep, high } = ARMOURY, half = w / 2, y0 = 0.42, y1 = high - 0.35;
  // (Its foot, its floor and its ceiling; the white back; the posts between two bays, thin, of steel.)
  box(n, [-0.06, 0, -half], [0.05, y0, half], H.steel, OF.metal, "eb"); n.sheet((u, v) => [mix(0.05, deep, u), y0, mix(half, -half, v)], 1, 1, H.inside, OF.plain, { face: () => [0, 1, 0] }); n.sheet((u, v) => [mix(0.05, deep, u), y1, mix(-half, half, v)], 1, 1, H.inside, OF.plain, { face: () => [0, -1, 0] }); panel(n, (u, v) => [deep, mix(y0, y1, v), mix(half, -half, u)]);
  for (const s of [-1, 1]) box(n, [-0.05, y0, s * half - (s > 0 ? 0.03 : 0)], [0.07, y1, s * half + (s < 0 ? 0.03 : 0)], H.steel, OF.metal, "tb"); box(n, [-0.10, y1, -half], [0.06, high, half], H.steel, OF.metal, "e"); line(n, [0.22, y1 - 0.01, -half], [0.22, y1 - 0.01, half], 0.16, [1, 0, 0]); line(n, [-0.105, y1 + 0.17, -half], [-0.105, y1 + 0.17, half], 0.045, [0, 1, 0]);
  if (sort === 0) { const many = fine > 0.3 ? 7 : 4; for (const y of [0.5, 1.84, 3.18]) { box(n, [0.55, y - 0.06, -half + 0.05], [deep, y, half - 0.05], H.pale, OF.plain, "ens"); if (fine > 0.3) line(n, [0.545, y - 0.03, -half + 0.05], [0.545, y - 0.03, half - 0.05], 0.03, [0, 1, 0]); if (fine > 0.15) for (let k = 0; k < many; k += 1) rifle(n, 0.86, y, -half + 0.32 + (k * (w - 0.64)) / (many - 1), fine); else box(n, [0.80, y, -half + 0.2], [0.90, y + 0.95, half - 0.2], H.dark, OF.plain, "e"); } }
  // (A stand for a suit of armour: street/ordinSoldiers.js puts one on it.)
  if (sort === 1) { box(n, [0.16, y0, -0.72], [deep, y0 + 0.22, 0.72], H.steel, OF.metal, "eb"); line(n, [0.155, y0 + 0.2, -0.72], [0.155, y0 + 0.2, 0.72], 0.03, [0, 1, 0]); }
 return n.done();
};
/** The black wall that leans out over the window, 12 wide: its light falls on the glass and on the ground before it. */
const brow = () => { const n = createNet(); box(n, [-1.5, 5.1, -6], [0.6, 6.5, 6], H.black, OF.plain, "e"); box(n, [-1.58, 5.02, -6], [-1.42, 5.16, 6], H.steel, OF.metal, "e"); line(n, [-0.7, 5.09, -6], [-0.7, 5.09, 6], 0.12, [1, 0, 0]); line(n, [-1.59, 6.2, -6], [-1.59, 6.2, 6], 0.04, [0, 1, 0]); return n.done(); };
/** The wall where the window begins and where it ends, so long: black, with a seam of light. */
const pier = (long) => () => { const n = createNet(), h = long / 2; box(n, [-0.25, 0, -h], [3, 5.2, h], H.wall, OF.shell, "etb"); box(n, [-0.32, 0, -h], [0, 0.42, h], H.steel, OF.metal, "eb"); for (const y of [1.9, 3.4]) box(n, [-0.255, y - 0.015, -h], [-0.24, y + 0.015, h], H.deep, OF.plain, "ens"); return n.done(); };
/** The counter before the window, 6 long, of brushed steel, with shut cases on it. */
const counter = (fine) => {
  const n = createNet(), z0 = -3, z1 = 3, x0 = -2.05, x1 = -1.15; box(n, [x0 + 0.1, 0, z0 + 0.08], [x1 - 0.06, 0.96, z1 - 0.08], H.steel, OF.metal, "b"); box(n, [x0, 0.96, z0], [x1, 1.06, z1], H.pale, OF.metal, ""); line(n, [x0 + 0.095, 0.84, z0 + 0.08], [x0 + 0.095, 0.84, z1 - 0.08], 0.05, [0, 1, 0]); line(n, [x0 + 0.1, 0.84, z1 - 0.075], [x1 - 0.06, 0.84, z1 - 0.075], 0.05, [0, 1, 0]); if (fine > 0.3) for (let k = 1; k < 5; k += 1) box(n, [x0 + 0.092, 0, z0 + k * 1.2 - 0.008], [x0 + 0.11, 0.8, z0 + k * 1.2 + 0.008], H.deep, OF.plain, "etb");
  const case_ = (x, y, z) => { box(n, [x - 0.17, y, z - 0.30], [x + 0.17, y + 0.20, z + 0.30], H.steel, OF.metal, "b"); if (fine > 0.3) { box(n, [x - 0.175, y + 0.09, z - 0.305], [x + 0.175, y + 0.105, z + 0.305], H.deep, OF.plain, "b"); box(n, [x - 0.215, y + 0.12, z - 0.09], [x - 0.19, y + 0.15, z + 0.09], H.black, OF.shell); for (const s of [-1, 1]) box(n, [x - 0.20, y + 0.07, z + s * 0.2 - 0.03], [x - 0.17, y + 0.14, z + s * 0.2 + 0.03], H.pale, OF.metal, "e"); } }; case_(-1.55, 1.06, 2.3); case_(-1.55, 1.06, 1.55); case_(-1.57, 1.26, 2.28); return n.done();
};

// ---- The tram: bare metal, floating ----
// Its outline from the sill up over the roof, for the side at +x: [x, y].
const SHELL = [[1.50, -0.62], [1.60, -0.42], [1.60, 1.02]], OVER = [[1.60, 2.42], [1.56, 2.66], [1.38, 3.02], [0.98, 3.24], [0, 3.32]];
const strip = (n, points, z0, z1, dye, kind, side = 1, more = {}) => { for (let k = 1; k < points.length; k += 1) { const a = points[k - 1], b = points[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, face = [(side * (b[1] - a[1])) / l, -(b[0] - a[0]) / l, 0]; n.sheet((u, v) => [side * mix(a[0], b[0], v), mix(a[1], b[1], v), mix(z0, z1, u)], 1, 1, dye, kind, { face: () => face, ...more }); } };
const seat = (n, x, z, way, fine) => { box(n, [x - 0.23, 0.40, z - 0.22], [x + 0.23, 0.50, z + 0.22], H.seat, OF.plain); box(n, [x - 0.23, 0.50, z - way * 0.24 - 0.04], [x + 0.23, 1.14, z - way * 0.24 + 0.04], H.seat, OF.plain, "b"); if (fine > 0.6) { box(n, [x - 0.19, 0, z - 0.05], [x + 0.19, 0.40, z + 0.05], H.dark, OF.shell, "tb"); box(n, [x - 0.24, 0.5, z - way * 0.29 - 0.006], [x + 0.24, 1.16, z - way * 0.29 + 0.006], H.skin, OF.metal, "b"); } };
/** The same the other way round: left is right. */
const turnedOver = (make) => (fine) => { const g = make(fine); for (const name of ["position", "normal", "laid"]) { const { array, itemSize } = g.attributes[name]; if (name === "laid") { const { array: kind } = g.attributes.stuff; for (let k = 0; k < array.length; k += 4) if (kind[k] === OF.light) array[k] *= -1; } else for (let k = 0; k < array.length; k += itemSize) array[k] *= -1; } const { array: to } = g.index; for (let k = 0; k < to.length; k += 3) [to[k], to[k + 1]] = [to[k + 1], to[k]]; return g; };
/** A car, 13 long, from z 0 back to 13. `front`: with its nose before it (to -3.6), the way the tram looks. */
const car = (front) => (fine) => {
  const n = createNet(), L = TRAM.car - 0.28, half = TRAM.door, gaps = TRAM.doors.map((z) => [z - half, z + half]), runs = []; let from = 0; for (const [a, b] of gaps) { runs.push([from, a]); from = b; } runs.push([from, L]);
  for (const side of [-1, 1]) {
    strip(n, OVER, 0, L, H.skin, OF.metal, side); const open = side > 0 ? runs : [[0, L]];
    for (const [a, b] of open) {
      strip(n, SHELL, a, b, H.skin, OF.metal, side);
      for (const z of [a, b]) box(n, [side > 0 ? 1.50 : -1.61, 1.02, z - 0.05], [side > 0 ? 1.61 : -1.50, 2.42, z + 0.05], H.dark, OF.shell, "tb"); if (fine > 0.3) { box(n, [side > 0 ? 1.59 : -1.625, 0.96, a], [side > 0 ? 1.625 : -1.59, 1.02, b], H.black, OF.shell, "ns"); for (let z = a + 1.45; z < b - 0.6; z += 1.45) box(n, [side > 0 ? 1.56 : -1.60, 1.02, z - 0.025], [side > 0 ? 1.60 : -1.56, 2.42, z + 0.025], H.dark, OF.shell, "tbns"); }
      // (Inside: the wall under the windows, pale.)
      panel(n, (u, v) => [side * 1.50, mix(0, 1.0, v), side > 0 ? mix(a, b, u) : mix(b, a, u)], "#3e474e");
    }
  }
  // (Seams, close by, and a line along its shoulder.)
  if (fine > 0.3) for (const [a, b] of runs) { box(n, [1.60, 0.42, a], [1.606, 0.44, b], H.deep, OF.plain, "wtb"); for (let z = a + 1.45; z < b - 0.6; z += 2.9) box(n, [1.60, -0.42, z - 0.008], [1.606, 0.96, z + 0.008], H.deep, OF.plain, "wtb"); }
  // (The doors stand open: each leaf has slid along the outside; round the opening a frame of light.)
  for (const [a, b] of gaps) { strip(n, [[1.50, -0.62], [1.60, -0.42], [1.60, -0.01]], a, b, H.skin, OF.metal); box(n, [1.40, -0.02, a], [1.70, 0.006, b], H.pale, OF.metal, "b"); line(n, [1.66, -0.06, a], [1.66, -0.06, b], 0.05, [0, 1, 0]); for (const z of [a + 0.03, b - 0.03]) line(n, [1.52, 0.02, z], [1.52, 2.36, z], 0.05, [1, 0, 0]); line(n, [1.50, 2.385, a], [1.50, 2.385, b], 0.07, [1, 0, 0]); for (const [z0, z1] of [[a - 0.98, a - 0.02], [b + 0.02, b + 0.98]]) { box(n, [1.645, 0.0, z0], [1.685, 2.40, z0 + 0.07], H.black, OF.shell, "b"); box(n, [1.645, 0.0, z1 - 0.07], [1.685, 2.40, z1], H.black, OF.shell, "b"); box(n, [1.645, 0, z0], [1.685, 0.09, z1], H.black, OF.shell, "bns"); box(n, [1.645, 2.31, z0], [1.685, 2.40, z1], H.black, OF.shell, "ns"); } }
  // Inside.
  n.sheet((u, v) => [mix(-1.5, 1.5, u), 0.004, mix(L, 0, v)], 1, 1, "#707a82", OF.plain, { face: () => [0, 1, 0] }); panel(n, (u, v) => [mix(-1.5, 1.5, u), 2.60, mix(0, L, v)], "#48525a"); for (const s of [-1, 1]) { n.sheet((u, v) => [s * mix(1.5, 1.38, v), mix(2.42, 2.60, v), mix(0, L, u)], 1, 1, H.inside, OF.plain, { face: () => [-s, 0, 0] }); line(n, [s * 0.86, 2.592, 0.1], [s * 0.86, 2.592, L - 0.1], 0.13, [1, 0, 0]); } line(n, [-1.49, 1.0, 0], [-1.49, 1.0, L], 0.03, [0, 1, 0]);
  if (fine > 0.15) { for (let z = 0.55; z < L - 0.4; z += 1.56) { seat(n, -1.12, z + 0.25, 1, fine); if (fine > 0.3) seat(n, -0.62, z + 0.25, 1, fine); } for (const [a, b] of runs) if (b - a > 1.6) for (let z = a + 0.5; z < b - 0.3; z += 0.62) { box(n, [0.98, 0.40, z - 0.24], [1.44, 0.50, z + 0.24], H.seat, OF.plain); box(n, [1.40, 0.50, z - 0.24], [1.48, 1.10, z + 0.24], H.seat, OF.plain, "be"); } }
  if (fine > 0.3) { for (const z of TRAM.doors) n.bar([0.1, 0, z], [0.1, 2.6, z], 0.02, 0.02, less(8, fine, 4), H.pale, OF.metal); for (const x of [-0.35, 0.72]) { n.bar([x, 2.12, 0.3], [x, 2.12, L - 0.3], 0.016, 0.016, less(6, fine, 4), H.pale, OF.metal); if (fine > 0.6) for (let z = 0.9; z < L - 0.5; z += 0.78) { const ring = Array.from({ length: 13 }, (_, k) => { const a = (k / 12) * TURN; return [x, 1.86 + Math.cos(a) * 0.085, z + Math.sin(a) * 0.075]; }); n.rope(ring, 0.011, 4, H.pale, OF.plain); n.bar([x, 1.945, z], [x, 2.12, z], 0.012, 0.012, 4, H.dark, OF.plain); } } }
  // (The end walls, with a way through to the next car; the bellows between two.)
  const end = (z, face) => { for (const [a, b] of [[-1.5, -0.55], [0.55, 1.5]]) n.sheet((u, v) => [mix(a, b, u), mix(0, 2.6, v), z], 1, 1, H.inside, OF.plain, { face: () => [0, 0, face] }); n.sheet((u, v) => [mix(-0.55, 0.55, u), mix(2.15, 2.6, v), z], 1, 1, H.inside, OF.plain, { face: () => [0, 0, face] }); }; end(L - 0.02, -1); if (!front) end(0.02, 1); box(n, [-1.42, -0.4, L], [-0.62, 3.0, TRAM.car], H.black, OF.plain, "ns"); box(n, [0.62, -0.4, L], [1.42, 3.0, TRAM.car], H.black, OF.plain, "ns"); box(n, [-0.62, 2.2, L], [0.62, 3.0, TRAM.car], H.black, OF.plain, "ns"); box(n, [-0.62, -0.4, L], [0.62, 0.002, TRAM.car], H.dark, OF.plain, "ns");
  // (Under it nothing but light: it floats.)
  n.sheet((u, v) => [mix(-1.5, 1.5, u), -0.62, mix(0, L, v)], 1, 1, H.black, OF.plain, { face: () => [0, -1, 0] }); for (const s of [-1, 1]) line(n, [s * 0.9, -0.63, 0.2], [s * 0.9, -0.63, L - 0.2], 0.10, [1, 0, 0]);
  if (front) {
    // The nose: the same outline, drawn in and laid back; black glass in front, and one bent line of light under it.
    const ring = [[0, -0.62], [1.50, -0.62], [1.60, -0.42], [1.60, 1.02], [1.60, 2.42], [1.56, 2.66], [1.38, 3.02], [0.98, 3.24], [0, 3.32]], back = (y) => (y < 0.55 ? mix(-3.1, -3.5, (y + 0.62) / 1.17) : mix(-3.5, -1.15, ((y - 0.55) / 2.77) ** 1.15)), wide = (y) => (y < 0.55 ? 0.80 : mix(0.80, 0.72, (y - 0.55) / 2.77));
    const NU = fine > 0.3 ? 10 : 4, on = (k, side) => { const [x, y] = ring[k]; return (v) => [side * mix(x, x * wide(y), v ** 1.5), y > 2.5 ? mix(y, 2.5 + (y - 2.5) * 0.72, v) : y, mix(0, back(y), v)]; };
    for (const side of [-1, 1]) for (let k = 1; k < ring.length - 1; k += 1) { const a = on(k, side), b = on(k + 1, side), glass = k === 3; n.sheet((u, v) => { const p = a(v), q = b(v); return p.map((c, i) => mix(c, q[i], u)); }, 1, NU, glass ? H.glass : H.skin, OF.metal, { flip: side < 0 }); }
    // (Its face: from side to side at the front end of all those lines.)
    const faced = (y) => { let k = 1; while (k < ring.length - 2 && ring[k + 1][1] < y) k += 1; const [x0, a] = ring[k], [x1, b] = ring[k + 1], x = mix(x0, x1, Math.min(1, (y - a) / (b - a || 1))); return [x * wide(y), y > 2.5 ? 2.5 + (y - 2.5) * 0.72 : y, back(y)]; }; const face = (y0, y1, many, dye, kind, out = 0) => n.sheet((u, v) => { const [x, y, z] = faced(mix(y0, y1, v)); return [mix(x, -x, u), y, z - out - 0.10 * (1 - (2 * u - 1) ** 2)]; }, 6, many, dye, kind); face(-0.60, 0.62, 3, H.skin, OF.metal); face(0.62, 3.0, fine > 0.3 ? 9 : 3, H.glass, OF.metal); face(3.0, 3.32, 2, H.skin, OF.metal);
    const bent = [[-1.63, 0.9, -0.9], [-1.5, 0.05, -2.9], [-1.25, -0.12, -3.52], [0, -0.12, -3.60], [1.25, -0.12, -3.52], [1.5, 0.05, -2.9], [1.63, 0.9, -0.9]]; for (let k = 1; k < bent.length; k += 1) line(n, bent[k - 1], bent[k], 0.10, [0, 1, 0]); n.sheet((u, v) => { const y = mix(-0.6, -0.6, v); return [mix(-1.3, 1.3, u), y, mix(0, -3.1, v)]; }, 1, 1, H.black, OF.plain, { face: () => [0, -1, 0] });
    n.sheet((u, v) => [mix(-1.5, 1.5, u), mix(0, 2.6, v), 0.03], 1, 1, H.dark, OF.plain, { face: () => [0, 0, 1] });
  }
  return n.done();
};
const sides = (() => { const out = [wall(-1.68, 0, -1.48, TRAM.car)]; let from = -0.1; for (const z of [...TRAM.doors, null]) { const to = z === null ? TRAM.car : z - TRAM.door; out.push(wall(1.44, from, 1.66, to)); from = (z ?? 0) + TRAM.door; } return [...out, wall(-1.42, 0, -0.35, TRAM.car), wall(-1.5, TRAM.car - 0.3, -0.55, TRAM.car), wall(0.55, TRAM.car - 0.3, 1.5, TRAM.car)].map((one) => ({ ...one, x: -one.x })); })();
/** Twelve metres of the track beside the street: a trough with a rail of steel, the edge of the platform with its line of light at x 1.85. */
const track = (fine) => { const n = createNet(), a = -2.9, b = 1.80; n.sheet((u, v) => [mix(a, b, u), -1.15, mix(6, -6, v)], 1, 1, H.deep, OF.shell, { face: () => [0, 1, 0] }); n.sheet((u, v) => [b, mix(-1.15, 0, v), mix(-6, 6, u)], 1, 1, H.dark, OF.shell, { face: () => [-1, 0, 0] }); n.sheet((u, v) => [a, mix(-1.15, 0.2, v), mix(6, -6, u)], 1, 1, H.dark, OF.shell, { face: () => [1, 0, 0] }); for (const x of [-0.9, 0.9]) box(n, [x - 0.14, -1.15, -6], [x + 0.14, -0.86, 6], H.steel, OF.metal, "bns"); line(n, [b - 0.01, -0.20, -6], [b - 0.01, -0.20, 6], 0.06, [0, 1, 0]); if (fine > 0.3) for (let k = 0; k < 6; k += 1) box(n, [-0.76, -1.15, -5.2 + k * 2], [0.76, -1.02, -4.8 + k * 2], H.dark, OF.plain, "b"); return n.done(); };
/** The line of light in the ground beside it, 12 long, and the steel it lies in. */
const edge = () => { const n = createNet(); n.sheet((u, v) => [mix(-0.03, 0.34, u), 0.012, mix(6, -6, v)], 1, 1, H.steel, OF.metal, { face: () => [0, 1, 0] }); line(n, [0.52, 0.016, -6], [0.52, 0.016, 6], 0.16, [1, 0, 0]); return n.done(); };

// ---- Over the street ----
/** A bridge from wall to wall: its middle at x 0, one walks on it at y 0; two forked posts carry it. `posts`: how high it lies. */
const bridge = (up, half = 8.4) => (fine) => {
  const n = createNet(), w = 1.9; box(n, [-half, -0.55, -w], [half, 0, w], H.dark, OF.shell, "ew"); for (const s of [-1, 1]) { box(n, [-half, -0.72, s * w - 0.09], [half, 0.10, s * w + 0.09], H.steel, OF.metal, "ew"); line(n, [-half, -0.42, s * (w + 0.095)], [half, -0.42, s * (w + 0.095)], 0.09, [0, 1, 0]); box(n, [-half, 1.08, s * w - 0.03], [half, 1.13, s * w + 0.03], H.pale, OF.metal, "ew"); if (fine > 0.3) for (let x = -half + 1.2; x < half; x += 2.1) box(n, [x - 0.02, 0.05, s * w - 0.03], [x + 0.02, 1.08, s * w + 0.03], H.steel, OF.metal, "tb"); }
  for (const s of [-1, 1]) { const x = s * 7.1, post = (a, b, r0, r1) => { for (const [c, d, face] of [[[-1, -1], [1, -1], [0, 0, -1]], [[1, -1], [1, 1], [1, 0, 0]], [[1, 1], [-1, 1], [0, 0, 1]], [[-1, 1], [-1, -1], [-1, 0, 0]]]) n.sheet((u, v) => { const t = mix(r0, r1, v); return [mix(a[0], b[0], v) + mix(c[0], d[0], u) * t, mix(a[1], b[1], v), mix(a[2], b[2], v) + mix(c[1], d[1], u) * t * 0.8]; }, 1, 1, H.steel, OF.metal, { face: () => face }); }; post([x, -up, 0], [x, -3.1, 0], 0.30, 0.24); post([x, -3.1, 0], [x - s * 2.4, -0.6, 0], 0.24, 0.16); post([x, -3.1, 0], [x + s * 1.0, -0.6, 0], 0.22, 0.16); } return n.done();
};
/** A small dark carrier without a window; its nose to -z. */
const carrier = (fine) => { const n = createNet(), L = 2.3, W = 1.45, T = 0.30, on = (k) => (u, v) => { const a = u * TURN, z = (v - 0.5) * 2, r = (1 - Math.abs(z) ** 5) ** 0.5, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.5 * W * r * k, Math.sign(s) * Math.abs(s) ** 0.6 * T * r * k, z * L]; }; n.sheet(on(1), less(16, fine, 6), less(10, fine, 4), H.black, OF.shell, { flip: true }); for (const s of [-1, 1]) line(n, [s * 0.55, 0.02, -L * 0.93], [s * 1.02, 0.02, -L * 0.80], 0.12, [0, 1, 0]); line(n, [-0.7, -0.31, 0], [0.7, -0.31, 0], 0.16, [0, 0, 1]); return n.done(); };

// ---- The square ----
/** Eight metres of the gallery at the side of the square: its front at x 0, pillars, a way above with a rail of glass, lines of light at the ceiling that bend. */
const gallery = (fine) => {
  const n = createNet(), y = SQUARE.deck, deep = 7, pillar = (z) => { n.as("stone", true); box(n, [0.1, 0, z - 0.75], [1.9, y - 0.7, z + 0.75], H.rib, OF.plain, "tb"); n.as(null); if (fine > 0.3) line(n, [0.09, 0.3, z], [0.09, y - 1.2, z], 0.035, [0, 0, 1], "#6f8596"); }; pillar(0);
  box(n, [-0.25, y - 0.72, -4], [deep, y - 0.02, 4], H.dark, OF.shell, "ens"); box(n, [-0.3, y - 0.06, -4], [0.1, y + 0.08, 4], H.steel, OF.metal, "ns"); box(n, [-0.15, y + 1.1, -4], [-0.09, y + 1.15, 4], H.pale, OF.metal, "ns"); if (fine > 0.3) for (const z of [-3, -1, 1, 3]) box(n, [-0.14, y, z - 0.02], [-0.10, y + 1.1, z + 0.02], H.steel, OF.metal, "tb");
  const c = y - 0.735; line(n, [2.3, c, -2.9], [5.4, c, -2.9], 0.12, [0, 0, 1]); line(n, [5.4, c, -2.9], [5.4, c, 0.6], 0.12, [1, 0, 0]); n.sheet((u, v) => [deep, mix(0, y - 0.72, v), mix(4, -4, u)], 1, 1, H.wall, OF.plain, { face: () => [-1, 0, 0] }); if (fine > 0.3) { line(n, [deep - 0.02, 0.1, 3.1], [deep - 0.02, y - 1, 3.1], 0.12, [0, 0, 1]); } return n.done();
};
/** What the tree floats over. */
const slab = () => { const n = createNet(), [w, d, h] = TREE.slab; box(n, [-w, 0.09, -d], [w, h, d], H.black, OF.metal, "b"); box(n, [-w + 0.25, 0, -d + 0.25], [w - 0.25, 0.1, d - 0.25], H.deep, OF.plain, "tb"); return n.done(); };
/** Where the street goes on without him: low black posts from wall to wall, a line of light in the ground before them. Two metres lie between two posts: the soldiers go through. */
const bar = () => { const n = createNet(); for (let k = 0; k <= 6; k += 1) { const x = -6 + k * 2; box(n, [x - 0.10, 0, -0.10], [x + 0.10, 1.02, 0.10], H.black, OF.shell, "b"); box(n, [x - 0.105, 0.90, -0.105], [x + 0.105, 0.93, 0.105], H.light, OF.light, "tb"); } line(n, [-6, 0.014, 0.5], [6, 0.014, 0.5], 0.09, [0, 0, 1]); return n.done(); };

// (What is not seen farther than 700 metres the engine leaves out of its mirror: everything here goes beyond.)
const NEAR = [45, 130, 420, 3000], MID = [30, 90, 260, 720], HIGH = [96, 128, 84, 150, 112, 74], SETS = [[], [0.82], [], [0.9], [0.7], []];
/** All of it, as createMade takes it: { name: [make, how far each fineness is seen, whether it throws a shadow, what of it is solid] }. */
export const ordinShapes = () => Object.freeze({
  ...Object.fromEntries(HIGH.map((high, k) => [`ordinblock${k}`, [block(high, k + 1, { sets: SETS[k] }), NEAR, false, [wall(0, -6, 16, 6)]]])), ...Object.fromEntries(HIGH.map((high, k) => [`ordinover${k}`, [block(high, k + 1, { foot: 5.2, sets: SETS[k] }), NEAR, false, 0]])), ordinpier8: [pier(8), MID, false, [wall(-0.3, -4, 3, 4)]], ordinpier4: [pier(4), MID, false, [wall(-0.3, -2, 3, 2)]],
  ...Object.fromEntries([0, 1, 2, 3].map((k) => [`ordinmono${k}`, [mono(k), [300, 700, 1400, 9000], false, 0]])),
  ordinfoot: [footing, MID, false, [wall(-0.45, -6, 0.6, 6)]], ordinbay0: [bay(0), [22, 60, 200, 720], false, [wall(-0.1, -1.2, 1.2, 1.2)]], ordinbay1: [bay(1), [22, 60, 200, 720], false, [wall(-0.1, -1.2, 1.2, 1.2)]], ordinbrow: [brow, MID, false, 0], ordincounter: [counter, [20, 60, 200, 720], false, [wall(-2.05, -3, -1.15, 3)]],
  ordintram: [turnedOver(car(true)), [20, 60, 180, 720], false, [...sides, wall(-1.6, -3.6, 1.6, 0.08)]], ordincar: [turnedOver(car(false)), [20, 60, 180, 720], false, sides], ordintrack: [track, MID, false, 0], ordinedge: [edge, [720], false, 0],
  ...Object.fromEntries(BRIDGES.map(([, up, half], k) => [`ordinbridge${k}`, [bridge(up, half), [60, 160, 500, 1400], false, [wall(-7.5, -0.4, -6.7, 0.4, { y: -up, high: 2.4 - up }), wall(6.7, -0.4, 7.5, 0.4, { y: -up, high: 2.4 - up })]]])), ordincarrier: [carrier, [60, 160, 500, 1600], false, 0],
  ordingallery: [gallery, [40, 110, 300, 900], false, [wall(0.1, -0.75, 1.9, 0.75), wall(6.9, -4, 7.4, 4)]], ordinslab: [slab, [900], false, [wall(-TREE.slab[0], -TREE.slab[1], TREE.slab[0], TREE.slab[1])]], ordinbar: [bar, [900], false, 0],
});
