/*! Open Historia — made worlds: what makes a place of the Liss theirs: trees that grow on no other world, and light that carries, marks and lifts © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For every island of theirs. Three trees (each in two sizes), a small plant of the shore, lamps that float, and `lit`: ways, landings and boats of kitIsles.js with thin lines of light in them. Metres; y = 0 is the ground (for what floats: the water).
import { ball, by, far, GOLD, hullOf, less, PLASTER, SMALL, to, TURN, WAY } from "./kitIsles.js";
import { leafy, onLeaf } from "./leaves.js";
import { blend, createNet, OF } from "./net.js";
import { hash, mix, rgb, soft, step } from "./noise.js";
import { streetShapes } from "./street.js";

export const AQUA = "#7ff0e2", PEARL_LIGHT = "#ffe3b0";
const UP = () => [0, 1, 0], TREE = far(45, 150, 1600), round = (a, b) => a.map((v, k) => v - b[k]), norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Several shapes in one: each of `makers` makes a net, all are put together. */
export const joined = (...makers) => (fine) => {
  const nets = makers.map((make) => make(fine)).filter(Boolean), [first] = nets, many = nets.reduce((sum, g) => sum + g.attributes.position.count, 0); if (many > 65535) throw new Error(`Too many points: ${many}`); const out = first.clone();
  for (const name of Object.keys(first.attributes)) { const { array, itemSize } = first.attributes[name], all = new array.constructor(many * itemSize); let at = 0; for (const g of nets) { all.set(g.attributes[name].array, at); at += g.attributes[name].array.length; } const own = first.attributes[name].clone(); own.array = all; own.count = many; out.setAttribute(name, own); }
  const index = new Uint16Array(nets.reduce((sum, g) => sum + g.index.count, 0)); let at = 0, from = 0; for (const g of nets) { for (let k = 0; k < g.index.count; k += 1) index[at + k] = g.index.array[k] + from; at += g.index.count; from += g.attributes.position.count; } const own = first.index.clone(); own.array = index; own.count = index.length; out.setIndex(own); return out;
};

/** A thin line of light lying on the ground from a to b. */
export const line = (n, a, b, w = 0.03, hue = AQUA) => { const d = norm([b[0] - a[0], 0, b[2] - a[2]]); n.sheet((u, v) => [mix(a[0], b[0], v) + d[2] * (u - 0.5) * w, mix(a[1], b[1], v), mix(a[2], b[2], v) - d[0] * (u - 0.5) * w], 1, 1, hue, OF.light, { face: UP, flip: true }); };
/** A ring of light lying at the height y. */
export const halo = (n, fine, y, r, w = 0.03, hue = AQUA, { x = 0, z = 0, sides = 64 } = {}) => n.sheet((u, v) => { const a = u * TURN, q = r + (v - 0.5) * w; return [x + Math.cos(a) * q, y, z + Math.sin(a) * q]; }, less(sides, fine, 14), 1, hue, OF.light, { face: UP });
/** A pipe along a line of points: at(t) and wide(t), t from 0 to 1. `folds`: deep creases along it, that wind round `twist` times. */
export const pipe = (n, at, wide, sides, long, hue, kind = OF.shell, { folds = 0, deep = 0.12, twist = 0, ...more } = {}) => n.sheet((u, v) => {
  const p = at(v), d = norm(round(at(Math.min(1, v + 0.01)), at(Math.max(0, v - 0.01)))), s = norm(cross(d, Math.abs(d[1]) < 0.92 ? [0, 1, 0] : [1, 0, 0])), q = cross(d, s), a = u * TURN, r = wide(v) * (folds ? 1 - deep + deep * 2 * Math.abs(Math.cos(a * folds * 0.5 + twist * v * TURN)) : 1); return p.map((c, k) => c + (s[k] * Math.cos(a) + q[k] * Math.sin(a)) * r);
}, sides, long, hue, kind, { flip: true, ...more });

