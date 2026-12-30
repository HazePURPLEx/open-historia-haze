/*! Open Historia — made worlds: what fire softens and what grows on empty worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More for kitWild.js, and built like it. Of fire: a crust that burst over its glow, rock that sagged like wax, splinters of black glass, stones with one face to a sun that never moves.
// Of life: trees like open hands, trees like bottles, candles of leaves on dark stems, towers that something small has built. Plants are in metres and take the colours `leaf` and `bark`.
import { clamp, hash, mix, ridged, soft, step } from "./noise.js";
import { hewnInto, lumpy } from "./kitWild.js";
import { leafy } from "./leaves.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), grey = (k) => [k, k, k];

/** A swelling of black crust that burst along its back, plates up on edge, and one sees into the heat. 1 to each side. */
const swell = (seed) => (fine) => {
  const n = createNet().as("crust"), split = (x, z) => z - 0.10 * Math.sin(x * 4 + seed) - 0.07 * (soft(x * 6 + 9, 0.5, seed) - 0.5), open = (x) => 0.13 * step(1, 0.35, Math.abs(x)) * (0.6 + 0.8 * soft(x * 5 + 9, 3.5, seed));
  for (const s of [-1, 1]) n.sheet((u, v) => { const X = (u - 0.5) * 2 * (s > 0 ? 1 : -1), gap = open(X), far = Math.sqrt(Math.max(0, 1 - X * X)), w = mix(gap, Math.max(gap + 0.02, far), v), z = s * w + (split(X, 0) * -1) * (1 - v), up = 0.42 * Math.max(0, 1 - (X * X + w * w)) ** 0.75, block = Math.floor((X + 0.15 * v) * 4.5 + 9), lift = 0.10 * hash(block, s + 2, seed) * step(0.75, 0, v); return [X, up + lift - 0.06, z]; }, less(40, fine, 12), less(12, fine, 5), (u, v) => { const cut = Math.abs((((u - 0.5) * 2 * (s > 0 ? 1 : -1) + 0.15 * v) * 4.5 + 9) % 1 - 0.5); return grey((0.62 + 0.4 * soft(u * 13 + 9, v * 7 + 9, seed)) * (0.45 + 0.55 * step(0.5, 0.42, cut))); }, OF.own);
  n.sheet((u, v) => { const X = (u - 0.5) * 1.9, g = open(X) + 0.03; return [X, 0.42 * Math.max(0, 1 - X * X) ** 0.75 - 0.13, (v - 0.5) * 2 * g - split(X, 0)]; }, less(26, fine, 8), 2, "#3a1208", OF.ember, { skin: (u, v) => [(0.95 - 1.3 * Math.abs(v - 0.5)) * (0.7 + 0.4 * soft(u * 9, 0.5, seed)), 0], face: () => [0, 1, 0] }); return n.done();
};
/** Rock that has gone soft and sagged: folds over folds, drops at their edge, and below it is still hot. 1 high. */
const sagged = (seed) => (fine) => {
  const n = createNet().as("stone"), folds = 4 + Math.round(2 * hash(seed, 1, 5)), form = (u, v) => { const a = -u * TURN, c = Math.cos(a), s = Math.sin(a), q = v * folds + 0.9 * soft(c * 1.3 + 9, s * 1.3 + 9, seed), t = q - Math.floor(q), fold = Math.sin(Math.PI * Math.min(1, (1 - t) * 1.25)) ** 0.8, drop = ridged(c * 3.1 + 9, s * 3.1 + Math.floor(q) * 2.3 + 9, seed + 3, 2), r = (0.52 * (1 - v) ** 0.8 + 0.13 * Math.sqrt(Math.max(0, 1 - v ** 8))) * (0.68 + 0.5 * lumpy(c * 1.2, v * 1.8, s * 1.2, seed + 1)) + 0.085 * fold * (0.6 + 0.6 * drop) * (1 - v ** 6); return [c * r + 0.30 * v * v * Math.cos(seed), v - 0.05 - 0.10 * drop * (1 - t) * step(0.02, 0.2, v), s * r + 0.30 * v * v * Math.sin(seed)]; };
  n.sheet(form, less(32, fine, 10), less(40, fine, 12), (u, v) => { const q = v * folds + 0.9 * soft(Math.cos(u * TURN) * 1.3 + 9, -Math.sin(u * TURN) * 1.3 + 9, seed), t = q - Math.floor(q); return grey(0.50 + 0.55 * step(0, 0.55, t)); }, OF.own); n.sheet((u, v) => { const [x, , z] = form(u, 0.02); return [x * (1.32 - 0.36 * v), 0.012 + 0.10 * v * v, z * (1.32 - 0.36 * v)]; }, less(32, fine, 10), 2, "#3a1208", OF.ember, { skin: (_, v) => [0.25 + 0.65 * v, 0] }); return n.done();
};
/** Black glass, as lava makes it where it cools at once: a heap of blades. */
const glass = (seed) => (fine) => { const n = createNet(), many = fine > 0.6 ? 11 : fine > 0.3 ? 7 : 4; for (let k = 0; k < many; k += 1) { const a = k * 2.4 + seed, o = k ? 0.25 + 0.6 * hash(k, 1, seed) : 0, h = k ? 0.2 + 0.6 * hash(k, 2, seed) : 1; hewnInto(n, { seed: seed * 5 + k, sides: 9, wide: 0.12 + 0.12 * hash(k, 3, seed), tall: h, taper: 0.75, sink: 0.15, steep: 0.5, at: [Math.cos(a) * o, 0, Math.sin(a) * o], lean: [Math.cos(a) * 0.45 * hash(k, 4, seed), Math.sin(a) * 0.45 * hash(k, 4, seed)], rough: 0.02, hue: (t) => grey(0.012 + 0.03 * t), kind: OF.shell, u: 9, v: 7, fine }); } return n.done(); };
/** A tall stone that has had the sun on one side ever since it stands: bleached there (to the east of the shape), black behind. 1 high. */
const faced = (d, seed) => (fine) => { const n = createNet().as("rock"), pale = blend([[0, d.sides[0], 0.75], [1, d.sides[0]]]), dark = blend([[0, d.sides[1], 0.6], [1, d.sides[1]]]); for (let k = 0; k < (fine > 0.3 ? 4 : 2); k += 1) { const a = k * 2.1 + seed, o = k ? 0.26 + 0.16 * hash(k, 1, seed) : 0; hewnInto(n, { seed: seed * 3 + k, sides: 15, wide: k ? 0.12 : 0.21, tall: k ? 0.25 + 0.4 * hash(k, 2, seed) : 1, taper: 0.45, steep: 0.55, sink: 0.12, rough: 0.12, at: [Math.cos(a) * o, 0, Math.sin(a) * o], lean: [-0.10, 0.05], hue: (h, u) => { const c = Math.cos(u * TURN) + 0.35 * (soft(h * 9 + 9, u * 5 + 9, seed) - 0.5), t = step(-0.12, 0.10, c), p = pale(h), q = dark(h); return p.map((m, i) => mix(q[i], m, t)); }, kind: OF.plain, u: 20, v: 16, fine }); } return n.done(); };

