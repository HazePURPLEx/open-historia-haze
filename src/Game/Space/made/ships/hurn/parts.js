/*! Open Historia — the ships of the Hurn: what all four share © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The owner's design: docs/design/races/ships/hurn.md. Black iron, worn and a little brown; bronze on every edge; fire under a cracked crust; over each engine a guard like a horn; four pale strokes.
import { HULL } from "../clay.js";

export const IRON = "#5d5a58", IRON_DARK = "#403d3b", IRON_PALE = "#6d6965", BRONZE = "#a98864", COPPER = "#8a664e", BONE = "#d8cdb8", FIRE = "#ff6a1c", WARM = "#ffa04a", TINT = [1, 0.42, 0.1];
/** An engine: a barrel in iron hoops from `z0` to `z1` about [x, y], whose fire shows through its crust near the end. */
export const barrel = (c, [x, y], r, z0, z1) => {
  const L = z1 - z0, z = (v) => z0 + L * v, hoop = (v, w, k = 1.06) => c.round([x, y], [[z(v), r * 0.9], [z(v) + 0.01, r * k], [z(v + w), r * k], [z(v + w) + 0.01, r * 0.9]], 22, IRON_DARK);
  c.round([x, y], [[z(0), r * 0.5], [z(0.05), r * 0.86], [z(0.60), r * 0.96]], 22, IRON); c.round([x, y], [[z(0.60), r * 0.96], [z(0.88), r * 0.94]], 26, FIRE, HULL.crust, { sway: 1, grain: 5 / r }); c.round([x, y], [[z(0.88), r * 0.97], [z(1), r * 0.84], [z(1) - 0.3, r * 0.70], [z(0.90), r * 0.60]], 22, IRON_DARK);
  if (c.fine > 0.2) { hoop(0.10, 0.05); hoop(0.22, 0.05); hoop(0.34, 0.05); hoop(0.46, 0.05); hoop(0.58, 0.035, 1.03); hoop(0.73, 0.03, 1.01); hoop(0.88, 0.05, 1.03); for (let k = 0; k < 8; k += 1) { const a = (k / 8) * Math.PI * 2 + 0.2; c.bar([x + Math.cos(a) * r * 0.99, y + Math.sin(a) * r * 0.99, z(0.08)], [x + Math.cos(a) * r, y + Math.sin(a) * r, z(0.90)], r * 0.035, IRON_DARK, HULL.plate); } }
  // (Its mouth: the same fire, open.)
  c.net.sheet((u, v) => { const a = u * Math.PI * 2; return [x + Math.cos(a) * r * 0.62 * v, y + Math.sin(a) * r * 0.62 * v, z(0.91)]; }, c.less(18, 6), 1, FIRE, HULL.crust, { flip: true, face: () => [0, 0, 1], skin: (u, v) => [Math.cos(u * 6.283) * 5 * v, Math.sin(u * 6.283) * 5 * v], sway: () => 2.4 });
};
/** The horn over it: two points low in front on both sides of the barrel, bent over it and back to a tip behind. `lean`: how far it turns outward. */
export const horn = (c, [x, y], r, z0, z1, { lean = 0, thick = r * 0.10 } = {}) => {
  const at = (u, v) => { const k = u * 2 - 1, open = 1.18 * (1 - v) ** 0.85 + 0.17, a = Math.PI / 2 - k * open - lean, R = r * (1.06 + 0.52 * Math.sin(Math.min(1, v * 1.5) * Math.PI / 2) + 0.06 * v * v), z = z0 + (z1 - z0) * (v - Math.abs(k) ** 2 * 0.12 * (1 - v) + 0.10 * (1 - v) * (1 - Math.abs(k))); return [x + Math.cos(a) * R, y + Math.sin(a) * R, z]; };
  c.shell(at, 10, 12, thick, IRON, { r: r * 0.045, rim: BRONZE });
};
/** Their mark, its lower front corner at [z, y], `h` high. */
export const strokes = (z, y, h) => [0, 1, 2, 3].map((k) => { const a = z + k * h * 0.42; return [[a, y], [a + h * 0.20, y], [a + h * 0.62, y + h], [a + h * 0.42, y + h]]; });
/** A plate with two sides: its corners [[x, y, z], …] seen from above, `thick` metres, bare metal round it. */
export const slab = (c, at, thick, hue, { r = 0.08, rim = BRONZE } = {}) => {
  const low = at.map(([x, y, z]) => [x, y - thick, z]), mid = at.concat(low).reduce((sum, p) => sum.map((v, k) => v + p[k] / (at.length * 2)), [0, 0, 0]);
  c.face(at, hue, HULL.plate, mid); c.face(low, IRON_DARK, HULL.plate, mid); for (let k = 0; k < at.length; k += 1) { const m = (k + 1) % at.length; c.face([at[k], at[m], low[m], low[k]], hue, HULL.plate, mid); } if (r) c.line(at, r, rim, { closed: true, over: 0 });
};