const BARK = blend([[0, "#7d6f74"], [0.35, "#b9a8a0"], [1, "#e4d3bd"]]);
/** The veil tree: a stem that leans and rises again, and on it one great bell like that of a jellyfish, whose ribs hold it open; long veils hang from its rim. */
const veiltree = ({ seed = 1, tall = 7.6, wide = 3.3, dyes }) => (fine) => {
  const n = createNet(), sway = 0.9 * (hash(seed, 1, 5) - 0.5), stem = (t) => [sway * Math.sin(t * Math.PI * 1.4) * 1.1, -0.5 + (tall + 0.4) * t, 0.5 * sway * Math.sin(t * Math.PI * 2)], top = stem(1), hue = blend(dyes), folds = 11, lobe = (u) => Math.abs(Math.sin(u * Math.PI * folds)), high = wide * 0.62;
  pipe(n, stem, (t) => 0.13 + 0.26 * (1 - t) ** 3 + 0.16 * step(0.86, 1, t), less(14, fine, 5), less(18, fine, 5), (u, v) => by(BARK(v), 0.70 + 0.35 * Math.abs(Math.cos(u * TURN * 3 + v * 5))), OF.shell, { folds: 6, deep: 0.10, twist: 1.2 });
  // The bell: u round it, v from its crown to its rim, which rolls in and out between the ribs.
  const bell = (u, v, o = 0) => { const a = -u * TURN, e = v * 1.82, r = (wide * Math.sin(e) ** 0.86 * (1 + 0.075 * lobe(u) * step(0.35, 1, v)) + o) * (1 + 0.05 * Math.sin(a * 2 + seed)), y = top[1] - 0.25 + high * Math.cos(e) - 0.34 * lobe(u) * step(0.7, 1, v) * wide * 0.16 + o * Math.cos(e); return [top[0] + Math.cos(a) * r, y, top[2] + Math.sin(a) * r]; };
  n.sheet((u, v) => bell(u, v, 0.05), less(folds * 8, fine, folds * 2), less(16, fine, 5), (u, v) => by(hue(v + 0.10 * (soft(u * 22, v * 7, seed) - 0.5)), (0.70 + 0.36 * lobe(u)) * (0.86 + 0.28 * soft(u * 40, v * 12, seed + 3))), OF.sheen, { skin: () => [0, 0], sway: (_, v) => 0.10 * v });
  n.sheet((u, v) => bell(u, v, -0.05), less(folds * 6, fine, folds), less(9, fine, 4), dyes.at(-1)[1], OF.litshell, { flip: true, skin: (u) => [0.40, u * folds], sway: (_, v) => 0.10 * v });
  // Its ribs, from the head of the stem out under the bell.
  for (let k = 0; k < folds; k += 1) { if (fine < 0.3 && k % 2) continue; const u0 = k / folds, end = bell(u0, 0.86, -0.12), mid = [mix(top[0], end[0], 0.45), top[1] - 0.10, mix(top[2], end[2], 0.45)]; pipe(n, (t) => top.map((c, q) => mix(mix(c - (q === 1 ? 0.7 : 0), mid[q], t), mix(mid[q], end[q], t), t)), (t) => 0.075 - 0.045 * t, less(6, fine, 3), less(8, fine, 3), by(BARK(0.7), 0.95), OF.shell); }
  // The veils: ribbons that grow narrow, curled at their ends, a drop of light at every third.
  const many = less(44, fine, 13); for (let k = 0; k < many; k += 1) { const u0 = (k + 0.3 * hash(k, 2, seed)) / many, p = bell(u0, 0.99, 0), a = -u0 * TURN, long = (0.9 + 2.9 * hash(k, 3, seed) ** 1.6) * (wide / 3.3), w = (0.09 + 0.17 * hash(k, 4, seed)) / Math.sqrt(Math.max(0.4, fine)), c = Math.cos(a), s = Math.sin(a), curl = 0.28 * (hash(k, 5, seed) - 0.5); n.sheet((u, v) => { const o = 0.16 * Math.sin(v * 6 + k) * v, t = (u - 0.5) * w * (1 - v) ** 0.55 * (1 + 0.45 * Math.sin(v * 26 + k)), q = curl * v * v * long; return [p[0] + c * o - s * (t + q), p[1] - long * v, p[2] + s * o + c * (t + q)]; }, 2, less(9, fine, 3), (_, v) => by(hue(0.92 - 0.35 * v), 0.9 + 0.2 * v), OF.sheen, { skin: () => [0, 0], sway: (_, v) => 0.10 + 0.34 * v, face: () => [c, 0.25, s] }); if (fine > 0.3 && k % 3 === 0) ball(n, [p[0] - s * curl * long, p[1] - long - 0.05, p[2] + c * curl * long], 0.05, 6, "#c8fff0", OF.lamp); }
  return n.done();
};
/** The stair tree: a stem wound like a horn, and up it, one over the other, broad sails that stand out like the steps of a winding stair. Slim: 9 high, 3 wide. */
const stairtree = ({ seed = 1, tall = 9, wide = 1.55, turns = 2.6, dyes }) => (fine) => {
  const n = createNet(), hue = blend(dyes), way = seed % 2 ? 1 : -1, stem = (t) => { const a = way * t * TURN * turns + seed, r = 0.30 * (1 - t) ** 0.7 * step(0, 0.12, t); return [Math.cos(a) * r, -0.4 + tall * t, Math.sin(a) * r]; };
  pipe(n, stem, (t) => 0.20 * (1 - t) ** 0.8 + 0.025, less(10, fine, 4), less(44, fine, 12), (u, v) => by(BARK(0.2 + 0.7 * v), 0.72 + 0.34 * Math.abs(Math.cos(u * TURN * 2))), OF.shell, { folds: 4, deep: 0.10, twist: 2 });
  const many = less(27, fine, 12); for (let k = 0; k < many; k += 1) {
    const t = 0.13 + 0.86 * ((k + 0.5) / many), p = stem(t), a = way * t * TURN * turns * 1.55 + 0.4 * hash(k, 1, seed), r = wide * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.86)) ** 0.8) * (0.86 + 0.28 * hash(k, 2, seed)) * (fine > 0.3 ? 1 : 1.12), half = 0.80, ribs = 7, c0 = 0.75 + 0.35 * hash(k, 3, seed);
    // A sail: a fan of ribs, hollow like a hand, its rim lifted and scalloped.
    n.sheet((u, v) => { const b = a + (u * 2 - 1) * half * (0.35 + 0.65 * v), q = r * v * (1 + 0.07 * Math.abs(Math.sin(u * Math.PI * ribs)) - 0.10 * (u * 2 - 1) ** 2), y = 0.10 * v - 0.42 * r * Math.sin(v * 1.5) * 0.35 + 0.34 * r * v * v * v + 0.12 * r * (u * 2 - 1) ** 2 * v + 0.035 * Math.abs(Math.cos(u * Math.PI * ribs)) * v; return [p[0] + Math.cos(b) * q, p[1] + y, p[2] + Math.sin(b) * q]; }, less(ribs * 3, fine, 5), less(6, fine, 3), (u, v) => by(hue(0.20 * t + 0.80 * v ** 1.4 + 0.10 * (soft(u * 9 + k, v * 5, seed) - 0.5)), c0 * (0.74 + 0.30 * Math.abs(Math.sin(u * Math.PI * ribs)))), OF.sheen, { skin: () => [0, 0], sway: (_, v) => 0.16 * v * t });
  }
  // (Its top: a bud not open yet.)
  const [x, y, z] = stem(1); n.lathe([[y - 0.25, 0.04], [y - 0.05, 0.15], [y + 0.22, 0.13], [y + 0.62, 0.0]], less(10, fine, 5), dyes.at(-1)[1], OF.sheen, { x, z, skin: () => [0, 0], sway: () => 0.16 }); return n.done();
};
/** The dish tree: three stems wound round each other, and on their arms wide ruffled dishes one above the other, like the corals under these waters; close small leaves grow in them as in a bowl. */
const dishtree = ({ seed = 1, tall = 5.6, wide = 2.1, dishes = 7, dyes, moss, under = ["#c98f7c", "#f0cdb0"] }) => (fine) => {
  const n = createNet(), hue = blend(dyes), green = blend(moss); for (let k = 0; k < 3; k += 1) pipe(n, (t) => { const a = (k / 3) * TURN + t * 4.2 + seed, r = 0.30 * (1 - 0.35 * t) + 0.55 * step(0.7, 1, t); return [Math.cos(a) * r, -0.4 + tall * 0.80 * t, Math.sin(a) * r]; }, (t) => 0.25 - 0.13 * t, less(9, fine, 4), less(16, fine, 5), (u, v) => by(BARK(0.1 + 0.6 * v), 0.66 + 0.4 * soft(u * 7, v * 16, seed + k)), OF.shell);
  for (let k = 0; k < dishes; k += 1) {
    const last = k === dishes - 1, a = k * 2.4 + seed, h = tall * mix(0.50, 1.04, k / (dishes - 1)), o = last ? 0.2 : wide * (0.72 + 0.30 * hash(k, 1, seed)), r = wide * (last ? 0.95 : 0.60 + 0.34 * hash(k, 2, seed)), m = [Math.cos(a) * o, h, Math.sin(a) * o], lean = last ? 0.05 : 0.20, foot = [Math.cos(a) * 0.35, h - 1.25 - 0.3 * hash(k, 3, seed), Math.sin(a) * 0.35], waves = 5 + (k % 3);
    if (!last) pipe(n, (t) => [mix(foot[0], m[0], t), mix(foot[1], m[1] - 0.06, t ** 1.7), mix(foot[2], m[2], t)], (t) => 0.12 - 0.05 * t + 0.10 * step(0.8, 1, t), less(8, fine, 4), less(8, fine, 3), by(BARK(0.6), 0.85), OF.shell);
    const dish = (u, v, low = 0) => { const b = -u * TURN, q = r * v * (1 + 0.07 * Math.sin(b * waves + k)), y = 0.40 * r * v ** 2.4 + 0.13 * r * Math.sin(b * waves + k * 2) * v ** 3 + lean * q * Math.cos(b - a) - low * (1 - 0.7 * v); return [m[0] + Math.cos(b) * q, m[1] + y, m[2] + Math.sin(b) * q]; };
    n.sheet((u, v) => dish(u, v), less(waves * 7, fine, 11), less(7, fine, 3), (u, v) => by(hue(v ** 1.6 + 0.12 * (soft(u * 20, v * 6, seed + k) - 0.5)), 0.80 + 0.26 * soft(u * 34, v * 9, seed)), OF.sheen, { skin: () => [0, 0], sway: (_, v) => 0.05 * v });
    n.sheet((u, v) => dish(u, v, 0.16), less(waves * 6, fine, 11), less(5, fine, 2), (u, v) => by(to(rgb(under[0]), rgb(under[1]), v), 0.62 + 0.34 * Math.abs(Math.sin(u * Math.PI * waves * 5)) * v), OF.shell, { flip: true, sway: (_, v) => 0.05 * v });
    if (fine > 0.12) leafy(n, OF, [m[0], m[1] + 0.12, m[2]], r * 0.74, { many: less(24, fine, 7), size: 0.62 * Math.sqrt(r) / Math.sqrt(Math.max(0.35, fine)), flat: 0.42, seed: seed * 9 + k, hue: (t) => by(green(t), 0.95), name: k % 2 ? "fine" : "spray", low: 0.05, sway: 0.12 });
  }
  return n.done();
};
/** A plant of the shore, open like the flower of the sea floor: a stout foot, a ring of soft arms, a point of light at the end of each. */
const seaflower = ({ seed = 1, dyes }) => (fine) => {
  const n = createNet(), hue = blend(dyes); n.lathe([[-0.2, 0.30], [0.10, 0.24], [0.42, 0.22], [0.55, 0.34], [0.58, 0.20], [0.50, 0.02]], less(18, fine, 7), (u, v) => by(hue(0.25 * v), 0.75 + 0.35 * Math.abs(Math.cos(u * TURN * 5))), OF.shell);
  const many = less(30, fine, 10); for (let k = 0; k < many; k += 1) { const out = k % 3, a = k * 2.39996 + seed, c = Math.cos(a), s = Math.sin(a), l = 0.95 + 0.35 * hash(k, 1, seed) - 0.18 * out, w = (0.11 + 0.03 * hash(k, 2, seed)) / Math.sqrt(Math.max(0.4, fine)), lift = 0.55 + 0.45 * out, at = (v) => [0.22 + l * Math.sin(v * 1.35) * (1.05 - 0.28 * out), 0.52 + l * (lift * Math.sin(v * 2.1) * 0.75 - 0.34 * v * v * (2 - out))]; n.sheet((u, v) => { const [r, y] = at(v), t = (u - 0.5) * w * 2 * (1 - 0.72 * v), bow = 0.05 * (1 - (u * 2 - 1) ** 2); return [c * r - s * t, y + bow, s * r + c * t]; }, 2, less(7, fine, 3), (_, v) => by(hue(0.25 + 0.75 * v), 0.80 + 0.25 * v), OF.sheen, { skin: () => [0, 0], sway: (_, v) => 0.10 * v }); if (fine > 0.3) { const [r, y] = at(1); ball(n, [c * r, y, s * r], 0.030, 5, "#d8fff2", OF.lamp); } }
  return n.done();
};

