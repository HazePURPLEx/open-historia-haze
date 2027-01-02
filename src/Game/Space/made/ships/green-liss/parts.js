/*! Open Historia — the ships of the green Liss: what all four share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's design: docs/design/races/ships/green-liss.md. Leaf-green armour in large plates, brown wood that has grown round it, bronze at every joint, amber light inside and pale green in the drives.
import { HULL } from "../clay.js";
import { limb } from "../soft.js";

export const LEAF = "#67765d", MOSS = "#4b5748", LIGHT = "#808e50", BARK = "#5e4c42", BRONZE = "#84755f", IRON = "#4b443a", AMBER = "#987248", LAMP = "#ffb45a", GLASS = "#3a3a30", LIME = "#a2dd68", DARK = "#1d1f1a", TINT = [0.55, 1, 0.4];
export const wood = (c, points, more = {}) => limb(c, points, BARK, more);
/** Its broad side looks away from the middle of the ship, as if it lay on a round hull. */
export const ROUND = Object.freeze({ up: ([x, y]) => [x, y, 0] });
/** The same limb on both sides. */
export const woods = (c, points, more) => c.both((s) => wood(c, points.map(([x, y, z, r]) => [s * x, y, z, r]), more));
/** A drive: a bronze drum in hoops, pale green light in its mouth. */
export const drive = (c, [x, y], r, z0, z1) => {
  const z = (v) => z0 + (z1 - z0) * v; c.round([x, y], [[z(0), r * 0.55], [z(0.1), r * 0.85], [z(0.55), r * 0.95], [z(0.7), r * 0.8]], 18, IRON); c.round([x, y], [[z(0.7), r * 0.9], [z(0.82), r * 1.05], [z(1), r], [z(1) - 0.02, r * 0.86], [z(0.86), r * 0.72]], 20, BRONZE, HULL.edge);
  for (const v of [0.14, 0.34, 0.54]) c.round([x, y], [[z(v), r * 0.85], [z(v) + 0.01, r * 1.03], [z(v + 0.05), r * 1.03], [z(v + 0.05) + 0.01, r * 0.85]], 18, BRONZE, HULL.edge); c.round([x, y], [[z(0.975), r * 0.87], [z(0.85), r * 0.74], [z(0.84), 0.01]], 18, LIME, HULL.light);
  if (c.fine > 0.3) for (let k = 0; k < 5; k += 1) { const a = k * 1.2566 + 0.4; c.bar([x + Math.cos(a) * r, y + Math.sin(a) * r, z(0.12)], [x + Math.cos(a) * r, y + Math.sin(a) * r, z(0.56)], r * 0.09, BRONZE); }
};
