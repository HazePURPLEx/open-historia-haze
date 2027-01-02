/*! Open Historia — made worlds: the animals of the great swamp, how they are built © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each is a description in metres, and made/creatures/grow.js grows one seamless body with its bones from it, as it does all creatures of a world: so these three and the grown ones are one family. What only these have, the caps of the
// swamp's mushrooms on a back or a head, is laid on afterwards (`caps`). It looks along +z, its feet stand at 0. Pure.
import { rgb } from "../noise.js";
import { grow, plan } from "../creatures/grow.js";
import { createNet, SORT } from "../creatures/net.js";
import { add, cross, unit } from "../creatures/skinned.js";

const TURN = Math.PI * 2, dark = (hex, k) => rgb(hex).map((v) => v * k), mix = (a, b, k) => a.map((v, n) => v + (b[n] - v) * k);
const eye = (v, u, r, more = {}) => ({ v, u, r, up: 0.25, ahead: 0.35, out: 0.45, open: 0.70, brow: 0.6, slit: false, ...more });
const leg = (z, long, thick, more = {}) => ({ z, long, thick, sprawl: 0, bend: 1, hock: 0.28, fore: z > 0.05, splay: 0, pad: 0.85, toe: 2.2, thin: 0.5, toes: 4, spread: 0.8, foot: "web", claw: 0.25, ham: 1, ...more });
const COAT = { horn: rgb("#20303a"), hornTip: rgb("#7c98a0"), mouth: rgb("#3a1038"), tooth: rgb("#e6ece0"), eye: rgb("#0a0c12"), glow: rgb("#46e8ea"), bright: 1.6, below: "smooth", wet: 0.9, webGlow: true, webMarks: true, layers: 3, sparse: 0.3 };

/** The reedwalker: a grazer on stilts, taller than a man, with a garden of small caps on its back. */
const walker = {
  L: 1.55, chest: 0.37, waist: 0.33, hip: 0.31, sx: 0.84, arch: 0.07, belly: 0.72, hump: 0.45, seed: 41,
  legs: [leg(0.33, 1.72, 0.098, { bend: 0.75, toe: 2.7, toes: 3 }), leg(-0.34, 1.76, 0.104, { bend: 0.95, toe: 2.7, toes: 3, ham: 1.45 })],
  neck: { long: 1.70, up: 1.18, end: 0.62, thick: 0.80 },
  head: { long: 0.58, skull: 0.25, snout: 1.12, tip: 0.115, drop: 0.13, wide: 0.92, pitch: 0.36, corner: 0.48, gape: 0.014, smile: 0.02, eyes: [eye(0.17, 0.28, 0.098, { brow: 0.9 })], nose: 0.034, noseAt: 0.84, crest: { long: 0.50, up: 0.24, r: 0.07, wide: 0.55 } },
  cheeks: { v: -0.02, long: 0.62, rays: 5, spread: 0.7, back: 0.60, rise: 0.25 }, tail: { long: 0.95, thick: 0.8, drop: 0.45, curl: 0.35, end: 0.07, fin: { long: 0.17, rays: 7 } },
  drops: [{ on: "jaw", many: 4, long: 0.15, r: 0.014, from: 0.25, to: 0.8, a: Math.PI }], stride: 0.42, pace: { walk: 1.1, run: 9 },
  coat: { ...COAT, back: dark("#1b4450", 1.7), side: dark("#2f6f76", 1.5), belly: rgb("#a39cc0"), legs: dark("#1c4450", 1.5), face: dark("#3a7c80", 1.1), mark: dark("#14303c", 1), tip: dark("#45c8d0", 0.6), web: rgb("#3a2a78"), webEdge: rgb("#9a7ae0"), ray: dark("#1b4450", 1.2), iris: rgb("#f0c860"), glows: { rows: [0.32], every: 0.135, size: 0.046, from: -0.6, to: 1.75 }, above: "grains", grain: 2.4, deep: 0.75, marks: "bands", sparse: 0.35, size: 0.55 },
  caps: [[0.05, 0.10, 0.17, 0.12], [0.42, 0.26, 0.13, 0.09], [-0.30, 0.34, 0.24, 0.17], [0.30, 0.50, 0.20, 0.14], [-0.55, 0.58, 0.10, 0.07], [-0.10, 0.70, 0.15, 0.10], [0.42, 0.78, 0.09, 0.06], [-0.40, 0.84, 0.11, 0.08]].map(([a, t, r, high]) => ({ a, t, r, high })),
};
/** The mirelurk: long, low and wide. In the water one sees two eyes and a row of dead twigs, and the twigs are its back. */
const lurker = {
  L: 2.15, chest: 0.37, waist: 0.34, hip: 0.29, sx: 1.42, arch: 0, seed: 17,
  legs: [leg(0.34, 0.66, 0.098, { sprawl: 0.66, toe: 2.3, claw: 0.55, splay: 0.20 }), leg(-0.33, 0.68, 0.102, { sprawl: 0.66, toe: 2.3, claw: 0.5, splay: -0.22, ham: 1.25 })],
  neck: { long: 0.34, up: 0.10, end: -0.04, thick: 1.15 },
  head: { long: 0.74, skull: 0.27, snout: 1.22, tip: 0.165, drop: 0.045, wide: 1.55, pitch: 0.03, corner: 0.16, gape: 0.016, smile: 0.05, eyes: [eye(0.20, 0.62, 0.078, { up: 0.95, ahead: 0.5, slit: true, brow: 1.4, out: 0.6 }), eye(0.04, 0.58, 0.040, { up: 0.9, out: 0.5 })], ridge: 1, nose: 0.030, noseAt: 0.92, teeth: { many: 11, long: 0.115, fangs: 1.5 } },
  frill: { at: -0.10, long: 0.55, rays: 11, round: 1.85, back: 0.55, deep: 0.34 }, spikes: { many: 15, long: 0.36, r: 0.030, from: -0.55, to: 1.05, lean: 0.55, rows: [0, 0.42] },
  tail: { long: 2.0, thick: 1.15, drop: 0.14, curl: 0.10, end: 0.10, flat: 0.42, swing: 0.34, fin: { long: 0.26, rays: 9 } }, feelers: [{ u: 0.55, v: 0.86, up: 0.75, ahead: 0.9, out: 0.55, long: 0.95, r: 0.020, curl: -0.9, sweep: 0.4, lamp: 0.046 }],
  drops: [{ on: "jaw", many: 4, long: 0.13, r: 0.015, from: 0.2, to: 0.75, a: Math.PI }], stride: 0.58, pace: { walk: 1.5, run: 7.4 },
  coat: { ...COAT, back: dark("#2a2148", 1.5), side: dark("#4c3d7c", 1.25), belly: rgb("#9c90b8"), legs: dark("#241c42", 1.9), face: dark("#4d4080", 1.1), mark: dark("#171130", 1), tip: null, horn: rgb("#221a38"), hornTip: rgb("#a594d6"), mouth: rgb("#1d8f9c"), web: rgb("#33226c"), webEdge: rgb("#45b8c0"), ray: dark("#2a2148", 1.3), iris: rgb("#9cf0e0"), glows: { rows: [0.02], every: 0.11, size: 0.034, from: -0.75, to: 1.4 }, above: "grains", grain: 2.3, deep: 1, marks: "rings", sparse: 0.15, size: 0.62 },
  caps: [], throat: true,
};
/** The lampkin: as high as a man's knee, all eyes, with a cap on its head and a drop of light before its face. */
const lampkin = {
  L: 0.29, chest: 0.116, waist: 0.124, hip: 0.118, sx: 1.06, arch: 0.01, belly: 0.9, seed: 5,
  legs: [leg(0.30, 0.20, 0.034, { bend: 0.7, sprawl: 0.16, toe: 1.5, pad: 1.0, thin: 0.62, toes: 3, claw: 0.12 }), leg(-0.32, 0.20, 0.037, { bend: 0.9, sprawl: 0.16, toe: 1.6, pad: 1.0, thin: 0.62, toes: 3, claw: 0.12, ham: 1.35 })],
  neck: { long: 0.10, up: 0.95, end: 0.5, thick: 1.0 },
  head: { long: 0.27, skull: 0.50, snout: 0.64, tip: 0.23, drop: 0.16, wide: 1.06, pitch: 0.06, corner: 0.36, gape: 0.020, smile: 0.07, eyes: [eye(0.25, 0.10, 0.220, { up: 0.20, ahead: 0.95, out: 0.50, open: 0.90, brow: 0.35 })], nose: 0.022, noseAt: 0.98 },
  cheeks: { v: -0.10, long: 0.62, rays: 4, spread: 0.6, back: 0.55, rise: 0.10 }, tail: { long: 0.36, thick: 0.7, drop: -0.15, curl: 0.9, end: 0.10, swing: 0.4, fin: { long: 0.065, rays: 5 } },
  drops: [], stride: 0.55, pace: { walk: 1.5, run: 6.6 },
  coat: { ...COAT, back: dark("#2a7076", 1.4), side: dark("#3f9a98", 1.15), belly: rgb("#cfc6e6"), legs: dark("#1f5460", 1.3), face: dark("#58aca8", 1), mark: dark("#1f5a64", 1), tip: dark("#7a5cc8", 1), web: rgb("#4a34a0"), webEdge: rgb("#6fe0e4"), ray: dark("#2a7076", 1.1), iris: rgb("#58e6e0"), glows: { rows: [0.5], every: 0.17, size: 0.011, from: -0.5, to: 1.0 }, above: "smooth", grain: 6.5, deep: 0.55, wet: 0.7, marks: "spots", sparse: 0.25, size: 0.6 },
  caps: [{ head: true, r: 0.190, high: 0.125 }], lamp: { long: 0.30, r: 0.030 },
};
export const BODIES = Object.freeze({ walker, lurker, lampkin });

