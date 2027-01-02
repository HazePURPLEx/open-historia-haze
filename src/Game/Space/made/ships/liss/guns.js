/*! Open Historia — the lasers on the ships of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's picture shows none on the great ship, so these are ours: what sits in the wings of their small ship (a gold housing, a turquoise tip), on a low white dome. Metres; the foot stands at 0, the barrels look to -z.
import { HULL } from "../clay.js";
import { DARK, GOLD, PALE, PEARL, STEEL, WARP } from "./parts.js";

const tube = (c, x, y, r, long) => { c.round([x, y], [[-long * 0.55, r * 1.25], [0, r * 1.35]], 10, STEEL); c.round([x, y], [[-long * 0.82, r * 0.8], [-long * 0.55, r * 0.8]], 10, WARP, HULL.light); c.round([x, y], [[-long, r * 0.5], [-long * 0.97, r * 1.05], [-long * 0.82, r * 1.1]], 10, PEARL, HULL.pearl); for (const v of [0.54, 0.3]) c.round([x, y], [[-long * v - 0.4, r * 1.5], [-long * v, r * 1.5]], 10, GOLD, HULL.edge); };
const dome = (c, r, h) => { const n = c.less(18, 8); c.net.lathe([[0, r], [h * 0.25, r], [h * 0.7, r * 0.78], [h * 0.95, r * 0.4], [h, 0.01]], n, PEARL, HULL.pearl, { skin: (u, v) => [u * r * 6, v * h] }); c.line(Array.from({ length: n + 1 }, (_, k) => [Math.cos((k / n) * 6.2832) * r * 1.01, h * 0.25, Math.sin((k / n) * 6.2832) * r * 1.01]), r * 0.035, GOLD, { over: 0 }); };
const heavy = (c) => { c.block([0, 0.5, 0], [14, 1.4, 14], PALE, { kind: HULL.pearl, cut: 0.4 }); dome(c, 6.2, 6); for (const s of [1, -1]) tube(c, s * 2, 2.9, 0.85, 17); c.block([0, 3, -4.6], [6.4, 2.6, 4], DARK, { cut: 0.5 }); return c; };
const light = (c) => { c.block([0, 0.3, 0], [4.6, 0.8, 4.6], PALE, { kind: HULL.pearl, cut: 0.25 }); dome(c, 2, 2.3); tube(c, 0, 1.3, 0.4, 5.6); return c; };
export const HEAVY = Object.freeze({ long: 24, shape: heavy, engines: [], lamps: [] }), LIGHT = Object.freeze({ long: 8, shape: light, engines: [], lamps: [] });
