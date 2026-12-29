/*! Open Historia — the rest of the city of the Ouranth: the hall of ribs, the beds of the sleepers, the watch, and the work they left © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { builder } from "../shapes.js";
import { hash } from "../../ground/land.js";
import { joined } from "../hold/sculpt.js";
import { clamp, minus, mix, net, plus, smooth, tone, unit } from "./grow.js";
import { watchman } from "./houses.js";
import { HUES, SHELL_KIND } from "./look.js";
import { BEAMS, DECK, drift, FALLEN, HALL, PLATES, WATCH } from "./plan.js";
import { under } from "./tools.js";

const { bone, deck, beam, glass, lamp, dust } = SHELL_KIND, TURN = Math.PI * 2, { bone: BONE, sinew: SINEW, lilac: LILAC, gold: GOLD } = HUES;
/** A petal of a bed: `a`: where round it, `way`: [how far out, how high]. */
const leaf = (b, a, way, wide, { low, side = 0, ...more } = {}) => { const n = way.length - 1, at = (t) => { const f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), g = f - i, p = [way[Math.max(0, i - 1)], way[i], way[i + 1], way[Math.min(n, i + 2)]], c = (k) => 0.5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * g + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * g * g + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * g * g * g); return [c(0), c(1)]; }, s = Math.sin(a), c = Math.cos(a); return b.petal((t) => { const [r, y] = at(t); return [s * r + c * side * t * t, y, -c * r + s * side * t * t]; }, () => [c, 0, s], (t) => wide * (0.25 + 0.75 * smooth(0, 0.35, t)) * (1 - smooth(0.42, 1.03, t)) ** 0.6 + 0.012, { thick: 0.05, cup: -0.35, flute: 0.09, face: -1, nu: low ? 3 : 11, nv: low ? 8 : 40, gold: 0.16, ...more }); };

