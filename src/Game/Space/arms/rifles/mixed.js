/*! Open Historia — weapons put together from parts of the others, in new colours © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each takes whole pieces from two or three of the weapons beside this file (pieces.js `mixed`), and draws what joins them. Whose they are is not said here.
import { KIND, soft } from "../kit.js";
import { bolts, bore, both, brake, GLOW, hose, joint, mixed, repaint, round } from "../pieces.js";
import { AZURE } from "./azure.js";
import { CHARGED } from "./charged.js";
import { IRONS } from "./iron.js";
import { PLAIN } from "./plain.js";
import { STRANGE } from "./strange.js";

// The magnets of one (3) behind the long cage of the railgun, both in dark glass with violet light.
const GLASS = { color: "#262247", rough: 0.17, metal: 0.6, kind: KIND.pearl, wear: 0 }, SMOKE = { color: "#9c9fb0", rough: 0.27, metal: 0.92, kind: KIND.metal, wear: 0.15 }, INK = { color: "#17161f", rough: 0.36, metal: 0.8, kind: KIND.metal, wear: 0.2 }, VIOLET = GLOW("#5218ff");
const undertow = mixed(3, (b, take) => {
  const paint = repaint({ skin: GLASS, plate: SMOKE, frame: SMOKE, dark: INK, light: VIOLET }), one = take(STRANGE.current, { hand: true, keep: ({ f }) => f < 330, paint }); take(AZURE.railgun, { keep: ({ f, y }) => f > 322 && y < 110, k: 0.86, f: 92, y: 3, paint: repaint({ plate: GLASS, frame: { ...SMOKE, color: "#4b3f78" }, dark: INK, light: VIOLET }) });
  // The collar between them.
  b.of(SMOKE).side(soft([[352, 94], [326, 98], [306, 97], [306, -42], [322, -46], [350, -30]], 4), -30, 30, { b: 5 }); both(29.4, 1.6, (x0, x1) => b.of(INK).side(soft([[342, 84], [316, 86], [316, -32], [342, -22]], 3), x0, x1, { b: 0.8 })); joint(b, [[329, 74], [329, -18]], 31, 3, VIOLET); bolts(b, [[329, 81], [329, -25]], 31, 2.6);
  return { eye: one.sees(), dot: "#9a5cff", muzzle: [663, 25], fore: [one.fore[0], one.fore[1]] };
});

// The open fire of one (5), the glass drum and the round door of the quantum rifle: a heavy one of iron.
const IRON = { color: "#1b1a1a", rough: 0.52, metal: 0.7, kind: KIND.metal, wear: 0.35 }, BRONZE = { color: "#7a5c32", rough: 0.3, metal: 0.98, kind: KIND.metal, wear: 0.15 }, FIRE = GLOW("#ff6a1a"), EMBER = { color: "#ff6a1a", rough: 0.7, metal: 0.1, kind: KIND.ember, wear: 0 }, MOLTEN = { color: "#ff5a12", rough: 0.1, metal: 0, kind: KIND.crystal, wear: 0 };
const crucible = mixed(4, (b, take) => {
  const paint = (one) => (one.kind === KIND.crystal ? MOLTEN : one.color === "#04200f" ? EMBER : repaint({ plate: BRONZE, frame: IRON, dark: IRON, light: FIRE })(one)), one = take(IRONS.furnace, { hand: true, keep: ({ f }) => f > -50 });
  take(CHARGED.quantum, { keep: ({ f, y, y0, f0, f1, of }) => (f < 44 && y > 26 && !(of.color === "#1fe06a" && f > -40 && y < 75)) || (f < -60 && y > -30) || (f1 - f0 > 400 && y0 > 5 && y < 30), y: -10, paint }); take(CHARGED.quantum, { keep: ({ f, y, w }) => Math.hypot(f - 322, y - 39) < 48 && w > 34 && y < 60, f: -2, y: 32, k: 0.98, paint });
  b.of(BRONZE).side(soft([[-30, 42], [-44, 42], [-56, 6], [-150, 6], [-150, -2], [-40, -2]], 3), -16, 16, { b: 3 });
  return { eye: one.sees(), dot: "#ff4d0c", heavy: 3, muzzle: one.muzzle, fore: one.fore };
});

// Put together from what lay about: the body of one (13), the stock of another (18), and three barrels that somebody made himself.
const RUST = { color: "#5e3521", rough: 0.66, metal: 0.55, kind: KIND.metal, wear: 0.9 }, YELLOW = { color: "#6d5021", rough: 0.72, metal: 0.45, kind: KIND.metal, wear: 1 }, GREY = { color: "#55585b", rough: 0.46, metal: 0.86, kind: KIND.metal, wear: 0.8 }, SOOT = { color: "#232221", rough: 0.6, metal: 0.7, kind: KIND.metal, wear: 0.7 }, LAMP = GLOW("#e3b52f");
const salvage = mixed(9, (b, take) => {
  const one = take(PLAIN.patrol, { hand: true, keep: ({ f, y, f1 }) => f < 330 && f > -20 && !(f < 20 && y > 60) && !(f1 < 20), paint: repaint({ frame: RUST, dark: SOOT, light: LAMP }) }); one.part("mag"); one.part("bolt"); take(PLAIN.longreach, { keep: ({ f, y, y1 }) => f < 20 && y1 < 100 && y > -70, y: -2, f: 6, paint: (stuff) => (stuff.kind === KIND.polymer && stuff.color !== "#141415" ? YELLOW : repaint({ frame: YELLOW, plate: YELLOW })(stuff)) });
  // Three barrels in two clamps, and what turns them.
  const Y = 44; b.of(SOOT).turn([[318, 20], [318, 33], [321, 35], [346, 35], [349, 33], [349, 12]], { y: Y, many: 48 }); b.of(GREY); for (let n = 0; n < 3; n += 1) { const a = n * 2.0944 + 1.5708, x = Math.cos(a) * 17, h = Y + Math.sin(a) * 17; b.of(GREY).turn([[340, 9.4], [572, 9.4], [572, 11.4], [574, 12], [590, 12], [592, 11], [592, 6], [560, 6]], { x, y: h, many: 28 }); b.moved(([px, py, pz]) => [px + x, py, pz], (c) => bore(c, 586, h, 6)); }
  b.of(SOOT).turn([[340, 7], [560, 7], [566, 4]], { y: Y, many: 24 }); for (const f of [404, 546]) { b.of(f > 500 ? YELLOW : RUST).turn([[f - 9, 10], [f - 9, 30], [f - 7, 32], [f + 7, 32], [f + 9, 30], [f + 9, 10]], { y: Y, many: 6 * 8 }); for (let n = 0; n < 6; n += 1) { const a = n * 1.0472; b.of("steel").turn([[f + 8.6, 0.1], [f + 11, 3.4], [f + 8.4, 3.6]], { x: Math.cos(a) * 27, y: Y + Math.sin(a) * 27, many: 6 }); } } brake(b, Y, 35, [[326, 341]], 9, 3);
  // The handle under them, a plate over a hole, a hose.
  b.of(RUST).side(soft([[414, 22], [396, 22], [388, 7], [330, 6], [318, -6], [330, -16], [404, -12], [412, 0]], 4), -10, 10, { b: 3 }); both(31.4, 2.4, (x0, x1) => b.of(YELLOW).side(soft([[330, 72], [246, 76], [240, 34], [326, 28]], 3), x0, x1, { b: 0.9 })); bolts(b, [[322, 66], [252, 69], [248, 40], [318, 35]], 33.8, 3.4); both(33.6, 0.3, (x0, x1) => { for (let n = 0; n < 4; n += 1) b.of(SOOT).side([[318 - n * 19, 60], [309 - n * 19, 60.6], [298 - n * 19, 42], [307 - n * 19, 41.4]], x0, x1, { b: 0 }); });
  for (const s of [-1, 1]) hose(b, [[196, 84, s * 29], [214, 98, s * 38], [262, 96, s * 41], [306, 82, s * 40], [334, 62, s * 33]], 4.6, s > 0 ? "rubber" : "copper", "brass"); both(22.6, 1.4, (x0, x1) => b.of(GREY).side(round(66, 32, 13, 24), x0, x1, { b: 0.6 })); bolts(b, [[66, 40], [59, 27], [73, 27]], 24, 2);
  return { eye: one.sees(), dot: "#ffd23c", heavy: 1.7, muzzle: [592, Y + 17], fore: [352, -14], eject: one.eject, down: one.down };
});
// One of the people's own (12), sold to soldiers for hire: field paint, worn through at the edges, and their blue light where the orange marks were.
const FIELD = { color: "#4c5a3c", rough: 0.6, metal: 0.1, kind: KIND.metal, wear: 0.95 }, VEIN = GLOW("#55c7ff");
const field = mixed(-6, (b, take) => {
  const one = take(PLAIN.compact, { hand: true, paint: (stuff) => (stuff.color === "#d8641c" ? VEIN : repaint({ plate: FIELD })(stuff)) }); for (const name of Object.keys(PLAIN.compact().parts)) if (name !== "trigger") one.part(name);
  return { eye: one.sees(), dot: "#55c7ff", muzzle: one.muzzle, fore: one.fore, eject: one.eject, down: one.down };
});
export const MIXED = Object.freeze({ undertow, crucible, salvage, field });