/** A lamp without a post: a small dish of gold in the ground with a ring of light, and three metres above it, held by nothing one sees, a pearl in two thin rings. */
const floatlamp = (fine) => {
  const n = createNet(), Y = 3.05, m = less(28, fine, 9); n.lathe([[-0.05, 0.30], [0.05, 0.29], [0.09, 0.22], [0.06, 0.12], [0.05, 0.0]], m, by(PLASTER, 1.05), OF.shell); n.lathe([[0.052, 0.292], [0.075, 0.262]], m, GOLD, OF.metal); halo(n, fine, 0.095, 0.17, 0.03, AQUA, { sides: 26 });
  ball(n, [0, Y, 0], 0.21, less(16, fine, 7), PEARL_LIGHT, OF.lamp); for (const [r, w, lean, turn, hue, kind] of [[0.36, 0.030, 0.42, 0.4, GOLD, OF.metal], [0.44, 0.016, -0.30, 1.9, AQUA, OF.light]]) n.sheet((u, v) => { const a = u * TURN, b = v * TURN, q = r + Math.cos(b) * w, x = Math.cos(a) * q, z = Math.sin(a) * q; return [x * Math.cos(turn) - z * Math.sin(turn), Y + Math.sin(b) * w + (x * Math.sin(lean)), x * Math.sin(turn) + z * Math.cos(turn)]; }, less(34, fine, 10), 4, hue, kind, { flip: true });
  n.lathe([[Y - 0.62, 0.0], [Y - 0.44, 0.045], [Y - 0.33, 0.0]], less(7, fine, 4), GOLD, OF.metal); return n.done();
};

