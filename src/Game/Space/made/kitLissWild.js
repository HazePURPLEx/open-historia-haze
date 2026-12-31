/*! Open Historia — made worlds: what stands in the wild places of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For kit.js (`kit: "lissWild"` in a description): crystals that grew in the heat, chimneys of spatter, trees the ash has killed. Built like everything in kitWild.js; metres, or stretched to its size.
import { clamp, hash, mix, soft } from "./noise.js";
import { hewnInto, lumpy } from "./kitWild.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
/** A six-sided crystal from a point along a way: its sides unlike one another, its head cut slantwise. */
const prism = (n, from, way, long, thick, hue, seed, kind, skin) => {
  const l = Math.hypot(...way), w = way.map((v) => v / l), side = Math.abs(w[1]) > 0.95 ? [1, 0, 0] : [-w[2] / Math.hypot(w[0], w[2]), 0, w[0] / Math.hypot(w[0], w[2])], up = [w[1] * side[2] - w[2] * side[1], w[2] * side[0] - w[0] * side[2], w[0] * side[1] - w[1] * side[0]];
  const at = (k, t, r) => { const a = ((k % 6) / 6) * TURN + 0.3 * (hash(k % 6, 1, seed) - 0.5), q = r * (0.8 + 0.4 * hash(k % 6, 2, seed)); return from.map((v, i) => v + w[i] * t + (side[i] * Math.cos(a) + up[i] * Math.sin(a)) * q); };
  for (let k = 0; k < 6; k += 1) { const a = 0.80 + 0.10 * hash(k, 3, seed), b = 0.80 + 0.10 * hash((k + 1) % 6, 3, seed), tip = from.map((v, i) => v + w[i] * long + side[i] * thick * 0.18), tone = 0.8 + 0.4 * hash(k, 4, seed), dye = (_, v) => hue(v).map((c) => c * tone);
    n.sheet((u, v) => { const p = at(k, v * mix(a, b, u) * long, thick * (0.86 + 0.14 * v)), q = at(k + 1, v * mix(a, b, u) * long, thick * (0.86 + 0.14 * v)); return p.map((c, i) => mix(c, q[i], u)); }, 1, 2, (u, v) => dye(u, v * 0.85), kind, { skin });
    n.sheet((u, v) => { const p = at(k, a * long, thick), q = at(k + 1, b * long, thick); return p.map((c, i) => mix(mix(c, q[i], u), tip[i], v * 0.94)); }, 1, 1, (u, v) => dye(u, 0.85 + 0.15 * v), kind, { skin }); }
};
/** Crystals the heat has grown: clear and dark red at the foot, honey at the tips, out of a burst crust that still glows between them. 1 high. */
const heatglass = (seed) => (fine) => {
  const n = createNet(), hue = blend([[0, "#5a1206"], [0.4, "#6e1a08"], [1, "#a83c10"]]), many = fine > 0.6 ? 13 : fine > 0.3 ? 8 : 4;
  for (let k = 0; k < many; k += 1) { const a = k * 2.39996 + seed, o = k ? 0.10 + 0.30 * hash(k, 1, seed) : 0, l = k ? 0.26 + 0.52 * hash(k, 2, seed) ** 1.4 : 0.98, lean = 0.10 + o * 1.5; prism(n, [Math.cos(a) * o, -0.06, Math.sin(a) * o], [Math.cos(a) * lean, 1, Math.sin(a) * lean], l, (0.045 + 0.05 * hash(k, 3, seed)) * (k ? 1 : 1.35), hue, seed * 9 + k, OF.ember, (u, v) => [(0.05 + 0.40 * (1 - v) ** 2.2) * (0.8 + 0.4 * hash(k, 8, seed)), 1]); }
  n.as("rock"); if (fine > 0.3) for (let k = 0; k < 9; k += 1) { const a = k * 0.72 + seed, o = 0.42 + 0.12 * hash(k, 5, seed); hewnInto(n, { seed: seed * 5 + k, sides: 11, wide: 0.13 + 0.08 * hash(k, 6, seed), tall: 0.14 + 0.12 * hash(k, 7, seed), at: [Math.cos(a) * o, -0.03, Math.sin(a) * o], hue: (h) => [0.040 + 0.05 * h, 0.032 + 0.04 * h, 0.030 + 0.035 * h], kind: OF.plain, fine: fine * 0.6, u: 12, v: 8 }); }
  n.sheet((u, v) => { const a = -u * TURN, r = 0.50 * v; return [Math.cos(a) * r, 0.055 * (1 - v * v) + 0.012 * Math.sin(a * 7 + v * 9), Math.sin(a) * r]; }, less(22, fine, 8), less(5, fine, 2), "#1a0d0a", OF.ember, { skin: (u, v) => [0.62 * (1 - v) * (0.6 + 0.8 * hash(Math.round(u * 22), Math.round(v * 5), seed)), 0] }); return n.done();
};
/** A chimney the lava has spat up drop by drop, its throat still hot. 1 high. */
const spatter = (seed) => (fine) => {
  const n = createNet().as("rock"), out = (v) => mix(0.52, 0.13, v ** 0.55), at = (u, v) => { const a = -u * TURN, c = Math.cos(a), s = Math.sin(a), lump = lumpy(c * 2.2, v * 6, s * 2.2, seed) * 0.55 + lumpy(c * 5, v * 13, s * 5, seed + 2) * 0.25, r = out(v) * (0.68 + 0.75 * lump); return [c * r + 0.05 * v, v * (0.97 + 0.12 * soft(c * 2 + 9, s * 2 + 9, seed + 3)) - 0.04, s * r]; };
  n.sheet(at, less(26, fine, 9), less(26, fine, 7), (u, v) => { const k = 0.6 + 0.6 * lumpy(Math.cos(u * TURN) * 3, v * 9, Math.sin(u * TURN) * 3, seed + 5); return [k, k * 0.95, k * 0.9]; }, OF.own);
  n.sheet((u, v) => { const p = at(u, 1), q = mix(1, 0.4, v); return [mix(0.05, p[0], q), p[1] - 0.16 * v, p[2] * q]; }, less(18, fine, 8), 2, "#2a120a", OF.ember, { flip: true, skin: (_, v) => [0.25 + 0.7 * v, 0] });
  n.sheet((u, v) => [0.05 + Math.cos(u * TURN) * 0.07 * v, 0.86, -Math.sin(u * TURN) * 0.07 * v], less(10, fine, 5), 1, "#3a160a", OF.ember, { skin: () => [0.95, 0] }); return n.done();
};
/** A tree the ash has killed: grey, bare, its boughs broken short. */
const snag = (seed, tall = 6.5) => (fine) => {
  const n = createNet().as("bark"), hue = blend([[0, "#1c1817"], [0.5, "#4a433f"], [1, "#8a817a"]]), grow = (from, way, long, thick, left, id) => { const l = Math.hypot(...way), mid = from.map((v, i) => v + (way[i] / l) * long * 0.5 + (i === 1 ? 0 : (hash(id, i, seed) - 0.5) * long * 0.16)), to = from.map((v, i) => v + (way[i] / l) * long); n.rope([from, mid, to], [thick, thick * 0.8, thick * (left ? 0.62 : 0.22)][0] * 0.86, less(6, fine), (_, v) => hue(clamp(from[1] / tall + 0.2 + 0.2 * v))); if (!left) return; const many = fine > 0.6 ? 3 : 2; for (let k = 0; k < many; k += 1) { const a = hash(id, k + 5, seed) * TURN; grow(k ? mid : to, [way[0] / l + Math.cos(a) * 0.8, way[1] / l * 0.8 + 0.15, way[2] / l + Math.sin(a) * 0.8], long * (0.5 + 0.2 * hash(id, k + 9, seed)), thick * 0.55, left - 1, id * 3 + k + 1); } };
  grow([0, -0.2, 0], [0.16, 1, 0.05], tall * 0.48, 0.24, fine > 0.3 ? 3 : 1, 1); return n.done();
};
export const lissWildShapes = () => ({
  heatglass0: [heatglass(3), [50, 170, 900], true, 0.42], heatglass1: [heatglass(8), [50, 170, 900], true, 0.42], spatter0: [spatter(2), [60, 220, 1200], true, 0.45], spatter1: [spatter(7), [60, 220, 1200], true, 0.45], snag0: [snag(3), [50, 180, 800], true, 0.25], snag1: [snag(9, 5), [50, 180, 800], true, 0.25],
});