// A cap as the great mushrooms here have: round above, with a worn rim and pale warts, thin gills below, on a short stalk.
const cap = (net, at, up, { r, high }, by, fine, seed) => {
  const a = unit(cross(up, [0.3, 0.1, 0.95])), b = cross(up, a), lot = (n) => { const v = Math.sin(n * 91.7 + seed * 37.3) * 43758.5; return v - Math.floor(v); }, N = (n, least) => Math.max(least, Math.round(n * (fine > 0.6 ? 1 : fine > 0.3 ? 0.5 : 0.3))), spot = (x, y, h) => add(add(add(at, a, x), b, y), up, h), wave = (q) => 1 + 0.06 * Math.sin(q * 3 + seed) + 0.035 * Math.sin(q * 7 + seed * 2);
  const top = rgb("#7a4cc8"), deep = rgb("#3c2278"), edge = rgb("#b79af0"), gill = rgb("#8f7cc8"), low = rgb("#3a6f80"), dome = (v) => [Math.sin(v * 1.62), Math.cos(v * 1.45) * 0.94 + 0.06];
  net.tube([0, 0.5, 1].map((t) => spot(0, 0, -high * 0.9 + high * 1.1 * t)), [r * 0.26, r * 0.19, r * 0.24], N(10, 5), SORT.skin, by, (t) => ({ colour: mix(rgb("#39586a"), gill, t), own: [-1, -1, 0, 0] }));
  net.sheet((u, v) => { const q = u * TURN, [out, h] = dome(v), e = out * r * (v > 0.3 ? wave(q) : 1); return { p: spot(Math.cos(q) * e, Math.sin(q) * e, h * high + high * 0.12 - (v > 0.9 ? (v - 0.9) * high * 0.9 : 0)), colour: mix(mix(top, deep, v ** 1.6), edge, Math.max(0, v - 0.90) * 7), own: [Math.sin(q * 11 + seed) * 0.5 - 0.5, -1, 0.6, 0], lit: 1 }; }, N(30, 9), N(10, 4), SORT.horn, by, { flip: true });
  net.sheet((u, v) => { const q = u * TURN, folds = fine > 0.6 ? Math.cos(u * 30 * TURN * 0.5) : 0, e = r * (0.97 - 0.79 * v) * (v < 0.3 ? wave(q) : 1); return { p: spot(Math.cos(q) * e, Math.sin(q) * e, high * (0.17 + 0.22 * Math.sin(v * 2.2) + 0.035 * folds)), colour: mix(mix(low, gill, 0.5 + 0.5 * folds), rgb("#46e8ea"), 0.15), own: [-1, -0.2, 0, 0], lit: 0.75 - 0.2 * v }; }, N(60, 9), N(4, 2), SORT.web, by);
  if (fine > 0.3) for (let n = 0; n < (fine > 0.6 ? 9 : 4); n += 1) { const q = lot(n) * TURN, v = 0.15 + 0.62 * lot(n + 20), [out, h] = dome(v), c = spot(Math.cos(q) * out * r, Math.sin(q) * out * r, h * high + high * 0.12), w = r * (0.05 + 0.07 * lot(n + 40)); net.sheet((x, y) => { const s = x * TURN, t = y * 1.57; return { p: add(add(add(c, a, Math.cos(s) * Math.sin(t) * w), b, Math.sin(s) * Math.sin(t) * w), up, Math.cos(t) * w * 0.55), colour: edge, own: [-1, -1, 0.4, 0] }; }, N(9, 5), N(3, 2), SORT.horn, by, { flip: true }); }
};
const joined = (list) => { const out = {}; let from = 0; const faces = []; for (const one of list) { for (const f of one.faces) faces.push(f + from); from += one.at.length / 3; } for (const key of Object.keys(list[0])) { if (key === "faces") continue; const Type = list[0][key].constructor, all = new Type(list.reduce((n, one) => n + one[key].length, 0)); let o = 0; for (const one of list) { all.set(one[key], o); o += one[key].length; } out[key] = all; } out.faces = Uint32Array.from(faces); return out; };

