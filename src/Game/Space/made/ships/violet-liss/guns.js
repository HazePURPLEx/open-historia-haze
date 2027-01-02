/*! Open Historia — the lasers on the ships of the violet Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's picture shows none on the great ship, so these are ours: a flat black wedge with a silver edge, its barrels sunk into it. Metres; the foot stands at 0, the barrels look to -z.
import { HULL } from "../clay.js";
import { BLACK, DEEP, NEON, SILVER, STEEL } from "./parts.js";

const gun = (k) => (c) => {
  c.block([0, 0.5 * k, 0], [12 * k, 1.4 * k, 12 * k], DEEP, { cut: 0.35 * k }); const row = (z, w, h) => ({ z: z * k, at: [[w * k, 1 * k], [w * 0.55 * k, h * k], [-w * 0.55 * k, h * k], [-w * k, 1 * k]] }); c.body([row(-7, 3, 2.4), row(1, 5.6, 5), row(6.5, 4.6, 3.6)], BLACK, HULL.pearl, { rims: [0, 1, 2, 3], ends: [true, true], r: 0.16 * k, rim: SILVER });
  for (const s of [1, -1]) { c.block([s * 1.5 * k, 2 * k, -9 * k], [1.3 * k, 1 * k, 11 * k], STEEL, { cut: 0.25 * k }); if (c.fine > 0.6) c.block([s * 1.5 * k, 2 * k, -14.6 * k], [0.8 * k, 0.5 * k, 0.5 * k], NEON, { kind: HULL.light, cut: 0.1 * k }); } return c;
};
export const HEAVY = Object.freeze({ long: 21.4, shape: gun(1), engines: [], lamps: [] }), LIGHT = Object.freeze({ long: 7.5, shape: gun(0.35), engines: [], lamps: [] });
