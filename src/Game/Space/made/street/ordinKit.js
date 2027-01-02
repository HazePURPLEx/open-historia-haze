/*! Open Historia — made worlds: the shapes of the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Black walls with upright ribs and thin lines of cold light, a tram of brushed steel that floats over its track, an armoury behind one long window, bridges, galleries. Straight and exact, nothing for comfort, no colour. What each is made of: ordinSkin.js.
// Metres. Whatever stands along the street is made for its east side: its front lies at x 0 and looks to -x. createMade gets all of it as `shapes` (street/ordin.js).
// No two flat sides lie in one plane on top of each other, and nothing comes through what stands before it: ordin.test.js looks for both.
import { hash, mix } from "../noise.js";
import { createNet, OF } from "../net.js";
import { wall } from "../solids.js";
import { ARMOURY, BRIDGES, SQUARE, STREET, TRAM, TREE } from "./ordinPlan.js";
import { S } from "./ordinSkin.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
export const HUES = Object.freeze({ wall: "#363c42", rib: "#464d54", deep: "#1b1f23", steel: "#8c939a", pale: "#b4babf", dark: "#4a5057", black: "#22262a", light: "#eaf3fb", glass: "#12171b", inside: "#d5d8d9", seat: "#62676d", skin: "#9aa0a6", white: "#dfe3e5", floor: "#8b9095" });
const H = HUES, STEEL = S.steel(), DARK = S.dark(), PALE = S.pale();
/** A block from corner to corner, of the surface `s`. `no`: sides that are never seen: "w", "e" (x), "n", "s" (z), "t", "b". */
const box = (n, [x0, y0, z0], [x1, y1, z1], dye, s = DARK, no = "") => {
  const side = (name, at, face) => { if (!no.includes(name)) n.sheet(at, 1, 1, dye, s.kind, { face: () => face, ...s.more }); };
  side("n", (u, v) => [mix(x1, x0, u), mix(y0, y1, v), z0], [0, 0, -1]); side("s", (u, v) => [mix(x0, x1, u), mix(y0, y1, v), z1], [0, 0, 1]); side("w", (u, v) => [x0, mix(y0, y1, v), mix(z0, z1, u)], [-1, 0, 0]); side("e", (u, v) => [x1, mix(y0, y1, v), mix(z1, z0, u)], [1, 0, 0]);
  side("t", (u, v) => [mix(x0, x1, u), y1, mix(z1, z0, v)], [0, 1, 0]); side("b", (u, v) => [mix(x0, x1, u), y0, mix(z0, z1, v)], [0, -1, 0]);
};
/** A flat piece with four corners, one after another, its good side towards `out`. */
const quad = (n, a, b, c, d, out, dye, s = STEEL, nu = 1, nv = 1) => {
  const p = b.map((v, k) => v - a[k]), q = d.map((v, k) => v - a[k]), r = c.map((v, k) => v - a[k]), cross = (e, g) => [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]]; let w = cross(p, r).map((v, k) => v + cross(r, q)[k]); if (w.reduce((sum, v, k) => sum + v * out[k], 0) < 0) { [a, b, c, d] = [b, a, d, c]; w = w.map((v) => -v); }
  const l = Math.hypot(...w) || 1, face = w.map((v) => v / l); n.sheet((u, v) => a.map((e, k) => mix(mix(e, b[k], u), mix(d[k], c[k], u), v)), nu, nv, dye, s.kind, { face: () => face, ...s.more });
};
/** A flat line of light from a to b, `w` wide along `to`. */
const line = (n, a, b, w, to, dye = H.light) => n.sheet((u, v) => a.map((c, k) => mix(c, b[k], v) + to[k] * (u - 0.5) * w), 1, 1, dye, OF.light);
const bar = (n, a, b, r, sides, dye, s = STEEL, r2 = r) => n.bar(a, b, r, r2, sides, dye, s.kind, { ...s.more });

