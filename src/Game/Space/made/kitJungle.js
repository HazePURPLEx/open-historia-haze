/*! Open Historia — made worlds: the thick green of the Liss' wild islands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For kit.js (`kit: "lissWild"`): trees on buttresses with lianas, palms whose fronds hang, great smooth leaves that shine as if wet, thickets for the edge of a wood, green that hangs down a cliff. Metres.
// Their leaves are OF.sheen (broad ones, with veins) and OF.sheens (cards of small ones): look.js gives them the sky's light. Colours: `dyes.leaf` and `dyes.bark`, or those here.
import { leafy, onLeaf } from "./leaves.js";
import { clamp, hash, mix, soft } from "./noise.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), CARDS = { leaves: OF.sheens };
const GREENS = { leaf: ["#1d3a1e", "#5d8a3a"], bark: ["#3a2f26", "#75655a"], dry: ["#4a3826", "#8a6d45"], bright: ["#2a5528", "#6d9440"] };
/** A stem or bough along points: thick as `r(t)`, its section as `round(a, t)` says. */
export const limb = (n, at, r, around, long, hue, { round = null, kind = OF.plain, sway = null } = {}) => {
  const e = 0.01, frame = (t) => { const p = at(Math.max(0, t - e)), q = at(Math.min(1, t + e)), d = q.map((v, i) => v - p[i]), l = Math.hypot(...d) || 1, w = d.map((v) => v / l), a = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [w[2], 0, -w[0]], k = a[0] * w[0] + a[1] * w[1] + a[2] * w[2], s = a.map((v, i) => v - w[i] * k), m = Math.hypot(...s); return [s.map((v) => v / m), w]; };
  n.sheet((u, v) => { const p = at(v), [s, w] = frame(v), q = [w[1] * s[2] - w[2] * s[1], w[2] * s[0] - w[0] * s[2], w[0] * s[1] - w[1] * s[0]], a = u * TURN, k = r(v) * (round ? round(a, v) : 1); return p.map((c, i) => c + (s[i] * Math.cos(a) + q[i] * Math.sin(a)) * k); }, around, long, hue, kind, { sway });
};
/** One great leaf: `at(t)` its rib, `half(t)` how broad it is there, folded up by `fold` at its rib. Its blade shows veins (look.js: `skin` is where on it one is). */
const blade = (n, at, half, side, { fold = 0.3, across = 4, long = 7, hue, torn = 0, sway = 1, wave = 0, seed = 1 }) => n.sheet((u, v) => { const x = (u - 0.5) * 2, p = at(v), w = half(v) * (1 - torn * Math.abs(x) * (hash(Math.round(v * long), x > 0 ? 1 : 2, seed) > 0.6 ? 0.5 : 0)), y = Math.abs(x) * fold * w + wave * w * Math.sin(v * 17 + (x > 0 ? 1 : 0)) * Math.abs(x); return [p[0] + side[0] * x * w, p[1] + y, p[2] + side[2] * x * w]; }, across, long, (u, v) => hue(v, Math.abs(u - 0.5) * 2), OF.sheen, { skin: (u, v) => [u, v], sway: (_, v) => v * v * sway });
/** Leaves out of one place on stalks, bent over by their own weight. */
const broad = ({ seed = 1, many = 11, tall = 2.6, wide = 0.34, stalk = 0.28, bend = 1, fold = 0.35, torn = 0, spread = 0.12, point = 0.8, wave = 0.05, stem = 0 } = {}) => (fine) => {
  const n = createNet().as("bark"), [dark, light] = GREENS.leaf, on = blend([[0, dark], [0.6, GREENS.bright[0]], [1, light]]), rib = blend([[0, "#6f8f45"], [1, "#a4bb6a"]]);
  if (stem) limb(n, (t) => [0.1 * t, stem * t, 0.05 * t], (t) => mix(0.13, 0.08, t), less(8, fine), less(4, fine, 1), blend([[0, GREENS.dry[0]], [1, "#6f7a45"]]) && ((_, v) => blend([[0, GREENS.dry[0]], [1, "#7f8a4d"]])(v)));
  for (let k = 0; k < less(many, Math.sqrt(fine), 4); k += 1) {
    const age = (k + 0.5) / many, a = k * 2.39996 + hash(k, 1, seed) * 0.5, c = Math.cos(a), s = Math.sin(a), l = tall * (0.62 + 0.38 * Math.sin(Math.PI * (0.2 + 0.75 * age))) * (0.85 + 0.3 * hash(k, 2, seed)), up = 1.42 - 0.95 * age * bend, drop = (0.55 + 1.15 * age) * bend, o = spread * age, own = 0.18 + 0.62 * (1 - age) + 0.2 * hash(k, 3, seed);
    // (The rib: straight up its stalk, then over in a bow.)
    const spine = (t) => { const e = up - drop * t * t * 1.2, r = l * (t * Math.cos(up) * 0.92 + 0.42 * drop * t * t * t), y = l * (t * Math.sin(up) - 0.30 * drop * t * t * t); void e; return [c * (o + r), stem + y, s * (o + r)]; }, on_ = (t) => spine(stalk + (1 - stalk) * t);
    if (fine > 0.3) limb(n, (t) => spine(t * stalk * 1.04), (t) => mix(0.045, 0.022, t) * Math.sqrt(tall / 2.6), 5, 2, (_, v) => rib(v));
    blade(n, on_, (t) => wide * l * 0.5 * Math.sin(Math.PI * clamp(0.04 + 0.96 * t ** point)) ** 0.62, [-s, 0, c], { fold, torn, wave, seed: seed + k, across: fine > 0.6 ? 4 : 2, long: less(9, fine, 3), sway: 0.6, hue: (v, x) => { const m = on(own * (0.75 + 0.25 * v)); return x < 0.02 ? rib(v) : m.map((q) => q * (0.86 + 0.2 * x)); } });
  } return n.done();
};
/** Round leaves in pleats, each on a long stalk. */
const pleated = ({ seed = 2, many = 12, tall = 1.9, wide = 0.62 } = {}) => (fine) => {
  const n = createNet(), on = blend([[0, GREENS.leaf[0]], [1, GREENS.bright[1]]]); for (let k = 0; k < less(many, Math.sqrt(fine), 4); k += 1) {
    const age = (k + 0.5) / many, a = k * 2.39996 + seed, out = tall * (0.10 + 0.55 * age), y = tall * (1.02 - 0.62 * age ** 1.4), mid = [Math.cos(a) * out, y, Math.sin(a) * out], lean = 0.35 + 0.7 * age, r = wide * (0.8 + 0.45 * hash(k, 1, seed)), folds = 11, tone = 0.25 + 0.6 * hash(k, 2, seed);
    if (fine > 0.3) limb(n, (t) => [mid[0] * t ** 1.5, y * t, mid[2] * t ** 1.5], () => 0.013, 4, 3, "#4d6a35");
    n.sheet((u, v) => { const b = (u - 0.5) * 5.6, q = r * v * (1 + 0.05 * Math.cos(b * folds)), p = Math.cos(b) * q, w = Math.sin(b) * q, h = 0.07 * r * Math.cos(u * folds * TURN) * v - 0.24 * r * v * v; return [mid[0] + Math.cos(a) * p * Math.cos(lean) - Math.sin(a) * w + Math.cos(a) * h * Math.sin(lean), mid[1] - p * Math.sin(lean) + h * Math.cos(lean), mid[2] + Math.sin(a) * p * Math.cos(lean) + Math.cos(a) * w + Math.sin(a) * h * Math.sin(lean)]; }, fine > 0.6 ? 33 : less(30, fine, 10), 2, (u, v) => on(tone * (0.7 + 0.3 * v)).map((c) => c * (0.80 + 0.26 * Math.cos(u * folds * TURN))), OF.sheen, { flip: true, skin: () => [0, 0], sway: (_, v) => 0.3 + 0.3 * v });
  } return n.done();
};
/** A palm: a trunk that leans and rises again, fronds in two halves that hang from their rib, dead ones against the trunk. */
const coco = ({ seed = 1, tall = 11, long = 4.4, fronds = 22, lean = 2.4 } = {}) => (fine) => {
  const n = createNet().as("bark"), bark = blend([[0, GREENS.bark[0]], [0.12, GREENS.bark[1], 0.8], [1, "#8b7d6c"]]), stem = (t) => [lean * (t * 0.5 + 0.9 * t * t - 0.4 * t * t * t), tall * t - 0.3, 0.35 * Math.sin(t * 3 + seed)], rings = fine > 0.6 ? 40 : less(12, fine, 3);
  limb(n, stem, (t) => mix(0.24, 0.125, t ** 0.6) * (1 + 0.95 * (1 - t) ** 16) * (1 + 0.05 * (Math.round(t * rings) % 2)), less(10, fine, 5), rings, (_, v) => bark(v).map((c) => c * (0.78 + 0.3 * (Math.round(v * rings) % 2))));
  const top = stem(1), on = blend([[0, GREENS.leaf[0]], [0.45, GREENS.bright[0]], [1, GREENS.bright[1]]]), dead = blend([[0, GREENS.dry[0]], [1, GREENS.dry[1]]]), skin = onLeaf("frond"), many = fine > 0.6 ? fronds : fine > 0.3 ? Math.round(fronds * 0.75) : 11;
  for (let k = 0; k < many; k += 1) {
    const age = (k + 0.5) / many, a = k * 2.39996 + hash(k, 1, seed) * 0.6, l = long * (0.72 + 0.40 * Math.sin(Math.PI * Math.min(1, 0.15 + age))) * (0.88 + 0.24 * hash(k, 2, seed)), c = Math.cos(a), s = Math.sin(a), old = age > 0.88, up = 1.32 - 1.95 * age + 0.25 * (hash(k, 3, seed) - 0.5), drop = 0.75 + 0.55 * hash(k, 4, seed), hang = 0.32 + 0.75 * age, tone = 0.18 + 0.60 * (1 - age) + 0.22 * hash(k, 5, seed), swing = 0.5 * (hash(k, 6, seed) - 0.5);
    const rib = (t) => { let r = 0.10, y = 0, go = 0; const N = 8; for (let i = 0; i < N; i += 1) { const q = Math.min(1, Math.max(0, t * N - i)); if (q <= 0) break; const e = Math.max(-1.5, up - drop * ((i + 0.5) / N) ** 1.25 * 1.7); r += (l / N) * q * Math.cos(e); y += (l / N) * q * Math.sin(e); go += (swing * q * i) / N / N; } return [top[0] + c * r - s * go * r * 0.35, top[1] + y, top[2] + s * r + c * go * r * 0.35]; };
    // (Two halves that hang down from the rib, most at the middle: from the side one sees a comb of leaves, not a sheet.)
    for (const side of fine > 0.3 ? [-1, 1] : [0]) n.sheet((u, v) => { const x = side ? side * (side > 0 ? u : 1 - u) : (u - 0.5) * 2, p = rib(v), w = long * 0.25, out = Math.abs(x) * w; return [p[0] - s * Math.sign(x) * out * Math.cos(hang), p[1] - out * Math.sin(hang) * (0.75 + 0.5 * v), p[2] + c * Math.sign(x) * out * Math.cos(hang)]; }, side ? (fine > 0.6 ? 2 : 1) : 2, fine > 0.6 ? 9 : fine > 0.3 ? 5 : 3, (u, v) => (old ? dead(0.3 + 0.7 * v * hash(k, 7, seed)) : on(tone * (0.7 + 0.45 * v)).map((q) => q * (1 - 0.25 * (side ? 1 - (side > 0 ? u : 1 - u) : 0)))), old ? OF.leaves : OF.sheens, { skin: (u, v) => skin(side ? 0.5 + side * 0.5 * (side > 0 ? u : 1 - u) : u, v), sway: (_, v) => 0.25 + 0.9 * v });
  }
  // (Dead ones hang against the trunk, and between them the fruit.)
  if (fine > 0.3) { for (let k = 0; k < 5; k += 1) { const a = k * 1.3 + seed, c = Math.cos(a), s = Math.sin(a); n.sheet((u, v) => { const x = (u - 0.5) * 0.9; return [top[0] + c * (0.16 + 0.5 * Math.sin(v * 2.4)) - s * x, top[1] - 0.1 - v * long * 0.52, top[2] + s * (0.16 + 0.5 * Math.sin(v * 2.4)) + c * x]; }, 1, 4, (_, v) => dead(0.8 - 0.6 * v), OF.leaves, { skin, sway: (_, v) => 0.4 * v }); }
    for (let k = 0; k < 6; k += 1) { const a = k * 1.05 + seed; n.lathe([[-0.17, 0.01], [-0.10, 0.10], [0, 0.13], [0.10, 0.09], [0.15, 0.01]].map(([y, r]) => [top[1] - 0.34 - 0.10 * (k % 2) + y, r]), 7, k % 3 ? "#5d6a30" : "#9a7a38", OF.sheen, { x: top[0] + Math.cos(a) * 0.24, z: top[2] + Math.sin(a) * 0.24, skin: () => [0, 0] }); } }
  return n.done();
};
/** A tree of the deep wood: roots like walls, a crown in storeys spread on long boughs, lianas down to the ground. */
const giant = ({ seed = 3, tall = 17, wide = 6.4, heaps = 13, roots = 5, lianas = 7, name = "twig" } = {}) => (fine) => {
  const n = createNet().as("bark"), bark = blend([[0, GREENS.bark[0]], [0.3, GREENS.bark[1], 0.75], [1, "#8d8276"]]), leaf = blend([[0, GREENS.leaf[0], 0.8], [0.6, GREENS.bright[0]], [1, GREENS.leaf[1]]]), fork = tall * 0.56, stem = (t) => [0.5 * Math.sin(t * 2.2 + seed), t * fork - 0.4, 0.4 * Math.sin(t * 1.7 + seed * 2)];
  limb(n, stem, (t) => mix(0.52, 0.30, t), less(roots * 6, fine, 9), less(12, fine, 4), (u, v) => { const g = 0.5 + 0.5 * Math.cos(u * TURN * roots); return bark(v).map((c) => c * (0.70 + 0.4 * g)); }, { round: (a, t) => 1 + (2.7 * (1 - t) ** 9 + 0.25) * Math.max(0, Math.cos(a * roots)) ** 3 });
  const top = stem(1), many = fine > 0.3 ? heaps : 5; for (let k = 0; k < many; k += 1) {
    const a = k * 2.39996 + seed, o = k ? wide * (0.38 + 0.52 * Math.sqrt(k / heaps)) : 0.4, r = wide * (k ? 0.24 + 0.10 * hash(k, 2, seed) : 0.36) * (fine > 0.3 ? 1 : 1.5), at = [top[0] + Math.cos(a) * o, tall * (0.98 - 0.26 * (o / wide) ** 2 + 0.10 * (hash(k, 3, seed) - 0.5)), top[2] + Math.sin(a) * o];
    if (fine > 0.3) { const low = k ? 0.52 + 0.46 * hash(k, 7, seed) : 0.94, f = stem(low), bow = (hash(k, 8, seed) - 0.5) * 1.6, c = -Math.sin(a), d = Math.cos(a), to = [at[0], at[1] - r * 0.12, at[2]], way = (t) => { const q = t ** 1.15, w = bow * Math.sin(t * Math.PI) + 0.22 * Math.sin(t * 8 + k); return [mix(f[0], to[0], q) + c * w, mix(f[1], to[1], t ** (0.72 + 0.5 * hash(k, 9, seed))), mix(f[2], to[2], q) + d * w]; }; limb(n, way, (t) => mix(0.20 - 0.06 * low, 0.045, t ** 0.7), less(6, fine, 4), less(8, fine, 3), (_, v) => bark(0.3 + 0.6 * v));
      if (fine > 0.6) for (let q = 0; q < 2; q += 1) { const g = way(0.55 + 0.2 * q), b = a + (q ? 1 : -1) * (0.7 + 0.5 * hash(k, q + 10, seed)), l = r * 0.95; limb(n, (t) => [g[0] + Math.cos(b) * l * t, g[1] + l * 0.55 * t ** 1.4, g[2] + Math.sin(b) * l * t], (t) => mix(0.075, 0.02, t), 4, 3, (_, v) => bark(0.5 + 0.4 * v)); } }
    leafy(n, CARDS, at, r, { many: fine > 0.6 ? 46 : fine > 0.3 ? 14 : 8, size: r * (fine > 0.6 ? 0.78 : fine > 0.3 ? 1.30 : 1.8), flat: 0.46, seed: seed * 7 + k, name: k % 4 === 3 ? "fine" : name, low: -0.4, hue: (v) => leaf(0.10 + 0.72 * v + 0.18 * hash(k, 4, seed)) });
  }
  if (fine > 0.3) for (let k = 0; k < lianas; k += 1) { const a = k * 2.1 + seed * 3, o = wide * (0.25 + 0.55 * hash(k, 5, seed)), x = top[0] + Math.cos(a) * o, z = top[2] + Math.sin(a) * o, y = tall * 0.80, down = (0.35 + 0.65 * hash(k, 6, seed)) * y; limb(n, (t) => [x + 0.5 * Math.sin(t * 3 + k), y - down * t, z + 0.4 * Math.sin(t * 2.3 + k * 2)], () => 0.024, 4, less(6, fine, 3), "#3d3a24", { sway: (_, v) => 0.5 * v });
    const on = onLeaf("trail"); if (k % 2) for (let q = 0; q < 3; q += 1) { const y0 = y - down * (0.05 + q * 0.28), w = 0.55 + 0.4 * hash(k, q, seed); n.sheet((u, v) => [x + (u - 0.5) * w * Math.cos(k + q), y0 - v * 1.7, z + (u - 0.5) * w * Math.sin(k + q)], 1, 2, (_, v) => leaf(0.7 - 0.3 * v), OF.sheens, { skin: on, sway: (_, v) => 0.4 + 0.3 * v }); } }
  return n.done();
};
/** A thicket as it stands at the edge of a wood: leaves of several kinds down to the ground, so that one doesn't look in. */
const thicket = ({ seed = 4, tall = 2.6, wide = 1.7 } = {}) => (fine) => {
  const n = createNet(), leaf = blend([[0, GREENS.leaf[0], 0.62], [0.55, GREENS.leaf[0], 1.25], [1, GREENS.leaf[1]]]); for (let k = 0; k < (fine > 0.3 ? 6 : 3); k += 1) { const a = k * 2.39996 + seed, o = k ? wide * (0.35 + 0.35 * hash(k, 1, seed)) : 0, r = wide * (0.40 + 0.16 * hash(k, 2, seed)) * (fine > 0.3 ? 1 : 1.35), y = tall * (k ? 0.16 + 0.42 * hash(k, 3, seed) : 0.62); leafy(n, CARDS, [Math.cos(a) * o, y, Math.sin(a) * o], r, { many: fine > 0.6 ? 34 : fine > 0.3 ? 15 : 7, size: r * (fine > 0.6 ? 0.80 : fine > 0.3 ? 1.15 : 1.7), flat: 0.95, low: -0.7, seed: seed * 5 + k, name: k % 3 === 2 ? "fine" : "twig", hue: (v) => leaf(0.05 + 0.75 * v + 0.2 * hash(k, 4, seed)) }); }
  const on = onLeaf("fern"); for (let k = 0; k < less(9, fine, 4); k += 1) { const a = k * 0.72 + seed, c = Math.cos(a), s = Math.sin(a), l = tall * (0.45 + 0.2 * hash(k, 5, seed)), o = wide * 0.55; n.sheet((u, v) => { const out = o + l * 0.75 * v, x = (u - 0.5) * l * 0.55; return [c * out - s * x, l * (0.10 + 0.95 * v - 0.85 * v * v), s * out + c * x]; }, 2, 4, (_, v) => leaf(0.35 + 0.5 * v), OF.sheens, { skin: on, sway: (_, v) => 0.6 * v }); } return n.done();
};
/** What hangs down a cliff from its edge: a cushion on top and strands below it, all round, so that it needs no turning. */
const drape = ({ seed = 5, long = 6, wide = 1.5 } = {}) => (fine) => {
  const n = createNet(), leaf = blend([[0, GREENS.leaf[0], 0.6], [0.5, GREENS.leaf[0], 1.3], [1, GREENS.leaf[1]]]), on = onLeaf("trail"), fern = onLeaf("fine"); leafy(n, CARDS, [0, 0, 0], wide * 0.72, { many: less(30, fine, 9), size: wide * (0.62 / Math.sqrt(Math.max(0.3, fine))), flat: 0.6, seed, hue: (v) => leaf(0.15 + 0.8 * v) });
  for (let k = 0; k < less(20, Math.sqrt(fine), 7); k += 1) { const a = k * 2.39996 + seed, c = Math.cos(a), s = Math.sin(a), l = long * (0.35 + 0.65 * hash(k, 1, seed)), o = wide * (0.45 + 0.45 * hash(k, 2, seed)), w = wide * (0.7 + 0.4 * hash(k, 3, seed)), tone = 0.25 + 0.5 * hash(k, 4, seed); n.sheet((u, v) => { const x = (u - 0.5) * w * (1 - 0.35 * v), r = o + 0.25 * Math.sin(v * 4 + k); return [c * r - s * x, 0.25 - l * v, s * r + c * x]; }, 1, less(5, fine, 2), (_, v) => leaf(tone + 0.25 * (1 - v)), OF.sheens, { skin: k % 3 ? on : fern, sway: (_, v) => 0.5 * v, face: () => [c * 0.94, 0.35, s * 0.94] }); } return n.done();
};
/** A fern whose fronds have leaves one can count: a rib in a bow and two rows of small blades; far off, cards. */
const bracken = ({ seed = 6, many = 15, long = 1.5, rows = 15 } = {}) => (fine) => {
  const n = createNet(), on = blend([[0, GREENS.leaf[0]], [0.5, GREENS.bright[0]], [1, GREENS.bright[1]]]), card = onLeaf("fern"), near = fine > 0.6; for (let k = 0; k < less(many, Math.sqrt(fine), 6); k += 1) {
    const age = (k + 0.5) / many, a = k * 2.39996 + 0.4 * hash(k, 1, seed), c = Math.cos(a), s = Math.sin(a), l = long * (0.7 + 0.5 * hash(k, 2, seed)), up = 1.35 - 0.75 * age, drop = 0.9 + 0.7 * age, tone = 0.2 + 0.55 * (1 - age) + 0.25 * hash(k, 3, seed), rib = (t) => { const r = l * (t * Math.cos(up) + 0.34 * drop * t * t), y = l * (t * Math.sin(up) - 0.42 * drop * t * t * t); return [c * (0.05 + r), y, s * (0.05 + r)]; };
    if (!near) { n.sheet((u, v) => { const p = rib(v), x = (u - 0.5) * l * 0.42; return [p[0] - s * x, p[1] - Math.abs(x) * 0.25, p[2] + c * x]; }, 2, 4, (_, v) => on(tone * (0.7 + 0.4 * v)), OF.sheens, { skin: card, sway: (_, v) => 0.5 * v }); continue; }
    limb(n, rib, (t) => mix(0.012, 0.003, t), 3, 5, (_, v) => on(tone * 0.5 + 0.4 * v), { sway: (_, v) => 0.5 * v });
    for (let q = 0; q < rows; q += 1) for (const side of [-1, 1]) { const t = 0.16 + 0.83 * (q / rows), p = rib(t), e = rib(Math.min(1, t + 0.05)), w = l * 0.21 * Math.sin(Math.PI * (0.16 + 0.80 * (q / rows)) ) ** 0.8, b = l * 0.030, f = e.map((v, i) => v - p[i]), m = Math.hypot(...f) || 1, hue = on(tone * (0.72 + 0.35 * t) + 0.12 * hash(q, k, seed));
      n.sheet((u, v) => { const x = side * v * w, z = (u - 0.5) * 2 * b * (v < 0.4 ? 1 : 1 - 0.92 * (v - 0.4) / 0.6) * (side > 0 ? 1 : -1) + v * v * w * 0.42; return [p[0] - s * x + (f[0] / m) * z, p[1] + (f[1] / m) * z - 0.30 * v * v * w + 0.10 * v * w, p[2] + c * x + (f[2] / m) * z]; }, 1, 2, (_, v) => hue.map((g) => g * (0.82 + 0.28 * v)), OF.sheen, { skin: () => [0, 0], sway: () => 0.5 * t }); }
  } return n.done();
};
/** Low broad leaves that cover the ground under everything else. */
const cover = (seed) => broad({ seed, many: 7, tall: 0.62, wide: 0.62, stalk: 0.42, bend: 1.15, fold: 0.15, point: 0.62, spread: 0.12 });
export const jungleShapes = () => {
  const tree = [42, 150, 1000], plant = [22, 70, 300]; return {
    coco0: [coco(), tree, true, 0.4], coco1: [coco({ seed: 6, tall: 14.5, long: 4.9, fronds: 24, lean: 3.8 }), tree, true, 0.4], coco2: [coco({ seed: 9, tall: 7, long: 3.9, fronds: 19, lean: 1.2 }), tree, true, 0.4],
    giant0: [giant(), tree, true, 0.7], giant1: [giant({ seed: 8, tall: 22, wide: 7.8, heaps: 15, roots: 4, lianas: 9 }), tree, true, 0.8], giant2: [giant({ seed: 13, tall: 11, wide: 4.6, heaps: 10, roots: 6, lianas: 4, name: "fine" }), tree, true, 0.55],
    thicket0: [thicket(), [24, 85, 420], true, 0], thicket1: [thicket({ seed: 9, tall: 3.4, wide: 2.0 }), [24, 85, 420], true, 0], thicket2: [thicket({ seed: 12, tall: 1.7, wide: 1.5 }), [24, 85, 420], true, 0],
    broad0: [broad({ torn: 1, stem: 1.5, tall: 2.9, wide: 0.27, stalk: 0.16, many: 10 }), plant, true, 0], broad1: [broad({ seed: 5, many: 9, tall: 1.9, wide: 0.52, stalk: 0.44, point: 0.6, fold: 0.18, bend: 1.1 }), plant, true, 0], broad2: [broad({ seed: 9, many: 16, tall: 1.5, wide: 0.17, stalk: 0.05, fold: 0.5, bend: 0.8 }), plant, true, 0],
    bracken0: [bracken(), [15, 60, 260], true, 0], bracken1: [bracken({ seed: 11, many: 12, long: 1.05, rows: 13 }), [13, 52, 220], true, 0],
    pleat: [pleated(), [16, 48, 220], true, 0], cover0: [cover(3), [18, 46, 0], false, 0], cover1: [cover(7), [18, 46, 0], false, 0], drape0: [drape(), [36, 120, 700], true, 0], drape1: [drape({ seed: 11, long: 9.5, wide: 2.1 }), [36, 120, 700], true, 0],
  };
};
void soft;
