/*! Open Historia — the Rookery's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A carrier five kilometres long: two armoured hulls one over the other, each a broad blade, and the whole slot between them one hangar, bay beside bay with small craft in them. All of it is shape (forge.js).
// x runs along it, the bow at +x; y is up; in lengths of which 3.6 are 5,000 metres.
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { forge, IS } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";

const METRE = 3.6 / 5000, made = new Map(), AHEAD = [1, 0, 0], BACK = [-1, 0, 0], CALM = { panes: 0, vents: 0, machines: 0, layers: 0 };
/** How far each hull's flat side is from the middle of the slot, half its width from the stern (0) to the bow (1), and where that lies along it. */
export const GAP = 0.058, halfAt = (t) => 0.035 + 0.43 * (t < 0.16 ? 0.7 + 0.3 * (t / 0.16) : t < 0.42 ? 1 : ((1 - t) / 0.58) ** 0.86), alongAt = (t) => -1.7 + 3.5 * t;
const thickAt = (t) => 0.02 + 0.185 * (t < 0.12 ? 0.78 + 0.22 * (t / 0.12) : t < 0.4 ? 1 : ((1 - t) / 0.6) ** 0.8);
const TRENCH = { size: 80, long: 2, gap: 5, high: [3, 30], is: IS.works, bare: 0.08, dim: 0.9, what: { panes: 0.18, vents: 0.12, machines: 0.32, layers: 0.1 } }, PALE = { size: 520, is: IS.steel, city: 0, gap: 4, high: [4, 10], what: CALM }, DARK = { size: 260, is: IS.blue, what: { panes: 0.35 } }, PLATE = { size: 280, what: { panes: 0.32 } };