// ---- The walls of the street: 12 metres wide, 16 deep ----
const block = (high, own, { foot = 0, sets = [] } = {}) => (fine) => {
  const n = createNet(), ribs = fine > 0.6 ? 16 : fine > 0.3 ? 12 : fine > 0.15 ? 6 : 0, step = ribs ? 12 / ribs : 12, lit = [2 + Math.floor(hash(own, 1, 9) * 3), 9 + Math.floor(hash(own, 2, 9) * 4)];
  box(n, [0.75, foot, -6], [16, high, 6], H.wall, S.stone, "eb");
  for (let k = 0; k < ribs; k += 1) {
    // (Broad piers, narrow fins and deep gaps in turn: so the wall has shade of its own. In some gaps black glass from the foot to the top.)
    const z = -6 + (k + 0.5) * step, sort = (k + own) % 4, half = sort === 0 ? step * 0.47 : sort === 2 ? 0.10 : 0.17, out = sort === 0 ? 0.16 : sort === 2 ? 0 : 0.30, top = high * (sets[0] && k > ribs * 0.55 ? sets[0] : 1) + (hash(k, own, 3) > 0.7 ? 1.6 : 0.5);
    box(n, [out, foot, z - half], [0.76, top, z + half], sort === 0 ? H.rib : H.wall, S.stone, "eb"); if (fine > 0.3 && hash(k, own, 5) > 0.55 && sort !== 0) quad(n, [0.70, foot + 7, z + half], [0.70, foot + 7, z + step - 0.18], [0.70, high - 3, z + step - 0.18], [0.70, high - 3, z + half], [-1, 0, 0], H.glass, S.black);
  }
  if (fine > 0.6) for (let y = foot + 9; y < Math.min(high, 72); y += 9) box(n, [0.50, y - 0.10, -6], [0.77, y + 0.10, 6], H.deep, DARK, "ens");
  // (The lines stand a hand before the ribs: behind them they would come and go as one walks by.)
  for (const [k, at] of lit.entries()) { if (hash(own, 6 + k, 9) > (k ? 0.25 : 0.7)) continue; const z = -6 + at * 0.75, y0 = foot + 7 + 16 * hash(own, k, 11), y1 = high * (0.55 + 0.42 * hash(own, k, 12)); if (fine > 0.3) box(n, [-0.05, y0 - 0.3, z - 0.12], [0.5, y1 + 0.3, z + 0.12], H.deep, DARK, "eb"); line(n, [-0.10, y0, z], [-0.10, y1, z], 0.085, [0, 0, 1]); }
  return n.done();
};
/** What stands far off in the rain: 1 wide to each side, 1 high. */
const mono = (own) => (fine) => {
  const n = createNet(), rows = [[1, 0, 0.58 + 0.16 * hash(own, 1, 21), 0], [0.74, 0.5, 0.84, 0.16 - 0.32 * hash(own, 2, 21)], [0.46, 0.8, 0.94, 0.2 - 0.4 * hash(own, 3, 21)], [0.16, 0.9, 1, 0.2 - 0.4 * hash(own, 3, 21)]]; for (const [w, y0, y1, x] of rows) box(n, [x - w, y0, -w], [x + w, y1, w], own % 2 ? H.wall : H.rib, S.stone, "b");
  if (fine > 0.15) for (const [k, [w, y0, y1, x]] of rows.entries()) {
    // (Upright fins on all four sides, and between some of them a line of light; short rows of lit windows.)
    if (k === 3) { for (const s of [-1, 1]) line(n, [x, 0.91, s * w * 1.02], [x, 0.995, s * w * 1.02], 0.03, [1, 0, 0]); continue; } const many = [7, 5, 3][k]; for (const s of [-1, 1]) for (let f = 0; f < many; f += 1) { const at = (-1 + (2 * (f + 0.5)) / many) * w, top = y1 - 0.02 * hash(own, f + k * 9, 25), lit = hash(own, f * 3 + k * 7 + s, 26); if (fine > 0.3) { box(n, [x + at - 0.022, y0, s > 0 ? w : -w - 0.035], [x + at + 0.022, top, s > 0 ? w + 0.035 : -w], H.rib, S.stone, "b"); box(n, [x + (s > 0 ? w : -w - 0.035), y0, at - 0.022], [x + (s > 0 ? w + 0.035 : -w), top, at + 0.022], H.rib, S.stone, "b"); }
      const a = mix(y0, y1, 0.08 + 0.5 * hash(own, f + k, 27)), b = mix(a, y1, 0.35 + 0.6 * hash(own, f + k, 28)), off = w / many; if (lit > 0.60) line(n, [x + at + off, a, s * (w + 0.012)], [x + at + off, b, s * (w + 0.012)], 0.016, [1, 0, 0]); if (lit < 0.34) line(n, [x + s * (w + 0.012), a, at + off], [x + s * (w + 0.012), b, at + off], 0.016, [0, 0, 1]); }
  } return n.done();
};
/** The foot of a wall that no shop is in: plates of steel, a tall shut door with a line of light over it. 12 wide, to 6.4 high, 0.9 before the ribs. */
const footing = (fine) => {
  const n = createNet(); box(n, [-0.35, 0, -6], [0.78, 6.0, 6], H.dark, S.dark(1.5), "eb"); box(n, [-0.62, 6.0, -6], [0.78, 6.5, 6], H.black, DARK, "e"); box(n, [-0.43, 0, -6], [-0.35, 0.32, 6], H.steel, STEEL, "eb"); line(n, [-0.50, 5.985, -6], [-0.50, 5.985, 6], 0.07, [1, 0, 0]);
  if (fine > 0.3) { for (const z of [-4, 4]) { box(n, [-0.43, 0.5, z - 1.55], [-0.35, 5.4, z + 1.55], H.black, DARK, "e"); if (fine > 0.6) for (let k = 1; k < 4; k += 1) box(n, [-0.46, 0.5 + k * 1.22, z - 1.55], [-0.43, 0.54 + k * 1.22, z + 1.55], H.steel, STEEL, "ens"); } box(n, [-0.52, 0, -1.5], [-0.35, 4.5, -1.3], H.steel, STEEL, "eb"); box(n, [-0.52, 0, 1.3], [-0.35, 4.5, 1.5], H.steel, STEEL, "eb"); box(n, [-0.52, 4.3, -1.3], [-0.35, 4.5, 1.3], H.steel, STEEL, "ens"); quad(n, [-0.38, 0, 1.3], [-0.38, 0, -1.3], [-0.38, 4.3, -1.3], [-0.38, 4.3, 1.3], [-1, 0, 0], H.black, S.black); line(n, [-0.44, 4.22, -1.25], [-0.44, 4.22, 1.25], 0.07, [0, 1, 0]); line(n, [-0.40, 0.02, 0], [-0.40, 4.2, 0], 0.025, [0, 0, 1]); } return n.done();
};

