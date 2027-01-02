/*! Open Historia — the guns on the ships of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's picture shows none on the great ship, so these are ours: what its small ship carries (a barrel in hoops, fire deep in it), in a low iron house with bronze edges. Metres; the foot stands at 0, the barrels look to -z.
import { HULL } from "../clay.js";
import { BRONZE, FIRE, IRON, IRON_DARK, IRON_PALE } from "./parts.js";

const tube = (c, x, y, r, long) => {
  c.round([x, y], [[-long * 0.62, r * 0.8], [0, r]], 12, IRON_DARK); c.round([x, y], [[-long, r * 1.15], [-long * 0.62, r * 1.3]], 12, IRON); c.round([x, y], [[-long * 0.62, r * 1.3], [-long * 0.61, r * 0.8]], 12, IRON); c.round([x, y], [[-long * 0.45, r * 1.15], [-long * 0.38, r * 1.15]], 12, BRONZE, HULL.edge);
  c.round([x, y], [[-long * 0.8, r * 0.1], [-long * 0.81, r * 0.8], [-long, r * 1.15]], 12, FIRE, HULL.crust, { sway: 1, grain: 3 / r });
};
/** Plasma: two barrels. */
const heavy = (c) => {
  c.block([0, 0.8, 1], [13, 2.4, 13], IRON_DARK, { cut: 1 }); c.body([{ z: -6, at: [[5, 1.6], [3.6, 4.6], [-3.6, 4.6], [-5, 1.6]] }, { z: -1, at: [[6.6, 1.6], [5, 6.4], [-5, 6.4], [-6.6, 1.6]] }, { z: 7, at: [[5.4, 1.6], [4, 5.6], [-4, 5.6], [-5.4, 1.6]] }], IRON, HULL.plate, { rims: [1, 2], ends: [true, true], r: 0.28, rim: BRONZE });
  for (const s of [1, -1]) tube(c, s * 2.2, 3.4, 0.95, 17); c.block([0, 6.6, 2], [3, 1, 5], IRON_PALE, { cut: 0.3 }); return c;
};
/** Dust: one short wide barrel that turns quickly. */
const light = (c) => { c.block([0, 0.5, 0], [4.6, 1.4, 4.6], IRON_DARK, { cut: 0.5 }); c.block([0, 2, 0.4], [3.2, 2.4, 4], IRON, { slim: 0.25, rims: true, r: 0.16, rim: BRONZE }); tube(c, 0, 2.2, 0.55, 6); return c; };
export const HEAVY = Object.freeze({ long: 24, shape: heavy, engines: [], lamps: [] }), LIGHT = Object.freeze({ long: 8.5, shape: light, engines: [], lamps: [] });
