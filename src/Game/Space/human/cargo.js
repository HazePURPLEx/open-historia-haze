/*! Open Historia — cargo as people leave it standing: crates, barrels and cases, some on a pallet with straps round them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pieces are the set "cargo" of parts/parts.js, out of the owner's own model. What is drawn here (DRAWN) is crisp where a piece of the model is soft. `cargo({ b, f, x, z, put, own })` belongs to one plot: b is seen from afar and f from near, `put` is quarters.js's or pad.js's, own(n) a number of its own from 0 to 1. Metres; angles go round as x and z do.
import { KIND } from "../walk/shapes.js";

const { metal, paint } = KIND, WHITE = "#e8eaec", STEEL = "#aeb4b9", PALE = "#7d868e", BELT = "#c25f22", DARK = "#1c2229", GREY = "#6e757d", ORANGE = "#e8772e";
// How things stand together: [piece, along, across, turned, on what (metres up)]. "pallet" and "tall" are small crates strapped to a pallet, one or two high.
const GROUPS = [
  [["crate-large", -3.1, 0.1, 0.05], ["crate-large", -0.5, -0.15, -0.12], ["crate-small", -0.45, -0.1, 0.4, 1.30], ["tall", 2.3, 0.2, 0.06], ["crates", 0.2, 1.9, 0.7], ["crate-small", 4.0, -0.7, 0.9]],
  [["barrels", -2.9, 0, 0.1], ["lockers", 0.5, -0.4, 0.02], ["crates", -1.3, 1.7, 1.3], ["pallet", 3.4, 0.3, -0.15], ["crate-small", 1.7, 1.7, 0.3]],
  [["tall", -2.9, -0.1, 0.1], ["cells", -0.2, 0.1, -0.06], ["crate-large", 2.7, -0.2, 0.2], ["crates", 2.0, 1.75, 0.5], ["crate-small", -1.3, 1.7, 1.1]],
  [["tank", -2.8, 0, 0.04], ["tank", -2.75, 1.65, -0.03], ["pallet", 0, 0.3, 0.12], ["crate-large", 2.6, 0.1, -0.1], ["crates", 2.55, 0.1, 0.25, 1.30], ["crate-small", 1.3, 1.9, 0.6]],
];

/** A case one can lift by two, 0.94 by 0.84 metres and 0.71 high: painted metal with ribs, a lid held by four latches, guards on its corners worn bright, a handle at each end and one mark. `k` from 0 to 1 is its own; `wide` stretches it along. */
export const smallCase = (b, f, x, z, turn, y = 0, k = 0, wide = 1) => {
  const c = Math.cos(turn), s = Math.sin(turn), hex = k < 0.45 ? WHITE : PALE, box = (to, u, v, w, d, y0, y1, kind, own, r = 0) => to.box(x + c * u * wide - s * v, z + s * u * wide + c * v, w * wide, d, y + y0, y + y1, kind, own, { turn, luck: k, ...(r ? { r } : {}) });
  box(b, 0, 0, 0.45, 0.4, 0.05, 0.475, paint, hex, 0.05); box(b, 0, 0, 0.435, 0.385, 0.475, 0.5, metal, DARK, 0.05); box(b, 0, 0, 0.455, 0.405, 0.5, 0.63, paint, hex, 0.05); box(b, 0, 0, 0.43, 0.38, 0.63, 0.665, paint, hex, 0.05); box(b, 0, 0, 0.36, 0.31, 0.665, 0.69, metal, DARK, 0.03);
  for (const u of [-0.24, 0, 0.24]) box(f, u, 0, 0.075, 0.3, 0.69, 0.705, paint, hex); for (const u of [-0.3, 0.3]) box(b, u, 0, 0.06, 0.38, 0, 0.06, metal, DARK);
  // (The guards, dark below and above, and a bright worn edge between them.)
  for (const u of [-1, 1]) for (const v of [-1, 1]) { for (const [y0, y1] of [[0.03, 0.15], [0.54, 0.65]]) box(f, u * 0.413, v * 0.363, 0.055, 0.055, y0, y1, metal, DARK, 0.03); box(f, u * 0.418, v * 0.368, 0.042, 0.042, 0.15, 0.47, metal, STEEL, 0.03); }
  for (const v of [-1, 1]) {
    for (const u of [-0.30, -0.1, 0.1, 0.30]) box(f, u, v * 0.4, 0.018, 0.014, 0.1, 0.44, paint, hex); for (const y0 of [0.085, 0.43]) box(f, 0, v * 0.4, 0.36, 0.013, y0, y0 + 0.025, metal, STEEL);
    for (const u of [-0.2, 0.2]) { box(f, u, v * 0.408, 0.05, 0.018, 0.4, 0.58, metal, DARK); box(f, u, v * 0.428, 0.028, 0.008, 0.42, 0.56, metal, STEEL); box(f, u, v * 0.436, 0.036, 0.008, 0.405, 0.43, metal, STEEL); }
    box(f, 0, v * 0.402, 0.08, 0.004, 0.22, 0.36, paint, v > 0 ? ORANGE : DARK);
  }
  for (const u of [-1, 1]) { box(f, u * 0.45, 0, 0.006, 0.19, 0.2, 0.38, metal, DARK); for (const v of [-0.14, 0.14]) box(f, u * 0.47, v, 0.025, 0.018, 0.28, 0.32, metal, STEEL); box(f, u * 0.488, 0, 0.013, 0.155, 0.283, 0.317, metal, DARK); for (const v of [-0.27, 0.27]) box(f, u * 0.452, v, 0.012, 0.02, 0.1, 0.44, paint, hex); }
};