// ---- The armoury: one bay, 2.4 wide, its glass at x 0, its back at `deep` ----
/** One rifle, upright, 1.24 long, its muzzle up, seen from its side: stock, grip, magazine, body, sight, barrel. It lies in the plane x = `x`. */
const rifle = (n, x, y, z, way, fine) => {
  const b = (z0, z1, y0, y1, w, dye, s = DARK) => box(n, [x - w, y + y0, z + Math.min(way * z0, way * z1)], [x + w, y + y1, z + Math.max(way * z0, way * z1)], dye, s, ""); b(-0.045, 0.050, 0, 0.05, 0.020, H.black); b(-0.030, 0.040, 0.05, 0.27, 0.016, H.dark); b(-0.040, 0.048, 0.27, 0.66, 0.026, H.dark, STEEL); b(-0.028, 0.034, 0.66, 0.90, 0.022, H.black);
  if (fine > 0.3) { b(0.048, 0.072, 0.34, 0.60, 0.010, H.black); b(0.072, 0.112, 0.38, 0.56, 0.018, H.black, S.black); b(-0.135, -0.040, 0.31, 0.37, 0.014, H.black); b(-0.165, -0.040, 0.47, 0.54, 0.014, H.deep); if (fine > 0.6) for (let k = 0; k < 4; k += 1) b(-0.032, 0.038, 0.685 + k * 0.05, 0.700 + k * 0.05, 0.0245, H.steel, STEEL); }
  bar(n, [x, y + 0.90, z + way * 0.008], [x, y + 1.17, z + way * 0.008], 0.0095, less(7, fine, 3), H.steel); bar(n, [x, y + 1.15, z + way * 0.008], [x, y + 1.24, z + way * 0.008], 0.016, less(7, fine, 3), H.black, DARK);
};
const bay = (sort) => (fine) => {
  const n = createNet(), { bay: w, deep, high, low: y0 } = ARMOURY, half = w / 2, y1 = high - 0.4, near = (v) => 1 - v, all = S.lit((u, v) => near(v) * 0.9), many = fine > 0.3 ? 6 : 2;
  // (Its foot of steel, a line of light under the glass; the posts between two bays; over the glass the long lamp.)
  box(n, [-0.06, 0, -half], [0.05, y0, half], H.steel, S.steel(w / 2), "ebns"); box(n, [-0.13, 0, -half], [-0.05, 0.16, half], H.black, DARK, "ebns"); line(n, [-0.065, y0 - 0.09, -half], [-0.065, y0 - 0.09, half], 0.035, [0, 1, 0]); box(n, [-0.10, y1, -half], [0.05, high + 0.05, half], H.steel, STEEL, "ens"); line(n, [-0.105, y1 + 0.2, -half], [-0.105, y1 + 0.2, half], 0.07, [0, 1, 0]);
  for (const s of [-1, 1]) box(n, [-0.05, y0, s > 0 ? half - 0.028 : -half], [0.07, y1, s > 0 ? half : -half + 0.028], H.steel, STEEL, "tb");
  // Behind the glass: floor, ceiling with its lamp, and the boxes, white, brightest under the lamps.
  quad(n, [0.05, y0, -half], [deep, y0, -half], [deep, y0, half], [0.05, y0, half], [0, 1, 0], H.inside, S.lit(() => 0.62)); quad(n, [0.05, y1, -half], [deep, y1, -half], [deep, y1, half], [0.05, y1, half], [0, -1, 0], H.inside, S.lit(() => 0.5)); line(n, [0.30, y1 - 0.012, -half], [0.30, y1 - 0.012, half], 0.16, [1, 0, 0]);
  const from = sort === 0 ? 0.55 : 0.12, back = sort === 0 ? 1.15 : deep - 0.02, cell = (za, zb, ya, yb) => {
    quad(n, [back, ya, za], [back, ya, zb], [back, yb, zb], [back, yb, za], [-1, 0, 0], H.white, all, 1, many); for (const [z, out] of [[za, 1], [zb, -1]]) quad(n, [from, ya, z], [back, ya, z], [back, yb, z], [from, yb, z], [0, 0, out], H.white, all, 1, many); quad(n, [from, yb, za], [back, yb, za], [back, yb, zb], [from, yb, zb], [0, -1, 0], H.white, S.lit(() => 0.35)); quad(n, [from, ya, za], [back, ya, za], [back, ya, zb], [from, ya, zb], [0, 1, 0], H.white, S.lit(() => 0.62)); if (fine > 0.15) line(n, [from + 0.09, yb - 0.012, za + 0.03], [from + 0.09, yb - 0.012, zb - 0.03], 0.05, [1, 0, 0]);
  }, frame = (za, zb, ya, yb) => box(n, [from - 0.025, ya, za], [from, yb, zb], H.pale, PALE, "");
  if (sort === 0) {
    // (Four boxes, five rifles in each, each rifle turned the same way.)
    const t = 0.05, mid = (y0 + y1) / 2 + 0.02, rows = [[y0 + 0.22, mid - t], [mid + t, y1 - 0.14]], cols = [[-half + 0.07, -t / 2], [t / 2, half - 0.07]]; for (const [ya, yb] of rows) for (const [za, zb] of cols) { cell(za, zb, ya, yb); if (fine > 0.15) { for (let k = 0; k < 5; k += 1) rifle(n, 0.86, ya + 0.07, za + 0.20 + (k * (zb - za - 0.36)) / 4, 1, fine); box(n, [0.78, ya + 0.001, za + 0.06], [0.94, ya + 0.065, zb - 0.06], H.dark, STEEL, "b"); box(n, [0.90, ya + 0.80, za + 0.02], [0.93, ya + 0.84, zb - 0.02], H.steel, STEEL, "ns"); } else box(n, [0.80, ya + 0.1, za + 0.15], [0.90, ya + 1.0, zb - 0.1], H.dark, DARK, "e"); }
    frame(-half + 0.028, half - 0.028, y0 + 0.001, rows[0][0]); frame(-half + 0.028, half - 0.028, rows[0][1], rows[1][0]); frame(-half + 0.028, half - 0.028, rows[1][1], y1 - 0.02); for (const [ya, yb] of rows) { frame(-half + 0.028, cols[0][0], ya, yb); frame(cols[0][1], cols[1][0], ya, yb); frame(cols[1][1], half - 0.028, ya, yb); }
  } else {
    // (One tall box with a stand for a suit of armour: street/ordinSoldiers.js puts one on it.)
    const za = -half + 0.07, zb = half - 0.07, ya = y0 + 0.02, yb = y1 - 0.14; cell(za, zb, ya, yb); frame(-half + 0.028, half - 0.028, yb, y1 - 0.02); for (const [a, b] of [[-half + 0.028, za], [zb, half - 0.028]]) frame(a, b, y0 + 0.001, yb); box(n, [0.30, ya + 0.001, -0.84], [deep - 0.22, ya + 0.2, 0.84], H.steel, STEEL, "b"); line(n, [0.29, ya + 0.16, -0.84], [0.29, ya + 0.16, 0.84], 0.03, [0, 1, 0]);
  }
  return n.done();
};
/** The steel that leans out over the window, 12 wide: its light falls on the glass and on the ground before it. */
const brow = () => { const n = createNet(), a = [-1.5, 5.12], b = [-1.62, 5.30], c = [-1.62, 6.55], d = [-0.9, 7.6], e = [0.6, 7.75], row = [[a, b, H.steel], [b, c, H.dark], [c, d, H.dark], [d, e, H.black]]; for (const [p, q, dye] of row) quad(n, [...p, -6], [...p, 6], [...q, 6], [...q, -6], [p[1] - q[1], q[0] - p[0], 0], dye, S.steel(2.4)); quad(n, [0.6, 5.12, -6], [0.6, 5.12, 6], [-1.5, 5.12, 6], [-1.5, 5.12, -6], [0, -1, 0], H.black, S.dark(2.4)); for (const z of [-6, 6]) for (const [p, q, r] of [[a, b, 5.12], [b, c, b[1]], [c, d, c[1]], [d, e, d[1]]]) quad(n, [...p, z], [...q, z], [0.6, q[1], z], [0.6, r, z], [0, 0, z], H.dark, S.dark(2.4)); box(n, [0.6, 5.13, -6], [5.0, 7.74, 6], H.black, DARK, "web"); line(n, [-0.7, 5.10, -6], [-0.7, 5.10, 6], 0.14, [1, 0, 0]); line(n, [-1.635, 6.42, -6], [-1.635, 6.42, 6], 0.04, [0, 1, 0]); return n.done(); };
/** The wall where the window begins and where it ends, so long: black stone with a foot of steel. */
const pier = (long) => () => { const n = createNet(), h = long / 2; box(n, [-0.25, 0, -h], [3, 5.11, h], H.wall, S.stone, "etb"); box(n, [-0.33, 0, -h], [-0.25, 0.42, h], H.steel, S.steel(2), "eb"); box(n, [-0.30, 1.7, -0.5], [-0.25, 3.5, 0.5], H.black, S.black, "e"); line(n, [-0.31, 3.56, -0.5], [-0.31, 3.56, 0.5], 0.03, [0, 1, 0]); return n.done(); };
/** The counter before the window, 6 long, of brushed steel, with shut cases on it. */
const counter = (fine) => {
  const n = createNet(), z0 = -3, z1 = 3, [x0, x1] = ARMOURY.out; box(n, [x0 + 0.1, 0, z0 + 0.08], [x1 - 0.06, 0.96, z1 - 0.08], H.steel, S.steel(1.46), "tb"); box(n, [x0 + 0.06, 0, z0 + 0.05], [x1 - 0.03, 0.10, z1 - 0.05], H.black, DARK, "b"); box(n, [x0, 0.96, z0], [x1, 1.06, z1], H.pale, STEEL); line(n, [x0 + 0.09, 0.86, z0 + 0.1], [x0 + 0.09, 0.86, z1 - 0.1], 0.05, [0, 1, 0]); line(n, [x0 + 0.12, 0.86, z1 - 0.07], [x1 - 0.08, 0.86, z1 - 0.07], 0.05, [0, 1, 0]);
  const shut = (x, y, z) => { box(n, [x - 0.17, y + 0.012, z - 0.30], [x + 0.17, y + 0.10, z + 0.30], H.steel, STEEL); box(n, [x - 0.17, y + 0.112, z - 0.30], [x + 0.17, y + 0.20, z + 0.30], H.steel, STEEL); box(n, [x - 0.16, y, z - 0.29], [x + 0.16, y + 0.19, z + 0.29], H.deep, DARK); if (fine > 0.3) { box(n, [x - 0.215, y + 0.125, z - 0.09], [x - 0.19, y + 0.15, z + 0.09], H.black, DARK); for (const s of [-1, 1]) { box(n, [x - 0.215, y + 0.125, z + s * 0.08 - 0.012], [x - 0.165, y + 0.15, z + s * 0.08 + 0.012], H.black, DARK); box(n, [x - 0.185, y + 0.07, z + s * 0.2 - 0.03], [x - 0.165, y + 0.15, z + s * 0.2 + 0.03], H.pale, STEEL, "e"); for (const t of [-1, 1]) box(n, [x + t * 0.155 - 0.02, y + 0.005, z + s * 0.285 - 0.02], [x + t * 0.155 + 0.02, y + 0.206, z + s * 0.285 + 0.02], H.dark, STEEL); } } }; shut(-1.62, 1.06, -2.35); shut(-1.62, 1.06, -1.6); shut(-1.64, 1.27, -2.33); return n.done();
};

