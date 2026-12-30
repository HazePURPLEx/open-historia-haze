/*! Open Historia — made worlds: single stones and ores to find on empty worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// More for kitWild.js, and built like it: a rock on a thin neck, a boulder that broke in two, iron from the sky, copper that grew like a tree, malachite, round stones of iron, a wall that the weather left.
import { clamp, hash, mix, ridged, soft, step } from "./noise.js";
import { hewnInto } from "./kitWild.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), grey = (k) => [k, k, k];
/** A great rock on a neck the wind has worn thin: 1 high. */
const balanced = (seed) => (fine) => {
  const n = createNet().as("rock"), neck = (h) => mix(0.34, 0.105, step(0, 0.75, h)) + 0.03 * Math.sin(h * 21 + seed);
  n.sheet((u, v) => { const a = -u * TURN, h = v * 0.50, k = 0.8 + 0.4 * soft(Math.cos(a) * 1.6 + 9, Math.sin(a) * 1.6 + h * 5 + 9, seed); return [Math.cos(a) * neck(v) * k, h - 0.05, Math.sin(a) * neck(v) * k]; }, less(18, fine, 7), less(18, fine, 6), (_, v) => { const b = 0.5 + 0.5 * Math.sin(v * 26); return [0.80 + 0.2 * b, 0.78 + 0.18 * b, 0.76 + 0.14 * b]; }, OF.own);
  hewnInto(n, { seed: seed + 3, sides: 19, wide: 0.44, tall: 0.56, taper: 0.1, sink: 0, at: [0.03, 0.42, 0.02], rough: 0.08, u: 26, v: 18, fine }); return n.done();
};
/** A boulder that split from top to bottom, long ago. */
const split = (seed) => (fine) => {
  const n = createNet().as("rock"), tell = (s) => (u, v) => { const a = u * Math.PI, e = (v - 0.5) * Math.PI, c = Math.cos(e), x = Math.sin(a) * c, z = Math.cos(a) * c, y = Math.sin(e), k = 0.86 + 0.30 * soft(x * 1.6 * s + 9, z * 1.8 + y * 1.4 + 9, seed) + 0.05 * soft(x * 7 + 9, z * 7 + y * 6 + 9, seed + 1), open = 0.07 + 0.10 * (y + 1) * 0.5; return [s * (x * k * 0.72 + open) + s * 0.10 * y, (y * k * 0.62 + 0.42) * (s > 0 ? 1 : 0.92), z * k]; };
  for (const s of [-1, 1]) { const at = tell(s), rag = (y, z) => 0.035 * s * (ridged(y * 2.4 + 9, z * 2.4 + 9, seed + 5, 3) - 0.4); n.sheet(at, less(20, fine, 8), less(16, fine, 6), (_, v) => grey(0.62 + 0.42 * v), OF.own, { flip: s > 0 }); n.sheet((u, v) => { const p = at(0, v), q = at(1, v), t = u, x = mix(p[0], q[0], t), y = mix(p[1], q[1], t), z = mix(p[2], q[2], t); return [x + rag(y, z) * Math.sin(Math.PI * t) * Math.sin(Math.PI * v), y, z]; }, less(10, fine, 3), less(16, fine, 6), () => grey(1.05), OF.own, { flip: s < 0 }); }
  return n.done();
};
/** Iron that fell from the sky: dark, melted smooth, pressed in as by thumbs. */
const meteor = (seed) => (fine) => { const n = createNet().as("stone", true), on = blend([[0, "#1c1a1a"], [0.6, "#4a4644"], [1, "#8a8480"]]); n.sheet((u, v) => { const a = -u * TURN, e = (v - 0.5) * Math.PI, c = Math.cos(e), x = Math.cos(a) * c, z = Math.sin(a) * c, y = Math.sin(e), dents = soft(x * 3.1 + 9, z * 3.1 + y * 2.7 + 9, seed), k = 0.80 + 0.34 * soft(x * 1.3 + 9, z * 1.3 + y + 9, seed + 1) - 0.20 * step(0.55, 0.80, dents); return [x * k * 1.15, y * k * 0.72 + 0.40, z * k * 0.85]; }, less(30, fine, 9), less(20, fine, 7), (u, v) => on(clamp(0.25 + 0.6 * v + 0.3 * (soft(u * 12, v * 12, seed) - 0.5))), OF.shell); return n.done(); };
/** Copper as it grows in the rock: branches at even angles, bare metal at the tips, green below. */
const copper = (seed) => (fine) => {
  const n = createNet().as("stone", true), on = blend([[0, "#2f6a58", 0.8], [0.35, "#4a8a70"], [0.55, "#8a4a2a"], [0.85, "#c8713c"], [1, "#e89a5c"]]), sides = fine > 0.6 ? 5 : 3, grow = (at, way, long, thick, deep, id) => {
    const to = at.map((v, k) => v + way[k] * long); n.bar(at, to, thick, thick * 0.55, sides, (_, v) => on(clamp((at[1] + (to[1] - at[1]) * v) * 0.95)), OF.shell); if (deep >= (fine > 0.6 ? 2 : 1)) return; const many = deep ? 3 : 6;
    for (let k = 1; k <= many; k += 1) { const t = k / (many + 0.4), side = k % 2 ? 1 : -1, a = 1.05 + 0.2 * (hash(k, id, seed) - 0.5), across = Math.hypot(way[0], way[2]) < 0.3 ? [Math.cos(id * 1.9 + k * 1.571), 0, Math.sin(id * 1.9 + k * 1.571)] : [-way[2], 0.2, way[0]], w = way.map((v, q) => v * Math.cos(a) + across[q] * Math.sin(a) * side), l = Math.hypot(...w); grow(at.map((v, q) => v + way[q] * long * t), w.map((v) => v / l), long * (deep ? 0.42 : 0.52) * (1.15 - 0.6 * t), thick * 0.62, deep + 1, id * 7 + k); }
  }; for (let k = 0; k < (fine > 0.3 ? 4 : 2); k += 1) { const a = k * 1.7 + seed, o = k ? 0.22 : 0, l = [0.28 * Math.cos(a) * (k ? 1 : 0.2), 1, 0.28 * Math.sin(a) * (k ? 1 : 0.2)], m = Math.hypot(...l); grow([Math.cos(a) * o, -0.05, Math.sin(a) * o], l.map((v) => v / m), k ? 0.45 + 0.3 * hash(k, 1, seed) : 0.95, 0.045, 0, k + 1); } return n.done();
};
/** Round stones of iron that weathered out of the ground, a handful. */
const orbs = (seed) => (fine) => { const n = createNet(), on = blend([[0, "#2a2528"], [1, "#77727a"]]), many = fine > 0.6 ? 9 : fine > 0.3 ? 5 : 3; for (let k = 0; k < many; k += 1) { const a = k * 2.4, o = 0.95 * Math.sqrt(k / many), r = 0.10 + 0.16 * hash(k, 1, seed), x = Math.cos(a) * o, z = Math.sin(a) * o; n.sheet((u, v) => { const b = -u * TURN, e = (v - 0.5) * Math.PI; return [x + Math.cos(b) * Math.cos(e) * r, r * 0.55 + Math.sin(e) * r, z + Math.sin(b) * Math.cos(e) * r]; }, less(10, fine, 5), less(7, fine, 4), (_, v) => on(v), OF.shell); } return n.done(); };
/** Balls of malachite grown into one another, each with its rings. */
const malachite = (seed) => (fine) => { const n = createNet().as("stone", true), dark = blend([[0, "#0f4a38"], [0.5, "#1f7a58"], [1, "#6fc49a"]]), many = fine > 0.6 ? 9 : fine > 0.3 ? 5 : 3; for (let k = 0; k < many; k += 1) { const a = k * 2.4 + seed, o = k ? 0.22 + 0.50 * Math.sqrt(k / many) : 0, r = k ? 0.20 + 0.20 * hash(k, 1, seed) : 0.44, y = k ? 0.10 + 0.25 * hash(k, 2, seed) : 0.34; n.sheet((u, v) => { const b = -u * TURN, e = (v - 0.5) * Math.PI, c = Math.cos(e), q = r * (0.93 + 0.14 * soft(Math.cos(b) * 2.5 * c + 9, Math.sin(b) * 2.5 * c + v * 4 + 9, seed + k)); return [Math.cos(a) * o + Math.cos(b) * c * q, y + Math.sin(e) * q, Math.sin(a) * o + Math.sin(b) * c * q]; }, less(16, fine, 7), less(16, fine, 6), (u, v) => dark(clamp(0.5 + 0.42 * Math.sin(v * 44 + 3 * soft(u * 6 + 9, v * 6 + 9, seed + k)))), OF.plain); } return n.done(); };
/** A wall that stood in a crack of the rock and stayed when the rock went: long, thin, broken off. It lies from west to east, 1 half long. */
const fin = (seed) => (fine) => { const n = createNet().as("rock"), top = (t) => (0.35 + 0.65 * soft(t * 3 + 9, 0.5, seed)) * step(0, 0.10, 0.5 - Math.abs(t - 0.5)) * (0.86 + 0.14 * step(0.45, 0.55, soft(t * 13 + 9, 0.5, seed + 1))), thick = (t, h) => 0.075 * (1.25 - 0.6 * h) * (0.7 + 0.6 * soft(t * 6 + 9, h * 3 + 9, seed + 2)), bend = (t) => 0.10 * (soft(t * 2.5 + 9, 3.5, seed + 3) - 0.5); for (const s of [-1, 1]) n.sheet((u, v) => { const t = s > 0 ? u : 1 - u, h = v * top(t); return [(t - 0.5) * 2, h - 0.06, bend(t) + s * thick(t, v) * (v > 0.98 ? 0.35 : 1)]; }, less(40, fine, 10), less(10, fine, 4), (_, v) => grey(0.72 + 0.34 * v), OF.own); return n.done(); };

export const stoneKit = () => {
  const big = [140, 480, 6000], mid = [60, 220, 1000], small = [30, 90, 320];
  return { balanced0: [balanced(2), big, true, 0.3], balanced1: [balanced(6), big, true, 0.3], split0: [split(3), [90, 300, 2000], true, 0.8], split1: [split(8), [90, 300, 2000], true, 0.8], meteor0: [meteor(4), mid, true, 0.8], meteor1: [meteor(9), mid, true, 0.8], copper0: [copper(2), small, true, 0.3], copper1: [copper(5), small, true, 0.3], orbs0: [orbs(3), [18, 46, 0], false, 0], orbs1: [orbs(8), [18, 46, 0], false, 0], malachite0: [malachite(2), mid, true, 0.7], malachite1: [malachite(7), mid, true, 0.7], fin0: [fin(3), mid, true, 0], fin1: [fin(9), mid, true, 0] };
};
