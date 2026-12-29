/*! Open Historia — cargo as people leave it standing: crates, barrels and cases, some on a pallet with straps round them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The pieces are the set "cargo" of parts/parts.js, out of the owner's own model. `cargo({ b, f, x, z, put, own })` belongs to one plot: b is seen from afar and f from near, `put` is quarters.js's or pad.js's, own(n) a number of its own from 0 to 1. Metres; angles go round as x and z do.
import { KIND } from "../walk/shapes.js";

const { metal, paint } = KIND, DARK = "#1c2229", GREY = "#6e757d", ORANGE = "#e8772e";
// How things stand together: [piece, along, across, turned, on what (metres up)]. "pallet" and "tall" are small crates strapped to a pallet, one or two high.
const GROUPS = [
  [["crate-large", -3.1, 0.1, 0.05], ["crate-large", -0.5, -0.15, -0.12], ["crate-small", -0.45, -0.1, 0.4, 1.30], ["tall", 2.3, 0.2, 0.06], ["crates", 0.2, 1.9, 0.7], ["crate-small", 4.0, -0.7, 0.9]],
  [["barrels", -2.9, 0, 0.1], ["lockers", 0.5, -0.4, 0.02], ["crates", -1.3, 1.7, 1.3], ["pallet", 3.4, 0.3, -0.15], ["crate-small", 1.7, 1.7, 0.3]],
  [["tall", -2.9, -0.1, 0.1], ["cells", -0.2, 0.1, -0.06], ["crate-large", 2.7, -0.2, 0.2], ["crates", 2.0, 1.75, 0.5], ["crate-small", -1.3, 1.7, 1.1]],
  [["tank", -2.8, 0, 0.04], ["tank", -2.75, 1.65, -0.03], ["pallet", 0, 0.3, 0.12], ["crate-large", 2.6, 0.1, -0.1], ["crates", 2.55, 0.1, 0.25, 1.30], ["crate-small", 1.3, 1.9, 0.6]],
];

export const cargo = ({ b, f, x, z, put, own }) => {
  const piece = (name, px, pz, turn, y = 0) => put("cargo", name, px, pz, -turn, y ? { y } : {});
  // Small crates on a pallet of steel, `high` of them on each other, with two straps round them and their buckles.
  const pallet = (px, pz, turn, high = 1, k = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [px + c * u - s * v, pz + s * u + c * v], box = (to, u, v, w, d, y0, y1, kind, hex) => { const [X, Z] = at(u, v); to.box(x + X, z + Z, w, d, y0, y1, kind, hex, { turn }); };
    for (const v of [-0.82, 0, 0.82]) box(b, 0, v, 1.04, 0.06, 0, 0.11, metal, DARK); for (let n = 0; n < 7; n += 1) box(b, -0.93 + n * 0.31, 0, 0.12, 0.92, 0.11, 0.15, metal, GREY);
    for (let y = 0; y < high; y += 1) for (const u of [-0.49, 0.49]) for (const v of [-0.44, 0.44]) { const n = k + y * 4 + u * 2 + v, [X, Z] = at(u, v); piece("crate-small", X, Z, turn + (own(n) < 0.5 ? 0 : Math.PI) + (own(n + 9) - 0.5) * 0.03, 0.15 + y * 0.71); }
    const top = 0.15 + high * 0.715; for (const u of [-0.49, 0.49]) { for (const v of [-0.885, 0.885]) box(f, u, v, 0.028, 0.006, 0.1, top + 0.008, paint, ORANGE); box(f, u, 0, 0.028, 0.885, top, top + 0.008, paint, ORANGE); box(f, u, 0.9, 0.045, 0.022, 0.52, 0.66, metal, DARK); }
  };
  // What came with one ship or one lorry, set down over eight metres along `turn`; `group`: which of them, or it draws one.
  const load = (px, pz, turn, k, group = Math.floor(own(k) * GROUPS.length)) => { const c = Math.cos(turn), s = Math.sin(turn); GROUPS[group].forEach(([name, u, v, a, y], n) => { const X = px + c * u - s * v, Z = pz + s * u + c * v, way = turn + a + (own(k + n + 3) - 0.5) * 0.12; if (name === "pallet" || name === "tall") pallet(X, Z, way, name === "tall" ? 2 : 1, k + n * 11); else piece(name, X, Z, way, y); }); };
  return { piece, pallet, load };
};