// ---- The tram: bare metal, floating. Its front looks to +z, its doors to +x; the first car begins at z 0 and goes back from there ----
const T = TRAM.half, SHELL = [[T - 0.16, -0.56], [T, -0.34], [T, 0.98]], OVER = [[T, 2.92], [T, 3.16], [T - 0.36, 3.72], [T - 0.9, 3.94], [0, TRAM.high]];
const strip = (n, points, a, b, dye, s, side) => { for (let k = 1; k < points.length; k += 1) { const [x0, y0] = points[k - 1], [x1, y1] = points[k]; quad(n, [side * x0, y0, -a], [side * x0, y0, -b], [side * x1, y1, -b], [side * x1, y1, -a], [side * (y1 - y0), x0 - x1, 0], dye, s); } };
/** A seat with a high back, a grey cushion and arms of steel; `way`: 1 looks forward (+z). */
const seat = (n, x, z, way, fine) => {
  const at = (x0, x1, y0, y1, z0, z1, dye, s, no = "") => box(n, [x + x0, y0, z + Math.min(way * z0, way * z1)], [x + x1, y1, z + Math.max(way * z0, way * z1)], dye, s, no); at(-0.22, 0.22, 0.42, 0.52, -0.20, 0.25, H.seat, S.cloth); at(-0.21, 0.21, 0.56, 1.12, -0.25, -0.17, H.seat, S.cloth); at(-0.16, 0.16, 1.14, 1.34, -0.25, -0.19, H.seat, S.cloth);
  if (fine > 0.3) { at(-0.235, 0.235, 0.385, 0.42, -0.25, 0.26, H.pale, STEEL); at(-0.235, 0.235, 0.385, 1.37, -0.285, -0.255, H.pale, PALE); for (const s of [-1, 1]) { at(s * 0.245 - 0.014, s * 0.245 + 0.014, 0.66, 0.69, -0.255, 0.14, H.steel, STEEL); at(s * 0.245 - 0.014, s * 0.245 + 0.014, 0.40, 0.66, 0.11, 0.14, H.steel, STEEL); } at(-0.06, 0.06, 0.006, 0.385, -0.09, 0.05, H.dark, STEEL, "tb"); }
};
const LONG = TRAM.car - 0.28, GAPS = TRAM.doors.map((z) => [z - TRAM.door, z + TRAM.door]), RUNS = (() => { const out = []; let from = 0; for (const [a, b] of GAPS) { out.push([from, a]); from = b; } return [...out, [from, LONG]]; })();
/** A car, 13 long. `front`: with its nose before it. */
const car = (front) => (fine) => {
  const n = createNet(), L = LONG, IN = T - 0.16, top = 3.0;
  for (const side of [-1, 1]) {
    strip(n, OVER, 0, L, H.skin, S.steel(3.25), side); for (const [a, b] of side > 0 ? RUNS : [[0, L]]) {
      strip(n, SHELL, a, b, H.skin, S.steel(1.625), side); strip(n, [[T - 0.16, -0.56], [0.9, -0.60]], a, b, H.black, DARK, side);
      // (Windows: a black band, upright bars of steel, close together; a rail over and under them. At both ends of a run the post.)
      const out = (x0, x1, y0, y1, z0, z1, dye, s, no) => box(n, [side > 0 ? x0 : -x1, y0, -z1], [side > 0 ? x1 : -x0, y1, -z0], dye, s, no); for (const [z0, z1] of [[a, a + 0.07], [b - 0.07, b]]) out(IN, T - 0.004, 0.98, 2.92, z0, z1, H.dark, STEEL, "tb");
      if (fine > 0.3) { out(T - 0.05, T + 0.012, 0.95, 1.01, a + 0.02, b - 0.02, H.black, DARK, ""); out(T - 0.05, T + 0.012, 2.89, 2.95, a + 0.02, b - 0.02, H.black, DARK, ""); for (let z = a + 1.08; z < b - 0.5; z += 1.08) out(T - 0.07, T - 0.006, 1.01, 2.89, z - 0.03, z + 0.03, H.black, DARK, "tb"); }
      quad(n, [side * IN, 0.006, -a], [side * IN, 0.006, -b], [side * IN, 0.98, -b], [side * IN, 0.98, -a], [-side, 0, 0], H.inside, S.pale(1.625)); quad(n, [side * IN, 0.98, -a], [side * IN, 0.98, -b], [side * (T - 0.05), 0.98, -b], [side * (T - 0.05), 0.98, -a], [0, 1, 0], H.steel, STEEL);
    }
    // (Inside over the windows; the lamp in the corner of the ceiling.)
    quad(n, [side * IN, 2.92, 0], [side * IN, 2.92, -L], [side * (IN - 0.22), top, -L], [side * (IN - 0.22), top, 0], [-side, -0.4, 0], H.inside, S.lit(() => 0.55)); line(n, [side * 0.98, top - 0.012, -0.1], [side * 0.98, top - 0.012, -L + 0.1], 0.17, [1, 0, 0]);
  }
  quad(n, [-IN, 0.005, 0], [IN, 0.005, 0], [IN, 0.005, -L], [-IN, 0.005, -L], [0, 1, 0], H.floor, S.floor); quad(n, [-IN + 0.22, top, 0], [IN - 0.22, top, 0], [IN - 0.22, top, -L], [-IN + 0.22, top, -L], [0, -1, 0], H.inside, S.pale(1.3)); quad(n, [-0.9, -0.60, 0], [0.9, -0.60, 0], [0.9, -0.60, -L], [-0.9, -0.60, -L], [0, -1, 0], H.black, DARK); for (const s of [-1, 1]) line(n, [s * 0.8, -0.615, -0.2], [s * 0.8, -0.615, -L + 0.2], 0.12, [1, 0, 0]);
  // (The doors stand open: each leaf has slid into the wall behind the windows, its edge looks out a hand's breadth. Round the opening a frame of light; before it a sill that reaches to the platform.)
  for (const [a, b] of GAPS) {
    strip(n, [SHELL[0], SHELL[1], [T, -0.02]], a, b, H.skin, STEEL, 1); strip(n, [[T - 0.16, -0.56], [0.9, -0.60]], a, b, H.black, DARK, 1); box(n, [IN - 0.01, -0.02, -b], [T + 0.045, 0.014, -a], H.pale, STEEL, "ns"); line(n, [T + 0.036, -0.05, -a], [T + 0.036, -0.05, -b], 0.03, [0, 1, 0]); quad(n, [IN, 2.92, -a], [IN, 2.92, -b], [T, 2.92, -b], [T, 2.92, -a], [0, -1, 0], H.dark, STEEL); line(n, [T - 0.09, 2.908, -a - 0.1], [T - 0.09, 2.908, -b + 0.1], 0.06, [1, 0, 0]);
    for (const [z0, z1, d] of [[a - 0.86, a + 0.12, a + 0.12], [b - 0.12, b + 0.86, b - 0.12]]) { const leaf = (za, zb, y0, y1, no = "") => box(n, [T - 0.125, y0, -zb], [T - 0.085, y1, -za], H.black, DARK, no); leaf(z0, z0 + 0.06, 0.02, 2.9); leaf(z1 - 0.06, z1, 0.02, 2.9); leaf(z0 + 0.06, z1 - 0.06, 0.02, 0.12, "ns"); leaf(z0 + 0.06, z1 - 0.06, 2.8, 2.9, "ns"); line(n, [T - 0.07, 0.1, -d + (d < (a + b) / 2 ? 0.03 : -0.03)], [T - 0.07, 2.82, -d + (d < (a + b) / 2 ? 0.03 : -0.03)], 0.022, [0, 0, 1]); }
  }
  // Seats two and two along the far side, two rows along the near side between the doors; an aisle between.
  if (fine > 0.15) { for (let z = 0.75, k = 0; z < L - 0.5; z += 1.02, k += 1) for (const x of fine > 0.3 ? [-1.26, -0.74] : [-1.26]) seat(n, x, -z, k % 2 ? 1 : -1, fine); for (const z of [4.35, 5.7, 7.05, 11.1, 12.0]) seat(n, 1.27, -z, 1, fine); }
  if (fine > 0.3) {
    for (const z of TRAM.doors) bar(n, [0.25, 0.005, -z], [0.25, top, -z], 0.02, less(10, fine, 5), H.pale); for (const x of [-0.30, 0.62]) { bar(n, [x, 2.42, -0.3], [x, 2.42, -L + 0.3], 0.017, less(8, fine, 4), H.pale); for (const z of [0.6, 4.4, 8.3, 12.1]) bar(n, [x, 2.42, -z], [x, top, -z], 0.012, less(6, fine, 4), H.pale);
      // (What one holds on to: a strap, and a bow of white that widens downwards.)
      if (fine > 0.6) for (let z = 1.0; z < L - 0.5; z += 0.92) { const ring = [[0, 2.17], [0.022, 2.15], [0.075, 2.00], [0.07, 1.965], [0, 1.955], [-0.07, 1.965], [-0.075, 2.00], [-0.022, 2.15], [0, 2.17]].map(([d, y]) => [x, y, -z + d]); n.rope(ring, 0.011, 5, H.white, OF.plain); box(n, [x - 0.004, 2.165, -z - 0.016], [x + 0.004, 2.44, -z + 0.016], H.black, DARK, "b"); } }
  }
  // (The end walls, with a way through to the next car; the folds between two.)
  const end = (z, face) => { for (const [a, b, y0] of [[-IN, -0.5, 0.006], [0.5, IN, 0.006], [-0.5, 0.5, 2.2]]) quad(n, [a, y0, z], [b, y0, z], [b, top, z], [a, top, z], [0, 0, face], H.inside, S.pale(0.8)); }; end(-L + 0.02, 1); if (!front) end(-0.02, -1);
  for (let k = 0; k < (fine > 0.3 ? 4 : 1); k += 1) { const many = fine > 0.3 ? 4 : 1, w = 0.28 / many, za = -L - k * w, zb = za - w, e = k % 2 ? 0.07 : 0.13; box(n, [-T + e, -0.4, zb], [-0.5, 3.1, za], H.deep, DARK, ""); box(n, [0.5, -0.4, zb], [T - e, 3.1, za], H.deep, DARK, ""); box(n, [-0.5, 2.2, zb], [0.5, 3.1, za], H.deep, DARK, "ew"); box(n, [-0.5, -0.4, zb], [0.5, 0.005, za], H.dark, STEEL, "ew"); }
  if (front) {
    // The nose: plates of steel at hard angles, black glass from side to side and round the corner, and one bent line of light under it.
    const N = TRAM.nose, edge = (y) => (y < 0.3 ? [mix(1.10, 1.30, (y + 0.56) / 0.86), mix(N - 0.75, N - 0.05, (y + 0.56) / 0.86)] : y < 2.95 ? [mix(1.30, 1.22, (y - 0.3) / 2.65), mix(N - 0.05, N - 1.05, (y - 0.3) / 2.65)] : [mix(1.22, 0.80, (y - 2.95) / 0.9), mix(N - 1.05, N - 2.1, (y - 2.95) / 0.9)]), c = (s, y) => { const [x, z] = edge(y); return [s * x, y, z]; }, m = (y) => [0, y, edge(y)[1] + (y < 2.95 ? 0.16 : 0.10)], rim = [[T - 0.16, -0.56], [T, -0.34], [T, 0.98], [T, 2.92], [T, 3.16], [T - 0.36, 3.72], [T - 0.9, 3.94]], at = (s, k) => [s * rim[k][0], rim[k][1], 0], between = (p, q, t) => p.map((v, i) => mix(v, q[i], t)), plate = S.steel();
    for (const s of [-1, 1]) {
      // (Front, from the middle to the corner.)
      for (const [y0, y1, dye, surface] of [[-0.56, 0.3, H.skin, plate], [0.3, 0.88, H.skin, plate], [0.88, 2.95, H.glass, S.black], [2.95, 3.85, H.glass, S.black]]) quad(n, m(y0), c(s, y0), c(s, y1), m(y1), [s * 0.1, 0.1, 1], dye, surface);
      // (Side: below steel; above it the glass comes round as far as a slanting post.)
      quad(n, at(s, 0), c(s, -0.56), c(s, -0.30), at(s, 1), [s, -0.5, 0.2], H.skin, plate); quad(n, at(s, 1), c(s, -0.30), c(s, 0.3), [s * T, 0.3, 0], [s, 0, 0.4], H.skin, plate); quad(n, [s * T, 0.3, 0], c(s, 0.3), c(s, 0.88), at(s, 2), [s, 0, 0.4], H.skin, plate); const low = between(at(s, 2), c(s, 0.88), 0.52), up = between(at(s, 3), c(s, 2.95), 0.16); quad(n, at(s, 2), low, up, at(s, 3), [s, 0, 0.4], H.skin, plate); quad(n, low, c(s, 0.88), c(s, 2.95), up, [s, 0, 0.4], H.glass, S.black);
      quad(n, at(s, 3), up, c(s, 3.1), at(s, 4), [s, 0.2, 0.4], H.skin, plate); quad(n, up, c(s, 2.95), c(s, 3.1), c(s, 3.1), [s, 0.2, 0.4], H.skin, plate); quad(n, at(s, 4), c(s, 3.1), c(s, 3.5), at(s, 5), [s, 0.9, 0.5], H.skin, plate); quad(n, at(s, 5), c(s, 3.5), c(s, 3.85), at(s, 6), [s * 0.4, 1, 0.5], H.skin, plate); quad(n, at(s, 6), c(s, 3.85), m(3.85), [0, TRAM.high, 0], [0, 1, 0.3], H.skin, plate);
      quad(n, [0, -0.60, 0], [s * 1.5, -0.59, 0], c(s, -0.56), m(-0.56), [0, -1, 0], H.black, DARK);
      // (The line: along the front, round the corner, and up the side.)
      const o = (p, d, z = d) => [p[0] + s * d, p[1], p[2] + z], a = o(m(-0.02), 0, 0.035), b = o(c(s, -0.02), 0.03, 0.03), e = o(between([s * T, 0.80, 0], c(s, 0.80), 0.42), 0.035, 0.02); line(n, a, b, 0.11, [0, 1, 0]); line(n, b, e, 0.11, [0, 0.82, -0.3]);
    }
    quad(n, [-IN, 0.006, -0.03], [IN, 0.006, -0.03], [IN, top, -0.03], [-IN, top, -0.03], [0, 0, -1], H.inside, S.pale(0.8)); quad(n, [-T + 0.01, -0.3, -0.01], [T - 0.01, -0.3, -0.01], [T - 0.01, 3.1, -0.01], [-T + 0.01, 3.1, -0.01], [0, 0, 1], H.black, DARK);
  }
  return n.done();
};
const sides = (() => { const out = [wall(-T - 0.05, -TRAM.car, -T + 0.14, 0)]; let from = -0.1; for (const z of [...TRAM.doors, null]) { const to = z === null ? TRAM.car : z - TRAM.door; out.push(wall(T - 0.17, -to, T + 0.03, -from)); from = (z ?? 0) + TRAM.door; } return [...out, wall(-1.6, -TRAM.car, -0.46, 0), ...[[4.05, 7.35], [10.8, 12.4]].map(([a, b]) => wall(0.98, -b, 1.6, -a)), wall(-1.6, -TRAM.car, -0.5, -TRAM.car + 0.3), wall(0.5, -TRAM.car, 1.6, -TRAM.car + 0.3)]; })();
/** Twelve metres of the track beside the street: a trough with a rail of steel, the edge of the platform with its line of light at x 1.8. */
const track = (fine) => { const n = createNet(), a = -2.9, b = 1.80; quad(n, [a, -1.15, -6], [b, -1.15, -6], [b, -1.15, 6], [a, -1.15, 6], [0, 1, 0], H.deep, S.stone); quad(n, [b, -1.15, -6], [b, -1.15, 6], [b, 0, 6], [b, 0, -6], [-1, 0, 0], H.dark, S.stone); quad(n, [a, -1.15, -6], [a, -1.15, 6], [a, 0.2, 6], [a, 0.2, -6], [1, 0, 0], H.dark, S.stone); for (const x of [-0.9, 0.9]) { box(n, [x - 0.14, -1.15, -6], [x + 0.14, -0.90, 6], H.steel, STEEL, "bns"); line(n, [x, -0.895, -6], [x, -0.895, 6], 0.05, [1, 0, 0], "#8fb4cc"); } line(n, [b - 0.01, -0.20, -6], [b - 0.01, -0.20, 6], 0.06, [0, 1, 0]); if (fine > 0.3) for (let k = 0; k < 6; k += 1) box(n, [-0.76, -1.15, -5.2 + k * 2], [0.76, -1.02, -4.8 + k * 2], H.dark, DARK, "b"); return n.done(); };
/** The line of light in the ground beside it, 12 long, and the steel it lies in. */
const edge = () => { const n = createNet(); quad(n, [0.0, 0.010, -6], [0.40, 0.010, -6], [0.40, 0.010, 6], [0.0, 0.010, 6], [0, 1, 0], H.steel, S.steel(1.5)); line(n, [0.52, 0.016, -6], [0.52, 0.016, 6], 0.16, [1, 0, 0]); return n.done(); };

