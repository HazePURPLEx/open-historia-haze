/*! Open Historia — the Sunderer's own hull, built plate by plate © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its outline is measured from a found ship, the Dreadnought Warship of the Void (Meshy community, CC0): two halves of a bow with a needle at the end, a blunt stern with four engines, two gun pods at its sides
// and a third on top. Nothing of that model is used: every plate, trench, window and gun here is shape (forge.js). In its own frame the bow points to -x, y is up, z across; it is 4.35 long, which is 7 km.
import * as THREE from "three";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { forge, IS, way } from "./forge.js";

export const HULL_LONG = 4.35;
const METRE = HULL_LONG / 7000, UP = [0, 1, 0], DOWN = [0, -1, 0], AHEAD = [-1, 0, 0], made = new Map();
const steps = (rows, x) => { let n = 1; while (n < rows.length - 1 && rows[n][0] < x) n += 1; const [a, p] = rows[n - 1], [b, q] = rows[n], t = Math.min(1, Math.max(0, (x - a) / (b - a))); return p + (q - p) * t; };
// The bow, by how far along it is: half as wide, its bottom, its top, its widest edge.
const WIDE = [[-2.0, 0.07], [-1.8, 0.18], [-1.4, 0.28], [-1.0, 0.39], [-0.8, 0.43], [0.1, 0.43]], LOW = [[-2.0, -0.41], [-1.4, -0.45], [-0.8, -0.48], [0.1, -0.49]], HIGH = [[-2.0, -0.26], [-1.8, -0.17], [-1.4, -0.03], [-1.0, 0.02], [-0.6, 0.05], [-0.4, 0.09], [0.1, 0.1]], EDGE = [[-2.0, -0.345], [-1.4, -0.25], [-1.0, -0.18], [-0.6, -0.13], [0.1, -0.11]];

// One half of it. `s`: -1 or 1, the side it lies on.
const bow = (s, fine) => {
  const F = forge({ metre: METRE, dice: sameDice(s > 0 ? 311 : 97), fine }), at = (x) => ({ w: steps(WIDE, x), low: steps(LOW, x), high: steps(HIGH, x), edge: steps(EDGE, x) });
  const ring = (x) => { const { w, low, high, edge } = at(x), k = Math.min(1, w / 0.2); return [[0, low], [0.6 * w, low], [0.96 * w, edge - 0.05 * k], [0.76 * w, edge - 0.045 * k], [0.76 * w, edge + 0.032 * k], [w, edge + 0.034 * k], [w, edge + 0.062 * k], [0.46 * w, edge + (high - edge) * 0.84], [0.4 * w, high], [0, high]].map(([z, y]) => [x, y, z * s]); };
  const xs = fine ? [-2.0, -1.8, -1.6, -1.4, -1.2, -1.0, -0.8, -0.6, -0.4, -0.15, 0.1] : [-2.0, -1.8, -1.4, -1.0, -0.8, -0.4, 0.1], rings = xs.map(ring), trench = { size: 80, long: 2.2, gap: 5, high: [3, 30], is: IS.works, bare: 0.1, dim: 0.8, what: { panes: 0.12, vents: 0.1, machines: 0.34, layers: 0.1 } };
  F.loft(rings, [{ size: 430, what: { machines: 0.08 } }, { size: 460, is: IS.blue, city: 0.4, what: { panes: 0.3, layers: 0.3 } }, { ...trench, out: UP }, { ...trench, out: [0, 0, s] }, { ...trench, out: DOWN }, { size: 260, high: [4, 8], what: { panes: 0.62, machines: 0, vents: 0.03 } }, { size: 520, gap: 8, is: IS.blue, city: 0.24, what: { panes: 0.2, layers: 0.34 } }, { size: 120, what: { panes: 0.4 } }, { size: 190, what: { machines: 0.24, vents: 0.1 } }, null], [{ size: 60 }, { size: 150, is: IS.works }]);
  // The needle at its end.
  const tip = (x, k) => { const { low, high } = at(-2.0), m = -0.345; return [[x, m + (low - m) * k, 0], [x, m + (low - m) * k, 0.045 * k * s], [x, m, 0.07 * k * s], [x, m + (high - m) * k, 0.03 * k * s], [x, m + (high - m) * k, 0]]; }; F.loft([tip(-2.2, 0.02), tip(-2.09, 0.36), tip(-2.0, 0.8)], [{ size: 90 }, { size: 90 }, { size: 90 }, { size: 90 }, { size: 90, out: [0, 0, -s] }], [null, null]);
  // Under it a second, longer blade of a bow, with a dark slot between the two.
  const under = (x, k, drop) => { const { w, low } = at(x), y = low - 0.012 - 0.01 * k; return [[x, y - drop * k, 0], [x, y - drop * k, 0.24 * w * k * s], [x, y - 0.012 * k, 0.8 * w * k * s], [x, y, 0.8 * w * k * s], [x, y, 0]]; }; F.loft([[[-2.24, -0.43, 0], [-2.24, -0.43, 0.001 * s], [-2.24, -0.428, 0.002 * s], [-2.24, -0.427, 0.001 * s], [-2.24, -0.427, 0]], under(-2.0, 0.6, 0.05), under(-1.6, 0.9, 0.055), under(-1.1, 1, 0.06), under(-0.72, 0.9, 0.05), under(-0.5, 0.6, 0.03)], [{ size: 300, is: IS.blue }, { size: 360, is: IS.blue, city: 0.4 }, { size: 120 }, { size: 140, is: IS.works }, { size: 140, out: [0, 0, -s] }], [null, { size: 80 }]);
  for (let x = -1.9; x < -0.55; x += 0.085) { const { w, low } = at(x); F.block(F.frame([x, low - 0.024, 0.5 * w * s], [1, 0, 0], UP), 0, 0, F.between(18, 60), (w * 0.4) / METRE, 0, 60, { is: IS.works }); }
  // Beams across the trench, and pipes along it.
  for (let x = -1.72; x < 0.05; x += 0.115) { const { w, edge } = at(x), G = F.frame([x, edge - 0.007, 0.8 * w * s], [1, 0, 0], [0, 0, s]); F.block(G, 0, 0, F.between(20, 34), 118, 0, (0.13 * w) / METRE, { dim: 1.1 }); }
  for (const [y, r] of [[-0.03, 7], [-0.012, 4.5], [0.014, 6]]) F.pipe(xs.slice(1).map((x) => { const { w, edge } = at(x); return [x, edge + y, 0.83 * w * s]; }), r, { dim: 0.9 });
  // Its ridge: two decks, one on the other, with rows of windows in their sides, and guns on them.
  const deck = (from, to, z0, z1, up, tall, own) => { const cut = (x, y0, y1, slope) => { const { w } = at(x), y = steps(HIGH, x); return [[x, y + y0, z0 * w * s], [x, y + y0, z1 * w * s], [x, y + y1, (z1 * w - slope) * s], [x, y + y1, (z0 * w + 0.004) * s]]; }, long = to - from, all = [0, 0.05, 0.5, 1].map((t) => cut(from + long * t, up, up + tall * (t ? 1 : 0.35), 0.012)); F.loft(all, [null, { size: 130, high: [3, 7], what: { panes: 0.7, vents: 0.08, machines: 0 } }, { size: 170, what: { machines: 0.28, panes: 0.1 }, ...own }, { size: 130, what: { panes: 0.4 } }], [{ size: 80, what: { panes: 0.6 } }, { size: 80 }]); };
  deck(-1.32, -0.82, 0.06, 0.36, 0, 0.028); deck(-0.74, 0.08, 0.05, 0.38, 0, 0.034); deck(-0.56, -0.02, 0.1, 0.3, 0.034, 0.03);
  const guns = (x, z, k, lift, own) => F.gun(F.frame([x, steps(HIGH, x) + lift, z * s], AHEAD, UP), k, own); guns(-1.2, 0.07, 66, 0.03, { long: 2.9 }); guns(-0.66, 0.09, 78, 0.036, { barrels: 3, long: 2.8 });
  for (const [from, to, z, lift] of [[-1.72, -1.36, 0.03, 0.002], [-1.06, -0.86, 0.045, 0.03], [-1.06, -0.86, 0.085, 0.03], [-0.5, -0.06, 0.06, 0.066], [-0.5, -0.06, 0.105, 0.066], [-0.72, 0.04, 0.142, 0.036]]) for (let x = from; x < to; x += 0.046) guns(x, z, F.between(14, 20), lift);
  // And on the slope of its armour: one great pair on each side, and rows of small ones.
  const slope = (x, t) => { const r = ring(x), a = r[6], b = r[7], c = ring(x + 0.05)[6], n = way.unit(way.cross(way.less(b, a), way.less(c, a))), up = n[1] < 0 ? n.map((v) => -v) : n; return F.frame(way.add(way.mix(a, b, t), up, 9 * METRE), AHEAD, up); };
  { const G = slope(-0.72, 0.42); F.block(G, 0, 0, 250, 200, -4, 14, { cut: 9, is: IS.blue }); F.gun(F.at(G, 0, 0, 14), 88, { long: 2.9 }); }
  for (const t of [0.12, 0.86]) for (let x = -1.7; x < 0.02; x += 0.072) { const G = slope(x, t); F.block(G, 0, 0, 34, 30, -8, 4, { cut: 3 }); F.gun(F.at(G, 0, 0, 4), F.between(13, 18)); }
  for (const x of [-1.6, -0.86, -0.2]) F.mast(F.frame([x, steps(HIGH, x) + (x > -0.8 ? 0.06 : 0.025), 0.03 * s], AHEAD, UP), x < -1 ? 70 : 120);
  // Blades: along its ridge, and swept back off its widest edge. Tanks and drums lie in the notch behind them.
  for (const [x, l, h] of [[-1.42, 130, 62], [-0.78, 190, 96], [0.0, 230, 130]]) F.blade(F.frame([x, steps(HIGH, x) + (x > -0.6 ? 0.062 : 0.02), 0.2 * at(x).w * s], AHEAD, UP), l, h);
  for (const [x, l, h] of [[-1.16, 210, 70], [-0.9, 260, 100], [-0.58, 300, 130], [-0.2, 330, 170]]) { const { w, edge } = at(x); F.blade(F.frame([x, edge + 0.048, (w - 0.004) * s], AHEAD, way.unit([0, 0.1, s])), l, h, l * 0.07); }
  for (const [x, y, l, k] of [[-0.52, 0.0, 260, 40], [-0.33, 0.012, 220, 46], [-0.14, 0.02, 280, 42], [-0.42, -0.075, 300, 34], [-0.18, -0.08, 340, 38]]) { const { w, edge } = at(x); F.turned([x, edge + y + 0.0, (w + 0.006) * s], [1, 0, 0], [[0, k * 0.5, IS.works], [8, k, IS.plate], [l * 0.3, k, IS.works], [l * 0.31, k * 1.12, IS.works], [l * 0.36, k * 1.12, IS.bright], [l * 0.37, k, IS.plate], [l * 0.64, k, IS.works], [l * 0.65, k * 1.12, IS.works], [l * 0.7, k * 1.12, IS.bright], [l * 0.71, k, IS.plate], [l - 8, k, IS.works], [l, k * 0.5, IS.works], [l, 1]], { many: 16 }); }
  // Dull red light in bays along the ridge.
  for (let x = -1.25; x < 0.05; x += 0.105) if (Math.abs(x + 0.68) > 0.09) { const G = F.frame([x, steps(HIGH, x) + 0.012, 0.4 * at(x).w * s + 0.0045 * s], [1, 0, 0], way.unit([0, 0.35, s])); F.louvres(G, 0, 0, 92, 20, 8, { is: IS.ember }); }
  // Inside, where it opens: a wall set back between ribs, decks across it with lit bays behind their edges, tanks and pipes, and the conduits that feed the beam.
  const IN = 0.052, wall = (x) => { const { w, low, high } = at(x), d = Math.min(IN, w * 0.42); return { d, low: low + 0.012, high: high - 0.012 }; }, inward = [0, 0, -s], bays = fine ? 18 : 9;
  for (let n = 0; n < bays; n += 1) {
    const x0 = -1.98 + (n / bays) * 2.06, x1 = -1.98 + ((n + 1) / bays) * 2.06, a = wall(x0), b = wall(x1), levels = Math.max(2, Math.round((a.high - a.low) / 0.085)), y = (one, t) => one.low + (one.high - one.low) * t; F.quad([x0, a.low, 0], [x1, b.low, 0], [x1, b.low, b.d * s], [x0, a.low, a.d * s], { is: IS.works, dim: 0.5, out: UP }); F.quad([x0, a.high, 0], [x1, b.high, 0], [x1, b.high, b.d * s], [x0, a.high, a.d * s], { is: IS.works, dim: 0.5, out: DOWN });
    // The rim, up to the armour.
    F.clad([x0, a.high, 0], [x1, b.high, 0], [x1, b.high + 0.012, 0], [x0, a.high + 0.012, 0], { size: 170, high: [2, 5], away: [x0, 0, s], what: { panes: 0, vents: 0, machines: 0, layers: 0 } }); F.clad([x0, a.low - 0.012, 0], [x1, b.low - 0.012, 0], [x1, b.low, 0], [x0, a.low, 0], { size: 170, high: [2, 5], away: [x0, 0, s], what: { panes: 0, vents: 0, machines: 0, layers: 0 } });
    for (let l = 0; l < levels; l += 1) {
      const t0 = l / levels, t1 = (l + 1) / levels, p = [[x0, y(a, t0), a.d * s], [x1, y(b, t0), b.d * s], [x1, y(b, t1), b.d * s], [x0, y(a, t1), a.d * s]], lit = (n * 5 + l * 3) % 4 !== 0;
      F.clad(...p, { size: 66, gap: 4, high: [2, 16], is: IS.works, away: [x0, 0, s], dim: 1.05, what: lit ? { panes: 0.5, vents: 0.08, machines: 0.24, layers: 0.1 } : { panes: 0, vents: 0.25, machines: 0.5, layers: 0.1 } });
      // (Its floor: a slab that stands out as far as the ribs, with a rail along its edge.)
      if (l) { const G = F.frame([(x0 + x1) / 2, (y(a, t0) + y(b, t0)) / 2, ((a.d + b.d) / 2) * s], way.less(p[1], p[0]), inward), long = (x1 - x0) / METRE, deep = ((a.d + b.d) / 2) / METRE; F.block(G, 0, 0, long, 9, 0, deep * 0.72, { cut: [0, 0, 1.5, 1.5], dim: 1.15 }); F.pipe([F.on(G, -long / 2, 10, deep * 0.68), F.on(G, long / 2, 10, deep * 0.68)], 1.4, { dim: 1.3, many: 5 }); if (fine) for (let m = 0; m < 5; m += 1) F.block(G, long * F.between(-0.45, 0.45), 11, F.between(8, 26), F.between(8, 18), 0, deep * F.between(0.2, 0.6), { is: IS.works, dim: F.between(0.8, 1.3) }); }
    }
    // A rib: a deep web with a broad edge, and a strut leaning on it.
    const tall = (a.high - a.low) / METRE, R = F.frame([x0, (a.high + a.low) / 2, a.d * s], [1, 0, 0], inward), deep = a.d / METRE; F.block(R, 0, 0, 12, tall, 0, deep - 8, { cut: 0, dim: 0.9 }); F.block(R, 0, 0, 30, tall, deep - 9, deep - 1, { cut: [3, 3, 0, 0], is: IS.plate, dim: 1.1 }); for (let m = 0; m < levels; m += 1) F.block(R, 0, (-0.5 + (m + 0.5) / levels) * tall, 44, 16, deep - 12, deep + 2, { is: IS.works, dim: 1.2 });
  }
  // The conduits: three heavy ones along the whole length, bright where they are bare, with collars that hold them.
  for (const [t, r] of [[0.27, 11], [0.5, 17], [0.73, 11]]) {
    const line = Array.from({ length: 25 }, (_, n) => { const x = -1.86 + (n / 24) * 1.92, { d, low, high } = wall(x), k = Math.min(1, d / IN); return { p: [x, low + (high - low) * t, d * 0.4 * s], r: r * (0.45 + 0.55 * k) }; });
    for (let n = 1; n < line.length; n += 1) { const { p, r: q } = line[n - 1], along = way.less(line[n].p, p), l = way.size(along) / METRE; F.turned(p, along, [[0, q * 1.7, IS.works], [l * 0.05, q * 1.7, IS.works], [l * 0.08, q * 1.35, IS.bright], [l * 0.3, q * 1.35, IS.works], [l * 0.33, q, IS.fire], [l * 0.92, q, IS.works], [l, q * 1.7]], { many: 10, dim: 1.1 }); }
  }
  return F.done();
};

// The stern, with everything on it.
const stern = (fine) => {
  const F = forge({ metre: METRE, dice: sameDice(53), fine }), trench = { size: 104, long: 2, gap: 5, high: [4, 34], is: IS.works, bare: 0.08, dim: 0.85, what: { panes: 0.14, vents: 0.1, machines: 0.34, layers: 0.1 } }, plates = { size: 400, gap: 8 };
  // Rounds of its hull, the right half from the keel up, then the left one down.
  const round = (x, half) => [...half.map(([z, y]) => [x, y, z]), ...[...half].reverse().map(([z, y]) => [x, y, -z])];
  const sides = (one) => { const all = [...one, { size: 190, what: { machines: 0.3 } }, ...[...one].reverse(), plates]; return all; };
  const body = [[0.12, 0.40, -0.47, 0.08, 0.30], [0.3, 0.40, -0.48, 0.09, 0.32], [0.62, 0.38, -0.47, 0.11, 0.33], [1.0, 0.40, -0.44, 0.15, 0.32], [1.45, 0.41, -0.36, 0.17, 0.26], [1.8, 0.36, -0.24, 0.16, 0.16]].map(([x, w, low, high, keel]) => round(x, [[keel, low], [w * 0.98, -0.17 + (low + 0.47) * 0.4], [w * 0.86, -0.15], [w * 0.86, -0.08], [w, -0.07], [w * 0.97, 0.02], [w * 0.62, high]]));
  F.loft(body, sides([{ size: 440, gap: 8, what: { panes: 0.3 } }, { ...trench, out: UP }, trench, { ...trench, out: DOWN }, { size: 220, what: { panes: 0.5 } }, { size: 330, is: IS.blue, what: { panes: 0.2, machines: 0.2 } }]), [null, { size: 90, is: IS.works, high: [6, 40], what: { machines: 0.4 } }]);
  for (const s of [-1, 1]) { for (let x = 0.18; x < 1.75; x += 0.1) F.block(F.frame([x, -0.115, 0.345 * s], [1, 0, 0], [0, 0, s]), 0, 0, F.between(18, 36), 112, 0, 62, { dim: 1.1 }); for (const y of [-0.135, -0.095]) F.pipe([[0.12, y, 0.375 * s], [1.0, y, 0.375 * s], [1.75, y, 0.34 * s]], 6); }
  // What the beam comes out of, between the halves of the bow: rings in one another, with coils round them.
  const eye = [0.13, -0.24, 0]; F.clad([0.12, -0.47, -0.3], [0.12, -0.47, 0.3], [0.12, 0.08, 0.3], [0.12, 0.08, -0.3], { size: 210, high: [6, 34], away: [1, 0, 0], what: { machines: 0.4, panes: 0.2, vents: 0.14 } });
  F.turned(eye, AHEAD, [[0, 350, IS.plate], [46, 350, IS.plate], [56, 338, IS.plate], [56, 300, IS.works], [20, 296, IS.fire], [20, 280, IS.works], [74, 276, IS.plate], [84, 264, IS.plate], [84, 226, IS.works], [30, 222, IS.fire], [30, 196, IS.bright], [70, 190, IS.bright], [70, 170, IS.works], [-60, 120, IS.fire], [-60, 1]], { many: 48 });
  for (let n = 0; n < 24; n += 1) { const a = (n / 24) * Math.PI * 2, out = [0, Math.sin(a), Math.cos(a)], G = F.frame(way.add(way.add(eye, out, 318 * METRE), AHEAD, 50 * METRE), out, AHEAD); F.block(G, 0, 0, 52, n % 3 ? 40 : 62, 0, n % 3 ? 26 : 44, { is: n % 3 ? IS.works : IS.plate, dim: 1.15 }); F.block(F.at(G, -72, 0, 24), 0, 0, 40, 26, 0, 20, { is: IS.bright }); }
  // Decks on its back, up to the bridge.
  const pile = (x0, x1, w0, w1, y0, y1, own = {}, front = 0.05) => { const cut = (x, w, top, k = 1) => [[x, y0, -w], [x, y0, w], [x, y0 + (top - y0) * 0.55, w * 1.0], [x, top, w * 0.84 * k], [x, top, -w * 0.84 * k], [x, y0 + (top - y0) * 0.55, -w]]; F.loft([cut(x0, w0 * 0.86, y0 + (y1 - y0) * 0.5), cut(x0 + front, w0, y1), cut((x0 + x1) / 2, (w0 + w1) / 2, y1), cut(x1 - 0.04, w1, y1), cut(x1, w1 * 0.9, y0 + (y1 - y0) * 0.6)], [null, { size: 210, long: 1.6, high: [3, 8], what: { panes: 0.66 } }, { size: 240, what: { panes: 0.24 } }, { size: 300, what: { machines: 0.3 }, ...own }, { size: 240, what: { panes: 0.24 } }, { size: 210, long: 1.6, high: [3, 8], what: { panes: 0.66 } }], [{ size: 100, what: { panes: 0.6 } }, { size: 100, what: { panes: 0.3, vents: 0.3 } }]); };
  pile(0.16, 0.62, 0.2, 0.28, 0.085, 0.135); pile(0.34, 0.8, 0.13, 0.22, 0.13, 0.19); pile(0.72, 1.78, 0.34, 0.36, 0.13, 0.215); pile(0.82, 1.7, 0.2, 0.27, 0.21, 0.27); pile(0.95, 1.55, 0.12, 0.14, 0.26, 0.36);
  for (const s of [-1, 1]) for (const [from, to, y, z] of [[0.24, 0.32, 0.137, 0.12], [0.22, 0.6, 0.138, 0.17], [0.42, 0.74, 0.192, 0.09], [0.84, 1.7, 0.217, 0.28], [0.84, 1.7, 0.217, 0.25], [0.2, 0.6, 0.1, 0.29]]) for (let x = from; x < to; x += 0.05) F.gun(F.frame([x, y, z * s], AHEAD, UP), F.between(14, 20));
  F.gun(F.frame([0.52, 0.192, 0], AHEAD, UP), 92, { barrels: 3, long: 2.9 });
  // A gun pod: a low blade of a house, flat on top, swept back on its outer side, with one great barrel and a glowing mouth beside it. `o`: which side is its outer one. The bridge is one of them.
  const pod = ({ x0, x1, z, y, w, h, barrel, bore, o = 1, sweep = 0.24, spur = 0.3, city = 0.3 }) => {
    const l = x1 - x0, cut = (t, k = 1, top = 1, low = 1) => [[-0.7, -0.5 * low], [0.45, -0.5 * low], [1.0, -0.2], [0.94, -0.02], [0.42, 0.5 * top], [-0.8, 0.5 * top], [-1, 0.3 * top], [-1, -0.24]].map(([a, b]) => [x0 + l * t + Math.max(0, a + 0.3) * (t < 0.4 ? sweep * (1 - t / 0.4) : (t - 0.4) * spur), y + b * h, z + a * w * k * o]), blue = { size: 460, gap: 8, is: IS.blue, city: 0.2 };
    F.loft([cut(0, 0.94, 0.86, 0.9), cut(0.12), cut(0.4), cut(0.68), cut(0.88, 0.8, 0.9, 0.8), cut(1, 0.5, 0.7, 0.6)], [{ size: 260, what: { machines: 0.3 } }, { size: 300, city: 0.5 }, { size: 190, long: 1.8, is: IS.works, what: { panes: 0.6 } }, { ...blue, city: 0.3, what: { panes: 0.2 } }, { ...blue, what: { machines: 0.12, panes: 0.16 } }, { size: 200, what: { panes: 0.5 } }, { size: 260, city, what: { panes: 0.4 } }, { size: 300, what: { panes: 0.3 } }], [null, { size: 160, what: { vents: 0.5 } }]);
    // (The barrel comes out of its inner half, and its whole front is a mouth: a lip, dark walls going in, and fire behind heavy slats.)
    const gz = z - 0.42 * w * o, muzzle = [x0 + 0.03, y - h * 0.02, gz], b = barrel / METRE; F.turned(muzzle, AHEAD, [[0, bore * 2.5, IS.works], [60, bore * 2.5, IS.works], [76, bore * 2.2, IS.bright], [96, bore * 1.75, IS.plate], [b * 0.2, bore * 1.55, IS.works], [b * 0.22, bore * 1.25, IS.plate], [b * 0.44, bore * 1.2, IS.works], [b * 0.45, bore * 1.35, IS.works], [b * 0.5, bore * 1.35, IS.bright], [b * 0.52, bore, IS.bright], [b * 0.78, bore * 0.76, IS.works], [b * 0.79, bore * 0.92, IS.works], [b * 0.82, bore * 0.92, IS.bright], [b * 0.84, bore * 0.62, IS.bright], [b, bore * 0.5, IS.works], [b, bore * 0.34, IS.works], [b * 0.9, bore * 0.3, IS.ember], [b * 0.9, 1]], { many: 28 });
    for (let n = 0; n < 10; n += 1) { const a = (n / 10) * Math.PI * 2, out = [0, Math.sin(a), Math.cos(a)]; F.block(F.frame(way.add(way.add(muzzle, out, bore * 1.5 * METRE), AHEAD, b * 0.12 * METRE), AHEAD, out), 0, 0, b * 0.14, bore * 0.5, 0, bore * 0.32, { dim: 1.1 }); }
    const lip = cut(0, 0.94, 0.86, 0.9), middle = lip.reduce((sum, p) => way.add(sum, p, 1 / lip.length), [0, 0, 0]), brim = lip.map((p) => { const q = way.mix(p, middle, 0.11); return [q[0] + (p[0] - q[0]) - 0.008, q[1], q[2]]; }), deep = brim.map((p) => { const q = way.mix(p, middle, 0.1); return [p[0] + 0.075, q[1], q[2]]; });
    for (let n = 0; n < 8; n += 1) { const m = (n + 1) % 8, mid = way.mix(brim[n], brim[m], 0.5), into = way.less(middle, mid); F.quad(lip[n], lip[m], brim[m], brim[n], { is: IS.bright, dim: 0.9, out: AHEAD }); F.clad(brim[n], brim[m], deep[m], deep[n], { size: 80, is: IS.works, high: [3, 12], out: [0, into[1], into[2]], dim: 0.8, what: { panes: 0, machines: 0.2 } }); } for (const k of [[0, 1, 2, 7], [7, 2, 3, 6], [6, 3, 4, 5]]) F.quad(...k.map((n) => deep[n]), { is: IS.ember, out: AHEAD });
    for (let n = 0; n < 9; n += 1) { const v = -0.4 + n * 0.095, reach = 0.8 * (v > -0.02 ? 0.92 - v : v < -0.2 ? 1.36 + v * 1.83 : 0.96), p = [x0 + 0.05, y + v * h, z - 0.8 * w * o], q = [x0 + 0.03 + Math.max(0, reach + 0.3) * sweep, y + v * h, z + reach * w * o]; F.pipe([p, q], 5, { is: IS.works, many: 6, dim: 1.2 }); const run = way.unit(way.less(q, p)), G = F.frame(way.mix(p, q, 0.5), run, way.add([-1, 0.28, 0], run, run[0])); F.block(G, 0, 0, way.size(way.less(q, p)) / METRE, 11, -30, 26, { cut: [0, 0, 3, 3], is: IS.works, dim: 1.05, under: true }); }
    for (const a of [0.05, 0.36, 0.66]) { const p = [x0 + (a + 0.3) * sweep + 0.012, y - h * 0.44, z + a * w * o]; F.block(F.frame(p, UP, AHEAD), (h * (a > 0.5 ? 0.38 : 0.45)) / METRE, 0, (h * (a > 0.5 ? 0.7 : 0.86)) / METRE, 30, -18, 34, { cut: 6, dim: 1.1 }); }
    // (Small red bays down its outer side, spires on its deck, blades off its back and its edge, and small guns.)
    for (let t = 0.3; t < 0.8; t += 0.09) { const p = cut(t), a = way.mix(p[2], p[3], 0.5); F.louvres(F.frame(a, [1, 0, 0], [0, 0.2, o]), 0, 0, 74, 24, 12, { is: IS.ember }); }
    const top = y + h * 0.5; for (const [t, a, tall_] of [[0.26, -0.3, 170], [0.5, 0.05, 290], [0.62, -0.5, 150], [0.72, 0.1, 190]]) F.mast(F.frame([x0 + l * t, top, z + a * w * o], AHEAD, UP), tall_);
    for (const [t, a, long, high] of [[0.86, -0.1, 260, 150], [0.62, 0.32, 200, 90]]) F.blade(F.frame([x0 + l * t, top - 0.012, z + a * w * o], AHEAD, UP), long, high); for (const [t, long, high] of [[0.42, 280, 110], [0.62, 330, 170], [0.82, 380, 240]]) { const p = cut(t, t > 0.7 ? 0.88 : 1); F.blade(F.frame(way.add(p[3], [0, 0, -0.012 * o]), AHEAD, way.unit([0, 0.12, o])), long, high, long * 0.07); }
    for (const a of [-0.62, 0.3]) for (let t = 0.16; t < 0.84; t += 0.075) F.gun(F.frame([x0 + l * t, top + 0.004, z + a * w * o], AHEAD, UP), F.between(13, 18));
    // (The ship's own red: one band across its deck.)
    { const a = cut(0.31), b_ = cut(0.335); F.quad(...[a[4], b_[4], b_[5], a[5]].map((v) => way.add(v, UP, 17.5 * METRE)), { is: IS.red, luck: 0.6, out: UP }); }
  };
  for (const s of [-1, 1]) {
    pod({ x0: 0.6, x1: 1.55, z: 0.68 * s, y: 0.06, w: 0.23, h: 0.21, barrel: 0.66, bore: 34, o: s });
    // The boom behind it, the arms that hold it, and its engine.
    const cut = (x, w, h, y = 0.05) => [[-0.7, -0.5], [0.7, -0.5], [1, -0.1], [0.72, 0.5], [-0.72, 0.5], [-1, -0.1]].map(([a, b]) => [x, y + b * h, (0.68 + a * w) * s]); F.loft([cut(1.32, 0.13, 0.17), cut(1.6, 0.15, 0.19), cut(1.82, 0.15, 0.21)], [trench, { size: 260 }, { size: 280, is: IS.blue, what: { vents: 0.2 } }, { size: 280, what: { machines: 0.4 } }, { size: 280, what: { vents: 0.2 } }, { size: 260 }], [null, null]);
    for (const [x, l] of [[0.86, 0.16], [1.18, 0.2], [1.52, 0.16]]) F.loft([0.34, 0.45, 0.56].map((z) => [[x - l / 2, -0.03, z * s], [x + l / 2, -0.03, z * s], [x + l / 2 - 0.02, 0.085, z * s], [x - l / 2 + 0.02, 0.085, z * s]]), [{ size: 150 }, { size: 200 }, { size: 200, what: { machines: 0.4 } }, { size: 200 }], [null, null]);
    for (const x of [1.6, 1.74]) for (const o of [-1, 1]) F.louvres(F.frame([x, 0.07, (0.68 + o * 0.138) * s], [1, 0, 0], way.unit([0, 0.44, o * s])), 0, 0, 150, 78, 14, { is: IS.ember });
  }
  pod({ x0: 0.74, x1: 1.7, z: 0, y: 0.44, w: 0.22, h: 0.17, barrel: 0.6, bore: 36, o: 1, sweep: 0.12, spur: 0.1, city: 0.6 });
  // Its bridge stands on that one: three storeys of windows, and its spires.
  for (const [x, l, w, y, h] of [[1.2, 0.46, 0.13, 0.522, 0.036], [1.24, 0.32, 0.095, 0.556, 0.034], [1.28, 0.2, 0.065, 0.588, 0.03]]) F.loft([[x - l / 2, 0.75, 0.6], [x - l / 2 + 0.035, 1, 1], [x + l / 2 - 0.03, 1, 1], [x + l / 2, 0.8, 0.5]].map(([px, k, up]) => [[px, y, -w * k], [px, y, w * k], [px, y + h * up, w * k * 0.86], [px, y + h * up, -w * k * 0.86]]), [null, { size: 180, long: 2, city: 0.8, high: [3, 6], what: { panes: 0.6, machines: 0 } }, { size: 170, what: { machines: 0.3 } }, { size: 180, long: 2, city: 0.8, high: [3, 6], what: { panes: 0.6, machines: 0 } }], [{ size: 100, city: 0.9, what: { panes: 0.8 } }, { size: 100 }]);
  for (const [x, z, k] of [[1.3, 0, 330], [1.18, 0.05, 170], [1.2, -0.06, 190], [1.4, 0.05, 150]]) F.mast(F.frame([x, x === 1.3 ? 0.618 : 0.55, z], AHEAD, UP), k);
  // Blades down its back, over the engines and under its keel.
  for (const s of [-1, 1]) for (const [x, y, z, l, h] of [[0.36, 0.11, 0.33, 260, 130], [0.6, 0.1, 0.36, 300, 160], [1.74, 0.2, 0.235, 420, 230], [1.98, 0.17, 0.72, 330, 200], [1.6, 0.205, 0.34, 260, 140]]) F.blade(F.frame([x, y, z * s], AHEAD, way.unit([0, 1, 0.35 * s])), l, h); for (const [x, y, l, h] of [[0.95, -0.52, 420, 170], [1.3, -0.46, 460, 230], [1.62, -0.36, 380, 190]]) for (const s of [-1, 1]) F.blade(F.frame([x, y + 0.02, 0.14 * s], AHEAD, way.unit([0, -1, 0.4 * s])), l, h);
  // An engine: six-sided house, a cut-back rim, and inside it stage after stage down to the fire.
  const engine = (z, y, r, x0, squash = 1) => {
    const six = (x, k) => Array.from({ length: 6 }, (_, n) => { const a = (n / 6) * Math.PI * 2; const up = Math.sin(a), side = Math.cos(a); return [x + (x > 2 ? up * 0.05 : 0), y + up * r * k * squash, z + side * r * k * (up > 0.5 ? 0.86 : up < -0.5 ? 1.12 : 1)]; }), house = { size: 260, what: { panes: 0.12, vents: 0.16, machines: 0.18 } }; F.loft([six(x0, 0.86), six(x0 + 0.08, 0.97), six(1.93, 1)], Array(6).fill(house), [{ size: 90, is: IS.works }, null]); F.loft([six(1.935, 0.95), six(1.96, 0.95)], Array(6).fill({ size: 60, is: IS.works }), [null, null]); F.loft([six(1.96, 1.05), six(2.13, 1.01)], Array(6).fill({ size: 340, gap: 8, is: IS.blue, city: 0.1, high: [6, 12], what: { panes: 0, vents: 0.1, machines: 0.06, layers: 0.4 } }), [null, null]);
    const outer = six(2.13, 1.01), lip = six(2.17, 0.95), brim = six(2.165, 0.84), deep = six(1.98, 0.78); for (let n = 0; n < 6; n += 1) { const m = (n + 1) % 6, mid = way.mix(outer[n], outer[m], 0.5), out = way.less(mid, [2.13, y, z]); F.quad(outer[n], outer[m], lip[m], lip[n], { luck: 0.4, dim: 1.2, out }); F.quad(lip[n], lip[m], brim[m], brim[n], { is: IS.bright, dim: 1.2, out: [1, 0, 0] }); F.clad(brim[n], brim[m], deep[m], deep[n], { size: 190, is: IS.works, high: [3, 14], away: way.add(way.mix(brim[n], deep[m], 0.5), out, 1), dim: 0.9, what: { panes: 0, vents: 0.3, machines: 0.2 } }); }
    const w = (r / METRE) * 0.86 * Math.min(1, squash + 0.08); F.turned([1.98, y, z], [1, 0, 0], [[0, w, IS.works], [30, w * 0.95, IS.works], [34, w * 0.84, IS.bright], [90, w * 0.8, IS.bright], [92, w * 0.72, IS.works], [20, w * 0.66, IS.engine], [14, w * 0.5, IS.works], [70, w * 0.47, IS.bright], [74, w * 0.38, IS.works], [10, w * 0.32, IS.engine], [4, 1]], { many: 36, dim: 1 });
    for (let n = 0; n < 18; n += 1) { const a = (n / 18) * Math.PI * 2, out = [0, Math.sin(a), Math.cos(a)]; F.block(F.frame(way.add([1.98 + 44 * METRE, y, z], out, w * 0.58 * METRE), out, [1, 0, 0]), 0, 0, w * 0.24, 9, -30, 26, { cut: 0, is: IS.works, dim: 1.2 }); }
  };
  for (const s of [-1, 1]) { engine(0.235 * s, 0.01, 0.185, 1.5, 0.95); engine(0.67 * s, 0.05, 0.2, 1.78, 0.72); }
  // Between the engines: two ladders of small louvred bays.
  F.clad([1.86, -0.17, -0.07], [1.86, -0.17, 0.07], [1.86, 0.18, 0.07], [1.86, 0.18, -0.07], { size: 60, is: IS.works, away: [0, 0, 0] }); for (const s of [-1, 1]) for (let n = 0; n < 6; n += 1) { const G = F.frame([1.87, -0.14 + n * 0.056, 0.034 * s], [0, 0, 1], [1, 0, 0]); F.block(G, 0, 0, 74, 74, 0, 190, { cut: 10 }); F.louvres(G, 0, 0, 48, 48, 190); }
  // The keel, and the great feet it is moored by.
  pile(0.3, 1.3, 0.24, 0.2, -0.47, -0.52, {}, 0.06); F.loft([0.44, 0.54, 0.66, 0.76].map((x, n) => [[x, -0.5, -0.12], [x, -0.5, 0.12], [x, -0.6 + (n % 3 ? 0 : 0.03), 0.09], [x, -0.6 + (n % 3 ? 0 : 0.03), -0.09]]), [null, { size: 90 }, { size: 90 }, { size: 90 }], [{ size: 80 }, { size: 80 }]);
  for (const s of [-1, 1]) for (const x of [0.48, 0.72]) {
    const leg = (z, y, w, h) => [[x - w, y - h, z * s], [x + w, y - h, z * s], [x + w, y + h, z * s], [x - w, y + h, z * s]]; F.loft([leg(0.08, -0.525, 0.045, 0.03), leg(0.22, -0.56, 0.036, 0.024), leg(0.425, -0.615, 0.034, 0.016)], Array(4).fill({ size: 110, high: [3, 9], what: { panes: 0.2, machines: 0.3 } }), [null, { size: 60 }]);
    F.pipe([[x, -0.575, 0.06 * s], [x, -0.63, 0.34 * s]], 13, { many: 10, dim: 0.9 }); F.pipe([[x, -0.49, 0.17 * s], [x, -0.575, 0.33 * s]], 9, { many: 10 }); const G = F.frame([x, -0.615, 0.4 * s], [1, 0, 0], DOWN); F.block(G, 0, 0, 230, 150, -2, 30, { cut: 12, under: true }); F.block(G, 0, 0, 170, 100, 30, 42, { is: IS.works, cut: 6 });
  }
  return F.done();
};

/** Its three shapes: { left, right, hull }. Made once for near by and once, plainer, for a map; whoever puts one away only puts away what the graphics card has of it. */
export const hullShapes = (fine) => { if (!made.has(fine)) made.set(fine, { left: bow(-1, fine), right: bow(1, fine), hull: stern(fine) }); return made.get(fine); };