/** The bed of one sleeper: petals closed round them from below, held up by sinews, glass before it, and a small lamp on the ground that whoever has the watch keeps burning. `open`: nobody lies in it. */
export const BED = Object.freeze({ foot: 1.0, high: 5.7, r: 1.62 });
export const bed = (low, open = false) => {
  const { foot, high, r } = BED, b = net(), k = open ? 1 : 0, at = (q, y) => [q * r, foot + y * high];
  for (let n = 0; n < 7; n += 1) { const a = Math.PI + (n - 3) * 0.62, w = 0.30 * k; leaf(b, a, [at(0.10, -0.03), at(0.72 + w, 0.10), at(1.10 + w * 1.4, 0.34), at(1.06 + w * 1.9, 0.62), at(0.76 + w * 2.8, 0.88), at(0.62 + w * 4 + 0.2 * hash(n, 1, 651), 1.06 + 0.10 * hash(n, 2, 651) - 0.1 * k)], 0.86, { low, luck: hash(n, 3, 651), hex: n % 2 ? BONE : LILAC, broke: n === 5 ? 0.12 : 0 }); }
  for (const s of [-1, 1]) { leaf(b, s * 1.02, [at(0.10, -0.05), at(0.86 + 0.5 * k, 0.05), at(1.42 + 0.7 * k, 0.28), at(1.50 + k, 0.56), at(1.24 + k, 0.86), at(1.38 + k, 1.16), at(1.75 + k, 1.30)], 0.52, { low, luck: 0.4 + s * 0.2, side: s * 0.25, gold: 0.22 }); leaf(b, s * 0.55, [at(0.06, -0.08), at(0.62 + 0.4 * k, -0.01), at(1.08 + 0.7 * k, 0.10), at(1.30 + k, 0.24), at(1.62 + k, 0.33)], 0.34, { low, luck: 0.7 + s * 0.1, gold: 0.30 }); }
  // (A spur of bone holds it from behind; sinews run up from it to the ribs.)
  b.horn([[0, foot - 0.62, 0.02, 0.012], [0, foot - 0.12, 0.10, 0.11], [0, foot + 0.9, 1.2, 0.20], [0, foot + 3.0, 1.95, 0.21], [0, foot + 5.2, 1.62, 0.16], [0, foot + 6.6, 1.25, 0.11], [0, foot + 8.0, 1.55, 0.03]], { luck: 0.2, tip: GOLD, hex: BONE, many: low ? 2 : 8 }); if (!low) for (const s of [-1, 1]) for (const [y, q, e, h] of [[5.4, 1.5, 2.6, 13.4], [6.3, 1.3, 5.6, 15.8]]) b.horn([[s * 0.1, foot + y, q, 0.07], [s * e * 0.35, foot + y + 2.6, q * 0.9 + 0.3, 0.035], [s * e * 0.7, foot + y + 5.6, q * 0.5, 0.030], [s * e, h, 0.2, 0.05]], { hex: SINEW, luck: 0.6, many: 7 });
  if (!open) { const line = (v) => r * 0.98 * Math.sin(Math.PI * clamp(v * 0.95 + 0.01) ** 0.80) ** 0.85, nv = low ? 7 : 26, na = low ? 8 : 24; b.grid(Array.from({ length: nv + 1 }, (_, i) => Array.from({ length: na + 1 }, (__, j) => { const a = mix(1.0, TURN - 1.0, j / na), v = i / nv, q = line(v) * 0.97; return [Math.sin(a) * q * 0.94, foot + high * v, -Math.cos(a) * q * 0.96]; })), (i, j) => [glass, [0.3, 0.25, 0.5], 0.3, (j / na) * 2 - 1, i / nv], (i) => [0, foot + (high * i) / nv, 9], false); }
  b.thread((t) => { const a = mix(0.10, 0.90, t) * TURN - Math.PI / 2; return [Math.cos(a) * 1.15, foot + high + 0.95 + Math.sin(a) * 0.14, 0.3 + Math.sin(a) * 1.15]; }, 0.024, low ? 14 : 60, { ends: true }); if (!low) for (const t of [0.10, 0.90]) { const a = t * TURN - Math.PI / 2; b.star([Math.cos(a) * 1.15, foot + high + 0.95 + Math.sin(a) * 0.14, 0.3 + Math.sin(a) * 1.15], 0.34); }
  // (The lamp, on a foot of bone.)
  const lx = 1.15, lz = -2.35; b.horn([[lx, -0.05, lz, 0.17], [lx, 0.10, lz, 0.09], [lx, 0.34, lz, 0.045], [lx, 0.50, lz, 0.13], [lx, 0.60, lz, 0.19]], { luck: 0.8, many: low ? 1 : 4, sides: low ? 6 : 14 }); if (!low) for (let n = 0; n < 5; n += 1) { const a = (n / 5) * TURN; b.horn([[lx + Math.sin(a) * 0.15, 0.55, lz + Math.cos(a) * 0.15, 0.026], [lx + Math.sin(a) * 0.23, 0.72, lz + Math.cos(a) * 0.23, 0.017], [lx + Math.sin(a) * 0.17, 0.92, lz + Math.cos(a) * 0.17, 0.003]], { tip: GOLD, luck: 0.8, sides: 7, many: 4 }); } if (!open) b.horn([[lx, 0.60, lz, 0.02], [lx, 0.70, lz, 0.075], [lx, 0.82, lz, 0.045], [lx, 0.98, lz, 0.004]], { kind: lamp, hex: "#efe2ff", sides: 9, many: 3 });
  under(b, 0, 0, 2.2, low); b.hold(Array.from({ length: 12 }, (_, n) => [Math.cos((n / 12) * TURN) * 2.2, Math.sin((n / 12) * TURN) * 2.2])); return { shapes: [b.done()] };
};
/** The glass before a sleeper, drawn on its own because one looks through it. */
export const pane = () => { const { foot, high, r } = BED, b = net(), line = (v) => r * Math.sin(Math.PI * clamp(v * 0.95 + 0.01) ** 0.80) ** 0.85; b.grid(Array.from({ length: 25 }, (_, i) => Array.from({ length: 21 }, (__, j) => { const a = mix(-1.12, 1.12, j / 20), v = i / 24, q = line(v); return [Math.sin(a) * q * 0.94, foot + high * v, -Math.cos(a) * q * 0.90]; })), (i, j) => [glass, [0.3, 0.25, 0.5], 0.3, (j / 20) * 2 - 1, i / 24], (i) => [0, foot + (high * i) / 24, 3], false); return b.done(); };