// ---- Over the street ----
/** A bridge from wall to wall: its middle at x 0, one walks on it at y 0; two forked posts carry it. `up`: how high it lies. */
const bridge = (up, half) => (fine) => {
  const n = createNet(), w = 1.9; box(n, [-half, -0.55, -w + 0.08], [half, -0.01, w - 0.08], H.dark, S.dark(2.4), "ew"); for (const s of [-1, 1]) { box(n, [-half, -0.78, s * w - 0.09], [half, 0.10, s * w + 0.09], H.steel, S.steel(2.4), "ew"); line(n, [-half, -0.34, s * (w + 0.10)], [half, -0.34, s * (w + 0.10)], 0.10, [0, 1, 0]); box(n, [-half, 1.08, s * w - 0.03], [half, 1.13, s * w + 0.03], H.pale, STEEL, "ew"); if (fine > 0.3) for (let x = -half + 1.2; x < half; x += 2.1) box(n, [x - 0.02, 0.05, s * w - 0.026], [x + 0.02, 1.09, s * w + 0.026], H.steel, STEEL, "tb"); }
  // (Each post parts into two arms that bend outwards, like a tree cut out of steel.)
  const post = (x, rows, deep = 1.15) => { for (let k = 1; k < rows.length; k += 1) { const [a, ya, ra] = rows[k - 1], [b, yb, rb] = rows[k], p = (t, u, v) => [x + mix(a, b, t) + u * mix(ra, rb, t), mix(ya, yb, t), v * mix(ra, rb, t) * deep]; for (const [[u0, v0], [u1, v1], out] of [[[-1, -1], [1, -1], [0, 0, -1]], [[1, -1], [1, 1], [1, 0, 0]], [[1, 1], [-1, 1], [0, 0, 1]], [[-1, 1], [-1, -1], [-1, 0, 0]]]) quad(n, p(0, u0, v0), p(0, u1, v1), p(1, u1, v1), p(1, u0, v0), out, H.steel, STEEL); } }; const near = Math.min(6.2, half - 1.3);
  for (const s of [-1, 1]) { post(s * near, [[0, -up, 0.32], [0, -3.6, 0.26]]); for (const [way, far] of [[-s, 2.6], [s, 0.95]]) post(s * near, [[0, -3.62, 0.25], [way * far * 0.12, -2.5, 0.22], [way * far * 0.42, -1.4, 0.19], [way * far, -0.6, 0.17]], way === s ? 1.02 : 1.15); } return n.done();
};
/** A small dark carrier without a window; its nose to -z. */
const carrier = (fine) => { const n = createNet(), L = 2.3, W = 1.45, B = 0.30, on = (u, v) => { const a = u * TURN, z = (v - 0.5) * 2, r = (1 - Math.abs(z) ** 5) ** 0.5, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.5 * W * r, Math.sign(s) * Math.abs(s) ** 0.6 * B * r, z * L]; }; n.sheet(on, less(16, fine, 6), less(10, fine, 4), H.black, OF.shell, { flip: true }); for (const s of [-1, 1]) line(n, [s * 0.55, 0.02, -L * 0.93], [s * 1.02, 0.02, -L * 0.80], 0.12, [0, 1, 0]); line(n, [-0.7, -0.31, 0], [0.7, -0.31, 0], 0.16, [0, 0, 1]); return n.done(); };

