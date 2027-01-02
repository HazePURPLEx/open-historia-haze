/*! Open Historia — the cargo ship of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Trader", after the owner's picture (docs/design/races/ships/liss.md): two long white hulls, between them a row of blue containers with gold corners and bands, the bridge in a small glazed house at the front on its right, beside that an open
// loading bay with a ramp, and a half ring at the stern of each hull. Its length isn't written there: 120 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { BLUE, COOL, drive, GLASS, GOLD, hoop, PALE, PEARL, STEEL, TINT } from "./parts.js";

const X = 20.5, DRIVE = { y: 3, r: 3.6, from: 40, to: 60 };
const shape = (c) => {
  const pearl = { kind: HULL.pearl, rims: true, r: 0.2, rim: GOLD };
  c.both((s) => {
    // A hull: its blue belly shows where the white is cut away.
    const ring = (z, inn, out, low, top, cut = 2.4) => ({ z, at: [[s * (X + out), top - cut], [s * (X + out - cut), top], [s * (X - inn + cut * 0.6), top], [s * (X - inn), top - cut * 0.6], [s * (X - inn), low], [s * (X + out - cut), low], [s * (X + out), low + cut]] });
    c.body([ring(-50, 4.5, 5, -5, 2.4, 1.6), ring(-46, 5.4, 6.6, -6.2, 4.2), ring(-22, 5.6, 7, -6, 5), ring(-8, 5.6, 7, -3, 9), ring(28, 5.6, 7, -2.6, 9.4), ring(40, 5, 6, -3, 8), ring(46, 3.6, 4, -2, 6, 1.5)], PEARL, HULL.pearl, { rims: [0, 2, 6], ends: [true, true], r: 0.2, rim: GOLD });
    c.body([{ z: -40, at: [[s * (X + 6.2), -5], [s * (X - 4.6), -5], [s * (X - 4), -8], [s * (X + 4), -8]] }, { z: 30, at: [[s * (X + 6.6), -2], [s * (X - 5), -2], [s * (X - 4), -8.5], [s * (X + 4.4), -8.5]] }, { z: 44, at: [[s * (X + 4), -2], [s * (X - 3), -2], [s * (X - 2.5), -5], [s * (X + 3), -5]] }], BLUE, HULL.pearl, { rims: [0], r: 0.16, rim: GOLD });
    for (const [z, d] of [[-2, 11], [14, 12]]) c.block([s * (X + 6), -4.4, z], [2.2, 2.6, d], PALE, { ...pearl, cut: 0.4, r: 0.12 }); c.panes(s, X + 7.05, 3.2, -20, -11, 1.2, COOL); c.panes(s, X + 7.05, 4.6, 2, 24, 1.2, COOL); for (const z of [-14, 8, 22]) c.block([s * (X + 0.6), z < 0 ? 6.9 : 9.5, z], [3, 0.7, 4.4], STEEL, { cut: 0.15, rims: true, r: 0.1, rim: GOLD });
    drive(c, [s * X, DRIVE.y], DRIVE.r, DRIVE.from, DRIVE.to); c.works(s, 22, [42, 52], [-1, 6], () => X + 3.6, STEEL, 71 + s, { size: 0.5, deep: 0.8 }); const mid = [s * (X - 0.5), 6, 55]; hoop(c, mid, 10.5, s > 0 ? -1.0 : Math.PI - 1.55, s > 0 ? 1.55 : Math.PI + 1.0, { wide: 4, deep: 1.9, many: 30 }); c.block([s * (X + 6), 2.2, 54], [9, 2, 5], PEARL, { ...pearl, cut: 0.4 });
  });
  // The bed between them, and the containers.
  c.block([0, -4.5, 4], [32, 4, 92], STEEL, { cut: 0.6 }); c.block([0, 1, 47], [30, 9, 8], PALE, { ...pearl, cut: 1.4 }); c.works(1, 30, [-10, 42], [-6, -3], () => 12, STEEL, 77, { size: 0.9, deep: 1 });
  for (const z of [-11.5, 10.5, 32.5]) { const d = 19.6, w = 27, h = 15, y = 5.4; c.block([0, y, z], [w, h, d], BLUE, { kind: HULL.pearl, cut: 2.2 }); if (c.fine > 0.3) for (let k = -4; k <= 4; k += 1) c.block([k * 2.6, y + h / 2, z], [1.1, 0.5, d - 3.4], BLUE, { kind: HULL.pearl, cut: 0.1 });
    for (const e of [-1, 1]) { const at = z + e * (d / 2 - 0.9), b = 2.3, hw = w / 2 + 0.25, hh = h / 2 + 0.3; c.line([[-hw, y - hh, at], [-hw, y + hh - b, at], [b - hw, y + hh, at], [hw - b, y + hh, at], [hw, y + hh - b, at], [hw, y - hh, at]], 0.62, GOLD, { over: 0 }); } c.both((s) => { c.panes(s, w / 2 + 0.1, y + 0.6, z - 2.4, z + 2.4, 1.1, COOL); c.line([[s * (w / 2), y + 5.5, z - 9], [s * (w / 2), y + 5.5, z + 9]], 0.14, GOLD); }); }
  for (const z of [-0.5, 21.5]) { c.block([0, 12.8, z], [7, 1.8, 3.4], GOLD, { kind: HULL.edge, cut: 0.4 }); }

  // The bay: a white frame on the middle and the left, its floor carried on by the ramp.
  const a = -46, b = -25, l = -14, r = 5.5, low = -6, top = 3.4, mid = (l + r) / 2, wall = (at, hue, lit, from) => c.face(at, hue, HULL.bay, from, { sway: lit });
  wall([[l, low, a], [r, low, a], [r, low, b], [l, low, b]], "#8d97a4", -0.25, [mid, -99, 0]); wall([[l, top, a], [r, top, a], [r, top, b], [l, top, b]], "#59626e", -0.45, [mid, 99, 0]); wall([[l, low, b], [r, low, b], [r, top, b], [l, top, b]], "#78828f", -0.4, [mid, 0, 99]); wall([[l, low, a], [l, low, b], [l, top, b], [l, top, a]], "#6c7682", -0.35, [-99, 0, 0]); wall([[r, low, a], [r, low, b], [r, top, b], [r, top, a]], "#6c7682", -0.35, [99, 0, 0]);
  c.body([{ z: a, at: [[r + 1.5, top], [r, top + 2.2], [l, top + 2.2], [l - 1.5, top]] }, { z: b + 2, at: [[r + 1.5, top], [r, top + 3], [l, top + 3], [l - 1.5, top]] }], PEARL, HULL.pearl, { rims: [0, 1, 2, 3], ends: [true, true], r: 0.22, rim: GOLD }); for (const x of [l, r]) c.body([{ z: a, at: [[x - 1.4, low - 1], [x - 1.4, top + 0.6], [x, top + 0.6], [x, low - 1]].map(([p, q]) => [x === r ? 2 * r - p : p, q]) }, { z: b, at: [[x - 1.4, low - 1], [x - 1.4, top + 0.6], [x, top + 0.6], [x, low - 1]].map(([p, q]) => [x === r ? 2 * r - p : p, q]) }], PALE, HULL.pearl, { rims: [0, 3], ends: [true, false], r: 0.22, rim: GOLD });
  c.body([{ z: -61, at: [[r + 1, -9.4], [r + 1, -9], [l - 1, -9], [l - 1, -9.4]] }, { z: a, at: [[r, -7], [r, low], [l, low], [l, -7]] }], STEEL, HULL.plate, { rims: [1, 2], ends: [true, false], r: 0.2, rim: GOLD }); for (const x of [l + 2.5, r - 2.5]) c.line([[x, top - 0.3, a + 1], [x, top - 0.3, b]], 0.18, COOL, { kind: HULL.light });

  // The bridge, on the right: a white foot, glass leaning out all round, a roof and a mast.
  const x = 15.5, house = (z, w, low_, top_, t) => ({ z, at: [[x + w, low_], [x + w * t, top_], [x - w * t, top_], [x - w, low_]] });
  c.body([house(-51, 4.6, -7.5, 4.6, 0.9), house(-46, 7, -7.5, 6.2, 0.86), house(-27, 7.4, -6, 6.6, 0.86)], PEARL, HULL.pearl, { rims: [0, 1, 2, 3], ends: [true, true], r: 0.2, rim: GOLD }); const pane = [house(-50, 4.4, 5, 10.4, 1.1), house(-46, 5.8, 5.6, 10.6, 1.1), house(-36, 5.8, 6, 10.8, 1.1)], put = ({ z, at }, k) => [...at[k], z], lit = { sway: 0.9, skin: (q) => [q[0] + q[2], (q[1] - 5) * 0.5] };
  c.face([0, 1, 2, 3].map((k) => put(pane[0], k)), GLASS, HULL.glazed, [x, 8, -40], lit); for (const k of [0, 1]) for (const m of [0, 2]) c.face([put(pane[k], m), put(pane[k + 1], m), put(pane[k + 1], m + 1), put(pane[k], m + 1)], GLASS, HULL.glazed, [x, 8, -40], lit); for (const z of [-46, -42.6, -39.2]) c.line(house(z, 5.85, 6, 10.7, 1.06).at.map(([p, q]) => [p, q, z]), 0.2, PALE, { over: 0 }); for (const k of [-2.2, 0, 2.2]) c.line([[x + k, 6, -49.55], [x + k * 1.06, 10.4, -49.6]], 0.16, PALE);
  c.body([house(-50.6, 4.6, 10.4, 11.6, 0.8), house(-46, 6.4, 10.6, 12.8, 0.8), house(-28, 6.4, 10.6, 13, 0.8)], PEARL, HULL.pearl, { rims: [0, 1, 2, 3], ends: [true, true], r: 0.18, rim: GOLD }); c.block([x, 8.4, -32], [11, 5.4, 8.6], PEARL, { ...pearl, cut: 1 }); for (const [p, z, h] of [[0, -36, 8], [-1.6, -34, 4]]) c.bar([x + p, 12.5, z], [x + p, 13 + h, z], 0.14, PALE, HULL.edge, 4);
  return c;
};
export const TRADER = Object.freeze({ long: 121, name: "Trader", grain: 2, shape, engines: [1, -1].map((s) => ({ at: [s * X, DRIVE.y, DRIVE.to], r: DRIVE.r * 0.66, long: 1, tint: TINT })), lamps: [{ at: [15.5, 21, -36], size: 0.24, tint: [0.3, 1, 0.95] }], half: [27, 10, 56], guns: {} });
