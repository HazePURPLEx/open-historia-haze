/*! Open Historia — the small fighting ship of the violet Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Police", an interceptor, after the owner's picture (docs/design/races/ships/violet-liss.md): a flat wing with a jagged rear edge and tips that bend up, a violet canopy near the nose, guns sunk into the wings, and violet fields along its body and
// its wings. Its length isn't written there: 18 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { sheet } from "../soft.js";
import { BLACK, DEEP, GLASS, NEON, plated, SILVER, slit, STEEL, TINT, VIOLET, wing } from "./parts.js";

const row = (z, top, flat, mid, high, wide, low) => ({ z, at: [[0, top], [flat, top], [mid, high], [wide, 0], [wide * 0.8, low], [0, low - 0.1]] }), GUN = [5.5, -0.05, -1.5];
const shape = (c) => {
  const b = plated(c, [row(-9.2, 0.1, 0.35, 0.6, 0.05, 0.9, -0.3), row(-6.4, 0.5, 0.5, 1, 0.35, 1.6, -0.5), row(-2, 1.3, 0.6, 1.7, 0.7, 2.9, -0.7), row(2.4, 1.5, 0.6, 2, 0.8, 3.6, -0.7), row(6, 1, 0.5, 1.8, 0.6, 3.4, -0.4)], { edges: [3], r: 0.045 });
  const on = (u, v, out = 0) => { const z = -6.9 + 6.9 * v, k = Math.sin(Math.PI * (0.03 + 0.95 * v) ** 0.85) ** 0.6, a = Math.PI * u; return [Math.cos(a) * (0.95 * k + out), b.row(z)[0][1] - 0.3 + Math.sin(a) * (1.15 * k + out), z]; };
  sheet(c, (u, v) => on(u, v), c.less(14, 6), c.less(18, 6), GLASS, HULL.glazed, () => [0, 0.5, -3.5], { sway: () => 0.8, skin: (u, v) => [v * 5.2, 0.4 + Math.sin(Math.PI * u) * 2.2] }); for (const u of [0, 1]) c.line(Array.from({ length: 13 }, (_, k) => on(u, k / 12, 0.03)), 0.045, SILVER, { over: 0 }); for (const v of [0.3, 0.62]) c.line(Array.from({ length: 9 }, (_, k) => on(k / 8, v, 0.02)), 0.035, STEEL);
  if (c.fine > 0.6) c.both((s) => { for (const v of [0.4, 0.6]) c.face([[0.2, 0], [0.2, 0.1], [0.42, 0.06], [0.42, 0]].map(([u, d]) => on(s > 0 ? u : 1 - u, v + d, 0.03)), "#7a3cc4", HULL.light, [0, 0.5, -3.5]); });
  c.face([[-0.4, 0.16, -9], [0.4, 0.16, -9], [0.55, 0.62, -6.6], [-0.55, 0.62, -6.6]], VIOLET, HULL.pearl, [0, -9, -8]);
  for (const s of [1, -1]) b.band(s, [[1, -8.8, -6.9], [2, -8.8, -3.4], [2.9, -8.6, -5.2]], 0.08); for (const s of [1, -1]) b.band(s, [[0, 0.3, 5.9], [1, 0, 5.9], [2, -2.6, 4.6]], 0.13);
  c.both((s) => {
    const at = (q) => q.map(([x, y, z]) => [s * x, y, z]);
    // The wing: an inner part with the jags of its rear edge, an outer one, the field on it, and the tip.
    wing(c, at([[1.6, 0.35, -5.4], [6.4, 0.1, -0.9], [6.8, 0.1, 5.4], [5.4, 0.3, 7.4], [4.7, 0.34, 5.9], [3.5, 0.4, 8.2], [2.8, 0.5, 6.2], [1.4, 0.55, 7.2]]), 0.55, BLACK, 0.045); wing(c, at([[6.4, 0.1, -0.9], [10.8, -0.15, 2.6], [11, -0.15, 5.3], [6.8, 0.1, 5.4]]), 0.35, BLACK, 0.045); wing(c, at([[6.7, 0.17, 1.1], [10.7, -0.08, 2.9], [10.85, -0.08, 5], [6.95, 0.17, 4]]), 0.08, VIOLET, 0.035); wing(c, at([[10.8, -0.15, 2.6], [11, -0.15, 5.3], [11.8, 2.1, 6.2], [11.6, 1.9, 5.5]]), 0.12, BLACK, 0.045);
    for (const [x, z, h] of [[2.1, 6.9, 1.35], [4.1, 7.5, 1.05]]) { c.face(at([[x, 0.5, z - 5], [x - 0.35, 0.5, z], [x, h, z]]), BLACK, HULL.pearl, [s * 9, 0.5, z - 2]); c.face(at([[x, 0.5, z - 5], [x + 0.9, 0.45, z], [x, h, z]]), DEEP, HULL.pearl, [0, 0.5, z - 2]); c.face(at([[x - 0.35, 0.5, z], [x + 0.9, 0.45, z], [x, h, z]]), DEEP, HULL.pearl, [s * x, 0.5, z - 3]); c.line(at([[x, 0.5, z - 5], [x, h, z]]), 0.035, SILVER); }
    for (const [x, z] of [[1.3, 7.5], [3.2, 7.3], [5.2, 6.7]]) slit(c, [s * x, 0.35, z], [1.3, 0.5, 2.2]);
    const [x, y, z] = GUN; c.block([s * x, y + 0.1, z + 1.2], [1.3, 0.5, 2.6], DEEP, { cut: 0.1, rims: true, r: 0.03, rim: SILVER }); for (const d of [-0.25, 0.25]) { c.round([s * x + d, y + 0.05], [[z - 0.5, 0.06], [z - 0.49, 0.12], [z + 1.4, 0.14]], 8, STEEL, HULL.edge); c.round([s * x + d, y + 0.05], [[z - 0.4, 0.01], [z - 0.5, 0.1]], 8, NEON, HULL.light); }
  }); return c;
};
export const POLICE = Object.freeze({
  long: 17.5, name: "Police", grain: 7, shape, engines: [1, -1].flatMap((s) => [[1.3, 7.5], [3.2, 7.3]].map(([x, z]) => ({ at: [s * x, 0.35, z], r: 0.24, long: 2.4, tint: TINT }))), lamps: [1, -1].map((s) => ({ at: [s * 11.8, 2.1, 6.2], size: 0.08, tint: TINT })),
  half: [9.5, 1.1, 8.4], guns: { bolt: [[GUN[0], GUN[1], GUN[2] - 0.6, 0], [-GUN[0], GUN[1], GUN[2] - 0.6, 0]] },
});
