/*! Open Historia — the Falling Legion's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A carrier over three kilometres long: a broad armoured back with a blade of a bow, a tower far aft, and under it an open belly, where hundreds of pods hang between ribs. All of it is shape (forge.js).
// x runs along it, the bow at +x; y is up; in lengths of which 3.1 are 3,400 metres.
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { forge, IS } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";

const METRE = 3.1 / 3400, made = new Map(), UP = [0, 1, 0], DOWN = [0, -1, 0], AHEAD = [1, 0, 0], BACK = [-1, 0, 0], SIDE = [0, 0, 1], OTHER = [0, 0, -1], CALM = { panes: 0, vents: 0, machines: 0, layers: 0 };
const TRENCH = { size: 80, long: 2, gap: 5, high: [3, 26], is: IS.works, bare: 0.08, dim: 0.9, what: { panes: 0.16, vents: 0.12, machines: 0.34, layers: 0.1 } }, PALE = { size: 420, is: IS.steel, city: 0, gap: 4, high: [4, 9], what: CALM }, DARK = { size: 220, is: IS.blue, what: { panes: 0.4 } }, PLATE = { size: 220, what: { panes: 0.35 } };
/** Where the pods hang: bays along it, and in each so many along, across and down. */
export const BAYS = 15, IN_BAY = 3, WIDE = 8, TIERS = 2, bayAt = (n) => -1.02 + n * 0.146, podAt = (bay, a, b, c) => [bayAt(bay) + 0.073 + (a - 1) * 0.036, 0.055 - c * 0.105, (b - (WIDE - 1) / 2) * 0.063];
const widthAt = (x) => (x < -1.3 ? 0.27 : x < 1.05 ? 0.33 : 0.33 - (x - 1.05) * 0.56);

