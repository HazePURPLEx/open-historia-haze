/*! Open Historia — the last of the way down: out of the clouds, over the water and on to a landing pad © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where his ship is and how it lies, second by second, in the metres of the place. Pure: arrival.js draws it. `pad`: { x, y, z, turn }: the middle of the pad, and which way the ship stands on it, 0 to the north, as whoever walks there has it.
import { Vector3 } from "three";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** So many seconds he glides, hangs over the pad coming down on it, and stands before he gets out. */
export const GLIDES = 11.5, SETS = 2.6, STANDS = 0.7, WHOLE = GLIDES + SETS + STANDS;
const OVER = 13, POINTS = [[70, 1240, 2560], [40, 830, 1780], [-46, 118, 520], [0, OVER, 0]];
export const createWayIn = ({ x, y, z, turn }) => {
  const c = Math.cos(turn), s = Math.sin(turn), [a, b, d, e] = POINTS.map(([px, py, pz]) => new Vector3(x + px * c - pz * s, y + py, z + px * s + pz * c));
  // (Quick at first, slower the nearer the pad, and it comes to a stop over it.)
  const curve = (seconds) => { const k = 1 - (1 - clamp(seconds / GLIDES)) ** 1.62, m = 1 - k; return new Vector3().addScaledVector(a, m ** 3).addScaledVector(b, 3 * m * m * k).addScaledVector(d, 3 * m * k * k).addScaledVector(e, k ** 3); };
  const headingAt = (seconds) => { const way = curve(seconds + 0.1).sub(curve(seconds - 0.1)); return way.x * way.x + way.z * way.z > 1e-6 ? Math.atan2(way.x, -way.z) : turn; };
  return {
    /** `stand`: how high its middle is over the ground when it stands on its legs. Gives { at, heading, pitch, bank, legs: how far they are out, quick: metres a second }. */
    now(seconds, stand = 2) {
      const at = curve(seconds), p = clamp(seconds / GLIDES), way = curve(seconds + 0.05).sub(curve(seconds - 0.05)), quick = seconds >= GLIDES ? 0 : way.length() / 0.1, level = smooth(0.62, 0.97, p), sets = smooth(0, 1, (seconds - GLIDES) / SETS); at.y += (y + stand - at.y) * sets;
      let round = headingAt(Math.min(seconds, GLIDES * 0.93)) - turn; round = Math.atan2(Math.sin(round), Math.cos(round)); const before = headingAt(clamp(seconds, 0, GLIDES * 0.9) + 0.4) - headingAt(clamp(seconds, 0, GLIDES * 0.9));
      return { at, heading: turn + round * (1 - level), pitch: (Math.atan2(way.y, Math.hypot(way.x, way.z)) || 0) * 0.8 * (1 - level) + 0.10 * smooth(0.6, 0.85, p) * (1 - smooth(0.9, 1, p)), bank: clamp(Math.atan2(Math.sin(before), Math.cos(before)) * 2.2, -0.5, 0.5) * (1 - level), legs: smooth(0.72, 0.9, p), quick };
    },
  };
};