/** A crate for a crane or a fork, 2.3 by 1.6 metres and 1.3 high: made like the small case, with deep ribs, plates let into its sides, slots for the fork, an orange band and an eye at each corner of its lid. */
export const largeCase = (b, f, x, z, turn, y = 0, k = 0) => {
  const c = Math.cos(turn), s = Math.sin(turn), hex = k < 0.75 ? WHITE : PALE, P = (u, h, v) => [x + c * u - s * v, y + h, z + s * u + c * v], box = (to, u, v, w, d, y0, y1, kind, own, r = 0) => { const p = P(u, 0, v); to.box(p[0], p[2], w, d, y + y0, y + y1, kind, own, { turn, luck: k, ...(r ? { r } : {}) }); };
  for (const u of [-0.92, 0, 0.92]) box(b, u, 0, 0.17, 0.74, 0, 0.13, metal, DARK); box(b, 0, 0, 1.12, 0.77, 0.13, 0.2, metal, GREY, 0.1);
  box(b, 0, 0, 1.1, 0.75, 0.2, 0.94, paint, hex, 0.12); box(b, 0, 0, 1.075, 0.725, 0.94, 0.98, metal, DARK, 0.12); box(b, 0, 0, 1.115, 0.765, 0.98, 1.17, paint, hex, 0.12); box(b, 0, 0, 1.06, 0.71, 1.17, 1.24, paint, hex, 0.12); box(b, 0, 0, 0.92, 0.57, 1.24, 1.27, metal, GREY, 0.06); box(b, 0, 0, 1.108, 0.758, 0.8, 0.875, paint, ORANGE, 0.12);
  for (const u of [-0.6, 0, 0.6]) box(f, u, 0, 0.2, 0.52, 1.27, 1.3, paint, hex, 0.03);
  for (const u of [-1, 1]) for (const v of [-1, 1]) { for (const [y0, y1] of [[0.12, 0.36], [1.0, 1.2]]) box(f, u * 1.025, v * 0.675, 0.13, 0.13, y0, y1, metal, DARK, 0.07); box(f, u * 1.035, v * 0.685, 0.105, 0.105, 0.36, 0.79, metal, STEEL, 0.07); let was = null; for (let n = 0; n <= 8; n += 1) { const a = n * 0.3927, p = P(u * 0.99 + Math.cos(a) * 0.065, 1.23 + Math.sin(a) * 0.085, v * 0.64); if (was) f.bar(was, p, 0.016, metal, STEEL, { sides: 6 }); was = p; } }
  for (const v of [-1, 1]) {
    for (const u of [-0.88, -0.36, 0.36, 0.88]) box(f, u, v * 0.755, 0.04, 0.04, 0.22, 0.78, paint, hex); for (const u of [-0.62, 0, 0.62]) { box(f, u, v * 0.752, 0.2, 0.008, 0.29, 0.73, metal, GREY); box(f, u, v * 0.762, 0.17, 0.008, 0.32, 0.70, paint, hex); for (const e of [-0.14, 0.14]) for (const h of [0.35, 0.67]) box(f, u + e, v * 0.772, 0.012, 0.004, h - 0.012, h + 0.012, metal, DARK); }
    for (const u of [-0.62, 0.62]) { box(f, u, v * 0.775, 0.09, 0.02, 0.84, 1.1, metal, DARK); box(f, u, v * 0.798, 0.05, 0.01, 0.87, 1.07, metal, STEEL); box(f, u, v * 0.808, 0.065, 0.012, 0.845, 0.885, metal, STEEL); } for (const u of [-0.4, 0.4]) box(f, u, v * 0.765, 0.13, 0.012, 0.145, 0.19, paint, DARK);
    for (let n = 0; n < 4; n += 1) box(f, -0.09 + n * 0.06, v * 0.772, 0.014, 0.004, 0.44, 0.6 - (n % 2) * 0.05, paint, DARK);
  }
  for (const u of [-1, 1]) { for (const v of [-0.52, 0.52]) box(f, u * 1.105, v, 0.04, 0.04, 0.22, 0.78, paint, hex); box(f, u * 1.1, 0, 0.012, 0.36, 0.3, 0.72, metal, DARK); for (let n = 0; n < 5; n += 1) box(f, u * 1.118, 0, 0.012, 0.33, 0.33 + n * 0.08, 0.37 + n * 0.08, metal, GREY); for (const v of [-0.2, 0.2]) box(f, u * 1.14, v, 0.03, 0.02, 1.04, 1.09, metal, STEEL); box(f, u * 1.17, 0, 0.014, 0.22, 1.045, 1.085, metal, DARK); }
};
/** Two small ones on each other, the upper one put down a little askew. */
export const twoCases = (b, f, x, z, turn, y = 0, k = 0) => { smallCase(b, f, x, z, turn, y, 0.5 + k / 2, 1.35); smallCase(b, f, x + Math.cos(turn) * 0.1, z + Math.sin(turn) * 0.1, turn + 0.12 + k * 0.2, y + 0.7, k * 0.45); };