const build = (fine) => {
  const F = forge({ metre: METRE, dice: sameDice(71), fine }), steps = [0, 0.05, 0.1, 0.16, 0.22, 0.28, 0.34, 0.41, 0.48, 0.55, 0.62, 0.69, 0.76, 0.83, 0.9, 0.96, 1];
  for (const one of [1, -1]) {
    const wide = one > 0 ? 1 : 0.9, high = one > 0 ? 1 : 0.85, UP = [0, one, 0], DOWN = [0, -one, 0];
    // A blade of a hull: a sharp pale lip along the slot, a trench over it, a long slope of plates, and a broad back.
    const ring = (t) => { const w = halfAt(t) * wide, h = thickAt(t) * high, x = alongAt(t), k = Math.min(1, h / 0.12); return [[0, -0.95], [0, -1], [0.02 * k, -1], [0.026 * k, -0.95], [0.05 * k, -0.95], [0.058 * k, -0.985], [h * 0.72, -0.72], [h, -0.42], [h, 0.42], [h * 0.72, 0.72], [0.058 * k, 0.985], [0.05 * k, 0.95], [0.026 * k, 0.95], [0.02 * k, 1], [0, 1], [0, 0.95]].map(([y, z]) => [x, one * (GAP + y), z * w]); };
    const out = (s) => [0, 0, s], hull = steps.map(ring);
    for (let n = 1; n < hull.length; n += 1) { const pale = n % 5 === 2 || n % 5 === 3, slope = pale ? PALE : DARK, band = n % 4 === 1 ? DARK : PLATE, lip = { size: 420, is: IS.steel, city: 0, high: [3, 7], gap: 4, what: CALM };
      F.loft([hull[n - 1], hull[n]], [null, { ...lip, out: out(-1) }, { ...TRENCH, out: UP }, { ...TRENCH, out: out(-1) }, { ...TRENCH, out: DOWN }, slope, band, { size: 300, is: IS.blue, what: { machines: 0.22, panes: 0.3 } }, band, slope, { ...TRENCH, out: DOWN }, { ...TRENCH, out: out(1) }, { ...TRENCH, out: UP }, { ...lip, out: out(1) }, null, { ...TRENCH, size: 110, out: DOWN }], [n === 1 ? TRENCH : null, n === hull.length - 1 ? PLATE : null]); }
    for (const s of [-1, 1]) F.pipe(steps.slice(0, 15).map((t) => { const [, y, z] = ring(t)[12]; return [alongAt(t), y + one * 0.012 * Math.min(1, thickAt(t) / 0.12), s * (z + 0.005)]; }), 11, { is: IS.fire, many: 8 });
    // Two long decks on its back, one behind the other, with streets of windows, and a machine-filled gap between them.
    for (const [t0, t1, own] of [[0.05, 0.4, { size: 190, what: { panes: 0.7 }, city: 0.5 }], [0.44, 0.72, { size: 190, is: IS.blue, what: { panes: 0.65 }, city: 0.35 }]]) for (const [much, from, rise] of [[0.34, 0.985, 0.05], [0.2, 1.24, 0.045]]) {
      const lie = [0, 0.06, 0.5, 0.92, 1].map((k) => { const t = t0 + (t1 - t0) * (much < 0.3 ? 0.06 + k * 0.72 : k), w = halfAt(t) * wide * much, y = GAP + thickAt(t) * high * (from > 1 ? 0.985 : from) + (from > 1 ? 0.046 : 0), r = rise * (k === 0 || k === 1 ? 0.45 : 1); return [[y - 0.012, -w], [y + r, -w * 0.86], [y + r, w * 0.86], [y - 0.012, w]].map(([a, z]) => [alongAt(t), one * a, z]); });
      F.loft(lie, [own, { size: 240, is: IS.blue, what: { machines: 0.35, panes: 0.2 } }, own, null], [PLATE, PLATE]);
    }
    // Guns along both flanks, and small ones between them; red marks at the shoulders.
    for (const s of [-1, 1]) { const lean = [0, one * 0.8, s * 0.42]; for (let n = 0; n < 9; n += 1) { const t = 0.09 + n * 0.088, a = ring(t), y = (a[9][1] + a[10][1]) / 2, z = (a[9][2] + a[10][2]) / 2; F.gun(F.frame([alongAt(t), y, s * z], [0.35, 0, s], lean), n % 2 ? 26 : 46, { barrels: n % 2 ? 2 : 3 }); } for (const t of [0.115, 0.125, 0.56, 0.57]) { const a = ring(t); F.block(F.frame([alongAt(t), (a[9][1] + a[10][1]) / 2, s * (a[9][2] + a[10][2]) / 2], AHEAD, lean), 0, 0, 22, 120, -20, 13, { is: IS.red, cut: 1 }); } }
    for (let n = 0; n < 7; n += 1) { const t = 0.12 + n * 0.085; F.mast(F.frame([alongAt(t), one * (GAP + thickAt(t) * high + (n < 4 ? 0.088 : 0.044)), (n % 2 ? 0.04 : -0.04)], AHEAD, UP), F.between(90, 230)); }
    // Its engines, wide and close, across the whole stern.
    for (const [z, y, k] of [[-0.2, 0.075, 62], [0, 0.085, 84], [0.2, 0.075, 62], [-0.105, 0.045, 32], [0.105, 0.045, 32]]) nozzle(F, [-1.7, one * (GAP + y * high), z * wide], BACK, k, fine);
  }
  // The hangar: a wall far in with lit galleries, bay beside bay before it, lamps under each ceiling, and craft standing in rows.
  const bays = 34, first = 0.02, last = 0.9, ceiling = GAP * 0.99;
  for (const s of [-1, 1]) for (let n = 0; n < bays; n += 1) {
    const t0 = first + ((last - first) * n) / bays, t1 = first + ((last - first) * (n + 1)) / bays, tm = (t0 + t1) / 2, x0 = alongAt(t0), x1 = alongAt(t1), z0 = halfAt(t0) * 0.88, z1 = halfAt(t1) * 0.88, deep = Math.min(0.17, z0 * 0.55), xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, L = (x1 - x0) / METRE, tall = (ceiling * 2) / METRE;
    F.clad([x0, -ceiling, s * (z0 - deep)], [x1, -ceiling, s * (z1 - deep)], [x1, ceiling, s * (z1 - deep)], [x0, ceiling, s * (z0 - deep)], { size: 60, is: IS.works, gap: 3, high: [2, 9], what: { panes: 0.62, vents: 0.08, machines: 0.12, layers: 0.1 }, out: [0, 0, s] });
    // The pier between it and the next, thick at its feet, pale where it meets the outside.
    { const P = F.frame([x0, 0, s * z0], [0, 0, s], AHEAD), wide = deep / METRE; F.block(P, -wide / 2, 0, wide, tall, -7, 7, { is: IS.works, cut: 0, under: true }); F.block(P, -9, 0, 26, tall, -13, 13, { is: n % 4 ? IS.plate : IS.steel, cut: 2, under: true, dim: 1.1 }); for (const e of [-1, 1]) F.block(P, -16, e * tall * 0.44, 46, tall * 0.12, -20, 20, { is: IS.plate, cut: 4, under: true }); }
    // (Lamps under the ceiling and along the edge of the floor, and the light they throw on the wall behind.)
    for (const [z, h, is] of [[0.3, 7, IS.engine], [0.72, 7, IS.engine]]) F.block(F.frame([xm, ceiling, s * (zm - deep * z)], AHEAD, [0, -1, 0]), 0, 0, L * 0.7, h, 0, 3, { is, cut: 0 });
    F.block(F.frame([xm, -ceiling, s * (zm - 0.006)], AHEAD, [0, 1, 0]), 0, 0, L * 0.84, 4, 0, 3, { is: IS.engine, cut: 0 });
    // Craft in two rows on the floor, and as many hanging from racks under the ceiling.
    for (const [y, up] of [[-ceiling, 1], [ceiling, -1]]) for (let a = 0; a < 3; a += 1) for (let b = 0; b < 2; b += 1) { if (F.between(0, 1) < 0.24) continue; const C = F.frame([xm + (a - 1) * L * 0.27 * METRE, y, s * (zm - deep * (0.26 + 0.4 * b))], [0, 0, s], [0, up, 0]), k = Math.min(1, L / 110); F.block(C, 0, 0, 34 * k, 11 * k, 4, 13, { is: IS.steel, cut: [3, 20 * k, 2, 2], under: true }); F.block(C, -7 * k, 0, 13 * k, 27 * k, 6, 9.5, { is: IS.blue, cut: [1, 7 * k, 3, 3], under: true }); if (up < 0) F.block(C, -4, 0, 5, 5, 0, 5, { is: IS.works, cut: 0 }); }
    if (n % 5 === 2) F.block(F.frame([xm, -GAP * 1.04, s * (halfAt(tm) * 0.93)], [0, 0, s], [0, 1, 0]), 0, 0, 60, L * 0.5, 0, 6, { is: IS.red, cut: 1 });
  }
  // The bow, where both hulls close on a wedge of armour.
  F.loft([[0.9, 0.86], [0.95, 0.8], [0.985, 0.6]].map(([t, k]) => { const w = halfAt(t) * k, h = GAP * 1.02; return [[alongAt(t), -h, -w], [alongAt(t), h, -w], [alongAt(t), h, w], [alongAt(t), -h, w]]; }), [PLATE, null, PLATE, null], [PLATE, PLATE]);
  F.clad([-1.69, -GAP, -0.3], [-1.69, -GAP, 0.3], [-1.69, GAP, 0.3], [-1.69, GAP, -0.3], { ...TRENCH, out: BACK });
  // The bridge, far aft: storey on storey under brims.
  { const B = F.frame([-1.16, GAP + 0.27, 0], AHEAD, [0, 1, 0]); F.block(B, 0, 0, 560, 230, -30, 60, { cut: 26, is: IS.blue }); F.block(B, -30, 0, 400, 180, 60, 150, { cut: 18, is: IS.city }); F.block(B, -40, 0, 430, 290, 150, 172, { cut: 3, under: true, is: IS.works }); F.block(B, -50, 0, 280, 150, 172, 262, { cut: 16, is: IS.city }); F.windows(F.frame(F.on(B, 84, 0, 216), [0, 0, 1], AHEAD), 0, 0, 112, 12, 5); F.block(B, -60, 0, 320, 220, 262, 278, { cut: 3, under: true, is: IS.works }); F.block(B, -80, 0, 150, 96, 278, 350, { cut: 14, is: IS.city }); F.mast(F.at(B, -80, 0, 346), 420); F.mast(F.at(B, 70, 80, 168), 240); F.mast(F.at(B, -190, -90, 168), 300); }
  return F.done();
};
export const rookeryShape = (fine) => { if (!made.has(fine)) made.set(fine, build(fine)); return made.get(fine); };