/** One pair of the hall's ribs, across the way at z = 0: they rise out of the ground, bow out and come in again, and never quite meet. Threads run from one to the next; `kind`: which of them has broken. */
const BENT = (s, t) => { const f = mix(-0.53, 1.22, t); return [s * (30 * Math.cos(f) + 1.5 * Math.sin(f * 2) - 3.5 * smooth(0.80, 1, t)), 15 + 34 * Math.sin(f) + 2.5 * smooth(0.85, 1, t), 0]; };
export const RIB_KINDS = 3, ribs = (low, kind) => {
  const b = net(), end = [[0, 0], [0.24, 0], [0, 0.13]][kind]; for (const s of [-1, 1]) {
    const cut = end[s > 0 ? 1 : 0], slim = (t) => (1 - t) ** 0.60, wide = (t) => (2.1 + 0.7 * smooth(0.10, 0, t)) * slim(t) + 0.05, bend = 0.9 * (hash(kind, s + 3, 652) - 0.5), at = (t) => { const p = BENT(s, t); return [p[0], p[1], 2.4 * bend * Math.sin(Math.PI * t)]; };
    b.petal(at, () => [0, 0, 1], wide, { thick: 0.95, cup: 0.22, flute: 0.16, face: s, luck: 0.2 + 0.23 * kind + 0.1 * s, nu: low ? 4 : 13, nv: low ? 14 : 96, gold: 0.09, broke: cut, root: BONE });
    // (Where it stands it has grown together with the ground.)
    if (!low) for (let n = 0; n < 7; n += 1) { const a = (n / 7) * TURN + kind, p = at(0.09), l = 1.6 + 1.6 * hash(n, kind, 653); b.horn([[p[0] + Math.cos(a) * 0.2, 4.2 + 1.5 * hash(n, 2, 653), Math.sin(a) * 0.9, 0.02], [p[0] + Math.cos(a) * 0.95, 2.0, Math.sin(a) * 1.9, 0.24], [p[0] + Math.cos(a) * (1.1 + l * 0.4), 0.4, Math.sin(a) * (2.1 + l * 0.4), 0.17], [p[0] + Math.cos(a) * (1.4 + l), -0.1, Math.sin(a) * (2.4 + l), 0.04]], { hex: SINEW, luck: 0.3, many: 6 }); }
    // (Spurs on its back.)
    for (const [t, l] of [[0.26, 5.6], [0.40, 7.2], [0.55, 6.4], [0.69, 4.6], [0.82, 2.8]]) { if (t > 1 - cut - 0.05) continue; const p = at(t), q = minus(at(t + 0.01), at(t - 0.01)), up = unit(q), o = [s * up[1], -s * up[0], 0]; b.petal((v) => plus(plus(p, o, 0.2 + l * v * (1 - 0.25 * v)), up, l * 0.62 * v * v), () => up, (v) => 0.86 * (1 - v) ** 0.75 * (0.7 + 0.3 * smooth(0, 0.3, v)) * slim(t * 0.6) + 0.02, { thick: 0.30, cup: 0.2, flute: 0.12, nu: low ? 3 : 8, nv: low ? 5 : 24, luck: t, gold: 0.35, root: BONE }); }
    if (low) continue;
    // (Threads of sinew to the next rib, and on them stars of gold: one for every watch that has gone by.)
    for (const [t, sag, stars] of [[0.40, 1.6, 0], [0.62, 2.6, 5], [0.86, 2.0, 3]]) { if (t > 1 - cut - 0.02) continue; const p = plus(at(t), [-s * 0.6, 0, 0]), go = (v) => [p[0] - s * 0.4 * Math.sin(Math.PI * v), p[1] - sag * 4 * v * (1 - v), p[2] - v * HALL.apart]; b.thread(go, 0.045, 26, { kind: bone, hex: SINEW }); for (let n = 0; n < stars; n += 1) { const v = (n + 0.6 + 0.5 * hash(n, kind, 654)) / (stars + 0.4), q = go(v), l = 0.5 + 1.9 * hash(n, kind + 5, 654); b.thread((u) => [q[0], q[1] - l * u, q[2]], 0.012, 1, {}); b.star([q[0], q[1] - l - 0.42, q[2]], 0.46, hash(n, 9, 654) * 3); } }
    // (A drop of glass hangs from the tip.)
    if (!cut) { const e = at(1), y = e[1] - 3.4; b.thread((u) => [e[0], mix(e[1], y, u), e[2]], 0.03, 2, {}); b.grid(Array.from({ length: 15 }, (_, i) => { const v = i / 14, q = 0.62 * Math.sin(Math.PI * clamp(v, 0.01, 0.99)) ** 1.4; return Array.from({ length: 14 }, (__, j) => [e[0] + Math.cos((j / 14) * TURN) * q, y - 3.1 * v, e[2] + Math.sin((j / 14) * TURN) * q]); }), (i, j) => [glass, [0.3, 0.25, 0.5], 0.6, Math.sin((j / 14) * TURN) * 0.5, 1 - i / 14], (i) => [e[0], y - (3.1 * i) / 14, e[2]]); for (let n = 0; n < 4; n += 1) { const a = (n / 4) * TURN; b.horn([[e[0], y + 0.5, e[2], 0.07], [e[0] + Math.cos(a) * 0.45, y - 0.4, e[2] + Math.sin(a) * 0.45, 0.07], [e[0] + Math.cos(a) * 0.72, y - 1.5, e[2] + Math.sin(a) * 0.72, 0.045], [e[0] + Math.cos(a) * 0.40, y - 2.7, e[2] + Math.sin(a) * 0.40, 0.006]], { tip: GOLD, luck: 0.5 }); } }
  } return { shapes: [b.done()] };
};