// ---- The square ----
/** Eight metres of the gallery at the side of the square: its front at x 0, pillars of stone, a way above with a rail of glass, lines of light at the ceiling that bend. */
const gallery = (fine) => {
  const n = createNet(), y = SQUARE.deck, deep = 7; box(n, [0.12, 0, -0.8], [2.0, y - 1.15, 0.8], H.rib, S.stone, "tb"); box(n, [0.06, 0, -0.86], [2.06, 0.22, 0.86], H.dark, STEEL, "b");
  // (The heavy beam along the front, the floor behind it, the rail.)
  box(n, [-0.25, y - 1.15, -4], [0.9, y, 4], H.rib, S.stone, "ns"); box(n, [-0.31, y - 0.05, -4], [0.02, y + 0.09, 4], H.steel, S.steel(2), "ns"); box(n, [0.9, y - 0.7, -4], [deep, y - 0.01, 4], H.dark, S.dark(2), "ewns"); box(n, [-0.15, y + 1.1, -4], [-0.09, y + 1.15, 4], H.pale, STEEL, "ns"); if (fine > 0.3) for (const z of [-3, -1, 1, 3]) box(n, [-0.14, y + 0.08, z - 0.02], [-0.10, y + 1.11, z + 0.02], H.steel, STEEL, "tb");
  const c = y - 0.715; line(n, [2.3, c, -2.9], [5.4, c, -2.9], 0.12, [0, 0, 1]); line(n, [5.34, c, -2.84], [5.34, c, 0.6], 0.12, [1, 0, 0]); quad(n, [deep, 0, -4], [deep, 0, 4], [deep, y - 0.7, 4], [deep, y - 0.7, -4], [-1, 0, 0], H.wall, S.stone);
  // (In the wall at the back a tall door of black glass, framed in steel, and one upright light.)
  if (fine > 0.15) { box(n, [deep - 0.10, 0, -1.6], [deep, 4.4, -1.42], H.steel, STEEL, "eb"); box(n, [deep - 0.10, 0, 1.42], [deep, 4.4, 1.6], H.steel, STEEL, "eb"); box(n, [deep - 0.10, 4.22, -1.42], [deep, 4.4, 1.42], H.steel, STEEL, "ens"); quad(n, [deep - 0.03, 0, -1.42], [deep - 0.03, 0, 1.42], [deep - 0.03, 4.22, 1.42], [deep - 0.03, 4.22, -1.42], [-1, 0, 0], H.glass, S.black); } line(n, [deep - 0.04, 0.1, 3.1], [deep - 0.04, y - 1, 3.1], 0.12, [0, 0, 1]); return n.done();
};
/** What the tree floats over: black, smooth as water. */
const slab = () => { const n = createNet(), [w, d, h] = TREE.slab; box(n, [-w, 0.09, -d], [w, h, d], H.black, S.black, "b"); box(n, [-w + 0.25, 0, -d + 0.25], [w - 0.25, 0.1, d - 0.25], H.deep, DARK, "tb"); return n.done(); };
/** Where the street goes on without him: low black posts from wall to wall, a line of light in the ground before them, and gaps where those who walk here go through. */
export const POSTS = Object.freeze([-4.6, -3.32, -2.03, -0.02, 2.0, 3.6, 5.2].map((x) => x - (STREET.kerb + STREET.east) / 2));
const posts = () => { const n = createNet(); for (const x of POSTS) { box(n, [x - 0.10, 0, -0.10], [x + 0.10, 1.02, 0.10], H.black, DARK, "b"); box(n, [x - 0.106, 0.90, -0.106], [x + 0.106, 0.93, 0.106], H.light, { kind: OF.light, more: {} }, "tb"); } line(n, [-5, 0.014, 0.5], [5, 0.014, 0.5], 0.09, [0, 0, 1]); return n.done(); };
/** Nothing to see: only that somebody stands there (ordinFolk.js), so that one walks round them. */
const stands = () => { const n = createNet(); n.sheet((u, v) => [u * 0.01, -3, v * 0.01], 1, 1, H.black, OF.plain); return n.done(); };