const build = (fine) => {
  const F = forge({ metre: METRE, dice: sameDice(33), fine });
  // The back: a flat hull with a trench down each flank and a raised keel, from the engines to the blade at the bow.
  const rows = [-1.42, -1.2, -0.95, -0.7, -0.45, -0.2, 0.05, 0.3, 0.55, 0.8, 1.05, 1.25, 1.42, 1.55], hull = rows.map((x) => { const w = widthAt(x), thin = x > 1.05 ? (x - 1.05) * 0.16 : 0; return [[0.18 + thin, -w * 0.94], [0.235, -w], [0.25, -w * 0.955], [0.285, -w * 0.955], [0.3, -w], [0.335 - thin, -w * 0.9], [0.38 - thin * 1.3, -w * 0.42], [0.38 - thin * 1.3, w * 0.42], [0.335 - thin, w * 0.9], [0.3, w], [0.285, w * 0.955], [0.25, w * 0.955], [0.235, w], [0.18 + thin, w * 0.94]].map(([y, z]) => [x, y, z]); });
  for (let n = 1; n < hull.length; n += 1) { const band = n % 4 === 1; F.loft([hull[n - 1], hull[n]], [PLATE, { ...TRENCH, out: UP }, { ...TRENCH, out: OTHER }, { ...TRENCH, out: DOWN }, PLATE, band ? DARK : PALE, { size: 260, is: IS.blue, what: { machines: 0.2, panes: 0.3 } }, band ? DARK : PALE, PLATE, { ...TRENCH, out: DOWN }, { ...TRENCH, out: SIDE }, { ...TRENCH, out: UP }, PLATE, { ...TRENCH, size: 120 }], [n === 1 ? TRENCH : null, n === hull.length - 1 ? PLATE : null]); }
  for (const s of [-1, 1]) { F.pipe(rows.slice(0, 12).map((x) => [x, 0.267, s * (widthAt(x) * 0.955 + 0.004)]), 10, { is: IS.fire, many: 9 }); for (const x of [-0.98, -0.94, 0.86, 0.9]) F.block(F.frame([x, 0.323, s * widthAt(x) * 0.94], AHEAD, [0, 0.75, s * 0.4]), 0, 0, 20, 78, -20, 10, { is: IS.red, cut: 1 }); }
  // The keel on top of it, in steps, with guns along it; and the tower far aft.
  const keel = (x0, x1, y0, y1, w0, w1, own) => F.loft([[x0, w0, w1], [(x0 + x1) / 2, w0, w1], [x1, w0 * 0.72, w1 * 0.7]].map(([x, a, b]) => [[x, y0, -a], [x, y1, -b], [x, y1, b], [x, y0, a]]), [own, { size: 200, is: IS.blue, what: { machines: 0.3 } }, own, null], [PLATE, PLATE]);
  keel(-1.3, 1.0, 0.37, 0.425, 0.12, 0.1, { size: 160, what: { panes: 0.7 }, city: 0.5 }); keel(-1.24, 0.3, 0.42, 0.465, 0.08, 0.065, { size: 160, is: IS.blue, what: { panes: 0.6 } });
  for (let n = 0; n < 9; n += 1) for (const s of [-1, 1]) F.gun(F.frame([-0.72 + n * 0.21, 0.372, s * 0.19], AHEAD, UP), 24 + 14 * (n % 3 === 0)); for (let n = 0; n < 6; n += 1) F.mast(F.frame([-0.4 + n * 0.27, 0.46 - 0.04 * (n > 2), n % 2 ? 0.03 : -0.03], AHEAD, UP), F.between(80, 190));
  { const B = F.frame([-0.95, 0.46, 0], AHEAD, UP); F.block(B, 0, 0, 420, 210, -8, 70, { cut: 24, is: IS.blue }); F.block(B, -20, 0, 300, 160, 70, 150, { cut: 14, is: IS.city }); F.block(B, -30, 0, 330, 250, 150, 170, { cut: 3, under: true, is: IS.works }); F.block(B, -40, 0, 210, 130, 170, 250, { cut: 14, is: IS.city }); for (const [z, w] of [[110, 130], [210, 100]]) F.windows(F.frame(F.on(B, z === 110 ? 126 : 58, 0, z), SIDE, AHEAD), 0, 0, w, 10, 5); F.block(B, -50, 0, 250, 190, 250, 264, { cut: 3, under: true, is: IS.works }); F.block(B, -60, 0, 120, 84, 264, 330, { cut: 12, is: IS.city }); F.mast(F.at(B, -60, 0, 326), 330); F.mast(F.at(B, 60, 60, 166), 200); F.mast(F.at(B, -140, -70, 166), 240); }
  // The belly: ribs as thick as houses, a rail along the foot of each side, and shelves the pods hang from.
  for (let n = 0; n <= BAYS; n += 1) { const x = bayAt(n), w = 0.31, thick = n % 5 === 0 ? 0.017 : 0.01; for (const s of [-1, 1]) F.loft([[w, 0.2, 0.05], [w * 1.01, 0.02, 0.042], [w * 0.95, -0.12, 0.034]].map(([z, y, d]) => [[x - thick, y, s * (z - d)], [x + thick, y, s * (z - d)], [x + thick, y, s * z], [x - thick, y, s * z]]), [TRENCH, PLATE, n % 5 === 0 ? PALE : DARK, PLATE], [null, {}]); F.loft([-0.3, 0, 0.3].map((z) => [[x - thick * 0.8, 0.12, z], [x + thick * 0.8, 0.12, z], [x + thick * 0.8, 0.19, z], [x - thick * 0.8, 0.19, z]]), [TRENCH, PLATE, null, PLATE], [null, null]); if (n % 5 === 0) for (const s of [-1, 1]) F.gun(F.frame([x, -0.06, s * 0.312], DOWN, [0, 0, s]), 30); }
  for (const s of [-1, 1]) { F.loft([bayAt(0) - 0.03, bayAt(5), bayAt(10), bayAt(BAYS) + 0.03].map((x) => [[x, -0.145, s * 0.25], [x, -0.11, s * 0.25], [x, -0.1, s * 0.31], [x, -0.145, s * 0.3]]), [TRENCH, null, { size: 200, is: IS.steel, city: 0, what: CALM }, TRENCH], [{}, {}]); F.pipe([[bayAt(0), -0.126, s * 0.313], [bayAt(BAYS), -0.126, s * 0.313]], 6, { is: IS.fire }); }
  for (let c = 0; c < TIERS; c += 1) for (let b = 0; b < WIDE; b += 1) { const [, y, z] = podAt(0, 0, b, c); F.pipe([[bayAt(0), y + 0.056, z], [bayAt(BAYS), y + 0.056, z]], 5, { is: IS.works, dim: 1.3 }); }
  // The engines: a wall of four, and two more under it.
  for (const [y, z, k] of [[0.29, -0.15, 78], [0.29, 0.15, 78], [0.29, 0, 58], [0.21, -0.09, 34], [0.21, 0.09, 34]]) nozzle(F, [-1.42, y, z], BACK, k, fine);
  return F.done();
};
export const legionShape = (fine) => { if (!made.has(fine)) made.set(fine, build(fine)); return made.get(fine); };
// One pod, nose down: a shield, a drum of eight seats, and fins. Sixty metres long.
export const podShape = () => {
  const F = forge({ metre: METRE, dice: sameDice(5), fine: false }); F.turned([0, 0.046, 0], DOWN, [[0, 4, IS.works], [2, 9, IS.works], [10, 13, IS.plate], [30, 15, IS.steel], [44, 15, IS.works], [46, 17, IS.fire], [50, 17, IS.works], [58, 21, IS.bright], [68, 22, IS.works], [80, 15, IS.works], [88, 1]], { many: 10 });
  for (let n = 0; n < 4; n += 1) { const a = (n / 4 + 0.125) * Math.PI * 2, o = [Math.cos(a), 0, Math.sin(a)]; F.block(F.frame([o[0] * 13 * METRE, 0.03, o[2] * 13 * METRE], DOWN, o), 0, 0, 26, 3, -2, 12, { cut: [10, 2, 0.5, 0.5], is: IS.red }); } return F.done();
};
