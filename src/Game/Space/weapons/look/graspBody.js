/*! Open Historia — the Grasp's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Five jointed fingers on one palm, made to close round a moon 200 km wide, whose middle is at 0 here. All of it is shape (forge.js, large.js). In km, y up, the palm on top; one of its own lengths is 170 of them.
import { IS, way } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";
import { built, LIMB, limbSides, line, PALE, round, sections, TRENCH, TURN } from "./large.js";

const M = 0.03, LONG = 170, HIGH = 78, { add } = way, UP = [0, 1, 0], DOWN = [0, -1, 0];
const JOINTS = [[52, 146, 20, 17], [112, 122, 18, 17], [147, 48, 16, 15.5], [138, -34, 13.5, 13], [101, -92, 10.5, 10.5], [57, -78, 0.4, 0.5]];
// One stretch of a finger, from one joint to the next. (Every finger is the same, turned.)
const part = (F, k) => {
  const side = [0, 0, 1], P = ([r, y, w, h]) => [r, y, 0, w, h], from = JOINTS[k - 1], to = JOINTS[k], last = k === JOINTS.length - 1, bulge = last ? 7 : 5, mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], l = Math.hypot(...mid) || 1, half = [mid[0] + (mid[0] / l) * bulge, mid[1] + (mid[1] / l) * bulge, (from[2] + to[2]) / 2 * (last ? 1 : 1.06), (from[3] + to[3]) / 2 * (last ? 0.95 : 1.12)], rows = line([P([from[0], from[1], from[2] * 0.74, from[3] * 0.74]), P(half), P([to[0], to[1], to[2] * (last ? 1 : 0.74), to[3] * (last ? 1 : 0.74)])], 8), { rings, ways } = sections(rows, side, LIMB);
  F.loft(rings, last ? limbSides({ keel: PALE, low: PALE, high: PALE, slope: PALE, back: PALE }) : limbSides({ keel: { size: 190, is: IS.works, what: { machines: 0.4, panes: 0.2 } } }), [null, null]);
  // Rams on both flanks, and plates that ride over the joint.
  if (!last) for (const s of [-1, 1]) { const A = ways[1], B = ways[7], p = (g, h) => add(add(g.p, g.S, s * g.w * 1.02), g.N, h * g.h); F.pipe([p(A, -0.05), p(ways[4], -0.05)], 74, { many: 14, is: IS.works }); F.pipe([p(ways[4], -0.05), p(B, -0.05)], 46, { many: 14, is: IS.bright }); for (const g of [A, ways[4], B]) F.turned(p(g, -0.05), g.T, [[-40, 60], [-40, 110], [40, 110], [40, 60]], { many: 14, is: IS.works }); }
  if (!last) { const g = ways[4]; F.block(F.frame(add(g.p, g.N, g.h), g.T, g.N), 0, 0, 520, (g.w * 0.62) / M, -20, 46, { is: IS.blue, cut: 14 }); F.block(F.frame(add(g.p, g.N, g.h), g.T, g.N), -120, 0, 30, (g.w * 0.66) / M, 0, 58, { is: IS.red, cut: 3 }); F.block(F.frame(add(g.p, g.N, g.h), g.T, g.N), -60, 0, 30, (g.w * 0.66) / M, 0, 58, { is: IS.red, cut: 3 }); }
  if (!last) { const p = P(to), r = to[3] * 1.0 / M, w = to[2] * 1.22 / M; F.turned(add(p, side, -to[2] * 1.22), side, [[w * 0.08, 0.1, IS.works], [w * 0.08, r * 0.4, IS.bright], [0, r * 0.44, IS.works], [0, r * 0.62, IS.fire], [w * 0.03, r * 0.65, IS.works], [w * 0.05, r * 0.94, IS.plate], [w * 0.34, r, IS.works], [w * 0.38, r * 0.86, IS.works], [w * 0.62, r * 0.86, IS.plate], [w * 0.66, r, IS.bright], [w * 1.34, r, IS.plate], [w * 1.38, r * 0.86, IS.works], [w * 1.62, r * 0.86, IS.plate], [w * 1.66, r, IS.plate], [w * 1.95, r * 0.94, IS.works], [w * 1.95, r * 0.66, IS.works], [w * 1.97, r * 0.65, IS.fire], [w * 2, r * 0.62, IS.works], [w * 2, r * 0.44, IS.bright], [w * 1.92, r * 0.4, IS.works], [w * 1.92, 0.1]], { many: 40 }); }
};
const palm = (F, dice, fine) => {
  round(F, [[8, 118], [44, 122], [64, 136], [64, 141], [60, 143], [60, 151], [65, 153], [60, 170], [40, 180], [8, 182]], [{ size: 220, is: IS.works, what: { machines: 0.5, panes: 0.1 } }, { size: 260, is: IS.works, what: { machines: 0.3, panes: 0.3 } }, { size: 160, what: { panes: 0.6 } }, { ...TRENCH, out: UP }, { ...TRENCH }, { ...TRENCH, out: DOWN }, PALE, { size: 300, is: IS.blue, what: { panes: 0.3 } }, { size: 260, what: { machines: 0.34 } }, null], 56);
  // On its back: storeys, spires and the engines that carry it and its moon.
  round(F, [[0.1, 178], [34, 178], [31, 196], [22, 198], [20, 214], [11, 216], [9, 236], [0.1, 238]], [null, { size: 170, what: { panes: 0.7 } }, { size: 140, what: { machines: 0.4 } }, { size: 150, what: { panes: 0.7 } }, { size: 120, what: { machines: 0.4 } }, { size: 130, what: { panes: 0.7 } }, { size: 100 }, null], 24);
  F.mast(F.frame([0, 237, 0], [1, 0, 0], UP), 1500); for (let n = 0; n < 14; n += 1) { const a = (n / 14) * TURN; if (n % 2) F.mast(F.frame([Math.cos(a) * 38, 180, Math.sin(a) * 38], [1, 0, 0], UP), 640); else nozzle(F, [Math.cos(a) * 49, 180, Math.sin(a) * 49], way.unit([Math.cos(a) * 0.12, 1, Math.sin(a) * 0.12]), 235, fine); }
  for (let n = 0; n < 42; n += 1) { const a = ((n + 0.5) / 42) * TURN; F.gun(F.frame([Math.cos(a) * 61.5, 163, Math.sin(a) * 61.5], [Math.cos(a), 0, Math.sin(a)], way.unit([Math.cos(a), 0.4, Math.sin(a)])), 60); }
  // The press in its middle, that bears down on the moon.
  F.turned([0, 124, 0], DOWN, [[0, 900, IS.works], [120, 900, IS.plate], [150, 760, IS.bright], [420, 760, IS.works], [440, 1000, IS.steel], [640, 1000, IS.works], [660, 780, IS.fire], [700, 780, IS.works], [860, 300]], { many: 48 });
};

/** How many fingers; how each stands round the palm; its joints one after another, and the moon it is made for: `y`, `r`. In its own lengths. */
export const FINGERS = 5, turnOf = (n) => -((n + 0.14) / FINGERS) * TURN, HINGES = Object.freeze(JOINTS.map(([r, y]) => Object.freeze([r / LONG, (y - HIGH) / LONG, 0]))), HELD = Object.freeze({ y: -HIGH / LONG, r: 97 / LONG }), JETS = Object.freeze(Array.from({ length: 7 }, (_, n) => { const a = ((n * 2) / 14) * TURN; return Object.freeze([(Math.cos(a) * 50) / LONG, (187 - HIGH) / LONG, (Math.sin(a) * 50) / LONG]); }));
export const graspShapes = built({ metre: M, coarse: [2, 1.9], seed: 23, long: LONG, middle: [0, HIGH, 0] }, (start, dice, fine) => ({ parts: JOINTS.slice(1).map((_, n) => { const F = start(); part(F, n + 1); return F.done([JOINTS[n][0], JOINTS[n][1], 0]); }), palm: (() => { const F = start(); palm(F, dice, fine); return F.done(); })() }));
