/*! Open Historia — the passenger ship of the violet Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Passenger", a yacht for journeys nobody hears of, after the owner's picture (docs/design/races/ships/violet-liss.md): slim and pointed like a blade, one long canopy of violet glass with a row of seats behind it, a plain door in the side and two
// low fins at the stern. Its length isn't written there: 38 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { sheet } from "../soft.js";
import { BLACK, GLASS, NEON, plated, SILVER, slit, STEEL, TINT, VIOLET, wing } from "./parts.js";

const row = (z, top, flat, wide, mid, low, keel) => ({ z, at: [[0, top], [flat, top * 0.96], [wide * 0.72, mid + (top - mid) * 0.55], [wide, mid], [wide * 0.6, low], [0, keel]] });
const shape = (c) => {
  const b = plated(c, [row(-19.5, -0.55, 0.06, 0.12, -0.62, -0.7, -0.72), row(-13, 0.15, 0.6, 1.9, -0.45, -1.1, -1.25), row(-6, 1, 1.1, 3.1, -0.3, -1.5, -1.75), row(2, 2.3, 1.2, 3.7, -0.1, -1.6, -1.9), row(9, 2.2, 1.1, 3.6, 0.1, -1.3, -1.5), row(14.5, 1.2, 0.8, 2.6, 0.3, -0.6, -0.7)], { edges: [3], r: 0.06 });
  // The canopy: a long drop of glass from near its nose to the middle of its back.
  const at = (u, v, out = 0) => { const z = -14.6 + 17.6 * v, k = Math.sin(Math.PI * Math.min(1, 0.04 + 0.94 * v) ** 0.9) ** 0.55, a = Math.PI * u, high = b.row(z)[0][1]; return [Math.cos(a) * (1.95 * k + out), high - 0.75 * k + Math.sin(a) * (2.1 * k + out), z]; };
  sheet(c, (u, v) => at(u, v), c.less(16, 6), c.less(26, 7), GLASS, HULL.glazed, () => [0, 0, -5.8], { sway: () => 0.8, skin: (u, v) => [v * 15, 0.6 + Math.sin(Math.PI * u) * 2.4] }); for (const u of [0, 1]) c.line(Array.from({ length: 17 }, (_, k) => at(u, k / 16, 0.05)), 0.07, SILVER, { over: 0 }); for (const u of [0.3, 0.7]) c.line(Array.from({ length: 13 }, (_, k) => at(u, 0.1 + (k / 12) * 0.85, 0.02)), 0.035, STEEL);
  if (c.fine > 0.6) c.both((s) => { for (let k = 0; k < 7; k += 1) { const v = 0.34 + k * 0.08, one = (u0, u1, d, hue) => c.face([[u0, 0], [u0, d], [u1, d], [u1, 0]].map(([u, e]) => at(s > 0 ? u : 1 - u, v + e, 0.05)), hue, HULL.light, [0, 0, -5]); one(0.06, 0.1, 0.045, "#5a2a92"); one(0.1, 0.17, 0.02, "#7a3cc4"); } });
  // The band begins where the glass ends and runs down and back on both sides.
  for (const s of [1, -1]) b.band(s, [[0, 1.8, 11.4], [1, 1.4, 11], [2, -2, 7.4], [2.9, -6, 2.6]], 0.14); c.line(Array.from({ length: 9 }, (_, k) => { const a = (k / 8) * Math.PI; return [Math.cos(a) * 1.9, 1.05 + Math.sin(a) * 1.35, 1.6 - Math.sin(a) * 0.2]; }), 0.05, SILVER); c.block([0, 2.35, 4.6], [1.9, 0.4, 3.6], GLASS, { kind: HULL.glazed, cut: 0.15, slim: 0.4, back: 0.4 });
  c.both((s) => {
    const on = (i, z, out) => { const r = b.row(z), k = Math.floor(i), t = i - k, p = r[k].map((v, n) => v + (r[k + 1][n] - v) * t); return [s * (p[0] + out), p[1] + out * 0.5, z]; }, door = (i0, i1, z0, z1, out) => [[i0, z0], [i0, z1], [i1, z1], [i1, z0]].map(([i, z]) => on(i, z, out)); c.face(door(1.9, 2.95, 7.6, 9.1, 0.05), BLACK, HULL.pearl, [0, 0, 8]); c.line(door(1.9, 2.95, 7.6, 9.1, 0.07), 0.03, SILVER, { closed: true }); c.face(door(2.25, 2.45, 8, 8.7, 0.1), NEON, HULL.light, [0, 0, 8]);
    wing(c, [[1.8, 0.9, 6], [3.5, 0.35, 8], [4.3, 0.5, 18.2], [3.3, 0.9, 15.4], [1.6, 1.3, 14]].map(([x, y, z]) => [s * x, y, z]), 0.5, BLACK, 0.06); wing(c, [[0.5, 2.1, 9], [1.6, 1.9, 11], [1.9, 2.1, 17.4], [0.8, 1.8, 14.6]].map(([x, y, z]) => [s * x, y, z]), 0.4, VIOLET, 0.05); slit(c, [s * 1.5, 0.75, 16.4], [2.2, 0.8, 5]);
  }); return c;
};
export const PASSENGER = Object.freeze({ long: 37.7, name: "Passenger", grain: 4, shape, engines: [1, -1].map((s) => ({ at: [s * 1.5, 0.75, 16.4], r: 0.3, long: 2, tint: TINT })), lamps: [], half: [4.2, 2.2, 18.6], guns: {} });
