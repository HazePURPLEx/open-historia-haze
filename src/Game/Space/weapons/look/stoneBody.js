/*! Open Historia — what throws the Long Stone, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Two belts of armour round a mountain, a cage of twelve buttresses behind them, and at the end of it seven engines in one block. All of it is shape (forge.js).
// The stone lies along x, its nose at +x; 2.6 lengths are 2,800 metres.
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { forge, IS } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";

const METRE = 2.6 / 2800, TURN = Math.PI * 2, made = new Map(), AHEAD = [1, 0, 0], BACK = [-1, 0, 0], CALM = { panes: 0, vents: 0, machines: 0, layers: 0 }, TRENCH = { size: 80, long: 2, gap: 5, high: [3, 26], is: IS.works, bare: 0.08, dim: 0.9, what: { panes: 0.16, vents: 0.12, machines: 0.34, layers: 0.1 } }, PALE = { size: 420, is: IS.steel, city: 0, gap: 4, high: [4, 9], what: CALM }, DARK = { size: 200, is: IS.blue, what: { panes: 0.4 } }, PLATE = { size: 200, what: { panes: 0.4 } };
const spot = (x, a, r) => [x, Math.cos(a) * r, Math.sin(a) * r], to = (a) => [0, Math.cos(a), Math.sin(a)], round = (a) => [0, -Math.sin(a), Math.cos(a)], no = (v) => v.map((n) => -n);
/** Where its engines are: [y, z, half as wide in metres]. */
export const ENGINES = [[0, 0, 96], ...Array.from({ length: 6 }, (_, n) => { const a = (n / 6) * TURN; return [Math.cos(a) * 0.205, Math.sin(a) * 0.205, 78]; })], AFT = -1.16;

const belt = (F, x, r, w, h, many = 32) => {
  const cuts = Array.from({ length: many + 1 }, (_, n) => { const a = (n / many) * TURN; return [[r + w, -h * 0.6], [r + w, -h * 0.2], [r + w * 0.5, -h * 0.18], [r + w * 0.5, h * 0.18], [r + w, h * 0.2], [r + w, h * 0.6], [r + w * 0.3, h], [r - w, h * 0.7], [r - w, -h * 0.7], [r + w * 0.3, -h]].map(([q, z]) => spot(x + z, a, q)); });
  for (let n = 0; n < many; n += 1) { const a = ((n + 0.5) / many) * TURN, p = n % 8 < 4 ? PALE : DARK; F.loft([cuts[n], cuts[n + 1]], [p, { ...TRENCH, out: AHEAD }, { ...TRENCH, out: to(a) }, { ...TRENCH, out: BACK }, p, DARK, PLATE, TRENCH, PLATE, DARK], [null, null]); }
  F.pipe(Array.from({ length: many + 1 }, (_, n) => spot(x, (n / many) * TURN, r + w * 0.75)), 8, { is: IS.fire });
  // Shoes that press on the stone, and towers and guns outside.
  for (let n = 0; n < 12; n += 1) { const a = ((n + 0.5) / 12) * TURN; F.block(F.frame(spot(x, a, r - w), AHEAD, no(to(a))), 0, 0, (h * 1.6) / METRE, 90, -10, 150, { cut: 22, is: IS.works, dim: 1.2 }); const T = F.frame(spot(x, a, r + w), AHEAD, to(a)); if (n % 3 === 0) { F.block(T, 0, 0, 96, 120, -4, 50, { is: IS.blue }); F.block(T, 0, 0, 62, 80, 50, 110, { is: IS.city }); F.mast(F.at(T, 0, 0, 108), F.between(40, 80)); } else F.gun(T, F.between(26, 42)); for (const s of [-1, 1]) F.block(F.frame(spot(x + h * 0.4, a + s * 0.12, r + w), round(a + s * 0.12), to(a + s * 0.12)), 0, 0, 13, (h * 0.34) / METRE, -10, 8, { is: IS.red, cut: 1 }); }
};
const build = (fine) => {
  const F = forge({ metre: METRE, dice: sameDice(91), fine }), beam = (a, b, wide, thin, is) => { const along = [0, 1, 2].map((k) => b[k] - a[k]), long = Math.hypot(...along) / METRE, G = F.frame(a, [0, a[2], -a[1]], along); F.block(G, 0, 0, wide, wide * 1.3, 0, long, { cut: [(wide - thin) / 2, (wide - thin) / 2, (wide - thin) * 0.65, (wide - thin) * 0.65], is }); for (const t of [0.2, 0.42, 0.64, 0.84]) { const k = wide + (thin - wide) * t; F.block(G, 0, 0, k * 1.24, k * 1.56, long * t, long * t + 26, { is: IS.works, under: true, dim: 1.25 }); } };
  belt(F, -0.44, 0.47, 0.034, 0.062); belt(F, 0.04, 0.5, 0.03, 0.05);
  for (let n = 0; n < 12; n += 1) { const a = (n / 12) * TURN; beam(spot(-0.44, a, 0.46), spot(-0.92, a, 0.31), 52, 40, n % 3 ? IS.plate : IS.steel); beam(spot(-0.44, a, 0.48), spot(0.04, a, 0.5), 30, 30, IS.works); }
  belt(F, -0.7, 0.4, 0.016, 0.022, 24);
  // The block of engines: steps with decks and trenches, tanks round it, and the seven nozzles.
  const steps = [[-0.84, 0.24], [-0.88, 0.33], [-0.95, 0.345], [-0.965, 0.29], [-1.03, 0.29], [-1.045, 0.345], [-1.12, 0.335], [AFT, 0.3]].map(([x, r]) => Array.from({ length: 16 }, (_, k) => spot(x, ((k + 0.5) / 16) * TURN, r)));
  for (let n = 1; n < steps.length; n += 1) F.loft([steps[n - 1], steps[n]], Array.from({ length: 16 }, (_, k) => (n === 3 || n === 5 ? TRENCH : n === 4 ? { size: 120, what: { panes: 0.8 }, city: 0.6 } : k % 4 < 2 ? PALE : DARK)), [n === 1 ? TRENCH : null, n === steps.length - 1 ? { ...TRENCH, dim: 0.7 } : null]);
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * TURN; F.turned(spot(-0.985, a, 0.35), AHEAD, [[-70, 20, IS.works], [-50, 44, IS.works], [-40, 48, IS.steel], [40, 48, IS.works], [44, 54, IS.fire], [58, 54, IS.works], [62, 48, IS.plate], [110, 48, IS.works], [130, 24, IS.works], [130, 1]], { many: fine ? 18 : 10 }); }
  for (const [y, z, k] of ENGINES) nozzle(F, [AFT, y, z], BACK, k, fine); return F.done();
};
export const stoneShape = (fine) => { if (!made.has(fine)) made.set(fine, build(fine)); return made.get(fine); };