/** A tub of pearl with a rim of gold and a thread of light, as the Liss carry their goods in: [w, h, d] half as wide, as high, half as deep. Gives back where something lies in it. */
export const tub = (n, fine, [x, y, z], [w, h, d], turn, seed, { lid = true } = {}) => {
  const c = Math.cos(turn), s = Math.sin(turn), at = (a, b, e) => [x + a * c - e * s, y + b, z + a * s + e * c], sq = (v) => Math.sign(v) * Math.abs(v) ** 0.42, on = (u, b, k) => { const a = u * TURN; return at(sq(Math.sin(a)) * w * k, b, -sq(Math.cos(a)) * d * k); }, m = less(36, fine, 12), hue = to(PLASTER, [rgb("#d9b6a0"), rgb("#b9d0c4"), rgb("#e4cf9e")][seed % 3], 0.5), rows = [[0, 0.80], [0.05, 0.90], [h * 0.5, 0.985], [h * 0.86, 1], [h, 0.985], [h, 0.90], [h * 0.75, 0.88]];
  n.sheet((u, v) => { const [b, k] = rows[Math.round(v * 6)]; return on(u, b, k); }, m, 6, (u, v) => by(hue, 0.88 + 0.12 * v + 0.05 * Math.sin(u * TURN * 9)), OF.shell, { flip: true }); n.sheet((u, v) => on(u, h * 0.88 + 0.028 * v, 1.012), m, 1, GOLD, OF.metal, { flip: true }); n.sheet((u, v) => on(u, h * 0.30 + 0.020 * v, 0.965), m, 1, AQUA, OF.light, { flip: true });
  if (lid) { n.sheet((u, v) => { const e = v * Math.PI * 0.5; return on(u, h + 0.02 + 0.13 * Math.sin(e), 0.97 * Math.cos(e) ** 0.7); }, m, less(5, fine, 3), (u, v) => by(hue, 0.98 - 0.10 * Math.abs(Math.sin(u * TURN * 6)) * (1 - v)), OF.shell, { flip: true }); ball(n, at(0, h + 0.18, 0), 0.045, less(8, fine, 4), GOLD, OF.metal); } return at;
};
/** Tubs as they come off the boats: one floats over another on its light, one stands open with what is in it (`lay(n, at, long, k, fine)`), a net lies over them. */
export const goods = (lay) => (fine) => {
  const n = createNet(); tub(n, fine, [0, 0, 0], [0.54, 0.52, 0.42], 0.12, 3); tub(n, fine, [0.06, 0.84, 0.02], [0.44, 0.40, 0.34], -0.22, 4); halo(n, fine, 0.76, 0.26, 0.03, AQUA, { sides: 24 }); const open = tub(n, fine, [1.12, 0, 0.10], [0.52, 0.44, 0.40], -0.35, 5, { lid: false }); tub(n, fine, [-1.06, 0, 0.26], [0.42, 0.40, 0.36], 0.5, 7);
  n.sheet((u, v) => { const a = u * TURN, q = 0.98 * v; return open(Math.sin(a) * 0.44 * q, 0.34, -Math.cos(a) * 0.33 * q); }, less(20, fine, 8), 1, "#cfe0e0", OF.ice, { skin: () => [0.4, 0], face: UP }); if (fine > 0.12) for (let k = 0; k < 8; k += 1) lay(n, open(-0.30 + (k % 4) * 0.20, 0.42 + 0.04 * (k > 3), k > 3 ? 0.11 : -0.11), 0.40, k, fine); return n.done();
};
/** A jar of pearl, lidded, for oil and water. */
const jar = (fine) => { const n = createNet(), m = less(22, fine, 8); n.lathe([[0, 0.20], [0.10, 0.30], [0.36, 0.40], [0.62, 0.33], [0.80, 0.19], [0.90, 0.20], [0.92, 0.23]], m, (u, v) => by(to(PLASTER, rgb("#8fc4b4"), 0.75 * (1 - v)), 0.90 + 0.12 * Math.abs(Math.sin(u * TURN * 7))), OF.shell); n.lathe([[0.90, 0.235], [0.935, 0.235]], m, GOLD, OF.metal); n.lathe([[0.935, 0.22], [1.02, 0.14], [1.06, 0.0]], m, by(PLASTER, 1), OF.shell); n.lathe([[0.355, 0.407], [0.38, 0.408]], m, AQUA, OF.light); return n.done(); };
/** Two horns of white and gold, and threads of light between them: [[height, how far forward], …]. `half`: how far each stands from the middle. */
export const threads = (n, fine, half, rows, tall = 2.7) => { for (const s of [-1, 1]) { const at = (t) => [s * (half + 0.16 - 0.42 * t ** 2.2), -0.15 + (tall + 0.15) * t, 0.18 * Math.sin(t * Math.PI)]; pipe(n, at, (t) => 0.085 * (1 - t) ** 0.6 + 0.014, less(9, fine, 4), less(14, fine, 4), by(PLASTER, 1.04), OF.shell); n.lathe([[-0.05, 0.22], [0.05, 0.20], [0.12, 0.11]], less(14, fine, 6), GOLD, OF.metal, { x: at(0)[0] }); } for (const [y, z] of rows) n.bar([-half, y, z], [half, y, z], 0.010, 0.010, 4, AQUA, OF.light); };

