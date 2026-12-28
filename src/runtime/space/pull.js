/*! Open Historia — how hard each world pulls on whoever stands on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Metres a second for each second, where a ship comes down (places.js `lands`). Ours are measured. Of the worlds of other stars only how heavy they are is known
// (age/stars.js `heavy`, in Earths): the heavier a ball of rock, the more it is pressed together, so four times as heavy pulls not quite twice as hard. On a giant he
// stands on its largest moon, about as big as ours.
import { placeAt } from "./places.js";

export const EARTH = 9.81;
const PULL = Object.freeze({ orbit: 0, moon: 1.62, mercury: 3.7, venus: 8.87, mars: 3.71, ceres: 0.28, jupiter: 1.24, saturn: 1.35, uranus: 0.37, neptune: 0.78, pluto: 0.62 }), MOON_OF_A_GIANT = 1.4;

/** `key`: a place, as places.js has them. The Earth's where there is no such place. */
export const pullAt = (key) => { if (key in PULL) return PULL[key]; const one = placeAt(key); if (!one) return EARTH; return one.kind === "giant" ? MOON_OF_A_GIANT : one.heavy > 0 ? Math.round(EARTH * one.heavy ** 0.46 * 100) / 100 : EARTH; };