/** A kind grown (`body`: its name in BODIES, or a body of made/creatures/kinds.js), as made/creatures/body.js's createKind takes it: { net, bones, size }. `fine`: 1 from close by, less from far off. */
export const grownOf = (body, fine = 1) => {
  const g = BODIES[body] || body;
  // (A jelly is grown by a way of its own: made/creatures/grow.js.)
  if (g.jelly) return grow(g, fine); const all = grow(g, fine), names = all.bones.map((one) => one.name), net = createNet(names), B = plan(g), { at, lean } = all.net;
  // (Where the back is highest beside its middle line: the cap stands there, square to the skin.)
  const top = (x, z, wide) => { let best = null; for (let n = 0; n < at.length; n += 3) { const d = Math.hypot(at[n] - x, at[n + 2] - z); if (d < wide && lean[n + 1] > 40 && all.net.sort[n / 3] === SORT.skin && (!best || at[n + 1] - d > best.y)) best = { y: at[n + 1] - d, p: [at[n], at[n + 1], at[n + 2]], n: unit([lean[n], lean[n + 1], lean[n + 2]]), v: n / 3 }; } return best; };
  const held = (v) => [0, 1, 2, 3].map((k) => [names[all.net.bones[v * 4 + k]], all.net.much[v * 4 + k] / 255]).filter(([, much]) => much > 0);
  for (const [n, one] of (g.caps || []).entries()) { if (one.head) { const p = add(B.on(0, g.head.skull * 0.40, -0.02), B.top, 0); cap(net, p, unit(add(B.top, B.ahead, -0.10)), one, [["head", 1]], fine, 3); continue; } const z = B.back[0][2] + (B.back[4][2] - B.back[0][2]) * one.t, got = top(Math.sin(one.a) * g.chest * g.sx, z, 0.14); if (got) cap(net, add(got.p, got.n, one.high * 0.45), unit(add(got.n, [0, 1, 0], 0.8)), one, held(got.v), fine, n + 1); }
  // (A stalk out of the cap, and the drop that hangs from it before its face.)
  if (g.lamp) { const { long, r } = g.lamp, from = B.on(0, g.head.skull * 0.86, 0.05), up = B.top, out = B.ahead, line = Array.from({ length: 12 }, (_, n) => { const t = n / 11; return add(add(from, up, 0.075 + long * 0.70 * Math.sin(t * 2.2)), out, long * 1.02 * t ** 1.3); }), end = line.at(-1); net.tube(line, line.map((_, n) => r * (0.24 - 0.13 * n / 11)), fine > 0.5 ? 8 : 4, SORT.skin, [["head", 1]], (t) => ({ colour: mix(g.coat.back, rgb("#5a3cae"), t), own: [-1, t * 2 - 1.5, 0.3, 0.020 * t * t] })); net.sheet((u, v) => { const t = v * Math.PI, w = Math.sin(t) * (0.72 + 0.28 * Math.sin(v * 2.4)), d = [w * Math.cos(u * TURN), Math.cos(t) * (v < 0.5 ? 1.75 : 1.05), w * Math.sin(u * TURN)]; return { p: add(add(end, [0, -r * 1.3, 0]), d, r), n: unit(d), colour: g.coat.glow, own: [-1, 1, 0, 0.020] }; }, fine > 0.5 ? 14 : 6, fine > 0.5 ? 10 : 4, SORT.lamp, [["head", 1]], { flip: true }); }
  // (Its throat shines, the more the wider it opens: two sheets that line the mouth, one on each jaw.)
  if (g.throat) for (const [bone, s] of [["head", 1], ["jaw", -1]]) net.sheet((u, v) => { const back = B.corner * 0.5, far = back + (g.head.snout - g.head.tip * 1.5 - back) * v, x = u * 2 - 1, round = Math.sqrt(Math.max(0, 1 - v ** 3)), wide = g.head.skull * 0.60 * (1 - 0.45 * v) * round * g.head.wide, high = s > 0 ? 0.55 : 0.55 - 1.5 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, v * 1.15)) ** 0.7 * (1 - 0.5 * Math.exp(-((x / 0.14) ** 2))); return { p: B.on(x * wide, B.line(far) + s * g.head.gape * high, far), colour: g.coat.glow, own: [-1, 0.46 * (1 - v) ** 1.3 - 0.42 * x * x + 0.05 * Math.sin(v * 46), 0, 0] }; }, fine > 0.5 ? 14 : 4, fine > 0.5 ? 26 : 5, SORT.lamp, [[bone, 1]], { both: true });
  const more = net.done(); return { ...all, net: more.at.length ? joined([all.net, more]) : all.net };
};
