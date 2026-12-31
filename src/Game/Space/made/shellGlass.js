/*! Open Historia — made worlds: the form of a dome like a shell © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure. A dome whose ribs all start from one point of its rim, the hinge, and spread from there over what lies under it, as on a scallop; between two ribs the glass bows out. kitLissIsmere.js makes its ribs of it, panes.js its glass, so that both fit.
// The hinge lies to the south (+z), at the ground. `r`: from its middle to its rim, `high`, `lobes`: how many panes from side to side, `bulge`: how far each bows out, in parts of its width there, `open`: how far from the hinge its first and last rib come down (the door stands between them).
import { clamp } from "./noise.js";

/** The door in a hinge: half as wide, how high. */
export const DOOR = Object.freeze({ half: 3.2, high: 5.4 });
const P = 2.3, Q = 0.62;
export const shellOf = ({ r, high, lobes, bulge = 0.13, open = 7.7 }) => {
  const M = Math.acos(open / (2 * r));
  /** `u`: 0 to 1 across the fan, `t`: 0 to 1 from the hinge to the far rim, `out`: metres outside the glass. Gives [point, the way it faces]. */
  const all = (u, t, out = 0) => {
    const f = (u - 0.5) * 2 * M, v = (1 - Math.cos(Math.PI * clamp(t))) / 2, d = v * 2 * r * Math.cos(f), x = Math.sin(f) * d, z = r - Math.cos(f) * d, l = Math.min(0.99999, Math.hypot(x, z) / r), left = Math.max(1e-5, 1 - l ** P), y = high * left ** Q, steep = (high * Q * P * l ** (P - 1) * left ** (Q - 1)) / r;
    const n = [(steep * x) / (l * r || 1), 1, (steep * z) / (l * r || 1)], k = Math.hypot(...n), way = n.map((c) => c / k), o = out + bulge * ((d * 2 * M) / lobes) * Math.abs(Math.sin(Math.PI * u * lobes)) ** 0.8;
    return [[x + way[0] * o, y + way[1] * o, z + way[2] * o], way];
  };
  // (Rib and glass begin where the frame of the door ends, so that nothing stands in the way through it.)
  const from = new Map(), first = (u) => { if (!from.has(u)) { let t = 0; for (; t < 0.5; t += 0.004) { const [[x, y]] = all(u, t); if (Math.abs(x) > DOOR.half + 0.4 || y > DOOR.high + 0.7) break; } from.set(u, t); } return from.get(u); }, at = (u, t, out = 0) => { const t0 = first(u); return all(u, t0 + (1 - t0) * clamp(t), out); };
  return { r, high, lobes, at };
};
/** The town's own dome; all others on the ice are the same one, smaller. The one over the landing. */
export const GREAT = Object.freeze({ r: 150, high: 58, lobes: 26 }), SMALL = Object.freeze({ r: 23, high: 13, lobes: 14, open: 4 });
/** The covered way: half as wide, how high its walls stand, how high its roof is. At `a` from 0 (left foot) to 1 (right foot): [x, y]. */
export const WALK = Object.freeze({ half: 2.9, high: 3.9 }), walkAt = (a, out = 0) => { const b = Math.PI * (1 - a), c = Math.cos(b), s = Math.sin(b); return [Math.sign(c) * Math.abs(c) ** 0.72 * (WALK.half + out), s ** 0.8 * (WALK.high + out)]; };
