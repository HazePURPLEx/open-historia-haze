/*! Open Historia — the lasers on the ships of the green Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's picture shows none on the great ship, so these are ours: the two round openings from the noses of their small ship, in a green shell on a bronze foot. Metres; the foot stands at 0, the barrels look to -z.
import { HULL } from "../clay.js";
import { ball } from "../soft.js";
import { BRONZE, IRON, LEAF, LIME } from "./parts.js";

const tube = (c, x, y, r, long) => { c.round([x, y], [[-long * 0.7, r], [0, r * 1.2]], 10, IRON); c.round([x, y], [[-long + r, 0.01], [-long + r * 0.99, r * 0.7], [-long, r * 0.95]], 10, LIME, HULL.light); c.round([x, y], [[-long, r * 0.95], [-long + 0.01, r * 1.25], [-long * 0.68, r * 1.3], [-long * 0.67, r]], 10, BRONZE, HULL.edge); };
const gun = (k) => (c) => { c.block([0, 0.5 * k, 0], [13 * k, 1.4 * k, 13 * k], BRONZE, { kind: HULL.edge, cut: 0.35 * k }); ball(c, [0, 1.4 * k, 0.6 * k], [5.6 * k, 4.6 * k, 6.4 * k], LEAF, HULL.pearl, { nu: 16, nv: 10 }); for (const s of [1, -1]) tube(c, s * 1.9 * k, 3 * k, 0.95 * k, 16 * k); return c; };
export const HEAVY = Object.freeze({ long: 22.5, shape: gun(1), engines: [], lamps: [] }), LIGHT_GUN = Object.freeze({ long: 7.9, shape: gun(0.35), engines: [], lamps: [] });