/** A slender boat, 9 long, white as a shell, and over it instead of a sail a fin like a ray's, ribbed, with the light behind it. Its bow to -z. */
const finboat = (seed, hue) => (fine) => {
  const n = createNet(), rim = hullOf(n, fine, { long: 4.1, beam: 1.25, deep: 0.55, high: 0.62, dye: (u, v) => by(PLASTER, 0.90 + 0.14 * Math.abs(Math.cos(v * Math.PI))) }), tone = blend(hue), ribs = 9; n.sheet((u, v) => { const a = rim(u, 0), b = rim(u, 1); return [mix(a[0], b[0], v) * 0.94, a[1] - 0.20 + 0.05 * Math.sin(v * Math.PI), a[2]]; }, less(20, fine, 7), 2, by(PLASTER, 0.78), OF.shell, { face: UP });
  const fin = (u, v, o) => { const z0 = mix(-1.7, 2.9, v ** 1.7), z1 = mix(3.3, 3.9, v), k = u * (1 - v ** 3.2), w = Math.abs(Math.sin(u * Math.PI * ribs)); return [0.95 * Math.sin(u * Math.PI * 0.9) * (1 - 0.75 * v) + 0.65 * v * v + o + 0.045 * w * (1 - v), 0.72 + 6.1 * v ** 0.92 + 0.35 * u * (1 - v), mix(z0, z1, k)]; };
  n.sheet((u, v) => fin(u, v, 0.03), less(ribs * 4, fine, ribs), less(16, fine, 5), (u, v) => by(tone(0.15 + 0.85 * u * (1 - v) + 0.25 * v), 0.80 + 0.24 * Math.abs(Math.sin(u * Math.PI * ribs))), OF.shell, { flip: true }); n.sheet((u, v) => fin(u, v, -0.03), less(ribs * 4, fine, ribs), less(12, fine, 4), "#f0dcb8", OF.litshell, { skin: (u) => [0.34, u * ribs] });
  pipe(n, (t) => { const p = fin(0, t, 0); return [p[0], p[1] - 0.35 * (1 - t), p[2]]; }, (t) => 0.085 - 0.06 * t, less(8, fine, 4), less(16, fine, 5), GOLD, OF.metal); pipe(n, (t) => { const p = fin(1, t * 0.98, 0); return [p[0], p[1], p[2] + 0.02]; }, () => 0.012, 4, less(16, fine, 5), AQUA, OF.light); ball(n, [0, 1.25, -3.55], 0.13, less(10, fine, 5), PEARL_LIGHT, OF.lamp); for (let k = 0; k < 2; k += 1) tub(n, fine, [0, 0.36, -1.9 + k * 1.15], [0.40, 0.36, 0.34], 0.2 * k, seed + k); return n.done();
};