/** A tree that holds its leaves up flat like an open hand, about seven metres. */
const umbrella = (d, { seed = 3, tall = 7, wide = 4.6, arms = 6 } = {}) => (fine) => {
  const n = createNet(), bark = blend([[0, d.bark[0], 0.6], [1, d.bark[1], 0.8]]), leaf = blend([[0, d.leaf[0], 0.55], [0.5, d.leaf[0]], [1, d.leaf[1]]]), fork = [0.4 * Math.cos(seed), tall * 0.42, 0.4 * Math.sin(seed)]; n.as("bark");
  n.sheet((u, v) => { const a = u * TURN, r = mix(0.30, 0.17, v) * (1 + 0.8 * (1 - v) ** 6), b = v * v; return [fork[0] * b + Math.cos(a) * r, v * fork[1] - 0.1, fork[2] * b + Math.sin(a) * r]; }, less(9, fine), less(5, fine, 1), (_, v) => bark(v), OF.plain, { flip: false });
  for (let k = 0; k < (fine > 0.3 ? arms : 3); k += 1) { const a = k * 2.4 + seed, o = k ? wide * (0.40 + 0.34 * hash(k, 1, seed)) : wide * 0.08, y = tall * (0.86 + 0.13 * hash(k, 2, seed)) - o * 0.05, at = [fork[0] + Math.cos(a) * o, y, fork[2] + Math.sin(a) * o]; if (fine > 0.12) n.rope([fork, [mix(fork[0], at[0], 0.5), mix(fork[1], at[1], 0.62), mix(fork[2], at[2], 0.5)], [at[0], at[1] - 0.1, at[2]]], 0.075, less(5, fine), d.bark[0]);
    leafy(n, OF, at, wide * (fine > 0.3 ? 0.40 : 0.56), { many: fine > 0.6 ? 44 : fine > 0.3 ? 18 : 8, size: wide * (fine > 0.6 ? 0.19 : fine > 0.3 ? 0.30 : 0.52), flat: 0.24, seed: seed * 9 + k, hue: leaf, name: "fern", low: -0.35 }); }
  return n.done();
};
/** A tree that keeps its water in a trunk like a bottle, about nine metres, with little on its head. */
const bottle = (d, { seed = 4, tall = 9 } = {}) => (fine) => {
  const n = createNet(), bark = blend([[0, d.bark[0], 0.7], [0.5, d.bark[1], 0.9], [1, d.bark[1]]]), leaf = blend([[0, d.leaf[0], 0.6], [1, d.leaf[1]]]), top = tall * 0.70; n.as("bark"); const r = (v) => mix(1.25, 0.52, step(0.35, 1, v)) * (0.86 + 0.22 * Math.sin(Math.PI * clamp(v * 1.35))) + 0.5 * (1 - v) ** 9;
  n.sheet((u, v) => { const a = u * TURN, k = r(v) * (1 + 0.07 * Math.sin(a * 6 + seed) * (1 - v * 0.6) + 0.12 * (soft(Math.cos(a) * 1.5 + 9, Math.sin(a) * 1.5 + v * 2 + 9, seed) - 0.5)); return [Math.cos(a) * k + 0.3 * v * v, v * top - 0.15, Math.sin(a) * k]; }, less(18, fine, 7), less(12, fine, 4), (u, v) => bark(clamp(v + 0.3 * (soft(u * 9, v * 14, seed) - 0.5))), OF.plain);
  for (let k = 0; k < (fine > 0.3 ? 8 : 4); k += 1) { const a = k * 0.79 + seed, l = 1.6 + 1.5 * hash(k, 1, seed), up = 0.5 + 1.6 * hash(k, 2, seed), from = [0.3 + Math.cos(a) * 0.3, top - 0.35, Math.sin(a) * 0.3], to = [0.3 + Math.cos(a) * l, top + up, Math.sin(a) * l]; if (fine > 0.12) { n.bar(from, to, 0.22, 0.07, less(6, fine), (_, v) => bark(v)); } leafy(n, OF, to, fine > 0.3 ? 0.85 : 1.2, { many: fine > 0.6 ? 18 : fine > 0.3 ? 9 : 5, size: fine > 0.6 ? 0.62 : fine > 0.3 ? 0.9 : 1.6, flat: 0.6, seed: seed * 5 + k, hue: leaf, low: -0.4 }); }
  return n.done();
};
/** A dark stem in a coat of its own dead leaves, with a rose of living ones on its head: about three metres, two or three together. */
const candle = (d, { seed = 5 } = {}) => (fine) => {
  const n = createNet(), dead = blend([[0, d.bark[0], 0.45], [1, d.bark[1], 0.8]]), leaf = blend([[0, d.leaf[0], 0.6], [0.55, d.leaf[0], 1.1], [1, d.leaf[1]]]); for (let k = 0; k < (fine > 0.3 ? 3 : 2); k += 1) { const a = k * 2.2 + seed, o = k ? 0.75 : 0, h = k ? 1.1 + 1.0 * hash(k, 1, seed) : 2.7, x = Math.cos(a) * o, z = Math.sin(a) * o;
    n.as("bark"); n.lathe([[-0.1, 0.20], [h * 0.3, 0.24], [h * 0.8, 0.30], [h, 0.14]], less(10, fine, 5), (u, v) => dead(clamp(0.2 + 0.5 * v + 0.6 * (hash(Math.floor(u * 20), Math.floor(v * 9), seed) - 0.4))), OF.plain, { x, z, ruffle: (b, v) => 1 + 0.18 * Math.sin(b * 9 + v * 30) });
    const many = less(k ? 18 : 26, fine, 7); for (let q = 0; q < many; q += 1) { const b = q * 2.39996, t = q / many, up = mix(1.35, -0.15, t), l = (0.62 + 0.25 * t) * (k ? 0.8 : 1), c = Math.cos(b), s = Math.sin(b), w = 0.085; n.sheet((u, v) => { const e = up - 0.5 * v * v * t, p = l * v, side = (u - 0.5) * 2 * w * Math.sin(Math.PI * clamp(0.12 + v * 0.86)) ** 0.8; return [x + c * p * Math.cos(e) - s * side, h - 0.06 + p * Math.sin(e) + Math.abs(side) * 0.4, z + s * p * Math.cos(e) + c * side]; }, 2, less(3, fine, 1), (_, v) => leaf(0.15 + 0.8 * v), OF.leaf, { sway: (_, v) => v * 0.15, skin: () => [0, 0] }); } } return n.done();
};
/** A tower of earth that something small has built grain by grain, with its buttresses: 1 high. */
const mound = (seed) => (fine) => { const n = createNet().as("stone"); for (let k = 0; k < (fine > 0.3 ? 5 : 2); k += 1) { const a = k * 1.7 + seed, o = k ? 0.16 + 0.10 * hash(k, 1, seed) : 0, h = k ? 0.35 + 0.42 * hash(k, 2, seed) : 1, w = k ? 0.15 : 0.23; n.sheet((u, v) => { const b = -u * TURN, c = Math.cos(b), s = Math.sin(b), r = w * (1 - v) ** 0.62 * (0.62 + 0.38 * ridged(c * 2.3 + 9, s * 2.3 + 9 + v * 0.7, seed + k, 2) + 0.45 * lumpy(c * 2, v * h * 7, s * 2, seed + k)) + 0.012; return [Math.cos(a) * o + c * r, v * h - 0.05, Math.sin(a) * o + s * r]; }, less(k ? 12 : 18, fine, 6), less(8 + 12 * h, fine, 5), (u, v) => grey(0.66 + 0.4 * lumpy(u * 9, v * 9, 1, seed)), OF.own); } return n.done(); };

