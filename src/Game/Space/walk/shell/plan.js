/*! Open Historia — the city of the Ouranth on the open edge of their shell: where everything stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They were building a shell round a dim star and fell asleep before it was done. The city stands on the shell's edge, as on the top of a wall: up is where the next plates were to go, and the star lies to the north, half
// under the horizon, and never moves. One of them is awake and keeps watch in the ring. Metres; x east, z south; turns from the north to the right. Pure.
import { step } from "../../ground/land.js";

export const HEART = Object.freeze({ high: 3.5, wide: 23.6 });
/** The shell's edge, as far as one can walk on it. */
export const DECK = Object.freeze({ north: -440, south: 640, side: 3200 });
/** Where the one who is awake keeps watch, and the ring round it. */
export const WATCH = Object.freeze({ z: -300, high: 146, r: 108 });
/** The way to it: half as wide as it is, and the hall of ribs over its southern end. */
export const WAY = Object.freeze({ half: 11, from: 250, to: -170 }), HALL = Object.freeze({ from: 235, to: 85, apart: 15 });
const row = (from, to, by) => Array.from({ length: Math.floor((from - to) / by) + 1 }, (_, n) => from - n * by);
export const RIBS = Object.freeze(row(HALL.from, HALL.to, HALL.apart));
/** The beds of the sleepers along the way, one on each side between two ribs, and on to the watch. */
export const BEDS = Object.freeze(row(HALL.from - HALL.apart / 2, WAY.to, HALL.apart).flatMap((z) => [-1, 1].map((side) => Object.freeze({ x: side * 15.5, z, turn: -side * 2.05 }))));
/** The houses hang in rings round the watch, each in the gap of the ring before, like scales. The nearer to it the taller they are. `kind`: 0 the slender, 1 the one with a crescent, 2 the broad. */
export const HOUSES = Object.freeze((() => {
  const out = []; for (let n = 0; n < 12; n += 1) {
    const r = 150 + 58 * n + 2.2 * n * n, many = Math.round((2 * Math.PI * r) / (62 + 2.5 * n)); for (let k = 0; k < many; k += 1) {
      const a = ((k + (n % 2) / 2) / many) * 2 * Math.PI, x = Math.sin(a) * r, z = WATCH.z + Math.cos(a) * r; if (z < DECK.north + 34 || z > DECK.south - 60 || Math.abs(x) < 40) continue;
      const kind = n % 3 === 1 ? 1 : (k + n) % 4 === 0 ? 2 : 0, near = 1 - step(120, 700, r); out.push(Object.freeze({ kind, x, z, turn: a, s: 0.60 + 1.20 * near * near + (kind === 1 ? 0.15 : 0) }));
    }
  } return out;
})());
/** The great beams that rise from the edge, and how far each had come. */
export const BEAMS = Object.freeze([[-1500, 1900], [-900, 2600], [-330, 1500], [330, 760], [900, 2300], [1500, 1200]].map(([x, high]) => Object.freeze({ x, z: DECK.north + 26, high, half: 17 })));
/** Plates on their way from the stack up to the gap in the shell. They stopped where they were. */
export const PLATES = Object.freeze(Array.from({ length: 15 }, (_, n) => { const t = n / 14; return Object.freeze({ x: 330 + 250 * Math.sin(t * Math.PI * 0.75), y: 26 + 620 * t ** 1.35, z: DECK.north + 60 - 70 * t, s: 30, turn: 0.35 * t, tilt: t }); }));
export const groundOf = (x, z) => (Math.hypot(x, z - WATCH.z) < 46 ? 1.2 : 0), EDGE = 430;
