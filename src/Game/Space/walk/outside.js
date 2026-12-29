/*! Open Historia — the houses outside the round city's wall © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the caravans come in and in the lee of the drum people built what found no room inside: round houses of clay, in steps like the House of Shares, wall to wall, with lanes no wider than a cart. walk/roundCity.js draws them, and open/dunes.js lets the sand pile up on the side the wind comes from. Pure.
import { hash } from "../ground/land.js";

/** Which way the wind comes from there: x east, z south. */
export const WINDWARD = Object.freeze([-0.818, 0.575]);
/** Counted from the middle of the city, x east, z south, in metres: { x, z, r (half across at the ground), steps: [[half across, how high it goes above the ground]], luck }. */
export const OUTSIDE = Object.freeze((() => {
  const out = []; for (let n = 0; n < 900 && out.length < 118; n += 1) {
    // (Three quarters of their own, one left and one right of the ramp and one in the lee; each thins out away from the wall.)
    const q = [[2.62, 0.34, 78], [3.72, 0.42, 92], [1.15, 0.5, 44]][Math.floor(hash(n, 1, 86) * 2.9999)], a = q[0] + (hash(n, 2, 86) + hash(n, 3, 86) - 1) * q[1] * 1.25, r = 3.4 + 3.9 * hash(n, 4, 86) ** 1.6, off = 104 + r + q[2] * hash(n, 5, 86) ** 1.7 * (1 - 0.55 * Math.min(1, Math.abs(a - q[0]) / q[1])), x = Math.sin(a) * off, z = -Math.cos(a) * off;
    if (z > 0 && Math.abs(x) < 11 + r) continue; if (out.some((one) => Math.hypot(one.x - x, one.z - z) < (one.r + r) * 0.9)) continue;
    const luck = hash(n, 6, 86), many = r > 5.4 && luck > 0.35 ? 3 : luck > 0.3 ? 2 : 1, steps = []; let high = 0.8 + 1.1 * hash(n, 7, 86), wide = r; for (let m = 0; m < many; m += 1) { high += 3.4 + (m ? 0 : 0.9 * hash(n, 8, 86)); steps.push([wide, high]); wide *= 0.68; }
    out.push(Object.freeze({ x, z, r, steps, luck }));
  } return out;
})());
/** How high the wind has piled sand at x, z against those houses. */
export const drifted = (x, z) => { let high = 0; for (const one of OUTSIDE) { const dx = x - one.x, dz = z - one.z; if (Math.abs(dx) > 16 || Math.abs(dz) > 16) continue; const off = Math.hypot(dx, dz), side = 0.5 + 0.5 * ((dx * WINDWARD[0] + dz * WINDWARD[1]) / Math.max(off, 0.1)), reach = 2.2 + 6.5 * side, t = Math.max(0, 1 - Math.max(0, off - one.r * 0.8) / reach); high = Math.max(high, (0.35 + 2.1 * side) * t * t); } return high; };
