/*! Open Historia — the city of the Ouranth on the open edge of their shell: where everything stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// They were building a shell round a dim star and fell asleep before it was done. The city stands on the shell's edge, as on the top of a wall: up is where the next plates were to go, and the star lies to the north, half
// under the horizon, and never moves. One of them is awake and keeps watch in the ring. Metres; x east, z south; turns from the north to the right. Pure.
import { cloudy, hash, step } from "../../ground/land.js";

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
/** This bed is open and nobody lies in it: it belongs to whoever has the watch. */
export const EMPTY = 7;
/** The houses hang in rings round the watch, but none in line: they were grown one by one. All have their faces turned to the way. The nearer to the watch the taller they are. `kind`: which of houses.js FIGURES. */
export const HOUSES = Object.freeze((() => {
  const out = []; for (let n = 0; n < 13; n += 1) {
    const r = 160 + 44 * n + 2.4 * n * n, many = Math.round((2 * Math.PI * r) / (48 + 2.5 * n)); for (let k = 0; k < many; k += 1) {
      const d = (m) => hash(k, n, m), a = ((k + (n % 2) / 2 + (d(631) - 0.5) * 0.42) / many) * 2 * Math.PI, q = r + (d(632) - 0.5) * 26, x = Math.sin(a) * q, z = WATCH.z + Math.cos(a) * q; if (z < DECK.north + 30 || z > DECK.south - 60 || Math.abs(x) < 46) continue;
      const kind = [0, 1, 2, 3, 1, 0, 3, 2][Math.floor(d(633) * 8)], near = 1 - step(120, 640, q), to = z + 40 + 70 * d(634); out.push(Object.freeze({ kind, x, z, turn: Math.atan2(-x, -(to - z)) + (d(635) - 0.5) * 0.3, s: 0.62 + 0.70 * near + 0.55 * d(636) ** 2.5, lean: (d(637) - 0.5) * 0.09 }));
    }
  } return out;
})());
/** How high the dust lies: in low drifts, swept from the way, heaped a little against what stands. */
export const drift = (x, z) => { const way = Math.abs(x), clear = z > -262 && z < 262 ? step(6.5, 13, way + 3 * (cloudy(x * 0.05, z * 0.05, 3, 2) - 0.5)) : step(40, 60, Math.hypot(x, z - WATCH.z)); return clear * (1.35 * (cloudy(x * 0.028, z * 0.045, 1, 4) - 0.44) + 0.28 * (cloudy(x * 0.16, z * 0.22, 7, 2) - 0.5) + 0.30 * step(24, 17, way) * step(-180, -160, z) * step(262, 240, z)) - 0.05 - 0.4 * (1 - clear); };
/** Petals that have come off and lie in it: [x, z, turn, how long, how it lies]. */
export const FALLEN = Object.freeze(Array.from({ length: 90 }, (_, n) => { const d = (m) => hash(n, 5, m), side = n % 2 ? 1 : -1; return Object.freeze([side * (12.5 + 70 * d(641) ** 1.6), 250 - 420 * d(642), d(643) * Math.PI * 2, 3.5 + 12 * d(644) ** 2.2, d(645)]); }).filter(([x, z]) => BEDS.every((one) => Math.hypot(one.x - x, one.z - z) > 4.6)));
/** The great beams that rise from the edge, and how far each had come. */
export const BEAMS = Object.freeze([[-1500, 1900], [-900, 2600], [-330, 1500], [330, 760], [900, 2300], [1500, 1200]].map(([x, high]) => Object.freeze({ x, z: DECK.north + 26, high, half: 17 })));
/** Plates on their way from the stack up to the gap in the shell. They stopped where they were. */
export const PLATES = Object.freeze(Array.from({ length: 15 }, (_, n) => { const t = n / 14; return Object.freeze({ x: 330 + 250 * Math.sin(t * Math.PI * 0.75), y: 26 + 620 * t ** 1.35, z: DECK.north + 60 - 70 * t, s: 30, turn: 0.35 * t, tilt: t }); }));
export const groundOf = (x, z) => Math.max(0, drift(x, z)), EDGE = 430;
