/*! Open Historia — the small fighting ship of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Police", an interceptor with lasers, after the owner's picture (docs/design/races/ships/liss.md): a flat arrow with broad swept wings, blue stripes along its body, a blue canopy, a laser beside the nose in each wing, and two half rings
// at its stern. Its length isn't written there: 21 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { BLUE, DARK, drive, GLASS, GOLD, hoop, hull, PALE, PEARL, slab, STEEL, TINT, WARP } from "./parts.js";

const DRIVE = { x: 3.3, y: 0.75, r: 0.72, from: 4.6, to: 9.6 }, GUN = { x: 2.55, y: -0.05, z: -8.3 };
const row = (z, flat, top, stripe, side, mid, low) => ({ z, at: [[0, top], [flat, top * 0.94], [flat + stripe, top * 0.72], [side, mid], [side * 0.7, low], [0, low]] });
const ROWS = [row(-10.4, 0.28, 0.02, 0.1, 0.5, -0.2, -0.42), row(-6.5, 0.55, 0.55, 0.5, 1.35, -0.12, -0.72), row(-3, 0.75, 1, 0.75, 2, -0.05, -0.9), row(1, 0.7, 1.3, 0.8, 2.4, 0.05, -0.95), row(5, 0.55, 1.25, 0.7, 2.2, 0.1, -0.8), row(7.4, 0.35, 0.85, 0.5, 1.3, 0.15, -0.5)];
// Its back is this high at z, in the middle.
const back = (z) => { let k = 0; while (k < ROWS.length - 2 && z > ROWS[k + 1].z) k += 1; const t = (z - ROWS[k].z) / (ROWS[k + 1].z - ROWS[k].z); return ROWS[k].at[0][1] * (1 - t) + ROWS[k + 1].at[0][1] * t; };

const shape = (c) => {
  hull(c, ROWS, [[PEARL], [BLUE], [PEARL], [PALE], [PALE]], { gold: [1, 2], r: 0.035 }); c.block([0, -0.2, -10.45], [1, 0.34, 0.24], GOLD, { kind: HULL.edge, cut: 0.1 });
  // The canopy: one long drop of blue glass in a white frame.
  const dome = (u, v, out = 0) => { const z = -5 + 5.2 * v, k = Math.sin(Math.PI * v ** 0.8) ** 0.62, a = Math.PI * u, w = 0.78 * k + out, h = 0.92 * k + out; return [Math.cos(a) * w, back(z) - 0.12 + Math.sin(a) * h, z]; }; c.net.sheet((u, v) => dome(u, v), c.less(14, 6), c.less(18, 6), GLASS, HULL.glazed, { flip: false, sway: () => 0.9, skin: (u, v) => [v * 5.2, u * 3] });
  for (const u of [0.03, 0.97]) c.line(Array.from({ length: 13 }, (_, k) => dome(u, 0.03 + (k / 12) * 0.94, 0.03)), 0.05, GOLD, { over: 0 }); c.line(Array.from({ length: 9 }, (_, k) => dome(k / 8, 0.42, 0.01)), 0.035, PALE);
  c.both((s) => {
    const at = (rows) => rows.map(([x, y, z]) => [s * x, y, z]);
    // The wing: an inner part that reaches forward to the gun, and an outer one that is swept back.
    slab(c, at([[1.2, 0.22, -7], [3.2, 0.12, -7.1], [5.4, 0.12, -0.4], [5.2, 0.16, 3.6], [1.9, 0.5, 4.6], [1.6, 0.5, -1]]), 0.42, PEARL, { r: 0.045 }); slab(c, at([[5.4, 0.12, -0.4], [9.9, -0.28, 3.9], [9.8, -0.28, 5.5], [5.2, 0.16, 3.6]]), 0.26, PEARL, { r: 0.045 });
    // (Blue laid into it, and the seams that part its plates.)
    slab(c, at([[5.0, 0.21, 2.7], [8.9, -0.13, 4.45], [5.0, 0.21, 3.45]]), 0.06, BLUE, { r: 0.025 }); slab(c, at([[2.2, 0.47, 1.2], [4.6, 0.25, 2.2], [4.6, 0.25, 3.5], [2.3, 0.53, 4.1]]), 0.06, BLUE, { r: 0.03 }); c.line(at([[3.1, 0.15, -6.6], [3.5, 0.2, -2.4], [5.35, 0.16, 0.9]]), 0.022, GOLD); c.line(at([[3.5, 0.2, -2.4], [1.75, 0.5, -1.6]]), 0.022, GOLD);
    const { x, y, z } = GUN; c.block([s * x, y, -5.6], [0.86, 0.52, 3.6], GOLD, { kind: HULL.edge, cut: 0.14, slim: 0.35 }); c.block([s * x, y + 0.05, -6.9], [0.5, 0.5, 1.3], DARK, { cut: 0.1 }); c.round([s * x, y], [[z + 0.9, 0.2], [-6, 0.24]], 10, STEEL); c.round([s * x, y], [[z + 0.12, 0.17], [z + 0.9, 0.17]], 10, WARP, HULL.light); c.round([s * x, y], [[z, 0.05], [z + 0.12, 0.17]], 10, WARP, HULL.light); for (const k of [0.95, 1.5]) c.round([s * x, y], [[z + k, 0.2], [z + k + 0.01, 0.3], [z + k + 0.2, 0.3], [z + k + 0.21, 0.2]], 10, GOLD, HULL.edge);
    c.block([s * DRIVE.x, 0.55, 3.4], [1.9, 0.9, 3.4], DARK, { cut: 0.25, slim: 0.4 }); c.works(s, 16, [2, 5], [0.5, 1.1], () => 4.2, STEEL, 61 + s, { size: 0.14, deep: 0.16 }); drive(c, [s * DRIVE.x, DRIVE.y], DRIVE.r, DRIVE.from, DRIVE.to);
    const mid = [s * DRIVE.x, DRIVE.y + 0.55, 8.3]; hoop(c, mid, 2.25, s > 0 ? -1.15 : Math.PI - 1.75, s > 0 ? 1.75 : Math.PI + 1.15, { wide: 0.9, deep: 0.42, many: 26 }); c.bar([s * (DRIVE.x + 0.6), DRIVE.y - 0.1, 7.9], [s * (DRIVE.x + 2.1), DRIVE.y + 0.4, 8.2], 0.16, GOLD);
  });
  return c;
};
export const POLICE = Object.freeze({
  long: 20.6, name: "Police", grain: 7, shape, engines: [1, -1].map((s) => ({ at: [s * DRIVE.x, DRIVE.y, DRIVE.to], r: DRIVE.r * 0.66, long: 1.6, tint: TINT })), lamps: [1, -1].map((s) => ({ at: [s * 9.9, -0.25, 4.8], size: 0.13, tint: [0.3, 1, 0.95] })),
  half: [7, 1.3, 9.6], guns: { bolt: [[GUN.x, GUN.y, GUN.z, 0], [-GUN.x, GUN.y, GUN.z, 0]] },
});