export const grownKit = (dyes) => {
  const d = { leaf: ["#4a6230", "#93a254"], bark: ["#6a5440", "#a58c70"], sides: ["#e8dcc6", "#241f1e"], ...dyes }, big = [140, 480, 6000], mid = [60, 220, 1000], tree = [50, 190, 1300];
  return {
    swell0: [swell(3), mid, true, 0.8], swell1: [swell(8), mid, true, 0.8], sagged0: [sagged(2), big, true, 0.5], sagged1: [sagged(5), big, true, 0.5], glass0: [glass(2), [40, 140, 700], true, 0.5], glass1: [glass(6), [40, 140, 700], true, 0.5], faced0: [faced(d, 2), big, true, 0.3], faced1: [faced(d, 6), big, true, 0.3],
    umbrella0: [umbrella(d), tree, true, 0.4], umbrella1: [umbrella(d, { seed: 8, tall: 5.6, wide: 3.8, arms: 5 }), tree, true, 0.4], bottle0: [bottle(d), tree, true, 1.3], bottle1: [bottle(d, { seed: 9, tall: 7.2 }), tree, true, 1.3], candle0: [candle(d), [30, 110, 500], true, 0.3], candle1: [candle(d, { seed: 8 }), [30, 110, 500], true, 0.3], mound0: [mound(3), mid, true, 0.3], mound1: [mound(7), mid, true, 0.3],
  };
};
