/*! Open Historia — made worlds: shapes that only the special worlds have © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Built like kitWild.js, and handed to createMade as `shapes`. 1 high, or 1 to each side.
import { clamp, hash, mix, soft } from "../noise.js";
import { hewnInto } from "../kitWild.js";
import { blend, createNet, OF } from "../net.js";
import { splinters, stand } from "./glassCut.js";
import { themedKit } from "./kitThemed.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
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
  return { ...themedKit(), ...Object.fromEntries([3, 6, 11].map((seed, n) => [`brilliant${n}`, [stand(seed, { many: [9, 7, 11][n], slim: 1.7, loose: 0.4, clear: true }), [34, 130, 2400], true, 0.3]])), stone0: [splinters(2, 2, { clear: true, slim: 2.6 }), [9, 34, 110], false, 0], stone1: [splinters(5, 3, { clear: true, slim: 2.2 }), [9, 34, 110], false, 0], floe0: [floe(2), [40, 130, 500], false, 0], floe1: [floe(7), [40, 130, 500], false, 0], berg0: [berg(2), big, true, 0.7], berg1: [berg(5), big, true, 0.7], shard0: [shard(1), far, false, 0], shard1: [shard(4), far, false, 0], shard2: [shard(8), far, false, 0] };
};
