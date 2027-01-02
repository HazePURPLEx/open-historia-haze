/*! Open Historia — creatures: the net of a jelly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The lump, and what floats in it. How it is drawn and hops: jelly.js. Pure.
import { soft } from "../noise.js";
import { createNet, SORT } from "./net.js";
import { clamp, mix, unit } from "./skinned.js";

const TURN = Math.PI * 2, BONES = ["low", "mid", "top"];
/** `g.jelly`: { r: how wide, tall, lumps, core, bubbles, grit }. Gives what grow() gives, and `skin`: the net of the lump itself. */
export const growJelly = (g, fine = 1) => {
  const { r, tall, lumps, core, bubbles, grit } = g.jelly, C = g.coat, s = g.seed, more = fine > 0.6, some = fine > 0.3, by = (y) => { const t = clamp(y / tall) * 2; return t < 1 ? [["low", 1 - t], ["mid", t]] : [["mid", 2 - t], ["top", t - 1]]; };
  // (Its outline from the ground up: it sags over its own foot, and is rounder above.)
  const at = (u, v, k = 1) => { const a = u * TURN, t = v * Math.PI, lump = 1 + lumps * ((soft(Math.cos(a) * 1.3 + 9, Math.sin(a) * 1.3 + v * 2.2 + 5, s) - 0.5) * 2), y = tall * (0.04 + 0.96 * (0.5 - 0.5 * Math.cos(Math.PI * v ** 0.90))), w = r * Math.max(0, Math.sin(t)) ** mix(0.34, 0.66, clamp(v * 1.8)) * mix(1.12, 0.86, v) * lump; return [Math.sin(a) * w * k, mix(tall * 0.5, y, k), Math.cos(a) * w * k]; };
  const skin = createNet(BONES); skin.sheet((u, v) => { const p = at(u, v); return { p, n: v < 0.001 ? [0, -1, 0] : v > 0.999 ? [0, 1, 0] : null, colour: C.side, own: [0, 0, 0, 0], by: by(p[1]) }; }, more ? 44 : some ? 24 : 12, more ? 26 : some ? 14 : 8, SORT.skin, null, { flip: true });
  const net = createNet(BONES), ball = (p, q, what, colour, own, sides = more ? 12 : some ? 7 : 4, shape = null) => net.sheet((a, b) => { const t = b * Math.PI, n = [Math.sin(t) * Math.cos(a * TURN), Math.cos(t), Math.sin(t) * Math.sin(a * TURN)], k = shape ? shape(n) : 1; return { p: [p[0] + n[0] * q * k, p[1] + n[1] * q * k, p[2] + n[2] * q * k], n, colour, own: typeof own === "function" ? own(n) : own }; }, sides, Math.max(3, sides >> 1), what, by(p[1]), { flip: true });
  for (const m of [1, -1]) { const way = unit([m * 0.42, 0, 1]), p = [way[0] * r * 0.72, tall * 0.57, way[2] * r * 0.72], e = r * 0.115, u = unit([way[2], 0, -way[0]]); ball(p, e, SORT.eye, C.eye, (n) => { const front = n[0] * way[0] + n[2] * way[2], x = n[0] * u[0] + n[2] * u[2]; return front > 0 ? [x, n[1] - 0.12, 0, 0] : [1, 1, 0, 0]; }, more ? 18 : some ? 9 : 5); ball([p[0] + way[0] * e * 0.86 + u[0] * e * 0.3, p[1] + e * 0.42, p[2] + way[2] * e * 0.86 + u[2] * e * 0.3], e * 0.16, SORT.lamp, [1, 1, 1], [-1, 0.3, 0, 0], more ? 7 : 4); }
  if (core) for (let n = 0; n < core; n += 1) { const a = n * 2.4 + s, d = n ? r * 0.17 : 0, p = [Math.sin(a) * d, tall * (0.40 + 0.10 * Math.sin(n * 1.7)), Math.cos(a) * d - r * 0.12]; ball(p, r * (n ? 0.10 : 0.17), C.glows ? SORT.lamp : SORT.horn, C.glows ? C.glow : C.horn, [-1, 1, 0, 0]); }
  for (let n = 0; some && n < bubbles; n += 1) { const a = soft(n * 3.1, 2, s) * TURN * 2, h = 0.14 + 0.70 * soft(n * 5.7, 4, s + 2), d = r * 0.72 * Math.sqrt(soft(n * 2.3, 9, s + 5)) * Math.sin(Math.PI * Math.min(0.9, h + 0.1)) ** 0.6; ball([Math.sin(a) * d, tall * h, Math.cos(a) * d], r * (0.018 + 0.05 * soft(n * 7.9, 1, s) ** 2), SORT.lamp, C.bubble, [-1, 0.05, 0, 0], more ? 10 : 5); }
  for (let n = 0; some && n < grit; n += 1) { const a = soft(n * 4.3, 8, s) * TURN * 2, d = r * (0.12 + 0.55 * soft(n * 2.9, 3, s)), q = r * (0.03 + 0.075 * soft(n * 6.1, 5, s)); ball([Math.sin(a) * d, tall * (0.10 + 0.26 * soft(n * 3.7, 6, s)), Math.cos(a) * d], q, SORT.horn, C.horn, [-1, -1, 2, 0], more ? 14 : 6, (v) => 0.75 + 0.5 * soft(v[0] * 1.9 + n * 3, v[1] * 1.9 + v[2] * 1.3 + 7, s)); }
  const bones = [[0, 0.5], [0.5, 1], [1, 1.1]].map(([a, b], n) => ({ name: BONES[n], at: [0, tall * a, 0], to: [0, tall * b, 0], on: n - 1 })); return { net: net.done(), skin: skin.done(), bones, size: { long: r * 2.2, high: tall, front: r * 1.1, rear: -r * 1.1 }, eye: tall * 0.6 };
};
