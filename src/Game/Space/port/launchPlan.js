/*! Open Historia — how his launch site on the Earth is laid out © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// On the same field as his space port (plan.js FIELD). Metres from its middle: x to the right and z towards whoever comes up its road, y up from the field.

/** The hill of concrete a rocket leaves from: its middle, how high it is, half its top, how far its slopes run out, the ramp up to it (half its width, its length) and how high the tower stands over it. */
export const PAD = Object.freeze({ x: 118, z: -92, high: 13, top: [36, 32], out: 20, ramp: { wide: 12, long: 104 }, tower: 90 });
/** Half the width of the trench the fire goes along, under the rocket and out at both ends. */
export const FLAME = Object.freeze({ wide: 9 });
/** A rocket of his: half its width, and how long its two stages and its nose are. */
export const CORE = Object.freeze({ r: 3.7, first: 44, second: 16, nose: 17 });
/** The hall it is put together in: its middle, half its length and width, how high; half its door and how high that is. */
export const TALL = Object.freeze({ x: -282, z: -92, w: 54, d: 40, high: 98, door: 15, opens: 87 });
/** The masts that keep lightning off it, from the middle of the pad: [x, z, how high]. */
export const POLES = Object.freeze([[-76, -72, 118], [76, -72, 118], [76, 72, 118], [-76, 72, 118]].map(Object.freeze));
/** Where the stages of those that land again come down. */
export const LANDS = Object.freeze([[300, 70], [330, -30]].map(Object.freeze));
export const HOUSE = Object.freeze({ x: 30, z: 118, w: 40, d: 11 });
/** Lamps on short masts round the pad that shine up at the rocket: [x, z, how high] from its middle, and the tall ones over the field: [x, z]. */
export const BEAMS = Object.freeze([[-64, 60, 7], [64, 60, 7], [-64, -60, 7], [64, -60, 7]].map(Object.freeze)), OVER_IT = Object.freeze([[-200, 20], [-20, 60], [200, 40], [340, 40], [-150, -180], [260, -170], [-350, 60], [90, 190]].map(Object.freeze));
