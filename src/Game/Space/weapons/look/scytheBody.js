/*! Open Historia — the Scythe's own body, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A curved blade 210 km long out of one heavy hull. It flies along x and cuts with its lower edge. All of it is shape (forge.js, large.js). In km, y up; one of its own lengths is 105 of them.
import { IS, way } from "../../made/ships/forge.js";
import { nozzle } from "./nozzle.js";
import { built, CALM, PALE, TRENCH } from "./large.js";

const M = 0.016, LONG = 105, HIGH = -62, R = 104, HORNS = [-0.62, 1.42], STEPS = 40;
// How deep the blade is at an angle from its lowest point (0): broad where it leaves the hull, and a point in front.
const deep = (a) => { const t = (a - HORNS[0]) / (HORNS[1] - HORNS[0]); return 40 * Math.pow(Math.max(0, 1 - t ** 1.7), 0.8) * (0.9 + 0.1 * Math.cos(t * 9)); };
const at = (a, r, z) => [Math.sin(a) * r, -Math.cos(a) * r, z];
const crescent = (F, dice, near) => {
  const cut = (a) => { const d = deep(a) + 0.05, w = d * 0.135; return [[R, 0], [R - d * 0.1, w * 0.3], [R - d * 0.36, w * 0.72], [R - d * 0.37, w * 0.5], [R - d * 0.47, w * 0.56], [R - d * 0.48, w * 0.86], [R - d * 0.74, w], [R - d * 0.93, w * 0.86], [R - d, w * 0.5], [R - d, -w * 0.5], [R - d * 0.93, -w * 0.86], [R - d * 0.74, -w], [R - d * 0.48, -w * 0.86], [R - d * 0.47, -w * 0.56], [R - d * 0.37, -w * 0.5], [R - d * 0.36, -w * 0.72], [R - d * 0.1, -w * 0.3]].map(([r, z]) => at(a, r, z)); };
  const edge = { size: 200, is: IS.steel, city: 0, gap: 3, high: [3, 5], what: CALM }, blade = { ...PALE, size: 1200 }, armour = { size: 330, what: { panes: 0.26, machines: 0.1 } }, side = [edge, blade, { ...TRENCH }, { ...TRENCH }, { ...TRENCH }, armour, { size: 300, is: IS.blue, what: { panes: 0.3 } }, { size: 200, what: { panes: 0.6 } }];
  for (let n = 1; n <= STEPS; n += 1) { const a = HORNS[0] + ((HORNS[1] - HORNS[0]) * (n - 1)) / STEPS, b = HORNS[0] + ((HORNS[1] - HORNS[0]) * n) / STEPS, m = (a + b) / 2, inn = at(m, -1, 0), small = deep(m) < 9 ? { size: 150 } : {}, groove = (k) => (k === 2 ? { out: inn } : k === 4 ? { out: inn.map((v) => -v) } : {}); F.loft([cut(a), cut(b)], [...side.map((one, k) => ({ ...one, ...small, ...groove(k), ...(k === 3 ? { out: [0, 0, 1] } : {}) })), { size: 220, is: IS.works, what: { machines: 0.5, panes: 0.2 } }, ...[...side].reverse().map((one, k) => ({ ...one, ...small, ...(k === 3 ? { out: inn.map((v) => -v) } : k === 5 ? { out: inn } : k === 4 ? { out: [0, 0, -1] } : {}) }))], [null, null]);
    const d = deep(m), w = d * 0.135; if (d < 4) continue;
    // Ribs that hold the pale edge, a conduit in the groove, and things along its inner side.
    for (const s of [-1, 1]) { const G = F.frame(at(m, R - d * 0.42, w * 0.53 * s), at(m + Math.PI / 2, 1, 0), [0, 0, s]); F.block(G, 0, 0, 70, (d * 0.12) / M, 0, (w * 0.3) / M, { is: IS.works, dim: 1.2 }); F.pipe([at(a, R - deep(a) * 0.42, (deep(a) * 0.135 * 0.6) * s), at(b, R - deep(b) * 0.42, (deep(b) * 0.135 * 0.6) * s)], 30, { is: IS.fire, many: 8 }); }
    if (n % 4 === 0 && d > 12) { const G = F.frame(at(m, R - d, 0), at(m + Math.PI / 2, 1, 0), at(m, -1, 0)); if (n % 2) F.mast(G, 520 * (d / 38)); else if (near) F.gun(G, 120, { long: 2.8 }); }
  }
  // Two orange bands on each cheek.
  for (const s of [-1, 1]) for (const a of [0.5, 0.53]) { const d = deep(a), w = d * 0.135; F.quad(...[[a, 0.5, 0.875], [a + 0.02, 0.5, 0.875], [a + 0.02, 0.73, 1.0], [a, 0.73, 1.0]].map(([b, t, z]) => at(b, R - d * t, s * (w * z + 0.42))), { is: IS.red, luck: 0.6, out: [0, 0, s] }); }
};
// The hull that carries it: a long block, stepped, with its engines behind and a slot out of which the blade comes.
const carrier = (F, dice, fine) => {
  const a = HORNS[0], X = [Math.cos(-a), 0, 0], fore = way.unit([Math.cos(a), Math.sin(a), 0]), up = way.unit([-Math.sin(a), Math.cos(a), 0]), root = at(a, R - 21, 0), P = (x, y, z) => way.add(way.add(way.add(root, fore, x), up, y), [0, 0, 1], z);
  const ring = (x, k, w) => [[-22, 0.5], [-13, 0.95], [-4, 1], [-4, 0.8], [2, 0.8], [2, 1], [13, 0.86], [21, 0.42], [21, -0.42], [13, -0.86], [2, -1], [2, -0.8], [-4, -0.8], [-4, -1], [-13, -0.95], [-22, -0.5]].map(([y, z]) => P(x, y * k, z * w)), lengths = [[34, 0.3, 4.6], [16, 0.72, 7.4], [2, 0.96, 10], [-22, 1.06, 12], [-48, 1.0, 12], [-52, 0.88, 11], [-66, 0.84, 10.4], [-70, 0.66, 8.4]];
  const plate = { size: 300, what: { panes: 0.24, machines: 0.12 } }, blue = { size: 330, is: IS.blue, what: { panes: 0.3 } }, T = (out) => ({ ...TRENCH, out }), u = up, d = up.map((v) => -v);
  F.loft(lengths.map(([x, k, w]) => ring(x, k, w)), [blue, plate, T(u), T([0, 0, 1]), T(d), PALE, blue, { size: 220, what: { machines: 0.4, panes: 0.2 } }, blue, PALE, T(d), T([0, 0, -1]), T(u), plate, blue, { size: 260, is: IS.works, what: { machines: 0.4 } }], [{ size: 160, is: IS.works, what: { machines: 0.4 } }, { size: 170, is: IS.works, what: { machines: 0.4 } }]);
  for (const [y, z, k] of [[12, -4.4, 210], [12, 4.4, 210], [-10, -4.6, 250], [-10, 4.6, 250], [1, 0, 270]]) nozzle(F, P(-70.5, y * 0.8, z * 0.86), fore.map((v) => -v), k, fine);
  // Along its back: two long decks, guns, and masts laid back.
  for (const [x0, x1, y0, y1, z] of [[-50, -4, 21, 26, 3.4], [-40, -16, 26, 30, 2.4]]) { const A = [P(x0, y0, -z), P(x1, y0, -z), P(x1, y0, z), P(x0, y0, z)], B = [P(x0 + 2, y1, -z * 0.8), P(x1 - 4, y1, -z * 0.8), P(x1 - 4, y1, z * 0.8), P(x0 + 2, y1, z * 0.8)]; for (let k = 0; k < 4; k += 1) F.clad(A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k], { away: P((x0 + x1) / 2, (y0 + y1) / 2, 0), size: 170, what: { panes: 0.7 } }); F.clad(...B, { out: up, size: 150, what: { machines: 0.4 } }); }
  if (fine) for (let x = -46; x < -4; x += 8) for (const z of [-4, 4]) F.gun(F.frame(P(x, 22.4, z), fore, up), 60, { long: 2.8 }); for (const [x, l] of [[-37, 420], [-30, 300], [-22, 360]]) F.mast(F.frame(P(x, 29.8, 0), fore, way.unit(way.add(up, fore, -0.5))), l);
  for (const s of [-1, 1]) for (const x of [-1, 0.6]) F.block(F.frame(P(x - 32, 8, s * 11.1), fore, way.unit(way.add([0, 0, s], up, 0.1))), 0, 0, 46, 620, -30, 40, { is: IS.red, cut: 2 });
};
/** The round its edge lies on, in its own lengths: how large, and how high its middle is; from where to where, from its lowest point. */
export const EDGE = Object.freeze({ r: R / LONG, y: -HIGH / LONG, from: HORNS[0], to: HORNS[1] });
export const scytheShape = built({ metre: M, coarse: [1.2, 1.2], seed: 88, long: LONG, middle: [0, HIGH, 0] }, (start, dice, fine) => { const F = start(); crescent(F, dice, fine); carrier(F, dice, fine); return F.done(); });
