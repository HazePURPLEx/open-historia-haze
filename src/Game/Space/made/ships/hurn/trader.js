/*! Open Historia — the cargo ship of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Trader", after the owner's picture (docs/design/races/ships/hurn.md): an armoured wedge of a head, a spine that runs back from it, three round copper vessels made of flat faces, each under an iron strap, two long beams with boxes and
// hatches, and the pilots in a small glazed house of their own, low at the front on the left. Its length isn't written there: 130 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { barrel, BONE, BRONZE, COPPER, horn, IRON, IRON_DARK, IRON_PALE, strokes, TINT, WARM } from "./parts.js";

const TANKS = [-24, 1, 26], ROUND = 13.4, ENGINES = [[13.5, 9, 7.4], [14.5, -8, 6.6]], STERN = 65;
/** A round vessel out of flat faces. */
const tank = (c, z) => {
  const sides = c.fine > 0.6 ? 12 : 8, rings = [[-1, 0.34], [-0.74, 0.74], [-0.3, 1], [0.3, 1], [0.74, 0.74], [1, 0.34]], at = (j, k) => { const a = ((k + 0.5) / sides) * Math.PI * 2, [u, r] = rings[j]; return [Math.cos(a) * r * ROUND, Math.sin(a) * r * ROUND, z + u * ROUND * 0.92]; };
  for (let j = 0; j + 1 < rings.length; j += 1) for (let k = 0; k < sides; k += 1) { c.face([at(j, k), at(j + 1, k), at(j + 1, k + 1), at(j, k + 1)], (k + j) % 3 ? COPPER : "#98735a", HULL.plate, [0, 0, z]); if (c.fine > 0.6) c.line([at(j, k), at(j + 1, k)], 0.12, "#5e4433"); }
  for (const j of [0, rings.length - 1]) c.face(Array.from({ length: sides }, (_, k) => at(j, k)), COPPER, HULL.plate, [0, 0, z]);
};
const shape = (c) => {
  for (const z of TANKS) tank(c, z);
  // The spine, and a strap over each vessel down to the beams.
  c.block([0, 15.6, 4], [7, 4.4, 84], IRON, { cut: 1, rims: true, r: 0.22, rim: BRONZE }); for (let k = 0; k < 9; k += 1) c.block([(k % 2 ? 1 : -1) * 1.4, 18.2, -34 + k * 9], [2.6, 1, 4.4], IRON_DARK, { cut: 0.3 });
  for (const z of TANKS) { const ring = [[0, 17.2], [6.6, 16.2], [14.4, 9.2], [16.2, 0], [15.6, -7]]; c.block([0, 17.6, z], [13, 3.2, 6.4], IRON_PALE, { cut: 0.8, rims: true, r: 0.2, rim: BRONZE }); c.both((s) => { for (let k = 0; k + 1 < ring.length; k += 1) { const [a, b] = [ring[k], ring[k + 1]], w = 2, t = 1.3, p = ([x, y], out, d) => { const l = Math.hypot(x, y) || 1; return [s * x * (1 + out / l), y * (1 + out / l), z + d]; }, mid = [s * (a[0] + b[0]) * 0.42, (a[1] + b[1]) * 0.42, z]; c.face([p(a, t, -w), p(b, t, -w), p(b, t, w), p(a, t, w)], IRON, HULL.plate, mid); for (const d of [-w, w]) { c.face([p(a, 0, d), p(b, 0, d), p(b, t, d), p(a, t, d)], IRON_DARK, HULL.plate, [mid[0], mid[1], z]); c.line([p(a, t, d), p(b, t, d)], 0.16, BRONZE); } } c.block([s * 16.2, -7.4, z], [4.4, 4, 6.4], IRON_PALE, { cut: 0.7, rims: true, r: 0.18, rim: BRONZE }); }); }
  c.block([0, -13.5, 6], [12, 4, 88], IRON_DARK, { cut: 1.2 });

  // The head: a wedge with slanting cheeks.
  const head = (z, flat, top, edge, mid, foot, low) => ({ z, at: [[edge, mid], [flat, top], [-flat, top], [-edge, mid], [-foot, low], [foot, low]] });
  c.body([head(-65, 3.2, 0.5, 5, -3, 4, -6), head(-50, 5, 8.6, 9.4, -3.5, 6, -7.5), head(-39, 5.4, 11.5, 11, -3.5, 7, -8)], IRON, HULL.plate, { rims: [0, 1, 2, 3], ends: [true, true], r: 0.3, rim: BRONZE }); c.block([0, -3, -65.4], [6, 2, 1.6], IRON_DARK, { cut: 0.3 }); c.block([0, -7.2, -46], [11, 4, 16], IRON_DARK, { cut: 1, slim: 0.3 });
  c.body([{ z: -47, at: [[2.6, 8], [2, 9.6], [-2, 9.6], [-2.6, 8]] }, { z: -37, at: [[4, 9], [3.2, 18], [-3.2, 18], [-4, 9]] }, { z: -32, at: [[4, 11], [3.2, 18], [-3.2, 18], [-4, 11]] }], IRON_PALE, HULL.plate, { rims: [1, 2], r: 0.2, rim: BRONZE });
  c.both((s) => {
    const cheek = (z, y) => { const t = (z + 65) / 15, k = Math.min(1, Math.max(0, t)), flat = 3.2 + 1.8 * k, top = 0.5 + 8.1 * k, edge = 5 + 4.4 * k, mid = -3 - 0.5 * k; return edge + (flat - edge) * ((y - mid) / (top - mid)); }; c.mark(s, strokes(-50, 0.2, 4.2), (z, y) => cheek(Math.min(z, -50), y) + Math.max(0, z + 50) * 0.17 + 0.25, BONE);
    // A beam along each side, its boxes and hatches.
    c.block([s * 17, -10.4, 6], [6.4, 6.4, 84], IRON, { cut: 1.2, slim: 0.25, rims: true, r: 0.22, rim: BRONZE }); c.block([s * 17, -16, 10], [5, 5, 70], IRON_DARK, { cut: 1 });
    for (const [z, w] of [[-24, 7], [-9, 10], [8, 9], [22, 6], [34, 10]]) { c.block([s * 19.2, -15, z], [3, 5.6, w], IRON_PALE, { cut: 0.4, rims: true, r: 0.14, rim: BRONZE }); } c.works(s, 46, [-32, 46], [-13, -7.5], () => 20.2, IRON_DARK, 41 + s, { size: 0.6, deep: 0.7 }); for (const [a, b] of [[-31, -22], [-14, -5], [14, 22], [37, 44]]) c.panes(s, 20.32, -10.6, a, b, 1.7, WARM);
    // The stern.
    c.block([s * 13, 1, 46], [13, 24, 14], IRON, { cut: 2, rims: true, r: 0.2, rim: BRONZE }); c.works(s, 30, [40, 54], [-10, 12], () => 19.4, IRON_DARK, 51 + s, { size: 0.7, deep: 0.9 }); for (const [x, y, r] of ENGINES) barrel(c, [s * x, y], r, 44, STERN); horn(c, [s * ENGINES[0][0], ENGINES[0][1]], ENGINES[0][2], 36, 60, { lean: s * 0.25 });
  });
  c.block([0, 3, 48], [16, 22, 16], IRON_DARK, { cut: 3 });

  // The house of the pilots, low on the left.
  const x = -13.5, house = (z, w, low, mid, top) => ({ z, at: [[x + w, mid], [x + w * 0.66, top], [x - w * 0.66, top], [x - w, mid], [x - w * 0.8, low], [x + w * 0.8, low]] });
  c.body([house(-62, 2.6, -16, -14.6, -14.4), house(-58, 4.2, -17, -14.8, -14.6), house(-48, 4.6, -17, -14.8, -14.6)], IRON, HULL.plate, { rims: [0, 3], ends: [true, false], r: 0.2, rim: BRONZE }); c.body([{ z: -61, at: [[x + 2.9, -14.7], [x + 2, -12.1], [x - 2, -12.1], [x - 2.9, -14.7]] }, { z: -57.5, at: [[x + 4.2, -14.7], [x + 3, -11.6], [x - 3, -11.6], [x - 4.2, -14.7]] }, { z: -50, at: [[x + 4.3, -14.7], [x + 3.2, -11.6], [x - 3.2, -11.6], [x - 4.3, -14.7]] }], "#c98a4a", HULL.glazed);
  for (const z of [-57.5, -53.8, -50]) c.line([[x + 4.3, -14.6, z], [x + 3.15, -11.6, z], [x - 3.15, -11.6, z], [x - 4.3, -14.6, z]], 0.16, IRON_PALE, { over: 0 }); c.line([[x + 4.2, -14.7, -57.5], [x + 2.9, -14.7, -61], [x - 2.9, -14.7, -61], [x - 4.2, -14.7, -57.5]], 0.2, BRONZE, { over: 0 }); for (const k of [-1, 0, 1]) c.line([[x + k * 1.6, -14.6, -61], [x + k * 1.1, -12.1, -61]], 0.13, IRON_PALE);
  c.body([{ z: -60.5, at: [[x + 2, -12], [x + 1, -11.4], [x - 1, -11.4], [x - 2, -12]] }, { z: -56, at: [[x + 3.6, -11.6], [x + 1.8, -9.6], [x - 1.8, -9.6], [x - 3.6, -11.6]] }, { z: -47, at: [[x + 3.8, -11.6], [x + 2, -9.4], [x - 2, -9.4], [x - 3.8, -11.6]] }], IRON, HULL.plate, { rims: [0, 3], r: 0.16, rim: BRONZE }); c.block([x, -12.4, -43], [9, 8, 9], IRON_DARK, { cut: 1, rims: true, r: 0.16, rim: BRONZE }); c.block([x + 3, -11, -36], [7, 5, 9], IRON_DARK, { cut: 1 }); c.block([x + 6, -7, -42], [6, 6, 7], IRON, { cut: 1 });
  return c;
};
export const TRADER = Object.freeze({ long: 130, name: "Trader", grain: 2, shape, engines: [1, -1].flatMap((s) => ENGINES.map(([x, y, r]) => ({ at: [s * x, y, STERN], r: r * 0.66, long: 1.1, tint: TINT }))), lamps: [{ at: [0, 19.5, -20], size: 0.3, tint: [1, 0.4, 0.1] }], half: [20, 18, 62], guns: {} });
