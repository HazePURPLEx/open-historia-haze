/*! Open Historia — the Flare Hook's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A gun bent like a bow, nearly four kilometres long, that has no barrel: eleven armoured hoops with magnets all round, one after another, held by a heavy keel along its back and two lighter ones beside it. At its foot the
// star's fire is caught, at the other end is the muzzle. All of it is shape (forge.js).
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { forge, IS, way } from "../../made/ships/forge.js";

/** How many hoops, how long it is in its own lengths, and where the middle of the bow is, from its foot (0) to its muzzle (1). */
export const HOOPS = 11, FLARE_LONG = 2.7, bowAt = (t) => [-1.15 + 2.3 * t, -0.52 + 1.16 * Math.sin(Math.PI * (0.08 + 0.62 * t)), 0.36 - 1.05 * t * t];
// (It is 3,800 metres long.)
const METRE = FLARE_LONG / 3800, { add, less, unit, cross } = way, TURN = Math.PI * 2, made = new Map(), CALM = { panes: 0, vents: 0, machines: 0, layers: 0 }, TRENCH = { size: 80, long: 2, gap: 5, high: [3, 26], is: IS.works, bare: 0.08, dim: 0.9, what: { panes: 0.16, vents: 0.12, machines: 0.34, layers: 0.1 } }, PALE = { size: 460, is: IS.steel, city: 0, gap: 4, high: [4, 9], what: CALM };
// A frame on the bow: Z the way the fire goes, Y out of the bend, where the keel is.
const frameAt = (t) => { const p = bowAt(t), Z = unit(less(bowAt(t + 0.01), bowAt(t - 0.01))), bend = add(add(bowAt(t + 0.05), bowAt(t - 0.05)), p, -2).map((v) => -v), Y = unit(add(bend, Z, -(bend[0] * Z[0] + bend[1] * Z[1] + bend[2] * Z[2]))); return { p, Z, Y, X: cross(Y, Z) }; };
const put = (G, x, y, z = 0) => [0, 1, 2].map((k) => G.p[k] + G.X[k] * x + G.Y[k] * y + G.Z[k] * z), to = (G, a) => [0, 1, 2].map((k) => G.X[k] * Math.cos(a) + G.Y[k] * Math.sin(a)), no = (v) => v.map((n) => -n);
const wideAt = (t) => 0.2 - 0.05 * Math.sin(Math.PI * t);

// One hoop. The first and the last are the heaviest.
const hoop = (F, n, metre, fine) => {
  const t = n / (HOOPS - 1), G = frameAt(t), end = n === 0 || n === HOOPS - 1 ? 1.45 : 1, r = wideAt(t) + 0.014, w = 0.026 * end, h = 0.04 * end, sides = 24, magnets = 16, spot = (a, q, z) => put(G, Math.cos(a) * q, Math.sin(a) * q, z), round = (a) => to(G, a + Math.PI / 2);
  const cuts = Array.from({ length: sides + 1 }, (_, k) => { const a = ((k + 0.5) / sides) * TURN; return [[r + w, -h * 0.62], [r + w, -h * 0.24], [r + w * 0.55, -h * 0.2], [r + w * 0.55, h * 0.2], [r + w, h * 0.24], [r + w, h * 0.62], [r + w * 0.4, h], [r - w * 0.5, h], [r - w, h * 0.55], [r - w, -h * 0.55], [r - w * 0.5, -h], [r + w * 0.4, -h]].map(([q, z]) => spot(a, q, z)); });
  for (let k = 0; k < sides; k += 1) { const a = ((k + 1) / sides) * TURN, pale = k % 6 < 2, plate = { size: 190, what: { panes: 0.4 } }, dark = { size: 190, is: IS.blue, what: { panes: 0.3 } }; F.loft([cuts[k], cuts[k + 1]], [plate, { ...TRENCH, out: G.Z }, { ...TRENCH, out: to(G, a) }, { ...TRENCH, out: no(G.Z) }, plate, pale ? PALE : dark, { size: 170, what: { machines: 0.3 } }, { size: 150, what: { machines: 0.3 } }, { ...TRENCH, out: no(to(G, a)) }, { size: 150, what: { machines: 0.3 } }, { size: 170, what: { machines: 0.3 } }, pale ? PALE : dark], [null, null]); }
  for (let k = 0; k < magnets; k += 1) { const a = ((k + 0.5) / magnets) * TURN, M = F.frame(spot(a, r - w, 0), G.Z, no(to(G, a))), wide = ((TURN * (r - w)) / magnets / metre) * 0.6, tall = (h * 1.5) / metre; F.block(M, 0, 0, tall, wide, -6, 16, { is: IS.works, dim: 1.1 }); F.block(M, 0, 0, tall * 0.7, wide * 0.74, 16, 34, { cut: 5 }); F.turned(F.on(M, 0, 0, 32), M.N, [[0, wide * 0.32, IS.works], [6, wide * 0.32, IS.fire], [12, wide * 0.32, IS.works], [16, wide * 0.26, IS.bright], [30, wide * 0.16, IS.steel], [30, 1]], { many: fine ? 12 : 7 }); }
  for (const s of [-1, 1]) for (const a of [-0.5, 0.5]) F.block(F.frame(spot(Math.PI / 2 + Math.PI + s * a, r + w, h * 0.42), round(Math.PI / 2 + Math.PI + s * a), to(G, Math.PI / 2 + Math.PI + s * a)), 0, 0, 14, (h * 0.34) / metre, -20, 10, { is: IS.red, cut: 1 });
};

