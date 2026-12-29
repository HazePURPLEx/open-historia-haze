/*! Open Historia — lamps, boxes and beacons along the streets of a real town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map doesn't say where they are. They are set down by the streets: lamps in turn on either side, a striped post with a globe on either side of a crossing, here and there a post box and two telephone boxes.
// The places are worked out beside the picture (written.js), the things are drawn here, and only those near him.
import { builder, KIND } from "../walk/shapes.js";
import { MADE } from "./houses.js";
import { offNet } from "./pieces.js";
import { STANDS, THINGS } from "./written.js";

const RED = "#78090f", BLACK = "#161c1a", GLOBE = "#e08a1c", LIT = "#fff2d6";
const shapes = {
  lamp: (w) => { w.lathe(0, 0, [[0, 0.26], [0.5, 0.24], [0.62, 0.15], [1.1, 0.12], [1.2, 0.075], [4.3, 0.055]], KIND.metal, BLACK, { sides: 12 }); for (const s of [-1, 0, 1]) { const x = s * 0.62, y = s ? 4.35 : 4.85; if (s) w.bar([0, 4, 0], [x, 4.25, 0], 0.035, KIND.metal, BLACK); else w.bar([0, 4.3, 0], [0, 4.8, 0], 0.05, KIND.metal, BLACK); w.lathe(x, 0, [[y - 0.05, 0.1], [y, 0.14], [y + 0.5, 0.22]], KIND.lamp, LIT, { sides: 8 }).lathe(x, 0, [[y + 0.5, 0.25], [y + 0.6, 0.2], [y + 0.74, 0.05], [y + 0.86, 0.02]], KIND.metal, BLACK, { sides: 8 }); } },
  post: (w) => { w.lathe(0, 0, [[0, 0.17], [0.7, 0.15], [0.8, 0.075], [4.2, 0.05]], KIND.metal, BLACK, { sides: 10 }).lathe(0, 0, [[4.2, 0.1], [4.25, 0.13], [4.7, 0.2]], KIND.lamp, LIT, { sides: 8 }).lathe(0, 0, [[4.7, 0.24], [4.82, 0.18], [4.95, 0.04], [5.05, 0.02]], KIND.metal, BLACK, { sides: 8 }); },
  beacon: (w) => { for (let n = 0; n < 9; n += 1) w.lathe(0, 0, [[n * 0.3, 0.045], [(n + 1) * 0.3, 0.045]], MADE.gloss, n % 2 ? "#e8e6e0" : "#111214", { sides: 12 }); w.lathe(0, 0, [[2.7, 0.05], [2.77, 0.12], [2.87, 0.165], [2.97, 0.165], [3.07, 0.12], [3.13, 0.02]], KIND.lamp, GLOBE, { sides: 16 }); },
  phone: (w) => {
    const box = (a, d, hw, hd, y0, y1, kind, c) => w.box(a, d, hw, hd, y0, y1, kind, c), { gloss, dark } = MADE; box(0, 0, 0.48, 0.48, 0, 0.12, gloss, "#15181a"); for (const a of [-0.41, 0.41]) for (const d of [-0.41, 0.41]) box(a, d, 0.055, 0.055, 0.1, 2.3, gloss, RED); box(0, 0, 0.47, 0.47, 2.05, 2.32, gloss, RED); box(0, 0, 0.42, 0.42, 2.32, 2.46, gloss, RED); box(0, 0, 0.3, 0.3, 2.46, 2.53, gloss, RED); box(0, 0, 0.36, 0.36, 0.12, 2.05, dark, "#101416");
    for (const [a, d, hw, hd] of [[0, 0.425, 0.37, 0.015], [0, -0.425, 0.37, 0.015], [0.425, 0, 0.015, 0.37], [-0.425, 0, 0.015, 0.37]]) { box(a, d, hw, hd, 0.12, 0.42, gloss, RED); for (let y = 0.42; y < 2.06; y += 0.235) box(a, d, hw, hd, y, y + 0.03, gloss, RED); for (const e of [-0.24, 0.24]) box(a + (hd > hw ? 0 : e), d + (hd > hw ? e : 0), Math.min(hw, 0.017), Math.min(hd, 0.017), 0.4, 2.06, gloss, RED); box(a * 1.09, d * 1.09, hw > hd ? 0.32 : 0.012, hd > hw ? 0.32 : 0.012, 2.12, 2.25, gloss, "#f1ece0"); }
  },
  box: (w) => { w.lathe(0, 0, [[0, 0.24], [0.1, 0.24], [0.12, 0.215], [1.3, 0.215], [1.34, 0.26], [1.44, 0.25], [1.56, 0.12], [1.58, 0]], MADE.gloss, RED, { sides: 24 }); w.box(0, 0.212, 0.11, 0.012, 1.12, 1.16, MADE.dark, "#000"); },
};
const MOST = { lamp: 140, post: 160, beacon: 60, phone: 24, box: 24 };
export const FURNITURE = (stuff) => Object.fromEntries(THINGS.map((name) => { const w = builder(); shapes[name](w); return [name, { shapes: [[w.done(), stuff]], most: MOST[name] }]; }));
/** How far round each of them somebody can't stand. */
const ROUND = { lamp: 0.27, post: 0.18, beacon: 0.08, phone: 0.5, box: 0.27 };

/** Sets what stands within `far` metres of (x, z) in a piece. A lamp far off is a point of light and no more. */
export const putFurniture = (near, { standing, i, j, wide, radius }, x, z, far = 260) => {
  const P = [0, 0, 0], up = [0, 0, 0], X = [0, 0, 0], Z = [0, 0, 0]; for (let o = 0; o < standing.length; o += STANDS) {
    const a = standing[o + 1], b = standing[o + 2]; if (Math.hypot(a - x, b - z) > far) continue; offNet(i + a / wide, j + b / wide, up); const r = radius + standing[o + 3] + 0.1, l = Math.hypot(up[0], up[2]) || 1, c = Math.cos(standing[o + 4]), s = Math.sin(standing[o + 4]);
    // (East and south there, and the way it is turned from them.)
    for (let q = 0; q < 3; q += 1) P[q] = up[q] * r; const east = [up[2] / l, 0, -up[0] / l], south = [east[1] * up[2] - east[2] * up[1], east[2] * up[0] - east[0] * up[2], east[0] * up[1] - east[1] * up[0]]; for (let q = 0; q < 3; q += 1) { X[q] = east[q] * c + south[q] * s; Z[q] = south[q] * c - east[q] * s; } near.put(THINGS[standing[o]], P, X, up, Z);
  }
};
/** Pushes somebody `r` round out of what stands there. */
export const clearOf = ({ standing }, x, z, r) => { for (let o = 0; o < standing.length; o += STANDS) { const dx = x - standing[o + 1], dz = z - standing[o + 2], all = r + ROUND[THINGS[standing[o]]], d = Math.hypot(dx, dz); if (d < all && d > 1e-4) { x += (dx / d) * (all - d); z += (dz / d) * (all - d); } } return [x, z]; };
