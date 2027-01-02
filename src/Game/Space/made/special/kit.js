/*! Open Historia — made worlds: shapes that only the special worlds have © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Built like kitWild.js, and handed to createMade as `shapes`. 1 high, or 1 to each side.
import { clamp, hash, mix, soft } from "../noise.js";
import { hewnInto } from "../kitWild.js";
import { blend, createNet, OF } from "../net.js";
import { themedKit } from "./kitThemed.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
/** One cut stone: six or eight sides between two points, its girdle above its middle. `from`: its foot, `way`: where it points, `lot`: which one it is. Each facet is a net of its own, so that its edges stay sharp. */
const cutStone = (n, from, way, long, thick, seed, lot, hue, cells = 0) => {
  const l = Math.hypot(...way), w = way.map((v) => v / l), s0 = Math.abs(w[1]) > 0.95 ? [1, 0, 0] : [-w[2], 0, w[0]], m = Math.hypot(...s0), s = s0.map((v) => v / m), t = [w[1] * s[2] - w[2] * s[1], w[2] * s[0] - w[0] * s[2], w[0] * s[1] - w[1] * s[0]], many = 6 + 2 * (seed % 2);
  const at = (a, h, r) => from.map((v, i) => v + w[i] * h * long + (s[i] * Math.cos(a) + t[i] * Math.sin(a)) * r * thick), corner = (k) => ((k % many) / many) * TURN + 0.30 * (hash(k % many, 1, seed) - 0.5), girdle = (k) => 0.52 + 0.14 * hash(k % many, 2, seed), out = (k) => 0.86 + 0.26 * hash(k % many, 3, seed), tip = at(seed, 1, 0.10);
  for (let k = 0; k < many; k += 1) { const a = at(corner(k), girdle(k), out(k)), b = at(corner(k + 1), girdle(k + 1), out(k + 1)), c = at(corner(k), 0.02, out(k) * 0.62), d = at(corner(k + 1), 0.02, out(k + 1) * 0.62), tone = 0.25 + 0.75 * hash(k, 4, seed);
    // (What one sees in a cut stone is its other sides, broken up: so each side is broken into smaller ones, `cells` times over, most of them dark, a few white, and now and then one that splits the light.)
    let lotNo = 0; const shade = () => { lotNo += 1; const own = hash(lotNo, k, seed + 20), fire = hash(lotNo, k, seed + 30), from_ = tone * (0.03 + 1.25 * own ** 3.4), to_ = from_ * (0.25 + 0.9 * hash(lotNo, k, seed + 50)), hue_ = fire > 0.975 ? [1.0, 0.66, 0.36] : fire > 0.95 ? [0.45, 0.95, 0.88] : hue; return (_, v) => hue_.map((x) => x * mix(from_, to_, v)); };
    const cut = (e, f, g, deep) => { if (!deep) { const on = shade(); n.sheet((u, v) => e.map((x, i) => mix(mix(x, f[i], u), g[i], v * 0.995)), 1, 1, on, OF.ice, { skin: () => [0.22, 0], flip: true }); return; } const a1 = 0.22 + 0.28 * hash(deep, k, seed + 60), b1 = 0.22 + 0.28 * hash(deep, k, seed + 61), mid = e.map((x, i) => x * (1 - a1 - b1) + f[i] * a1 + g[i] * b1); cut(e, f, mid, deep - 1); cut(f, g, mid, deep - 1); cut(g, e, mid, deep - 1); };
    cut(a, b, tip, cells); cut(d, a, c, cells); cut(d, b, a, cells); }
};
/** Diamond that grew out of the graphite: one great stone, others leaning away from it, out of a burst crust of soot. */
const brilliant = (seed, many = 9) => (fine) => {
  const n = createNet(), all = fine > 0.6 ? many : fine > 0.3 ? 6 : 3, hue = [0.62, 0.88, 1.0]; for (let k = 0; k < all; k += 1) { const a = k * 2.39996 + seed, o = k ? 0.14 + 0.34 * hash(k, 1, seed) : 0, lean = k ? 0.25 + 1.0 * o * (1 + hash(k, 2, seed)) : 0.10, tall = k ? 0.24 + 0.46 * hash(k, 3, seed) : 1; cutStone(n, [Math.cos(a) * o, -0.03, Math.sin(a) * o], [Math.cos(a) * lean, 1, Math.sin(a) * lean], tall, tall * (0.17 + 0.09 * hash(k, 4, seed)), seed * 7 + k, hash(k, 5, seed), hue, fine > 0.6 ? (k > 3 ? 1 : 2) : fine > 0.3 ? 1 : 0); }
  n.as("rock"); if (fine > 0.3) for (let k = 0; k < (fine > 0.6 ? 12 : 6); k += 1) { const a = k * 2.39996 + seed, o = 0.26 + 0.32 * hash(k, 6, seed); hewnInto(n, { seed: seed * 5 + k, sides: 11, wide: 0.07 + 0.10 * hash(k, 7, seed), tall: 0.08 + 0.12 * hash(k, 8, seed), at: [Math.cos(a) * o, -0.02, Math.sin(a) * o], hue: (h) => [0.012 + 0.012 * h, 0.013 + 0.013 * h, 0.016 + 0.016 * h], kind: OF.plain, fine: fine * 0.6, u: 11, v: 7 }); } return n.done();
};
/** One loose stone, lying as it fell. */
const stone = (seed) => (fine) => { const n = createNet(); cutStone(n, [-0.5, 0.25, 0], [1, 0.25, 0.3 * (seed % 3)], 1.1, 0.42, seed, hash(seed, 1, 3), [0.85, 0.95, 1.0], fine > 0.6 ? 1 : 0); return n.done(); };
/** A flat floe that lies in the water, its edge blue where it broke. 1 to each side. */
const floe = (seed) => (fine) => {
  const n = createNet(), cuts = Array.from({ length: 7 }, (_, q) => [(q / 7) * TURN + 0.6 * hash(q, 1, seed), 0.62 + 0.34 * hash(q, 2, seed)]), out = (a) => { let r = 1.1; for (const [b, far] of cuts) { const c = Math.cos(a - b); if (c > 0.1) r = Math.min(r, far / c); } return r * (0.97 + 0.05 * soft(a * 7 + 9, 0.5, seed)); }, many = less(28, fine, 10), top = blend([[0, "#cfe2ea"], [1, "#fbfdfe"]]), side = blend([[0, "#1f8ea0"], [1, "#c4eef0"]]);
  n.as("snow"); n.sheet((u, v) => { const a = -u * TURN, r = out(a) * v; return [Math.cos(a) * r, 0.075 + 0.02 * soft(Math.cos(a) * r * 4 + 9, Math.sin(a) * r * 4 + 9, seed), Math.sin(a) * r]; }, many, less(4, fine, 2), (_, v) => top(0.4 + 0.6 * v), OF.plain, { flip: true });
  n.sheet((u, v) => { const a = -u * TURN, r = out(a) * (1 + 0.05 * (1 - v)); return [Math.cos(a) * r, mix(-0.10, 0.085, v), Math.sin(a) * r]; }, many, 2, (_, v) => side(v), OF.ice, { skin: () => [0.5, 0] }); return n.done();
};
/** A berg: one tilted table with a broken wall. 1 high. */
const berg = (seed) => (fine) => { const n = createNet().as("ice"), on = blend([[0, "#1f8ea0"], [0.25, "#7fd0d8"], [0.7, "#d8eef2"], [1, "#fbfdfe"]]); for (let k = 0; k < (fine > 0.3 ? 4 : 2); k += 1) { const a = k * 2.2 + seed, o = k ? 0.45 : 0; hewnInto(n, { seed: seed * 3 + k, sides: 13, wide: k ? 0.42 : 0.72, tall: k ? 0.35 + 0.4 * hash(k, 2, seed) : 0.9, taper: 0.18, steep: 0.35, sink: 0.08, rough: 0.10, at: [Math.cos(a) * o, 0, Math.sin(a) * o], lean: [0.16, 0.08], hue: (h) => on(clamp(h)), kind: OF.ice, skin: () => [0.35, 0], u: 22, v: 14, fine }); } return n.done(); };
/** A mountain that was torn out of a world: crust above, grey and broken, and below where it broke off, hot still. About 1 to each side, round its middle. */
const shard = (seed) => (fine) => {
  const n = createNet().as("rock"), crust = blend([[0, "#3a1a10"], [0.35, "#4c3a30"], [0.7, "#7c6c5e"], [1, "#a29282"]]); hewnInto(n, { seed: seed + 40, sides: 31, wide: 0.95, tall: 1.5, taper: -0.15, sink: 0.5, rough: 0.34, at: [0, -0.75, 0], lean: [0.15, 0.1], hue: (h) => crust(clamp(h)), kind: OF.plain, u: 56, v: 40, fine });
  hewnInto(n, { seed: seed + 90, sides: 23, wide: 0.74, tall: 1.1, sink: 0.5, rough: 0.34, at: [-0.10, -0.98, 0.05], hue: () => [0.16, 0.05, 0.03], kind: OF.ember, skin: (u, v) => [0.02 + 0.40 * soft(u * 13 + 9, v * 13 + 9, seed) ** 2.6, 0], u: 30, v: 22, fine });
  if (fine > 0.3) for (let k = 0; k < 5; k += 1) { const a = k * 2.4 + seed, r = 1.15 + 0.5 * hash(k, 1, seed); hewnInto(n, { seed: seed * 9 + k, sides: 12, wide: 0.10 + 0.14 * hash(k, 2, seed), tall: 0.2 + 0.25 * hash(k, 3, seed), at: [Math.cos(a) * r, 0.9 * (hash(k, 4, seed) - 0.6), Math.sin(a) * r], hue: (h) => crust(clamp(0.3 + 0.6 * h)), kind: OF.plain, u: 12, v: 9, fine }); } return n.done();
};
/** What createMade wants as `shapes`. */
export const specialKit = () => {
  const big = [140, 480, 6000], small = [30, 90, 320], far = [15000, 0, 0];
  return { ...themedKit(), brilliant0: [brilliant(3), big, true, 0.3], brilliant1: [brilliant(6, 7), big, true, 0.3], brilliant2: [brilliant(11, 11), big, true, 0.3], stone0: [stone(2), small, true, 0], stone1: [stone(5), small, true, 0], floe0: [floe(2), [40, 130, 500], false, 0], floe1: [floe(7), [40, 130, 500], false, 0], berg0: [berg(2), big, true, 0.7], berg1: [berg(5), big, true, 0.7], shard0: [shard(1), far, false, 0], shard1: [shard(4), far, false, 0], shard2: [shard(8), far, false, 0] };
};
