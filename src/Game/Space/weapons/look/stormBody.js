/*! Open Historia — the Storm Crown's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A hub with nine curved arms that hang down round a world's sky, each ending in a needle. All of it is shape (forge.js, large.js). In km, y up, 150 across; one of its own lengths is 80 of them.
import { IS, way } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";
import { built, LIMB, limbSides, line, PALE, round, sections, TRENCH, TURN } from "./large.js";

const UP = [0, 1, 0], DOWN = [0, -1, 0], M = 0.018, LONG = 80, HIGH = -20;
export const ARMS = 9;
const tip = (n) => { const a = ((n + 0.5) / ARMS) * TURN, deep = n % 2 ? 58 : 84; return { a, deep, r: n % 2 ? 66 : 62 }; };
/** Where the points of its needles are, in its own lengths, and where the great one in the middle is. */
export const TIPS = Object.freeze(Array.from({ length: ARMS }, (_, n) => { const { a, deep, r } = tip(n); return Object.freeze([(Math.cos(a) * r) / LONG, (-deep - HIGH) / LONG, (Math.sin(a) * r) / LONG]); })), HEART = Object.freeze([0, (-84 - HIGH) / LONG, 0]);

const arm = (F, n, fine) => {
  const { a, deep, r } = tip(n), out = [Math.cos(a), 0, Math.sin(a)], side = [-Math.sin(a), 0, Math.cos(a)], at = (q, y, w, h) => [out[0] * q, y, out[2] * q, w, h];
  const rows = line([at(13, 2, 5.4, 5), at(27, 8, 4.8, 5), at(43, 11.5, 4.4, 4.8), at(57, 9, 4.4, 5), at(66.5, -1, 4.2, 4.8), at(69, -17, 3.2, 3.8), at(68.5, -deep * 0.55, 2, 2.4), at(r + 2.5, -deep + 14, 0.8, 0.95), at(r, -deep, 0.05, 0.06)], 26), { rings, ways } = sections(rows, side, LIMB);
  F.loft(rings.slice(0, 22), limbSides({ keel: { size: 170, is: IS.works, what: { panes: 0.3, machines: 0.3 } } }), [null, null]);
  F.loft(rings.slice(21), limbSides({ back: { ...PALE, size: 200 }, trench: { ...TRENCH, size: 60 } }), [null, null]);
  // Hoops of dark works round it, and a conduit in each trench.
  for (let k = 2; k < 23; k += 1) { const { p, T, S, N, w, h } = ways[k]; if (k % 2) for (const s of [-1, 1]) F.block(F.frame(way.add(p, S, s * w * 0.74), T, S.map((v) => v * s)), 0, 0, 46, (h * 0.5) / M, 0, (w * 0.34) / M, { is: IS.works, dim: 1.2 }); else F.block(F.frame(p, T, N), 0, 0, 34, (w * 1.5) / M, (h * 0.9) / M, (h * 1.13) / M, { is: IS.plate, dim: 1.1 }); }
  for (const s of [-1, 1]) { F.pipe(ways.slice(1, 24).map(({ p, S, N, w, h }) => way.add(way.add(p, S, s * w * 0.8), N, -h * 0.06)), 13, { is: IS.fire, many: fine ? 8 : 5 }); if (fine) for (let k = 4; k < 12; k += 3) { const { p, T, S, N, w, h } = ways[k]; F.gun(F.frame(way.add(way.add(p, N, h * 0.99), S, s * w * 0.24), T, N), 40); } }
  // The point of the crown that stands on its shoulder, and a lesser one before it.
  for (const [k, tall, wide] of [[9, 34, 2.3], [6, 15, 1.4]]) { const { p, N, w } = ways[k], lean = way.unit([out[0] * 0.24, 1, out[2] * 0.24]), spire = sections([[0, 1, 1.5], [0.2, 0.86, 1.25], [0.24, 0.66, 0.95], [0.55, 0.44, 0.62], [0.58, 0.3, 0.42], [1, 0.02, 0.03]].map(([t, a_, b_]) => [...way.add(way.add(p, N, 2), lean, tall * t), wide * a_, wide * b_]), side, LIMB); F.loft(spire.rings, limbSides({ keel: PALE, back: PALE, trench: { ...TRENCH, size: 60 } }), [null, null]); if (tall > 20) for (const at_ of [1, 3]) { const { p: q, T } = spire.ways[at_]; F.turned(q, T, [[-20, 90], [-14, (w * 26) / (at_ + 0.6) + 90], [14, (w * 26) / (at_ + 0.6) + 90], [20, 90]], { many: 20, is: IS.works }); } }
  // Two orange bands near its shoulder.
  for (const k of [3.4, 3.7]) { const i = Math.floor(k), A = ways[i], B = ways[i + 1], p = way.mix(A.p, B.p, k - i), up = way.unit(way.mix(A.N, B.N, 0.5)); F.block(F.frame(way.add(p, up, A.h * 1.02), A.S, up), 0, 0, (A.w * 0.7) / M, 22, -20, 12, { is: IS.red, cut: 2 }); }
  // Fins round the needle, by which the charge leaves it.
  for (let k = 20; k < 25; k += 1) { const { p, T, w } = ways[k]; F.turned(p, T, [[-9, (w / M) * 1.15], [-6, (w / M) * 1.9 + 9], [6, (w / M) * 1.9 + 9], [9, (w / M) * 1.15]], { many: 18, is: k % 2 ? IS.bright : IS.works }); }
  F.turned(ways[25].p, ways[25].T, [[0, 9, IS.fire], [90, 5, IS.fire], [240, 0.6]], { many: 10 });
};
const hub = (F, dice, fine) => {
  // (Wider where an arm comes out of it.)
  round(F, [[9.5, -9], [13.5, -7.2], [17.5, -3.4], [17.5, -1.4], [15.8, -1], [15.8, 1.6], [17.2, 2], [16.2, 4.6], [12, 8], [8.6, 9.2], [6.2, 8.6], [6.6, 3], [7, -4]], [{ ...TRENCH, high: [4, 40] }, { size: 260, is: IS.blue, what: { panes: 0.4 } }, { size: 120, what: { panes: 0.7 } }, { ...TRENCH, out: UP }, TRENCH, { ...TRENCH, out: DOWN }, { size: 170, what: { panes: 0.6 } }, PALE, { size: 280, is: IS.blue, what: { machines: 0.2, panes: 0.2 } }, { size: 170, what: { machines: 0.4 } }, TRENCH, TRENCH, { ...TRENCH, high: [4, 40] }], 54, { grow: (a) => 1 + 0.05 * Math.cos(a * ARMS + Math.PI) });
  // A keep on top of it: storeys, each smaller, and masts.
  round(F, [[0.01, 7], [6.4, 7], [6, 11], [4.6, 11.4], [4.3, 15], [3, 15.4], [2.7, 19.4], [1.3, 20.2], [0.01, 20.2]], [null, { size: 120, what: { panes: 0.75 } }, { size: 90, what: { machines: 0.4 } }, { size: 110, what: { panes: 0.75 } }, { size: 80, what: { machines: 0.4 } }, { size: 100, what: { panes: 0.75 } }, { size: 80 }, { size: 90 }, null], 18);
  F.mast(F.frame([0, 20, 0], [1, 0, 0], UP), 820); for (let n = 0; n < 12; n += 1) { const a = (n / 12) * TURN + 0.1; F.mast(F.frame([Math.cos(a) * (n % 2 ? 9.6 : 12), n % 2 ? 9 : 7.6, Math.sin(a) * (n % 2 ? 9.6 : 12)], [1, 0, 0], UP), n % 2 ? 260 : 150); }
  if (fine) for (let n = 0; n < 36; n += 1) { const a = (n / 36) * TURN; F.gun(F.frame([Math.cos(a) * 14, 6.4, Math.sin(a) * 14], [Math.cos(a), -0.2, Math.sin(a)], [0.5 * Math.cos(a), 0.85, 0.5 * Math.sin(a)]), 34); }
  // Under it the great coil: rings round a hanging needle, longer than any arm's.
  for (let k = 0; k < 9; k += 1) { const y = -9 - k * 3.1, r = 8.4 - k * 0.74; F.turned([0, y, 0], DOWN, [[-46, (r / M) * 0.7, IS.works], [-46, r / M, IS.plate], [-24, (r / M) * 1.04, IS.works], [-8, (r / M) * 0.97, IS.fire], [8, (r / M) * 0.97, IS.works], [24, (r / M) * 1.04, IS.plate], [46, r / M, IS.works], [46, (r / M) * 0.7, IS.works]], { many: 48 }); for (let n = 0; n < 9; n += 1) { const a = (n / 9) * TURN + k * 0.12; F.pipe([[Math.cos(a) * r * 0.86, y, Math.sin(a) * r * 0.86], [Math.cos(a) * (r - 0.74) * 0.86, y - 3.1, Math.sin(a) * (r - 0.74) * 0.86]], 15, { is: IS.works }); } }
  F.turned([0, -6, 0], DOWN, [[0, 190], [1500, 120], [1520, 160], [1620, 160], [1640, 96], [2600, 60], [2620, 90], [2700, 90], [2720, 44], [4300, 3]], { many: 26, is: IS.bright });
  // Engines that hold it up, between the arms.
  for (let n = 0; n < ARMS; n += 1) { const a = (n / ARMS) * TURN; nozzle(F, [Math.cos(a) * 14.6, -7.4, Math.sin(a) * 14.6], way.unit([0.45 * Math.cos(a), -1, 0.45 * Math.sin(a)]), 130, fine); }
  // The band that ties the arms together, half way out: a town in the round, thicker where an arm goes through it.
  round(F, [[45, 4], [50, 4.6], [53.5, 7.4], [52.2, 8], [52.2, 10.6], [53.5, 11.4], [51.5, 14.6], [47, 15.6], [43.6, 13.2], [43.6, 7]], [{ size: 240, is: IS.works, what: { machines: 0.3, panes: 0.2 } }, { size: 240, is: IS.blue, what: { panes: 0.4 } }, { ...TRENCH, out: UP }, { ...TRENCH, size: 110 }, { ...TRENCH, out: DOWN }, PALE, { size: 260, what: { machines: 0.24, panes: 0.2 } }, { size: 240, is: IS.blue }, { size: 200, what: { panes: 0.5 } }, { size: 200, what: { panes: 0.4 } }], 72);
  for (let n = 0; n < 72; n += 1) { const a = ((n + 0.5) / 72) * TURN, o = [Math.cos(a), 0, Math.sin(a)]; F.block(F.frame([o[0] * 52.2, 9.3, o[2] * 52.2], [-o[2], 0, o[0]], o), 0, 0, F.between(20, 60), 180, 0, 68, { dim: 1.1 }); if (n % 8 === 4) F.mast(F.frame([o[0] * 49, 15, o[2] * 49], [1, 0, 0], UP), 230); }
};
export const stormShape = built({ metre: M, coarse: [1.7, 2.6], seed: 41, long: LONG, middle: [0, HIGH, 0] }, (start, dice, fine) => { const F = start(); hub(F, dice, fine); for (let n = 0; n < ARMS; n += 1) arm(F, n, fine); return F.done(); });
