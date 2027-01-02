/*! Open Historia — the great ship of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The Great One", their royal flagship, 420 metres, after the owner's picture (docs/design/races/ships/liss.md): long, low and stepped, a flat blue deck, a rounded white tower with thin masts, a great upright ring round its stern (the warp
// gate), a landing bay open in its bow with the ramp down, and round engines behind the ring. Its back and its underside weren't drawn and are kept plain. What the ring can do in play hasn't been decided: it does nothing.
import { HULL } from "../clay.js";
import { BLUE, COOL, drive, GOLD, hoop, hull, PALE, PEARL, STEEL, tier, TINT } from "./parts.js";

const BOW = -186, RING = { at: [0, 10, 104], R: 62 }, ENGINES = [[27, 2, 10.5], [13, -9, 8]], STERN = 209;
const row = (z, deck, top, rim, mid, my, side, sy, keel, low) => ({ z, at: [[0, top], [deck, top], [rim, top + 2.6], [mid, my], [side, sy], [side, sy - 6.5], [side - 4, sy - 9], [keel, low], [0, low]] });
const ROWS = [row(BOW, 12, 3, 16, 21, 0, 25, -5, 20, -21), row(-130, 15, 5, 20, 30, 2.5, 36, -5, 25, -24), row(-60, 15, 7, 21, 35, 5, 45, -4, 30, -25), row(30, 15, 8, 20, 36, 6, 49, -4, 30, -25), row(92, 13, 8, 18, 30, 6, 40, -5, 26, -23), row(140, 10, 7, 14, 21, 4, 26, -5, 18, -19), row(168, 8, 5, 11, 16, 2, 19, -5, 13, -15)];

const shape = (c) => {
  hull(c, ROWS, [[BLUE], [PEARL], [PEARL], [PEARL], [PEARL], [PALE], [BLUE], [PALE]], { gold: [1, 3, 4, 6], r: 0.55, caps: [false, true] });
  c.both((s) => {
    // Long rows of small windows, and the steps of its sides.
    const out = (z) => { let k = 0; while (k < ROWS.length - 2 && z > ROWS[k + 1].z) k += 1; const t = (z - ROWS[k].z) / (ROWS[k + 1].z - ROWS[k].z); return (i) => [ROWS[k].at[i][0] + (ROWS[k + 1].at[i][0] - ROWS[k].at[i][0]) * t, ROWS[k].at[i][1] + (ROWS[k + 1].at[i][1] - ROWS[k].at[i][1]) * t]; };
    for (const [i, t, up] of [[4, 0.5, 1.8], [6, 0.35, 1.7], [6, 0.7, 1.7]]) for (let k = 0; k + 1 < ROWS.length - 1; k += 1) { const [z0, z1] = [ROWS[k].z + 3, ROWS[k + 1].z - 1], on = (z, d) => { const a = out(z)(i), b = out(z)(i + 1), v = t + d / Math.hypot(a[0] - b[0], a[1] - b[1]); return [s * (a[0] + (b[0] - a[0]) * v + 0.25), a[1] + (b[1] - a[1]) * v, z]; }, q = [on(z0, 0), on(z1, 0), on(z1, up), on(z0, up)]; c.face(q, COOL, HULL.panes, [0, 0, (z0 + z1) / 2], { skin: (p) => [p[2], p[1] - q[0][1]] }); }
    c.body([{ z: -150, at: [[s * 21, 1.5], [s * 21, 6], [s * 24, 6], [s * 28, 1]] }, { z: -118, at: [[s * 21, 3], [s * 21, 10], [s * 27, 9], [s * 33, 2]] }, { z: 60, at: [[s * 21, 5], [s * 21, 13], [s * 30, 11.5], [s * 39, 4]] }, { z: 88, at: [[s * 19, 6], [s * 19, 9], [s * 24, 8.5], [s * 31, 5]] }], PEARL, HULL.pearl, { rims: [1, 2], ends: [true, true], r: 0.45, rim: GOLD });
    // The bow on both sides of the bay.
    c.body([{ z: -196, at: [[s * 15.5, -3], [s * 20, -4], [s * 22, -17], [s * 15.5, -19]] }, { z: BOW, at: [[s * 15, 2.5], [s * 22, 0.5], [s * 25, -19], [s * 15, -21]] }], PEARL, HULL.pearl, { rims: [0, 1, 2], ends: [true, false], r: 0.5, rim: GOLD }); c.line([[s * 15, -17, -195], [s * 15, -5, -195], [s * 12, -2.5, -194]], 0.7, GOLD);
    for (const [x, y, r] of ENGINES) { drive(c, [s * x, y], r, 138, STERN); } c.block([s * 27, 2, 140], [19, 17, 34], PEARL, { kind: HULL.pearl, cut: 4, slim: 0.35, rims: true, r: 0.45, rim: GOLD });
    // (What holds the ring.)
    c.block([s * 51, 3, RING.at[2]], [22, 5, 13], PALE, { kind: HULL.pearl, cut: 1.4, rims: true, r: 0.4, rim: GOLD }); c.block([s * 12, -36, RING.at[2]], [5, 28, 9], STEEL, { cut: 1, rims: true, r: 0.35, rim: GOLD });
  });
  // The landing bay: a room behind its mouth, and a ramp.
  const a = BOW, b = -142, X = 15, top = -2.5, low = -19, mid = [0, -10, -165];
  const wall = (at, hue, lit, from) => c.face(at, hue, HULL.bay, from, { sway: lit }); wall([[-X, low, a], [X, low, a], [X, low, b], [-X, low, b]], "#8d97a4", -0.25, [0, -99, -165]); wall([[-X, top, a], [X, top, a], [X, top, b], [-X, top, b]], "#59626e", -0.5, [0, 99, -165]); wall([[-X, low, b], [X, low, b], [X, top, b], [-X, top, b]], "#78828f", -0.4, [0, -10, 99]); for (const s of [1, -1]) wall([[s * X, low, a], [s * X, low, b], [s * X, top, b], [s * X, top, a]], "#6c7682", -0.35, [s * 99, -10, -165]);
  c.face([[-X, low, a], [X, low, a], [X, -21, a], [-X, -21, a]], PALE, HULL.pearl, mid); c.face([[-X, top, a], [X, top, a], [12, 3, a], [-12, 3, a]], PEARL, HULL.pearl, mid); c.block([0, 1, -189], [30, 6, 8], PEARL, { kind: HULL.pearl, cut: 1.2, slim: 0.2, rims: true, r: 0.45, rim: GOLD }); c.body([{ z: -210, at: [[16, -25.4], [16, -25], [-16, -25], [-16, -25.4]] }, { z: a, at: [[14.5, -21], [14.5, -19], [-14.5, -19], [-14.5, -21]] }], STEEL, HULL.plate, { rims: [1, 2], ends: [true, false], r: 0.4, rim: GOLD });
  for (const x of [-9, 9]) c.line([[x, -2.9, a + 1], [x, -2.9, b]], 0.35, COOL, { kind: HULL.light });
  // The tower: rounded decks, one on the other, the last all glass, and masts.
  tier(c, [-124, 88, 21, 7, 13.5], PEARL, { sharp: 1.6, band: [0.34, 0.56], r: 0.45 }); tier(c, [-94, 64, 16.5, 14, 20.5], PEARL, { sharp: 1.45, band: [0.35, 0.58], r: 0.42 }); tier(c, [-60, 22, 15.5, 21, 29.5], PEARL, { sharp: 1.1, band: [0.3, 0.74], glass: true, r: 0.45 }); tier(c, [-52, 30, 11, 30, 34], PEARL, { sharp: 1.2, r: 0.36 }); tier(c, [-45, 3, 9.5, 34.5, 42], PEARL, { slope: 0.2, band: [0.22, 0.76], glass: true, r: 0.36 }); tier(c, [-40, -2, 7, 42.5, 45], PALE, { slope: 0.3, r: 0.25 });
  for (const [x, z, h] of [[0, -20, 24], [-3, -16, 12], [3, -17, 14], [1.6, -26, 9]]) c.bar([x, 44, z], [x, 44 + h, z], h > 20 ? 0.36 : 0.22, PALE, HULL.edge, 4); c.line([[-1.8, 59, -20], [1.8, 59, -20]], 0.2, PALE); c.block([0, 10, 112], [18, 6, 70], PEARL, { kind: HULL.pearl, cut: 1.5, slim: 0.3, back: 0.3, rims: true, r: 0.4, rim: GOLD });
  // The warp gate.
  hoop(c, RING.at, RING.R, 0, Math.PI * 2, { wide: 13, deep: 8, many: 72 }); c.block([0, RING.at[1] + RING.R + 5, RING.at[2]], [7, 5, 9], GOLD, { kind: HULL.edge, cut: 1 }); c.bar([0, 78, 104], [0, 86, 104], 0.3, PALE, HULL.edge, 4); for (let k = 0; k < 12; k += 1) { const t = (k / 12) * Math.PI * 2 + 0.13; c.bar([Math.cos(t) * 58, 10 + Math.sin(t) * 58, 97.2], [Math.cos(t) * 66, 10 + Math.sin(t) * 66, 97.2], 0.35, GOLD); }
  return c;
};
const pair = (x, y, zs, face = 1) => zs.flatMap((z) => [[x, y, z, face], [-x, y, z, face]]);
export const GREAT = Object.freeze({
  long: 420, name: "The Great One", shape, engines: [1, -1].flatMap((s) => ENGINES.map(([x, y, r]) => ({ at: [s * x, y, STERN], r: r * 0.66, long: 1, tint: TINT }))), lamps: [{ at: [0, 69, -20], size: 0.5, tint: [0.3, 1, 0.95] }, { at: [47, -2, -30], size: 0.3, tint: [0.4, 0.9, 1] }, { at: [-47, -2, -30], size: 0.3, tint: [0.4, 0.9, 1] }],
  half: [44, 24, 200], arms: { slug: "liss/heavy", flak: "liss/light" }, guns: { slug: [[0, 5.5, -152, 1], [0, 13.2, 128, 1], [0, -25, -70, -1], [0, -25, 30, -1]], flak: [...pair(25, 11.5, [-90, 50]), ...pair(20, -25, [-20], -1)], missile: [[9, 14, 92, 1], [-9, 14, 92, 1]] },
});
