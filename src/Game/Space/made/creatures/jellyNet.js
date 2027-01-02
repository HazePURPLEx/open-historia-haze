/*! Open Historia — creatures: the net of a jelly © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The lump, and what floats in it. How it is drawn and hops: jelly.js. Pure.
import { soft } from "../noise.js";
import { createNet, SORT } from "./net.js";
import { clamp, mix } from "./skinned.js";

const TURN = Math.PI * 2, BONES = ["low", "mid", "top"], ball_ = (v) => 0.5 - 0.5 * Math.cos(Math.PI * v), round = (v, k = 0.5) => Math.max(0, Math.sin(Math.PI * v)) ** k;
// Each shape: `up`, how high it is at v (0 at its foot, 1 at its top), `wide`, how wide there, and how its outline runs round (`ring`, by the angle). `sz`: how much longer than wide.
const FORMS = {
  dome: () => ({ up: (v) => ball_(v ** 0.9), wide: (v) => round(v, mix(0.34, 0.66, clamp(v * 1.8))) * mix(1.12, 0.86, v) }),
  drop: () => ({ up: (v) => 1 - (1 - v) ** 1.25 * (1 - 0.18 * round(v, 1)), wide: (v) => 1.12 * round(v ** 0.62, 0.55) * (1 - 0.62 * v ** 1.6) }),
  pillar: () => ({ up: (v) => mix(ball_(v), v, 0.45), wide: (v) => round(v, 0.28) * (1 - 0.10 * Math.sin(v * 9)) }),
  puddle: () => ({ up: (v) => ball_(v ** 0.8), wide: (v) => round(v, 0.5), ring: (a, v) => 1 + 0.16 * Math.sin(a * 3 + 1) * (1 - v) + 0.10 * Math.sin(a * 5 + 2) * (1 - v) }),
  cube: () => ({ up: (v) => mix(ball_(v), clamp((v - 0.16) / 0.68), 0.72), wide: (v) => round(v, 0.20), ring: (a) => 0.92 / (Math.abs(Math.cos(a)) ** 5 + Math.abs(Math.sin(a)) ** 5) ** 0.2 }),
  star: (n) => ({ up: (v) => ball_(v ** 0.9), wide: (v) => round(v, 0.5) * 1.1, ring: (a, v) => 1 + 0.30 * Math.cos(a * n) * round(v ** 0.8, 1) }),
  stack: (n) => ({ up: (v) => v, wide: (v) => { let w = 0; for (let k = 0; k < n; k += 1) { const size = (1.28 - 0.30 * k) / n * 0.62, mid = (k + 0.5) / n + (n === 2 ? 0.03 : 0.01) * (1 - k), d = (v - mid) / size; if (Math.abs(d) < 1) w = Math.max(w, Math.sqrt(1 - d * d) * (1 - 0.20 * k)); } return Math.max(w, 0.34 * round(v, 0.6)) * Math.sqrt(clamp(Math.min(v / 0.10, (1 - v) / 0.05) * 1.02) * (2 - clamp(Math.min(v / 0.10, (1 - v) / 0.05) * 1.02))); } }),
  loaf: () => ({ up: (v) => ball_(v ** 0.9), wide: (v) => round(v, 0.45), sz: 2.1, ring: (a) => 1 + 0.05 * Math.sin(a * 6) }),
  bell: () => ({ up: (v) => mix(v, ball_(v), 0.6), wide: (v) => round(v, 0.42) * mix(0.60, 1.14, clamp((v - 0.22) / 0.34) ** 2 * (3 - 2 * clamp((v - 0.22) / 0.34))), ring: (a, v) => 1 + 0.07 * Math.cos(a * 8) * clamp(1 - Math.abs(v - 0.5) * 4) }),
  knobs: () => ({ up: (v) => ball_(v ** 0.95), wide: (v) => round(v, 0.5), knobs: 9 }),
};
export const SHAPES = Object.freeze([...Object.keys(FORMS), "ring"]);
/** `g.jelly`: { form: one of SHAPES, n: how many points or balls, r: how wide, tall, lumps, core, bubbles, grit }. Gives what grow() gives, and `skin`: the net of the lump itself. It has no face. */
export const growJelly = (g, fine = 1) => {
  const { form = "dome", n: count = 5, r, tall, lumps, core, bubbles, grit } = g.jelly, C = g.coat, s = g.seed, more = fine > 0.6, some = fine > 0.3, by = (y) => { const t = clamp(y / tall) * 2; return t < 1 ? [["low", 1 - t], ["mid", t]] : [["mid", 2 - t], ["top", t - 1]]; };
  const F = form === "ring" ? null : FORMS[form](count), sz = F?.sz || 1, thick = tall * 0.155, lump = (a, v) => 1 + lumps * 2 * (soft(Math.cos(a) * 1.3 + 9, Math.sin(a) * 1.3 + v * 2.2 + 5, s) - 0.5);
  // (Soft knobs: where they stand, all round and not at its foot.)
  const knobs = F?.knobs ? Array.from({ length: F.knobs }, (_, n) => { const y = 0.1 + 0.85 * ((n + 0.5) / F.knobs), a = n * 2.4 + s, w = Math.sqrt(Math.max(0, 1 - (2 * y - 1) ** 2)); return [Math.sin(a) * w, 2 * y - 1, Math.cos(a) * w]; }) : null, knob = (a, v) => { if (!knobs) return 0; const y = 2 * ball_(v) - 1, w = Math.sqrt(Math.max(0, 1 - y * y)), p = [Math.sin(a) * w, y, Math.cos(a) * w]; let out = 0; for (const k of knobs) out += 0.34 * Math.exp(-((p[0] - k[0]) ** 2 + (p[1] - k[1]) ** 2 + (p[2] - k[2]) ** 2) * 11); return out; };
  // A point of its skin (k = 1), or one inside it, at the same height (k < 1). A ring stands upright, with a flat foot.
  const at = (u, v, k = 1) => { const a = u * TURN; if (!F) { const b = v * TURN, q = thick * k * lump(a, 0.5 + 0.4 * Math.cos(b)), R = tall * 0.5 - thick, up = R + Math.cos(b) * q; return [Math.sin(a) * up * (r * 2 / tall), Math.max(tall * 0.03, tall * 0.5 - Math.cos(a) * up), Math.sin(b) * q * 1.15]; }
    const bump = knob(a, v), w = r * F.wide(v) * (F.ring ? F.ring(a, v) : 1) * lump(a, v) + bump * r * round(v, 0.5); return [Math.sin(a) * w * k, tall * (0.04 + 0.96 * F.up(v)) + bump * tall * 0.4 * (ball_(v) - 0.35) * (v < 0.5 ? 0 : 1), Math.cos(a) * w * k * sz]; };
  const skin = createNet(BONES), cap = (v) => (F ? (v < 0.001 ? [0, -1, 0] : v > 0.999 ? [0, 1, 0] : null) : null), rough = form === "dome" || form === "puddle" ? 1 : 1.35; skin.sheet((u, v) => { const p = at(u, v); return { p, n: cap(v), colour: C.side, own: [0, 0, 0, 0], by: by(p[1]) }; }, Math.round((more ? 44 : some ? 24 : 12) * rough), Math.round((more ? 26 : some ? 14 : 8) * rough), SORT.skin, null, { flip: Boolean(F) });
  const net = createNet(BONES), ball = (p, q, what, colour, own, sides = more ? 12 : some ? 7 : 4, shape = null) => net.sheet((a, b) => { const t = b * Math.PI, n = [Math.sin(t) * Math.cos(a * TURN), Math.cos(t), Math.sin(t) * Math.sin(a * TURN)], k = shape ? shape(n) : 1; return { p: [p[0] + n[0] * q * k, p[1] + n[1] * q * k, p[2] + n[2] * q * k], n, colour, own }; }, sides, Math.max(3, sides >> 1), what, by(p[1]), { flip: true });
  // What floats in it, none bigger than there is room: `low` to `high` of its height, `q` of its width.
  const least = Math.min(r, tall * 0.5), put = (n, low, high, spread, q, draw) => { const u = soft(n * 3.1, 2, s) * 2 % 1, v = F ? mix(low, high, soft(n * 5.7, 4, s + 2)) : soft(n * 5.7, 4, s + 2), k = spread * Math.sqrt(soft(n * 2.3, 9, s + 5)), p = at(u, v, k), room = F ? Math.min(r * F.wide(v) * (F.ring ? Math.min(1, F.ring(u * TURN, v)) : 1) * (1 - k), (p[1] - tall * 0.05), (tall * 0.95 - p[1])) : thick * (1 - k); const size = Math.min(q * least, room * 0.75); if (size > least * 0.01) draw(p, size); };
  for (let n = 0; n < core; n += 1) { if (F) { const v = form === "stack" ? 0.27 : 0.45, a = n * 2.4 + s, w = Math.min(least, r * F.wide(v) * 0.8), d = n ? w * 0.18 : 0, p = at(0, v, 0); ball([p[0] + Math.sin(a) * d, p[1] + w * 0.12 * Math.sin(n * 1.7), p[2] + Math.cos(a) * d], w * (n ? 0.11 : 0.19), C.glows ? SORT.lamp : SORT.horn, C.glows ? C.glow : C.horn, [-1, 1, 0, 0]); } else ball(at((n + 0.5) / core, 0, 0), thick * (0.28 + 0.16 * (n % 2)), C.glows ? SORT.lamp : SORT.horn, C.glows ? C.glow : C.horn, [-1, 1, 0, 0]); }
  for (let n = 0; some && n < bubbles; n += 1) put(n, 0.16, 0.88, 0.8, 0.022 + 0.06 * soft(n * 7.9, 1, s) ** 2, (p, q) => ball(p, q, SORT.lamp, C.bubble, [-1, 0.05, 0, 0], more ? 10 : 5));
  for (let n = 0; some && n < grit; n += 1) put(n + 60, 0.16, 0.46, 0.72, 0.035 + 0.09 * soft(n * 6.1, 5, s), (p, q) => ball(p, q, SORT.horn, C.horn, [-1, -1, 2, 0], more ? 14 : 6, (v) => 0.75 + 0.5 * soft(v[0] * 1.9 + n * 3, v[1] * 1.9 + v[2] * 1.3 + 7, s)));
  const bones = [[0, 0.5], [0.5, 1], [1, 1.1]].map(([a, b], n) => ({ name: BONES[n], at: [0, tall * a, 0], to: [0, tall * b, 0], on: n - 1 })), half = F ? r * sz * 1.1 : r; return { net: net.done(), skin: skin.done(), bones, size: { long: Math.max(r, half) * 2, high: tall, front: F ? half : thick, rear: F ? -half : -thick }, eye: tall * 0.6 };
};
