/*! Open Historia — plates that lie on a body, for the stations of peoples who wear armour or grow it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Beside grown.js, and made with it. Metres.
import { cross, eased, less, mix, plus, unit } from "./grown.js";

/** A line through `points`, with fewer places on it from far off. */
export const LINE = (g, points, fine, far = Math.max(3, Math.round(fine / 4))) => eased(points, g.fine ? fine : far);
export const swell = (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
/** A plate of armour: `place(u, v)`: where it lies, u and v from -1 to 1; `size`: [half as wide, half as long], `deep`: how thick its edge is. It looks away from `core`; without one it is thin, and both its sides are seen. */
export const plate = (g, place, size, { nu = 8, nv = 8, deep = 0.7, name = "armour", edge = "under", luck = g.dice(), core = null } = {}) => {
  const flip = Boolean(core) && ((n, o) => n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0)(cross(less(place(0.06, 0), place(-0.06, 0)), less(place(0, 0.06), place(0, -0.06))), less(place(0, 0), core)), m = g.fine ? nu : Math.max(2, Math.round(nu / 4)), k = g.fine ? nv : Math.max(2, Math.round(nv / 4)), rows = Array.from({ length: k + 1 }, (_, r) => Array.from({ length: m + 1 }, (_, c) => { const u = (c / m) * 2 - 1, v = (r / k) * 2 - 1; return [place(u, v), u * size[0], v * size[1], size[0], size[1], 0]; }));
  g.skin(name, rows, 0, luck, { flip, both: !core }); if (!g.fine || !core) return g;
  // (Its edge: a strip that turns down all round.)
  const rim = [...rows[0].map((q, c) => [q, rows[1][c]]), ...rows.slice(1).map((row, r) => [row[m], row[m - 1], r]), ...rows[k].slice(0, -1).reverse().map((q, c) => [q, rows[k - 1][m - 1 - c]]), ...rows.slice(0, -1).reverse().map((row) => [row[0], row[1]])], e = 0.02, down = (q) => { const [u, v] = [q[1] / size[0], q[2] / size[1]], a = place(Math.max(-1, u - e), v), b = place(Math.min(1, u + e), v), c = place(u, Math.max(-1, v - e)), d = place(u, Math.min(1, v + e)); return unit(cross(less(b, a), less(d, c)).map((w) => w * (flip ? 1 : -1))); };
  const line = rim.map(([q]) => { const n = down(q); return [q, plus(q[0], n, deep)]; }); g.skin(edge, [line.map(([q]) => [q[0], 0, 0, 9, 9, 0]), line.map(([, q]) => [q, 0, 1, 9, 9, 0])], 0, 0.5, { flip: !flip, both: true }); return g;
};
/** A plate wrapped round a limb from `a` to `b`, open on the side away from `up`. */
export const cuff = (g, a, b, r0, r1, up, how = {}) => { const way = unit(less(b, a)), y = unit(plus(up, way, -(up[0] * way[0] + up[1] * way[1] + up[2] * way[2]))), x = cross(way, y), long = Math.hypot(...less(b, a)); return plate(g, (u, v) => { const t = (v + 1) / 2, e = u * 1.9, r = (r0 + (r1 - r0) * t) * (1 + 0.16 * Math.sin(Math.PI * t)); return plus(plus(plus(a, way, long * (0.02 + 0.96 * t + 0.08 * t * (1 - u * u))), y, Math.cos(e) * r), x, Math.sin(e) * r); }, [r0 * 1.9, long / 2], { nu: 10, nv: 7, deep: 0.45, core: mix(a, b, 0.5), ...how }); };