/** What is drawn here, by its name among the rest; everything else is a piece of the set. */
export const DRAWN = { "crate-small": smallCase, "crate-large": largeCase, crates: twoCases };

export const cargo = ({ b, f, x, z, put, own }) => {
  const piece = (name, px, pz, turn, y = 0) => (DRAWN[name] ? DRAWN[name](b, f, x + px, z + pz, turn, y, own(Math.round(px * 7 + pz * 13 + y * 31))) : put("cargo", name, px, pz, -turn, y ? { y } : {}));
  // Small crates on a pallet of steel, `high` of them on each other, with two straps round them and their buckles.
  const pallet = (px, pz, turn, high = 1, k = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [px + c * u - s * v, pz + s * u + c * v], box = (to, u, v, w, d, y0, y1, kind, hex) => { const [X, Z] = at(u, v); to.box(x + X, z + Z, w, d, y0, y1, kind, hex, { turn }); };
    for (const v of [-0.82, 0, 0.82]) box(b, 0, v, 1.04, 0.06, 0, 0.11, metal, DARK); for (let n = 0; n < 7; n += 1) box(b, -0.93 + n * 0.31, 0, 0.12, 0.92, 0.11, 0.15, metal, GREY);
    for (let y = 0; y < high; y += 1) for (const u of [-0.49, 0.49]) for (const v of [-0.44, 0.44]) { const n = k + y * 4 + u * 2 + v, [X, Z] = at(u, v); piece("crate-small", X, Z, turn + (own(n) < 0.5 ? 0 : Math.PI) + (own(n + 9) - 0.5) * 0.03, 0.15 + y * 0.71); }
    // (Each strap goes up one side, bends over the edges and comes down the other.)
    const top = 0.165 + high * 0.71, line = [[-0.9, 0.1], [-0.875, 0.22], [-0.872, top - 0.1], [-0.862, top - 0.045], [-0.835, top - 0.012], [-0.79, top], [-0.4, top - 0.006], [0, top - 0.002], [0.4, top - 0.006], [0.79, top], [0.835, top - 0.012], [0.862, top - 0.045], [0.872, top - 0.1], [0.875, 0.22], [0.9, 0.1]];
    for (const u of [-0.49, 0.49]) { f.sheet((m, t) => { const [v, y] = line[Math.round(m * (line.length - 1))], [X, Z] = at(u + (t - 0.5) * 0.06, v); return [x + X, y, z + Z]; }, line.length - 1, 1, paint, BELT, { both: true }); box(f, u, 0.89, 0.045, 0.022, 0.52, 0.66, metal, DARK); box(f, u, 0.915, 0.02, 0.012, 0.56, 0.72, metal, STEEL); }
  };
  // What came with one ship or one lorry, set down over eight metres along `turn`; `group`: which of them, or it draws one.
  const load = (px, pz, turn, k, group = Math.floor(own(k) * GROUPS.length)) => { const c = Math.cos(turn), s = Math.sin(turn); GROUPS[group].forEach(([name, u, v, a, y], n) => { const X = px + c * u - s * v, Z = pz + s * u + c * v, way = turn + a + (own(k + n + 3) - 0.5) * 0.12; if (name === "pallet" || name === "tall") pallet(X, Z, way, name === "tall" ? 2 : 1, k + n * 11); else piece(name, X, Z, way, y); }); };
  return { piece, pallet, load };
};