/** The foot of something that is held up by light: a small flower of white and gold; the ray over it is one high, stretch it (`tall`). */
const rayfoot = (fine) => { const n = createNet(), m = less(24, fine, 8); n.lathe([[-0.4, 0.62], [0.10, 0.55], [0.22, 0.36], [0.30, 0.14], [0.24, 0.05]], m, by(PLASTER, 1.05), OF.shell, { ruffle: (a) => 1 + 0.12 * Math.abs(Math.cos(a * 3)) }); n.lathe([[0.235, 0.33], [0.265, 0.27]], m, GOLD, OF.metal); halo(n, fine, 0.125, 0.70, 0.035, AQUA, { sides: 30 }); return n.done(); };
const ray = (fine) => { const n = createNet(); n.bar([0, 0, 0], [0, 1, 0], 0.030, 0.014, less(6, fine, 3), AQUA, OF.light); return n.done(); };

/** Light along the hull of a boat: a line on each side just over the water, and under its keel a long leaf of light that shows through it. */
const keel = (long, beam, y = 0.10) => (fine) => { const n = createNet(), w = (t) => beam * Math.max(0, 1 - Math.abs(t) ** (t > 0 ? 2.6 : 5)) ** 0.75; for (const s of [-1, 1]) n.sheet((u, v) => { const t = mix(-0.96, 0.97, u); return [s * (w(t) + 0.035), y + (v - 0.5) * 0.045, -t * long]; }, less(26, fine, 8), 1, AQUA, OF.light, { face: () => [s, 0.2, 0] }); n.sheet((u, v) => { const t = mix(-1.02, 1.04, u); return [(v * 2 - 1) * (w(t * 0.95) + 0.42), -0.16, -t * long * 1.05]; }, less(20, fine, 7), 2, (u, v) => by(rgb("#2fb9ae"), 0.65 * (1 - 0.75 * Math.abs(v * 2 - 1)) * Math.sin(Math.max(0.02, Math.min(0.98, u)) * Math.PI)), OF.light, { face: UP, flip: true }); return n.done(); };
const edges = (x, z, y = 0.03, w = 0.035) => (fine) => { const n = createNet(); void fine; for (const s of [-1, 1]) line(n, [s * x, y, -z], [s * x, y, z], w); return n.done(); };