// A beam along the bow, `out` from its middle in the direction `a`; `shape`: its cross-section in its own size, `big(t)`.
const beam = (F, a, out, big, sides, ends = [0, 1]) => {
  const many = 20, cuts = Array.from({ length: many + 1 }, (_, n) => { const t = ends[0] + ((ends[1] - ends[0]) * n) / many, G = frameAt(t), s = big(t), O = to(G, a), S = to(G, a - Math.PI / 2), from = wideAt(t) + out; return [[-0.6, 0], [0.6, 0], [1, 0.4], [0.82, 0.5], [0.82, 0.85], [1, 0.95], [0.55, 1.5], [-0.55, 1.5], [-1, 0.95], [-0.82, 0.85], [-0.82, 0.5], [-1, 0.4]].map(([x, y]) => [0, 1, 2].map((k) => G.p[k] + O[k] * (from + y * s) + S[k] * x * s)); });
  for (let n = 1; n < cuts.length; n += 1) { const G = frameAt(ends[0] + ((ends[1] - ends[0]) * (n - 0.5)) / many), O = to(G, a), S = to(G, a - Math.PI / 2); F.loft([cuts[n - 1], cuts[n]], sides(n, O, S), [n === 1 ? {} : null, n === many ? {} : null]); }
};

const build = (fine) => {
  const metre = METRE, F = forge({ metre, dice: sameDice(47), fine }), up = Math.PI / 2; for (let n = 0; n < HOOPS; n += 1) hoop(F, n, metre, fine);
  const flank = (n, O, S) => { const L = no(S), D = no(O), band = n % 5 === 0; return [TRENCH, { size: 200, what: { panes: 0.5 } }, { ...TRENCH, out: O }, { ...TRENCH, out: S }, { ...TRENCH, out: D }, band ? { size: 200, is: IS.blue, what: { panes: 0.5 } } : PALE, { size: 230, is: IS.blue, what: { machines: 0.2, panes: 0.3 } }, band ? { size: 200, is: IS.blue, what: { panes: 0.5 } } : PALE, { ...TRENCH, out: D }, { ...TRENCH, out: L }, { ...TRENCH, out: O }, { size: 200, what: { panes: 0.5 } }]; };
  // The keel, thick at the foot; two lighter beams low on its sides.
  beam(F, up, 0.03, (t) => 0.1 - 0.045 * t, flank, [-0.06, 1.03]); for (const s of [-1, 1]) beam(F, up + s * 2.2, 0.03, () => 0.03, (n, O, S) => { const all = flank(n, O, S); all[5] = all[7] = { size: 190, what: { panes: 0.4 } }; return all; }, [-0.03, 1.02]);
  // Saddles where they hold a hoop, conduits along the keel, and what stands on its back: guns, masts, the bridge half way and the reactors at its foot.
  for (let n = 0; n < HOOPS; n += 1) { const t = n / (HOOPS - 1), G = frameAt(t); for (const [a, w, l] of [[up, 0.12 - 0.04 * t, 0.07], [up + 2.2, 0.05, 0.05], [up - 2.2, 0.05, 0.05]]) F.block(F.frame(put(G, Math.cos(a) * (wideAt(t) + 0.012), Math.sin(a) * (wideAt(t) + 0.012)), G.Z, to(G, a)), 0, 0, (l * 1.4) / metre, w / metre, 0, 0.05 / metre, { cut: 14, is: IS.works, dim: 1.25 }); }
  for (const s of [-1, 1]) F.pipe(Array.from({ length: 25 }, (_, n) => { const t = -0.04 + (n / 24) * 1.05, k = 0.1 - 0.045 * t; return put(frameAt(t), s * (0.82 * k + 0.004), wideAt(t) + 0.03 + 0.675 * k); }), 11, { is: IS.fire, many: 9 });
  const back = (t, x = 0) => { const G = frameAt(t); return F.frame(put(G, x, wideAt(t) + 0.03 + 1.5 * (0.1 - 0.045 * t) + 0.003), G.Z, G.Y); };
  for (let n = 0; n < 14; n += 1) { const t = 0.12 + (n / 13) * 0.88; if (Math.abs(t - 0.42) > 0.08) { F.gun(back(t, (n % 2 ? 1 : -1) * 0.02), F.between(26, 44)); if (n % 3 === 0) F.mast(back(t + 0.02, 0), F.between(110, 220)); } }
  { const B = back(0.42); F.block(B, 0, 0, 420, 170, -6, 60, { cut: 20, is: IS.blue }); F.block(B, -30, 0, 290, 130, 60, 130, { cut: 14, is: IS.city }); F.windows(F.frame(F.on(B, 0, 66, 96), B.X, B.Y), -30, 0, 200, 9, 4); F.block(B, -40, 0, 250, 190, 130, 146, { cut: 3, under: true, is: IS.works }); F.block(B, -50, 0, 170, 100, 146, 210, { cut: 12, is: IS.city }); F.block(B, -60, 0, 130, 130, 210, 222, { cut: 3, under: true, is: IS.works }); F.block(B, -60, 0, 80, 66, 222, 270, { cut: 8, is: IS.city }); F.mast(F.at(B, -60, 0, 268), 330); F.mast(F.at(B, 110, 50, 58), 190); F.mast(F.at(B, -150, -50, 58), 150); }
  for (const s of [-1, 1]) for (const [t, k] of [[0.0, 74], [0.06, 62]]) { const G = frameAt(t); F.turned(put(G, s * 0.07, wideAt(t) + 0.03 + 0.15, -0.05), G.Z, [[-40, k * 0.5, IS.works], [-24, k * 0.9, IS.works], [0, k, IS.plate], [90, k, IS.works], [92, k * 1.1, IS.bright], [120, k * 1.1, IS.fire], [130, k * 1.1, IS.bright], [150, k, IS.plate], [240, k, IS.works], [260, k * 0.7, IS.works], [270, 1]], { many: fine ? 22 : 12 }); }
  // At its foot a wide mouth in three steps, that leads the fire in; at the muzzle a heavy collar.
  const collar = (G, r, rows) => { const many = 24; for (let k = 0; k < many; k += 1) { const c = (m) => { const a = (m / many) * TURN; return rows.map(([q, z]) => put(G, Math.cos(a) * (r + q), Math.sin(a) * (r + q), z)); }, inner = no(to(G, ((k + 0.5) / many) * TURN)); F.loft([c(k), c(k + 1)], [k % 3 ? { size: 200, is: IS.blue } : PALE, { size: 150, is: IS.steel, city: 0, what: CALM, out: rows[1][1] < 0 ? no(G.Z) : G.Z }, { ...TRENCH, out: inner }, null], [null, null]); } };
  { const G = frameAt(0), r = wideAt(0); collar(G, r, [[0.05, -0.04], [0.055, -0.1], [0.012, -0.1], [0, -0.04]]); collar(G, r, [[0.075, -0.09], [0.085, -0.15], [0.04, -0.15], [0.02, -0.09]]); collar(G, r, [[0.1, -0.14], [0.115, -0.2], [0.075, -0.2], [0.05, -0.14]]); }
  collar(frameAt(1), wideAt(1), [[0.05, 0.05], [0.03, 0.13], [0.005, 0.13], [0, 0.05]]);
  return F.done();
};
export const flareShape = (fine) => { if (!made.has(fine)) made.set(fine, build(fine)); return made.get(fine); };