// The machine that holds the beam, in the weapon's own frame (../bodies.js): y back along the beam, from its open end at 1.98 to the stern at 4.4. Four arms of twin rails, braced, with coils and clamps, and five
// rounds of magnets across them.
const cage = (fine) => {
  const F = forge({ metre: METRE, dice: sameDice(19), fine, closed: true }), bend = (t) => 0.05 + 0.165 * Math.sin(Math.min(1, t * 1.22) * 1.57), many = fine ? 26 : 13;
  for (let k = 0; k < 4; k += 1) {
    const a = Math.PI / 4 + (k * Math.PI) / 2, out = [Math.cos(a), 0, Math.sin(a) * 0.8], spot = (t) => [out[0] * (bend(t) + 0.02), 1.98 + 2.46 * t, out[2] * (bend(t) + 0.02)];
    for (let n = 0; n < many; n += 1) {
      const p = spot(n / many), q = spot((n + 1) / many), along = way.unit(way.less(q, p)), G = F.frame(way.mix(p, q, 0.5), along, way.unit(out)), l = way.size(way.less(q, p)) / METRE + 1, k_ = 0.55 + 0.45 * Math.min(1, (n + 1) / 7), w = 46 * k_, thin = 11 * k_;
      // (Two rails, a bright strip on each that the clamps run on, and the fire's own line between them.)
      for (const s of [-1, 1]) { F.block(G, 0, s * w * 0.72, l, thin * 1.9, -34 * k_, 34 * k_, { cut: [0, 0, 5 * k_, 5 * k_], is: IS.plate, luck: 0.4 }); F.block(G, 0, s * w * 0.72, l, thin * 0.8, 34 * k_, 39 * k_, { cut: [0, 0, 1, 1], is: IS.bright }); F.block(G, 0, s * w * 0.72, l, thin * 3, -40 * k_, -33 * k_, { cut: [0, 0, 1, 1], is: IS.works }); }
      F.pipe([F.on(G, -l / 2, 0, -30 * k_), F.on(G, l / 2, 0, -30 * k_)], 5.5 * k_, { is: IS.fire, many: 8 }); for (const s of [-1, 1]) F.pipe([F.on(G, -l / 2, s * 12 * k_, 26 * k_), F.on(G, l / 2, s * 12 * k_, 26 * k_)], 3.2 * k_, { dim: 0.9 });
      const step = n % 2 ? 1 : -1; F.pipe([F.on(G, -l / 2, -step * w * 0.62, 8), F.on(G, l / 2, step * w * 0.62, 8)], 6 * k_, { is: IS.works, dim: 1.3 }); F.block(G, -l / 2, 0, 11, w * 1.5, -28 * k_, 30 * k_, { is: IS.works, dim: 1.2 });
      // (Clamps, coil stacks and pistons by turns.)
      if (n % 4 === 1) { F.block(G, 0, 0, l * 0.62, w * 2.1, 30 * k_, 62 * k_, { cut: 9 * k_ }); F.block(G, 0, 0, l * 0.36, w * 1.2, 60 * k_, 76 * k_, { is: IS.works, dim: 1.2 }); for (const s of [-1, 1]) F.block(G, 0, s * w * 1.12, l * 0.62, 15 * k_, -46 * k_, 50 * k_, { cut: 3 }); }
      if (n % 4 === 3) for (let m = 0; m < 7; m += 1) F.block(G, ((m - 3) / 7) * l * 0.94, 0, l * 0.075, w * 2.2, -44 * k_, 52 * k_, { cut: [0, 0, 6, 6], is: m % 2 ? IS.bright : IS.works, dim: 1.1 });
      if (n % 4 === 0) for (const s of [-1, 1]) F.turned(F.on(G, -l * 0.45, s * w * 1.12, 6), along, [[0, 9 * k_, IS.works], [l * 0.5, 9 * k_, IS.works], [l * 0.51, 5 * k_, IS.bright], [l * 0.9, 5 * k_, IS.bright]], { many: 9 });
    }
    F.block(F.frame(spot(0), out, [0, -1, 0]), 0, 0, 60, 74, -30, 26, { cut: 10 });
  }
  for (const [y, r] of [[2.3, 0.075], [2.75, 0.115], [3.2, 0.15], [3.62, 0.18], [4.4, 0.2]]) {
    const parts = 12 + Math.round(r * 60), wide = (Math.PI * 2 * r) / parts / METRE, spots = Array.from({ length: parts }, (_, n) => { const a = (n / parts) * Math.PI * 2; return { a, out: [Math.cos(a), 0, Math.sin(a)], p: [Math.cos(a) * r, y, Math.sin(a) * r * 0.8] }; });
    spots.forEach(({ a, out, p }, n) => {
      const G = F.frame(p, [-Math.sin(a), 0, Math.cos(a)], out), big = n % 3 === 0; F.block(G, 0, 0, wide * 1.12, 52, -12, 12, { cut: [0, 0, 3, 3], is: IS.works, dim: 1.1 }); F.block(G, 0, 0, wide * 0.7, big ? 116 : 78, 8, big ? 52 : 32, { cut: 6 }); F.block(G, 0, 0, wide * 0.72, big ? 84 : 60, -30, -10, { is: IS.works, dim: 1.2 });
      for (const s of [-1, 1]) F.block(G, 0, s * (big ? 47 : 33), wide * 0.36, 9, big ? 50 : 30, big ? 57 : 36, { is: IS.bright }); if (!big) F.pipe([F.on(G, -wide * 0.5, 0, 38), F.on(G, wide * 0.5, 0, 38)], 4, { is: IS.fire, many: 7 }); F.block(G, 0, 0, wide * 0.8, 9, -34, -29, { is: IS.fire });
    });
  }
  return F.done();
};
export const cageShape = (fine) => { const key = `cage ${fine}`; if (!made.has(key)) made.set(key, cage(fine)); return made.get(key); };