/** A petal that has come off a house and lies in the dust. */
const fallen = (b) => { for (const [x, z, turn, long, lie] of FALLEN) { const c = Math.cos(turn), s = Math.sin(turn), up = 0.05 + 0.10 * long * lie, y = drift(x, z); b.petal((t) => { const l = (t - 0.5) * long; return [x + c * l, Math.max(-0.25, y - 0.10 + up * Math.sin(Math.PI * t) * (0.4 + lie)), z + s * l]; }, () => [-s, 0.35 * (lie - 0.5), c], (t) => 0.085 * long * (0.35 + 0.65 * smooth(0, 0.3, t)) * (1 - smooth(0.35, 1.03, t)) ** 0.6 + 0.01, { thick: 0.012 * long, cup: lie > 0.5 ? 0.35 : -0.35, flute: 0.10, luck: lie, broke: lie > 0.6 ? 0.25 : 0, hex: lie > 0.3 ? BONE : LILAC, nu: 7, nv: 22 }); } return b; };
/** The drifts along the way, near enough to walk through. */
const drifts = () => { const b = net(), W = 150, nz = 330, nx = 150; for (const s of [-1, 1]) b.grid(Array.from({ length: nz + 1 }, (_, i) => { const z = 300 - (500 * i) / nz; return Array.from({ length: nx + 1 }, (__, j) => { const x = s * (5 + (W - 5) * (j / nx) ** 1.35), e = smooth(1, 0.86, j / nx) * smooth(0, 0.05, i / nz) * smooth(1, 0.95, i / nz); return [x, mix(-0.3, drift(x, z), e), z]; }); }), () => [dust, tone(HUES.dust), 0.5, 0, 0], () => [s * 70, -999, 50], false); return b.done(); };
/** The cup she stands in: roots of bone out of the ground, and rings cut in it. */
const watch = () => {
  const { z, r } = WATCH, b = net(); under(b, 0, z, 46, false); for (let n = 0; n < 14; n += 1) { const a = ((n + 0.5) / 14) * TURN, k = (v) => 34 + 18 * v, l = 9 + 7 * hash(n, 4, 655); if (Math.abs(Math.sin(a / 2)) > 0.97) continue; b.petal((t) => { const q = k(1 - t) - 3 * Math.sin(Math.PI * t); return [Math.sin(a) * q, -0.5 + l * Math.sin(t * 1.45), z + Math.cos(a) * q]; }, () => [Math.cos(a), 0, -Math.sin(a)], (t) => 3.3 * (1 - smooth(0.2, 1.04, t)) ** 0.7 + 0.05, { thick: 0.7, cup: 0.4, flute: 0.14, luck: hash(n, 5, 655), gold: 0.22, broke: n % 5 === 2 ? 0.3 : 0, nu: 9, nv: 30 }); }
  const she = watchman(150, r, false).shapes[0]; she.rotateY(Math.PI); she.translate(0, 0, z); return joined([she, b.done()]);
};
/** A beam of three great pipes with struts between them, and what hung from it when the work stopped. */
const truss = (b, { x, z, high, half }) => {
  const at = (k, y) => { const a = (k / 3) * TURN + Math.PI / 6; return [x + Math.cos(a) * half, y, z + Math.sin(a) * half]; }, step = half * 1.8, many = Math.floor(high / step); for (let k = 0; k < 3; k += 1) { const end = high - 60 * hash(k, x, 501); b.bar(at(k, -2), at(k, end), 2.5, beam, HUES.slate, { sides: 10 }); for (let n = 0; n < many - 1; n += 1) { const y = n * step; if (n < 30) b.lathe(...[at(k, 0)[0], at(k, 0)[2]], [[y - 1.6, 2.5], [y - 1.4, 3.5], [y + 1.4, 3.5], [y + 1.6, 2.5]], beam, HUES.dark, { sides: 10 }); b.bar(at(k, y), at(k + 1, y + step), 0.85, beam, HUES.dark, { sides: 6 }); b.bar(at(k, y + step), at(k + 1, y + step), 0.85, beam, HUES.dark, { sides: 6 }); } }
  for (let n = 0; n < 5; n += 1) { const y = 40 + n * 0.17 * high * (0.7 + 0.5 * hash(n, x, 656)), l = 20 + 60 * hash(n, x, 657), a = hash(n, x, 658) * TURN, p = [x + Math.cos(a) * half, y + l, z + Math.sin(a) * half]; if (y + l < high - 60) b.bar(p, [p[0] + 3, y, p[2]], 0.22, beam, HUES.dark, { sides: 5 }); }
  return b;
};
/** One plate of the shell: three-sided, with a rim and ribs on its back; `tilt`: 0 lying, 1 upright. */
const plate = (b, { x, y, z, s, turn, tilt }) => {
  const e = tilt * Math.PI * 0.5, put = ([px, py, pz]) => { const Y = py * Math.cos(e) + pz * Math.sin(e), Z = -py * Math.sin(e) + pz * Math.cos(e); return [x + px * Math.cos(turn) - Z * Math.sin(turn), y + Y, z + px * Math.sin(turn) + Z * Math.cos(turn)]; }, three = [0, 1, 2].map((k) => { const a = (k / 3) * TURN + Math.PI / 2; return [Math.cos(a) * s, 0, Math.sin(a) * s]; }), up = (o) => (p) => put([p[0], o, p[2]]), top = three.map(up(1.4)), low = three.map(up(-1.4));
  b.quad([top[0], top[2], top[1], top[0]], beam, HUES.slate, { both: true, on: [[0, 0], [s * 1.7, 0], [s * 0.86, s * 1.5], [0, 0]] }); b.quad([low[0], low[1], low[2], low[0]], beam, HUES.dark, { both: true, on: [[0, 0], [s * 1.7, 0], [s * 0.86, s * 1.5], [0, 0]] });
  for (let k = 0; k < 3; k += 1) { const m = (k + 1) % 3; b.quad([low[k], low[m], top[m], top[k]], beam, HUES.slate, { both: true }); b.bar(low[k], low[m], 1.1, beam, HUES.slate, { sides: 6 }); b.bar(low[k], put([0, -1.4, 0]), 0.7, beam, HUES.dark, { sides: 6 }); } return b;
};
/** All of which there is only one. */
export const cityParts = () => {
  const far = builder(), ground = builder(), lying = fallen(net()).done(); for (const one of BEAMS) truss(far, one); for (const one of PLATES) plate(far, one);
  for (let n = 0; n < 9; n += 1) plate(far, { x: 330 + 3 * (hash(n, 1, 659) - 0.5), y: 2.2 + n * 3.4, z: DECK.north + 108, s: 30, turn: 0.10 * (hash(n, 2, 659) - 0.5), tilt: 0 });
  const { north, south, side } = DECK; ground.quad([[-side, 0, south], [side, 0, south], [side, 0, north], [-side, 0, north]], deck, HUES.slate, {}); ground.quad([[side, 0, north], [side, -260, north + 60], [-side, -260, north + 60], [-side, 0, north]], beam, HUES.dark, { both: true }); ground.quad([[-side, 0, south], [-side, -400, south - 20], [side, -400, south - 20], [side, 0, south]], beam, HUES.dark, { both: true });
  // (A low rim runs along the edge over the star.)
  ground.box(0, north + 3, side, 3, 0, 2.6, beam, HUES.slate, {}); return { shapes: [watch(), lying], far: [far.done()], ground: [ground.done(), drifts()] };
};
