/*! Open Historia — made worlds: the plan of the Liss' prison under the sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. Where everything of it lies, once, for its shapes (kitPrison.js), its description (worlds/liss-prison.js) and its guards (doings/liss/prison.js). Metres round the lit shaft in the middle; `a` is a compass direction in radians, 0 to the north (-z),
// `r` how far from the middle. One walks on one storey, at 0; the others are seen over the rail.
const DEG = Math.PI / 180;
/** The storeys: how high one is, how many there are over and under his. */
export const STOREY = 7, OVER = 2, UNDER = 4;
/** The walk before the cells: from the rail over the drop to their fronts; and how far back a cell goes. */
export const WALK = Object.freeze({ rail: 34, front: 41, back: 47.4 });
/** Cells of ten degrees, from the one bulkhead round by the south to the other. */
export const STEP = 10 * DEG, CELLS = Array.from({ length: 27 }, (_, k) => (50 + k * 10) * DEG), HIS = 240 * DEG, SOUTH = Math.PI;
/** The rooms behind the bulkheads, to the north. */
export const SERVICE = Object.freeze({ half: 45 * DEG, from: 35, to: 51, high: 6.0 });
/** The island round the shaft, its closed half (the lift, the store), and the covered way to it. */
export const ISLE = Object.freeze({ shaft: 4.6, wall: 15.4, r: 17.4, half: 78 * DEG, high: 4.8 }), WAY = Object.freeze({ half: 1.7, from: 15.0, to: 35.4 });
export const HATCH = Object.freeze({ a: -45 * DEG, r: 35.78 }), LIFT = Object.freeze({ a: 0 }), STORE = Object.freeze({ a: -52 * DEG, r: 13.6 }), GATE = Object.freeze({ a: 24 * DEG, r: 51, pool: 4.6 });
export const at = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