/** The ways, landings, squares and boats of a kit with light in them. To be spread over that kit. */
export const lit = (kit) => {
  const out = {}, add = (name, extra) => { if (kit[name]) out[name] = [joined(kit[name][0], extra), ...kit[name].slice(1)]; }; for (const k of [0, 1, 2]) { add(`flags${k}`, edges(1.33, 0.76)); add(`boards${k}`, edges(1.30, 0.77)); } for (const k of [0, 1]) { add(`jetty${k}`, edges(1.545, 4.0, 0.012)); add(`sailer${k}`, keel(4.1, 1.25)); }
  add("jettyend", (fine) => { const n = createNet(); halo(n, fine, 0.014, 6.62, 0.045); halo(n, fine, 0.014, 3.05, 0.03); return n.done(); });
  add("place", (fine) => { const n = createNet(); halo(n, fine, 0.022, 8.78, 0.045); halo(n, fine, 0.022, 4.20, 0.03); return n.done(); }); add("yacht", keel(4.6, 1.35)); return out;
};
export { BARK, dishtree, finboat, keel, stairtree, veiltree };

const DISH = { dyes: [[0, "#1d4f56"], [0.55, "#2f8a86"], [0.86, "#8fd0b4"], [1, "#f4c58e"]], moss: [[0, "#123f48"], [0.6, "#2c7d78"], [1, "#9ad8b8"]] }, ROSY = { dyes: [[0, "#5c2f3a"], [0.5, "#b4574e"], [0.86, "#eb9d74"], [1, "#f8dcae"]], moss: [[0, "#4a2a38"], [0.6, "#a8524c"], [1, "#f0a878"]] };
/** Only what grows: `veiltree`, `stairtree` and `dishtree` (two kinds each), and the plant of the shore under the names `agave0` and `agave1`. */
export const treeShapes = () => ({
  veiltree0: [veiltree({ seed: 3, dyes: [[0, "#174a58"], [0.45, "#2f8f93"], [0.80, "#9ad6bd"], [1, "#f3b08c"]] }), TREE, true, 0.35], veiltree1: [veiltree({ seed: 8, tall: 5.4, wide: 2.5, dyes: [[0, "#8a3b3f"], [0.45, "#d9795f"], [0.80, "#f3bf90"], [1, "#fbe6c0"]] }), TREE, true, 0.3],
  stairtree0: [stairtree({ seed: 1, dyes: [[0, "#17424e"], [0.55, "#2b7f86"], [0.85, "#7cc9b0"], [1, "#e9e2a8"]] }), TREE, true, 0.4], stairtree1: [stairtree({ seed: 4, tall: 7.4, wide: 1.4, turns: 2.1, dyes: [[0, "#7a3038"], [0.5, "#c8654c"], [0.85, "#f0ac6c"], [1, "#fae3b0"]] }), TREE, true, 0.35],
  dishtree0: [dishtree({ seed: 2, ...DISH }), TREE, true, 0.6], dishtree1: [dishtree({ seed: 5, tall: 6.9, wide: 2.5, dishes: 8, ...ROSY }), TREE, true, 0.6],
  agave0: [seaflower({ seed: 1, dyes: [[0, "#2a5560"], [0.5, "#3f9a94"], [1, "#c8f0d0"]] }), SMALL, true, 0], agave1: [seaflower({ seed: 4, dyes: [[0, "#7a3a44"], [0.5, "#dc7f66"], [1, "#fbe0b4"]] }), SMALL, true, 0],
});
/** All of it, for a kit of shapes (kit.js). The names of what stood there before (`twinlamp`, `barrel`, `agave0`) are kept, so that a place changes without being laid out anew. */
export const lightShapes = () => ({
  ...treeShapes(),
  barrel: [jar, SMALL, true, 0.4], twinlamp: [floatlamp, far(40, 140, 700), true, 0.25], rayfoot: [rayfoot, SMALL, true, 0.6], ray: [ray, WAY, false, 0], telering: streetShapes().telering,
});
