/*! Open Historia — the great ship of the violet Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "The Great One", a carrier that hides, 420 metres, after the owner's picture (docs/design/races/ships/violet-liss.md): a long pointed bow in two layers with a row of small violet windows between them, behind it a flat deck with small craft on
// it and a low tower at the side, under the deck a hangar that shows through openings in the side, and the violet band that climbs from the keel to a high fin at the stern. The picture shows one side: the band lies on that one, the tower stands on
// the other. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { deck } from "../soft.js";
import { BLACK, DEEP, NEON, plated, ROOM, SILVER, slit, STEEL, TINT, VIOLET, wing } from "./parts.js";

const row = (z, top, flat, wide, mid, low, keel) => ({ z, at: [[0, top], [flat, top], [wide, mid], [wide * 0.72, low], [0, keel]] }), DECK = 17, SLITS = [[20, 9], [20, 0], [20, -9]], END = 208.5;
const LOWER = [row(-211, -20, 0.3, 0.8, -21, -24, -25), row(-146, -6, 9, 23, -9, -24, -28), row(-70, -1, 20, 37, -5, -25, -30), row(-20, 0, 28, 42, -5, -25, -30), row(60, 0, 30, 42, -5, -24, -29), row(130, 0, 26, 36, -4, -19, -23), row(176, 0, 20, 27, -3, -12, -15)];
/** A raiding craft, as it stands on the deck. */
const craft = (c, [x, y, z], turn, k = 1) => { if (c.fine < 0.3) return; const on = (q) => q.map(([a, b, d]) => [x + (a * Math.cos(turn) - d * Math.sin(turn)) * k, y + b * k, z + (a * Math.sin(turn) + d * Math.cos(turn)) * k]); wing(c, on([[0, 1.1, -7.5], [2, 1.5, -1], [7.5, 1, 4], [6.8, 1, 5.6], [0, 1.6, 4], [-6.8, 1, 5.6], [-7.5, 1, 4], [-2, 1.5, -1]]), 0.7, VIOLET, 0.16); c.body([{ z: -3, at: [[0.9, 1.5], [0, 1.7], [-0.9, 1.5]] }, { z: 0.5, at: [[1.3, 1.5], [0, 3], [-1.3, 1.5]] }, { z: 5, at: [[0.9, 1.5], [0, 2.2], [-0.9, 1.5]] }].map(({ z: d, at }) => ({ z: 0, at: on(at.map(([a, b]) => [a, b, d])) })), DEEP, HULL.pearl, { caps: [false, false] }); };
const shape = (c) => {
  const low = plated(c, LOWER, { edges: [1, 2], r: 0.45 });
  // The upper layer of the bow: a broad blade, and between the two the windows.
  plated(c, [row(-198, 1.5, 0.3, 0.8, 0.8, -0.4, -0.6), row(-140, 13, 7, 27, 3, 1, 1), row(-60, 25, 9, 41, 9, 5, 5), row(-8, 27, 12, 44, 12, 8, 8), row(24, 19, 14, 44, DECK - 2, 10, 10)], { edges: [1, 2], r: 0.5 });
  c.both((s) => { c.face([[s * 2, -5, -184], [s * 21, -5.5, -140], [s * 21, 2, -140], [s * 2, 0, -184]], DEEP, HULL.dark, [0, 0, -120]); c.face([[s * 2.4, -3, -182], [s * 21.4, -2, -140], [s * 21.4, -0.3, -140], [s * 2.4, -1.3, -182]], NEON, HULL.panes, [0, 0, -120], { skin: (p) => [p[2] * 1.2, 0.9] }); c.face([[s * 21, -5.5, -140], [s * 36, -2, -50], [s * 36, 6, -50], [s * 21, 2, -140]], DEEP, HULL.plate, [0, 0, -80]); c.face([[s * 21.4, -2, -139], [s * 36.3, 1.6, -50], [s * 36.3, 3.3, -50], [s * 21.4, -0.3, -139]], NEON, HULL.panes, [0, 0, -80], { skin: (p) => [p[2] * 1.2, p[1] * 0 + 0.9] }); });
  // The deck and what stands on it.
  wing(c, [[-44, DECK, -6], [44, DECK, -6], [45, DECK, 96], [30, DECK, 164], [-30, DECK, 164], [-45, DECK, 96]], 3.4, BLACK, 0.5); for (const x of [-14, -31]) c.line([[x, DECK + 0.12, 26], [x, DECK + 0.12, 150]], 0.14, SILVER); for (const [x, z, t] of [[-34, 20, 0.25], [-35, 44, 0.2], [-22, 62, 0.25], [-36, 72, 0.2], [-22, 92, 0.25], [-34, 102, 0.3]]) craft(c, [x, DECK, z], t, 1.25);
  // The hangar under it: a lit room behind posts, its floor on the lower hull.
  const wall = (s, z0, z1) => { const on = (x, y, z) => [s * x, y, z]; c.face([on(24, 0.3, z0), on(24, 0.3, z1), on(24, DECK - 3, z1), on(24, DECK - 3, z0)], ROOM, HULL.bay, [0, 6, (z0 + z1) / 2], { sway: -0.16 }); c.face([on(24, 0.5, z0), on(24, 0.5, z1), on(40, 0.2, z1), on(40, 0.2, z0)], "#55407a", HULL.bay, [0, -99, 0], { sway: -0.07 }); c.face([on(24, DECK - 3.5, z0), on(24, DECK - 3.5, z1), on(42, DECK - 3.5, z1), on(42, DECK - 3.5, z0)], DEEP, HULL.plate, [0, 99, 0]); };
  c.both((s) => {
    for (const [z0, z1] of [[-6, 34], [38, 78], [82, 122]]) { wall(s, z0, z1); craft(c, [s * 32, 0.6, (z0 + z1) / 2 + 2], s * 1.1, 0.9); c.line([[s * 30, DECK - 3.8, z0 + 2], [s * 30, DECK - 3.8, z1 - 2]], 0.4, NEON, { kind: HULL.light }); } for (const z of [-8, 36, 80, 124]) { c.block([s * 32, 7, z], [19, 14, 4], STEEL, { cut: 0.6, rims: true, r: 0.25, rim: SILVER }); c.bar([s * 41, 0, z + 9], [s * 42.5, DECK - 3, z], 0.9, STEEL); } c.line([[s * 42, -1, -14], [s * 42.5, -1, 124]], 0.4, SILVER);
    // Plates and windows low on its side, and the slits of its drives.
    c.armour(s, [[8, -8], [22, -14], [52, -14], [60, -8]], (z, y) => 42.4 - (-5 - y) * 0.5 + 1, 2.4, STEEL, { kind: HULL.pearl, r: 0.3, rim: SILVER }); c.face([[s * 37.2, -14, -46], [s * 41, -14.6, 6], [s * 40.2, -16.3, 6], [s * 36.4, -15.7, -46]], NEON, HULL.panes, [0, 0, -20], { skin: (p) => [p[2] * 1.2, 0.9] }); c.face([[s * 40.4, -15.6, 66], [s * 37, -14, 116], [s * 36.2, -15.7, 116], [s * 39.6, -17.3, 66]], NEON, HULL.panes, [0, 0, 90], { skin: (p) => [p[2] * 1.2, 0.9] });
    for (const [x, y] of SLITS) slit(c, [s * x, y, END], [24, 8, 66], BLACK, 0.35);
  }); c.block([0, 6, 168], [30, 18, 44], DEEP, { kind: HULL.pearl, cut: 3 });
  // The tower, on the side away from the band's.
  deck(c, [17, 86], [14, 40], DECK, 23, BLACK, HULL.pearl, { rim: SILVER, r: 0.3, band: { hue: NEON, from: 0.35, to: 0.62 } }); deck(c, [18, 84], [11, 29], 23, 29, BLACK, HULL.pearl, { rim: SILVER, r: 0.3, band: { hue: NEON, from: 0.35, to: 0.62 } }); deck(c, [18, 82], [7.5, 19], 29, 35, BLACK, HULL.pearl, { rim: SILVER, r: 0.3, band: { hue: NEON, from: 0.3, to: 0.6 } }); deck(c, [18, 80], [4.5, 11], 35, 38, DEEP, HULL.pearl, { rim: SILVER, r: 0.25 }); for (const [x, z, h] of [[18, 78, 15], [16, 82, 10], [20, 84, 9]]) c.bar([x, 37, z], [x, 37 + h, z], 0.32, STEEL, HULL.edge, 4);
  // The band: over the lower hull, across the blade's flank, along the deck's edge and up into the fin.
  low.band(-1, [[3.2, -128, -96], [3, -122, -88], [2, -98, -52]], 0.7); const mid = [0, 0, -20], strip = (a, b) => { for (let k = 0; k + 1 < a.length; k += 1) c.face([a[k], a[k + 1], b[k + 1], b[k]], VIOLET, HULL.pearl, mid); c.line(a, 0.5, SILVER, { over: 0 }); c.line(b, 0.5, SILVER, { over: 0 }); };
  strip([[-33.5, -5, -98], [-34.5, 8.4, -86], [-24, 20.5, -52], [-14, 28, -14], [-6, 26, 20], [0, 24, 60], [4, 30, 104], [6, 52, 146]], [[-40, -4.2, -52], [-43.6, 11.5, -32], [-44.6, 15, -6], [-36, 19.6, 20], [-22, 19, 46], [-9, 18.4, 78], [-1, 18.2, 120], [3, 18, 176]]);
  c.face([[4, 30, 104], [6, 52, 146], [3, 18, 176], [6, 18, 104]], VIOLET, HULL.pearl, [-99, 20, 130]); c.face([[6, 52, 146], [7, 53, 160], [5, 18, 182], [3, 18, 176]], BLACK, HULL.pearl, [5, 30, 120]); c.line([[6, 52, 146], [7, 53, 160], [5, 18, 182]], 0.5, SILVER, { over: 0 }); return c;
};
const pair = (x, y, zs, face = 1) => zs.flatMap((z) => [[x, y, z, face], [-x, y, z, face]]);
export const GREAT = Object.freeze({
  long: 420, name: "The Great One", shape, engines: [1, -1].flatMap((s) => SLITS.map(([x, y]) => ({ at: [s * x, y, END], r: 1.8, long: 1.6, tint: TINT }))), lamps: [{ at: [18, 52.4, 78], size: 0.4, tint: TINT }], half: [44, 20, 196],
  arms: { slug: "violet-liss/heavy", flak: "violet-liss/light" }, guns: { slug: [[14, DECK, 140, 1], [-14, DECK, 140, 1], [0, -30, -60, -1], [0, -29.4, 30, -1]], flak: [...pair(39, DECK, [8]), ...pair(36, DECK, [122]), ...pair(20, -26, [-20], -1)], missile: [[9, DECK, 156, 1], [-9, DECK, 156, 1]] },
});