// (What is not seen farther than 700 metres the engine leaves out of its mirror: everything here goes beyond.)
const NEAR = [45, 130, 420, 3000], MID = [30, 90, 260, 720], HIGH = [96, 128, 84, 150, 112, 74], SETS = [[], [0.82], [], [0.9], [0.7], []];
/** All of it, as createMade takes it: { name: [make, how far each fineness is seen, whether it throws a shadow, what of it is solid] }. */
export const ordinShapes = () => Object.freeze({
  ...Object.fromEntries(HIGH.map((high, k) => [`ordinblock${k}`, [block(high, k + 1, { sets: SETS[k] }), NEAR, false, [wall(0, -6, 16, 6)]]])), ...Object.fromEntries(HIGH.map((high, k) => [`ordinover${k}`, [block(high, k + 1, { foot: 7.7, sets: SETS[k] }), NEAR, false, 0]])), ordinpier8: [pier(8), MID, false, [wall(-0.3, -4, 3, 4)]], ordinpier4: [pier(4), MID, false, [wall(-0.3, -2, 3, 2)]],
  ...Object.fromEntries([0, 1, 2, 3].map((k) => [`ordinmono${k}`, [mono(k), [300, 700, 1400, 9000], false, 0]])),
  ordinfoot: [footing, MID, false, [wall(-0.45, -6, 0.6, 6)]], ordinbay0: [bay(0), [22, 60, 200, 720], false, [wall(-0.1, -1.2, 1.2, 1.2)]], ordinbay1: [bay(1), [22, 60, 200, 720], false, [wall(-0.1, -1.2, 1.2, 1.2)]], ordinbrow: [brow, MID, false, 0], ordincounter: [counter, [20, 60, 200, 720], false, [wall(-2.05, -3, -1.2, 3)]],
  ordintram: [car(true), [20, 60, 180, 720], false, [...sides, wall(-1.78, -0.08, 1.78, TRAM.nose + 0.15)]], ordincar: [car(false), [20, 60, 180, 720], false, sides], ordintrack: [track, MID, false, 0], ordinedge: [edge, [720], false, 0],
  ...Object.fromEntries(BRIDGES.map(([, up, half], k) => [`ordinbridge${k}`, [bridge(up, half), [60, 160, 500, 1400], false, [-1, 1].map((s) => wall(s * Math.min(6.2, half - 1.3) - 0.34, -0.38, s * Math.min(6.2, half - 1.3) + 0.34, 0.38, { y: -up, high: 2.4 - up }))]])), ordincarrier: [carrier, [60, 160, 500, 1600], false, 0],
  ordingallery: [gallery, [40, 110, 300, 900], false, [wall(0.05, -0.87, 2.07, 0.87), wall(6.9, -4, 7.4, 4)]], ordinslab: [slab, [900], false, [wall(-TREE.slab[0], -TREE.slab[1], TREE.slab[0], TREE.slab[1])]], ordinbar: [posts, [900], false, 0], ordinstand: [stands, [720], false, [[0, 0, 0.30]]],
});
