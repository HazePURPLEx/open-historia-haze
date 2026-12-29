/*! Open Historia — how far behind his ship he looks at it from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A ship is a few metres long and a world thousands of kilometres wide, and one picture has to show both. So the picture falls back from the ship as a world grows before him, the farther the larger that world is:
// before the Sun his ship is a speck, beside a station or on its way down to the ground it is as near as it always was.
import * as THREE from "three";

const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, EARTH = 1000;
// How many times as far as from close by: out between the worlds, and before one as large as the Earth. Before a larger world it is farther, by `STEEP` of how much larger that is: twice as far before Jupiter, three times before the Sun.
const OPEN = 1.5, BEFORE = 3, STEEP = 0.235;
/** `balls`: the worlds ({ at, r }), as flight.js has them; `at`: where he is; `beside`: how near he is to something built, in lengths, or Infinity. */
export const fallsBack = ({ balls, at, beside = Infinity }) => {
  let most = OPEN; for (const { at: middle, r } of balls) { const half = Math.asin(Math.min(1, r / Math.max(r, at.distanceTo(middle)))), whole = BEFORE * (r / EARTH) ** STEEP; most = Math.max(most, OPEN + (whole - OPEN) * smooth(0.06, 0.45, half)); }
  return 1 + (most - 1) * smooth(120, 420, beside);
};
/** Where his eyes are from the ship, in its own frame: `long`, how long it is. It goes there slowly, so that nothing jumps. */
export const createBehind = (start = 1) => {
  let far = start; return {
    get far() { return far; }, set far(v) { far = v; },
    step: (want, dt) => { far += (want - far) * (1 - Math.exp(-1.1 * dt)); return far; },
    from: (long) => new THREE.Vector3(0, long * 0.5 + 0.1, long * 2.1 + 1.2).multiplyScalar(far),
  };
};
