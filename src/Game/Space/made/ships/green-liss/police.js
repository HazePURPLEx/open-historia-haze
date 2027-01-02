/*! Open Historia — the small fighting ship of the green Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Police", a pursuit fighter with two engines, after the owner's picture (docs/design/races/ships/green-liss.md): a small green body with a dark canopy, held by limbs of wood between two long side hulls; each has two round openings in its nose
// and a drive at its end, and light green fields mark the dark armour. Its length isn't written there: 23 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { husk } from "../soft.js";
import { BRONZE, DARK, drive, GLASS, IRON, LAMP, LEAF, LIGHT, MOSS, TINT, woods } from "./parts.js";

const X = 6.6, NOSE = -11.2, step = (t) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
const side = (z) => { const t = step((z - NOSE) / 8), e = step((z - 4) / 5); return { x: X, y: 0.2 * e, w: 1.15 + 0.5 * t - 0.45 * e, up: 0.85 + 0.65 * t - 0.25 * e, low: 0.85 + 0.45 * t - 0.25 * e }; };
const shape = (c) => {
  // The body between them: flat plates, its nose short.
  const row = (z, flat, top, wide, mid, low) => ({ z, at: [[wide, mid], [wide * 0.8, mid + (top - mid) * 0.62], [flat, top], [-flat, top], [-wide * 0.8, mid + (top - mid) * 0.62], [-wide, mid], [-wide * 0.6, low], [wide * 0.6, low]] });
  c.body([row(-6.6, 0.5, -0.1, 1, -0.35, -0.75), row(-4.2, 0.7, 0.75, 1.75, -0.1, -1.1), row(-0.6, 0.85, 1.75, 2.15, 0.1, -1.2), row(3.4, 0.9, 1.7, 2.1, 0.3, -1.1), row(6.2, 0.6, 1.2, 1.3, 0.35, -0.6)], LEAF, HULL.pearl, { rims: [1, 4], r: 0.035, rim: BRONZE }); c.block([0, -0.45, -6.7], [1.3, 0.34, 0.3], BRONZE, { kind: HULL.edge, cut: 0.1 }); for (const s of [1, -1]) c.panes(s, 1.86, -0.22, -3.2, -1, 0.28, LAMP, 0.08);
  const pane = (z, w, low, top) => [[w, low, z], [w * 0.62, top, z], [-w * 0.62, top, z], [-w, low, z]], rows = [pane(-4.9, 0.6, 0.25, 0.42), pane(-3.3, 1.08, 0.72, 1.62), pane(-1.2, 1.15, 1.2, 2.3), pane(0.9, 1, 1.5, 2.2)], glass = { sway: 0.5, skin: (p) => [p[2] * 1.2, 1.4 + p[1] * 0.4] };
  for (let j = 0; j < 3; j += 1) for (let k = 0; k < 3; k += 1) c.face([rows[j][k], rows[j + 1][k], rows[j + 1][k + 1], rows[j][k + 1]], GLASS, HULL.glazed, [0, 0, -1.5], glass); c.face(rows[3], MOSS, HULL.pearl, [0, 0, -2]); for (const q of rows) c.line(q, 0.05, MOSS, { over: 0 }); for (const k of [0, 1, 2, 3]) c.line(rows.map((q) => q[k]), 0.055, k % 3 ? MOSS : BRONZE, { over: 0 });
  c.round([0, 0], [[2.2, 0.01], [2.21, 0.01]], 6, IRON); c.block([0, 1.95, 2.7], [1.5, 0.42, 2.2], IRON, { cut: 0.12, rims: true, r: 0.04, rim: BRONZE }); c.bar([0.5, 2.1, 3.3], [0.5, 4, 3.4], 0.05, IRON, HULL.edge, 4);
  c.both((s) => {
    const h = husk(c, s, side, NOSE, 8.2, { square: 0.62, lean: 1.1 }), skin = { nv: 22, nu: 8 }; h.part(-0.06, 0.56, MOSS, HULL.pearl, skin); h.part(0.56, 0.94, IRON, HULL.pearl, skin); h.cap(NOSE, BRONZE, HULL.edge); h.cap(8.2, IRON, HULL.plate);
    // Light green fields, and bronze round the nose.
    h.part(0.06, 0.2, LIGHT, HULL.pearl, { from: -9.6, to: -6.4, out: 0.05, nu: 4, nv: 5 }); h.part(0.3, 0.45, LIGHT, HULL.pearl, { from: -9.6, to: -7.2, out: 0.05, nu: 4, nv: 5 }); h.part(0.08, 0.34, LIGHT, HULL.pearl, { from: 2.4, to: 7, out: 0.05, nu: 6, nv: 7 }); h.part(-0.06, 0.56, BRONZE, HULL.edge, { from: NOSE, to: -9.7, out: 0.06, nu: 8, nv: 3 }); h.line(-0.05, -9.6, 7.8, 0.045, BRONZE, { out: 0.03 }); for (const a of [0.14, 0.38]) h.line(a, -6.4, 2.4, 0.02, DARK, { out: 0.02, kind: HULL.stone }); h.part(0.17, 0.27, IRON, HULL.plate, { from: 3.2, to: 5.2, out: 0.1, nu: 3, nv: 4 }); h.part(0.2, 0.3, IRON, HULL.plate, { from: -9.1, to: -8, out: 0.1, nu: 3, nv: 3 });
    for (const k of [-0.42, 0.42]) { c.round([s * X + k, -0.04], [[NOSE - 0.34, 0.24], [NOSE - 0.33, 0.33], [NOSE + 0.2, 0.33]], 12, BRONZE, HULL.edge); c.round([s * X + k, -0.04], [[NOSE - 0.1, 0.01], [NOSE - 0.34, 0.24]], 10, DARK, HULL.dark); } for (let k = 0; k < 2; k += 1) c.face([[-4.6, 0.3], [-3.2, 0.34], [-3.2, 0.66], [-4.6, 0.62]].map(([z, y]) => [s * (X - side(z).w - 0.04), y - 0.25, z + k * 1.7]), LAMP, HULL.panes, [s * X, 0, -3], { skin: (p) => [p[2] * 3, 0.9] });
    drive(c, [s * X, 0.25], 1.45, 6.6, 12);
  });
  // The wood that holds them: two limbs a side that fork out of a third along the hull.
  woods(c, [[1.5, 0.5, -2.2, 0.34], [2.9, 0.75, -1.9, 0.3], [4.4, 0.7, -2.6, 0.34], [5.5, 1.1, -4.4, 0.34], [6.2, 1.35, -6.6, 0.16]]); woods(c, [[1.3, 0.9, 3.4, 0.42], [2.9, 1.3, 2.8, 0.34], [4.3, 1.35, 1, 0.34], [5.3, 1.35, -1.6, 0.36], [5.6, 1.1, -4.2, 0.3]]); woods(c, [[1.5, 1, 4.2, 0.36], [3.2, 1.5, 4.2, 0.32], [5, 1.5, 4.9, 0.36], [6.2, 1.55, 6.6, 0.3]]); woods(c, [[1.6, -0.5, 1, 0.3], [3.4, -0.7, 0.8, 0.26], [5.3, -0.3, 0.2, 0.32]]); return c;
};
export const POLICE = Object.freeze({
  long: 23.6, name: "Police", grain: 6, shape, engines: [1, -1].map((s) => ({ at: [s * X, 0.25, 12], r: 1.1, long: 1.5, tint: TINT })), lamps: [1, -1].map((s) => ({ at: [s * (X + 1.5), 0.4, 3], size: 0.12, tint: [1, 0.75, 0.35] })),
  half: [7.6, 1.6, 10.6], guns: { bolt: [[X, 0, NOSE - 0.4, 0], [-X, 0, NOSE - 0.4, 0]] },
});
