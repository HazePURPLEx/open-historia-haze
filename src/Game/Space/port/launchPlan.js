/*! Open Historia — how his launch site on the Earth is laid out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the same field as his space port (plan.js FIELD). Metres from its middle: x to the right and z towards whoever comes up its road, y up from the field.

/** The hill of concrete a rocket leaves from: its middle, how high it is, half its top, how far its slopes run out, the ramp up to it (half its width, its length) and how high the tower stands over it. */
export const PAD = Object.freeze({ x: 118, z: -92, high: 13, top: [36, 32], out: 20, ramp: { wide: 12, long: 104 }, tower: 90 });
/** Half the width of the trench the fire goes along, under the rocket and out at both ends. */
export const FLAME = Object.freeze({ wide: 9 });
/** A rocket of his: half its width, and how long its two stages and its nose are. */
export const CORE = Object.freeze({ r: 3.7, first: 44, second: 16, nose: 17 });
/** The hall it is put together in: its middle, half its length and width, how high; half its door and how high that is; and the second door, in the wall towards the road: how far from the middle, half as wide. */
export const TALL = Object.freeze({ x: -282, z: -92, w: 54, d: 40, high: 98, door: 22, opens: 87, side: 23, wide: 13 });
/** The masts that keep lightning off it, from the middle of the pad: [x, z, how high]. */
export const POLES = Object.freeze([[-76, -72, 118], [76, -72, 118], [76, 72, 118], [-76, 72, 118]].map(Object.freeze));
/** Where the stages of those that land again come down. */
export const LANDS = Object.freeze([[300, 70], [330, -30]].map(Object.freeze));
/** The house of those who send it up: its middle, half its length and width. */
export const HOUSE = Object.freeze({ x: 34, z: 112, w: 40, d: 11 });
/** Its roads: where the long one lies (z) and where the one from outside comes in (x); the foot of the ramp; the court where cars stand, its rows and how many bays each has. */
export const MAIN = 20, GATE = -40, RAMP_FOOT = PAD.x - PAD.top[0] - PAD.ramp.long, COURT = Object.freeze({ x: 34, z: 176, w: 52, d: 14, many: 28, rows: Object.freeze([[-7.5, -1], [7.5, 1]].map(Object.freeze)) });
/** Where what fills it is kept: the near end of its floor; and where a stage lies on its trailer, before the hall. */
export const STORE = Object.freeze({ x: -140, z: -198 }), BUS = Object.freeze({ x: -214, z: -24, long: 44 });
/** The two sheds by the road, where its smaller parts are made: [middle x, z, half their length, half their width, how high, doors]. */
export const SHEDS = Object.freeze([[-292, 62, 34, 13, 13, 4], [-196, 66, 26, 11, 11, 3]].map(Object.freeze));
/** Its roads, [x, z, to x, to z, how wide]; its floors of concrete: [x, z, half across, half along, how round the corners] or [x, z, radius]. Everywhere else is the land itself. */
export const WAYS = Object.freeze([[-354, MAIN, 360, MAIN, 11], [GATE, 250, GATE, MAIN + 5.5, 11], [TALL.x + 10, MAIN - 5.5, TALL.x + 10, -10, 12], [PAD.x + 40, MAIN - 5.5, PAD.x + 40, -8, 10], [STORE.x, MAIN - 5.5, STORE.x, STORE.z + 22, 7], [GATE + 5.5, COURT.z, COURT.x - COURT.w + 2, COURT.z, 8], ...LANDS.map(([x, z]) => [x, z > MAIN ? MAIN + 5.5 : MAIN - 5.5, x, z > MAIN ? z - 29 : z + 29, 8]), ...SHEDS.map(([x, z, , d]) => [x, MAIN + 5.5, x, z - d - 12, 9])].map(Object.freeze));
export const FLOORS = Object.freeze([[TALL.x + 14, TALL.z + 13, 100, 72, 12], [PAD.x, PAD.z, 88], [STORE.x + 56, STORE.z, 116, 25, 6], [COURT.x, COURT.z, COURT.w, COURT.d, 7], [(TALL.x + RAMP_FOOT) / 2 + 40, PAD.z, (RAMP_FOOT - TALL.x) / 2 - 30, 17, 0], ...LANDS.map(([x, z]) => [x, z, 30]), ...SHEDS.map(([x, z, w, d]) => [x, z - 7, w + 4, d + 9, 3])].map(Object.freeze));
/** Whether something was laid there, a road or a floor, and not the bare land. */
export const laidAt = (x, z) => WAYS.some(([a, b, c, d, wide]) => { const l = Math.hypot(c - a, d - b), s = ((x - a) * (c - a) + (z - b) * (d - b)) / l, o = ((z - b) * (c - a) - (x - a) * (d - b)) / l; return s > 0 && s < l && Math.abs(o) < wide / 2; }) || FLOORS.some(([a, b, w, d]) => (d === undefined ? Math.hypot(x - a, z - b) < w : Math.abs(x - a) < w && Math.abs(z - b) < d));
/** Lamps on short masts round the pad that shine up at the rocket: [x, z, how high] from its middle, and the tall ones over the field: [x, z]. */
export const BEAMS = Object.freeze([[-64, 60, 7], [64, 60, 7], [-64, -60, 7], [64, -60, 7]].map(Object.freeze)), OVER_IT = Object.freeze([[-182, 34], [-20, 44], [196, 36], [344, 34], [-164, -160], [252, -170], [-368, -20], [96, 200]].map(Object.freeze));
