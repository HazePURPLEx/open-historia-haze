/*! Open Historia — a sword whose edge is light © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Our own: a dark spine that carries a flat sheet of white-hot light, ground to a slanting point; two prongs hold the sheet at the grip. Drawn lying down as every sword is (blades.js). Millimetres.
import { grip, sword } from "./blades.js";
import { KIND, soft } from "./kit.js";
import { bolts, GLOW, lamp, screws } from "./pieces.js";

const HUE = "#ff9a3a", ALLOY = { color: "#3b3e43", rough: 0.34, metal: 0.9, kind: KIND.metal, wear: 0.35 }, PALE = { color: "#8b8e92", rough: 0.26, metal: 0.95, kind: KIND.metal, wear: 0.15 };
export const LASER = () => sword((b) => {
  // The sheet of light: a white heart, and round it the colour it burns in.
  b.of(GLOW("#fff1da")).side([[84, 8], [676, 8], [722, 2], [700, -14], [640, -21], [84, -18]], -0.8, 0.8, { b: 0 });
  b.of(GLOW(HUE)).side([[84, 9], [690, 9], [741, 3], [712, -19], [644, -27], [84, -23]], -0.35, 0.35, { b: 0 });
  // The spine it stands on, in three lengths with a gap that glows between them.
  for (const [f0, f1] of [[86, 262], [270, 446], [454, 606]]) { b.of(ALLOY).side(soft([[f0, 21], [f1 - 8, 21], [f1, 14], [f1, 6], [f0, 6]], 2), -4.2, 4.2, { b: 1.4 }); b.of(PALE).side([[f0 + 14, 14.4], [f1 - 22, 14.4], [f1 - 22, 12.4], [f0 + 14, 12.4]], -4.6, 4.6, { b: 0.2 }); }
  b.of(ALLOY).side(soft([[606, 20], [664, 13], [700, 7], [606, 6]], 2), -2.8, 2.8, { b: 1 });
  // The prongs and the block they stand on.
  for (const s of [-1, 1]) b.of(ALLOY).side(soft([[62, 25], [104, 27], [128, 10], [104, 4], [104, -14], [146, -29], [96, -38], [62, -30]], 4), s > 0 ? 2.2 : -7.2, s > 0 ? 7.2 : -2.2, { b: 1.6 });
  b.of(ALLOY).side(soft([[92, 24], [84, 44], [66, 44], [62, 22], [60, -24], [66, -52], [82, -52], [92, -32]], 5), -11, 11, { b: 3.4 }); bolts(b, [[76, 33], [74, -41]], 11, 3.2); screws(b, [[118, -22]], 7.2, 2.2);
  lamp(b, soft([[87, 6], [66, 6], [66, -8], [87, -8]], 2), 11, GLOW(HUE), 1.6);
  grip(b, "polymer", -62, 62, 14.6, 8, "rubber"); b.of(PALE).turn([[60, 15], [60, 17.4], [56, 17.4], [56, 14]], { many: 28 });
  b.of(ALLOY).turn([[-60, 13], [-63, 17.4], [-82, 17.4], [-90, 12], [-92, 0.1]], { many: 28 }); b.of(GLOW(HUE)).turn([[-70, 17.0], [-70, 17.8], [-74, 17.8], [-74, 17.0]], { many: 28 });
}, 741, HUE);
