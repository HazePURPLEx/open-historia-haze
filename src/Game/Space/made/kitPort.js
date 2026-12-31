/*! Open Historia — made worlds: the space port of the Liss © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What stands on the round pads where ships come down: a row of scallop shells, lit from within, under which one waits; four slender ribs that close round a ship like a flower; capsules with goods on hovering sleds; and out in
// the water the tower of the harbour watch. In metres for a pad 40 wide to each side, its middle at 0; the shells stand towards +z. worlds/liss-city.js puts them up.
import { hash, mix } from "./noise.js";
import { leafy } from "./leaves.js";
import { blend, createNet, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), UP = () => [0, 1, 0], DOWN = () => [0, -1, 0];
const PEARL = "#eef1ee", GOLD = "#c79a4a", SOFT = "#ffe2b0", GLOW = "#19d6d0", SHELL = "#fffaf2", DEEP = "#173f49", FLOOR = "#c3cbcb", LEAF = blend([[0, "#0c2a2b", 0.8], [0.45, "#1c5350"], [0.8, "#4d837a"], [1, "#a3bfb2"]]);
const tone = (hex, k) => blend([[0, hex, k], [1, hex, k]])(0), WHITE = { white: true };

/** One bay of the shells, in radians round the pad, and where its foot stands. */
const BAY = 0.30, BACK = 36.9;
/** The bend of a shell, seen from the side, as one goes up from its foot (0 to 1): [how far from the pad's middle, how high]. */
const bend = (t) => { const a = mix(-0.35, 2.02, t); return [BACK - 4.7 + 5.0 * Math.cos(a) - 1.6 * Math.max(0, t - 0.55), 2.25 + 5.9 * Math.sin(a)]; };
const shells = (many) => (fine) => {
  const n = createNet(), rich = fine > 0.3, near = fine > 0.6, F = 11, put = (a, r, y) => [Math.sin(a) * r, y, Math.cos(a) * r];
  for (let k = 0; k < many; k += 1) {
    const mid = (k - (many - 1) / 2) * BAY, big = 1 - 0.10 * Math.abs(k - (many - 1) / 2) ** 1.1 * (many > 3 ? 0.5 : 1);
    // `u`: across, from one side of the fan to the other; `s`: from the foot to the rim; `o`: how far out of it, to the seats.
    const at = (u, s, o = 0) => { const t = (u - 0.5) * 2 * 1.36, lobe = 1 - 0.035 * (1 - Math.abs(Math.sin(u * F * Math.PI))) * s ** 4, x = Math.sin(t) * s * 5.05 * lobe * (0.86 + 0.14 * s), l = s * lobe * (0.34 + 0.66 * Math.cos(t) ** 0.85), [r, y] = bend(l), e = 0.01, [r1, y1] = bend(l + e), d = Math.hypot(r1 - r, y1 - y), k_ = o + 1.35 * (x / 5) ** 2, ir = -(y1 - y) / d, iy = (r1 - r) / d; return put(mid + x / 34, BACK + (r + ir * k_ - BACK) * big, 0.10 + (y + iy * k_) * big); };
    const wave = (u, s) => 0.30 * s * Math.abs(Math.sin(u * F * Math.PI)), cols = near ? F * 4 : rich ? F * 2 : less(26, fine, 8), rows = less(18, fine, 5);
    n.sheet((u, v) => at(u, mix(0.03, 1, v), 0.05 - (rich ? wave(u, v) : 0)), cols, rows, SHELL, OF.litshell, { skin: (u, v) => [mix(1, 0.56, v), u * F] });
    n.sheet((u, v) => at(u, mix(0.03, 1, v), -0.16 - (rich ? wave(u, v) : 0)), cols, less(12, fine, 4), PEARL, OF.shell, { flip: true });
    // Its rim of gold, with light just within it, and its foot like the hinge of a shell.
    if (fine > 0.15) n.sheet((u, v) => { const c = v * TURN; return at(u, 1 + Math.cos(c) * 0.010, -0.055 - (rich ? wave(u, 1) : 0) + Math.sin(c) * 0.15); }, cols, less(6, fine, 3), GOLD, OF.metal, { flip: true });
    if (rich) n.sheet((u, v) => at(u, 0.965 + v * 0.007, 0.075 - wave(u, 0.97)), cols, 1, SOFT, OF.light, { white: false });
    const [fx, , fz] = put(mid, BACK + 0.35, 0), S = less(24, fine, 7); n.lathe([[0, 1.35], [0.10, 1.35], [0.16, 1.22], [0.62, 0.92], [0.80, 0.62], [0.84, 0]], S, PEARL, OF.shell, { x: fx, z: fz, flip: true }); if (rich) { n.lathe([[0.10, 1.34], [0.13, 1.40], [0.19, 1.36], [0.21, 1.20]], S, GOLD, OF.metal, { x: fx, z: fz, flip: true }); n.lathe([[0.02, 1.37], [0.07, 1.372]], S, GLOW, OF.light, { x: fx, z: fz }); }
    // A lamp of three drops under it, and green at its foot on either side.
    if (rich) for (const [q, y, r, d] of [[31.0, 4.7, 0.30, -0.9], [30.2, 5.3, 0.22, 0.1], [31.4, 4.1, 0.24, 0.95]]) { const [x, , z] = put(mid + d / 31, BACK + (q - BACK) * big, 0), h = y * big, L = less(10, fine, 5), o = { x, z }; n.bar([x, h + r, z], [x, 7.5 * big, z], 0.014, 0.014, 3, GOLD, OF.metal); n.lathe([[h + r * 1.5, r * 0.1], [h + r * 1.2, r * 0.5], [h + r, r * 0.6]], L, GOLD, OF.metal, o); n.lathe([[h + r, r * 0.56], [h + r * 0.45, r * 0.97], [h - r * 0.15, r], [h - r * 0.7, r * 0.62], [h - r * 0.95, 0]], L, SOFT, OF.light, { ...o, flip: true }); }
    if (fine > 0.15) for (const e of [-1, 1]) { const [x, , z] = put(mid + (e * 3.6) / 36, 36.3, 0); n.lathe([[0, 0.62], [0.30, 0.86], [0.52, 0.94], [0.58, 0.88], [0.52, 0.80], [0.48, 0]], less(18, fine, 6), e > 0 ? DEEP : PEARL, OF.shell, { x, z, flip: true }); if (rich) n.lathe([[0.55, 0.93], [0.59, 0.97], [0.63, 0.91], [0.59, 0.87]], less(18, fine, 6), GOLD, OF.metal, { x, z, flip: true }); leafy(n, OF, [x, 1.05, z], 0.95, { many: less(22, fine, 6), size: 0.80 / Math.sqrt(Math.max(0.35, fine)), flat: 1.05, seed: k * 5 + e, hue: (v) => LEAF(0.2 + v * 0.8), low: -0.3, name: k % 2 ? "fine" : "frond" }); }
    // What leaves next: a pane of dark glass on two threads, lines of their script on it, and beside them where each ship goes.
    if (rich && (many === 3 ? k === 1 : k % 2 === 1)) {
      const r0 = BACK + (28.6 - BACK) * big, y0 = 3.5, y1 = 5.1, W = 2.3, pane = (x, y, o) => [Math.sin(mid) * (r0 - o) + Math.cos(mid) * x, y, Math.cos(mid) * (r0 - o) - Math.sin(mid) * x], flat = (xa, xb, ya, yb, o, dye, kind, more = {}) => n.sheet((u, v) => pane(mix(xa, xb, u), mix(ya, yb, v), o), 1, 1, dye, kind, more);
      flat(-W, W, y0, y1, 0.04, "#0d2329", OF.shell, { flip: true }); flat(-W, W, y0, y1, -0.04, "#0d2329", OF.shell); for (const y of [y0 - 0.05, y1 + 0.05]) n.bar(pane(-W - 0.05, y, 0), pane(W + 0.05, y, 0), 0.05, 0.05, 6, GOLD, OF.metal); for (const x of [-W - 0.05, W + 0.05]) n.bar(pane(x, y0 - 0.05, 0), pane(x, y1 + 0.05, 0), 0.05, 0.05, 6, GOLD, OF.metal); for (const x of [-1.7, 1.7]) n.bar(pane(x, y1 + 0.05, 0), pane(x, 7.6 * big, 0), 0.016, 0.016, 3, GOLD, OF.metal);
      for (let j = 0; j < 5; j += 1) { const y = y1 - 0.24 - j * 0.285, dye = j === 1 ? "#6fe9df" : "#ffdca0"; let x = -W + 0.2; const words = near ? [6, 7, 5] : [2, 2, 1]; for (const [w, long] of words.entries()) { for (let g = 0; g < long; g += 1) { const wide = near ? 0.10 + 0.05 * hash(g, j, k * 3 + w) : 0.42, h = near ? 0.07 + 0.07 * hash(g + 9, j, k + w) : 0.05; for (const o of [1, -1]) n.sheet((u, v) => { const c = Math.PI * u; return pane(o * (x + wide * 0.5 - Math.cos(c) * wide * 0.4), y - 0.05 + Math.sin(c) * h * (g % 3 ? 1 : 0.2) + (v - 0.5) * 0.032, o * 0.062); }, near ? 4 : 1, 1, tone(dye, 1.0), OF.light, { ...WHITE, flip: o > 0 }); x += wide + 0.035; } x = -W + [1.45, 2.95, 0][w]; } for (const o of [1, -1]) n.sheet((u, v) => { const c = u * TURN; return pane(o * (W - 0.32 + Math.cos(c) * 0.055 * v), y + Math.sin(c) * 0.055 * v, o * 0.062); }, near ? 10 : 5, 1, tone(["#6fe9df", "#ffb46a"][j % 2], 1.1), OF.light, { ...WHITE, flip: o < 0 }); }
    }
  }
  // Between the foot of one and the next a low wall with a light on it, so that nobody walks into the sea of flowers behind; and a line of light in the pavement where the shells end.
  const span = many * BAY * 0.5; n.sheet((u, v) => put(mix(-span, span, u), 26.6 + v * 0.10, 0.025), less(many * 8, fine, 6), 1, SOFT, OF.light, { face: UP });
  return n.done();
};

/** Four ribs round a ship: out, up, and in again over it, a lamp at the tip of each. */
const RIB = 24.4, cradle = (fine) => {
  const n = createNet(), line = (t) => { const a = t * 1.95; return [RIB + 5.2 * Math.sin(a) - 7.0 * t ** 2.4, 13.8 * Math.sin(Math.min(1.45, a * 0.76)) ** 1.05]; };
  for (let k = 0; k < 4; k += 1) { const a = ((k + 0.5) / 4) * TURN, c = Math.cos(a), s = Math.sin(a), put = (r, y, x) => [c * r - s * x, y, s * r + c * x], on = (t) => { const e = 0.004, [r, y] = line(t), [r0, y0] = line(Math.max(0, t - e)), [r1, y1] = line(Math.min(1, t + e)), l = Math.hypot(r1 - r0, y1 - y0); return { r, y, or: (y1 - y0) / l, oy: -(r1 - r0) / l }; }, wide = (t) => mix(0.62, 0.13, t ** 0.8), deep = (t) => mix(1.25, 0.20, t ** 0.7), many = less(34, fine, 8);
    n.sheet((u, v) => { const { r, y, or, oy } = on(v), b = u * TURN, d = Math.cos(b) * deep(v), w = Math.sin(b) * wide(v) * (0.72 + 0.28 * Math.cos(b)); return put(r + or * d, y + oy * d, w); }, less(16, fine, 5), many, PEARL, OF.shell);
    // (Gold on its back, light on the side of the ship.)
    if (fine > 0.15) n.sheet((u, v) => { const { r, y, or, oy } = on(v), d = deep(v) + 0.02 + 0.05 * Math.sin(u * Math.PI); return put(r + or * d, y + oy * d, (u - 0.5) * wide(v) * 0.5); }, 2, many, GOLD, OF.metal); n.sheet((u, v) => { const t = mix(0.03, 0.985, v), { r, y, or, oy } = on(t), d = -deep(t) - 0.015; return put(r + or * d, y + oy * d, (u - 0.5) * mix(0.15, 0.07, v)); }, 1, many, (_, v) => tone(GLOW, 1 - 0.35 * v), OF.light, { face: (_, v) => { const { or, oy } = on(v); return [-or * c, -oy, -or * s]; } });
    const [r, y] = line(1), [x, , z] = put(r, 0, 0), S = less(16, fine, 6); n.lathe([[y + 0.35, 0.05], [y + 0.25, 0.30], [y + 0.05, 0.42]], S, GOLD, OF.metal, { x, z }); n.lathe([[y + 0.05, 0.40], [y - 0.18, 0.46], [y - 0.45, 0.34], [y - 0.62, 0]], S, SOFT, OF.light, { x, z, flip: true });
    // Its foot: a round of white stone with gold and light.
    const [fx, , fz] = put(RIB + 0.2, 0, 0), T = less(28, fine, 8); n.lathe([[0, 2.0], [0.12, 2.0], [0.20, 1.86], [0.34, 1.80], [0.46, 1.62], [0.72, 1.28], [0.86, 0.6], [0.9, 0]], T, PEARL, OF.shell, { x: fx, z: fz, flip: true }); if (fine > 0.15) { n.lathe([[0.12, 1.99], [0.15, 2.05], [0.21, 2.02], [0.23, 1.85]], T, GOLD, OF.metal, { x: fx, z: fz, flip: true }); n.lathe([[0.03, 2.02], [0.09, 2.022]], T, GLOW, OF.light, { x: fx, z: fz }); }
  }
  return n.done();
};

/** Goods on their way: capsules of white and gold on a sled that hovers over its own light. */
const cargo = (seed) => (fine) => {
  const n = createNet(), near = fine > 0.6, S = less(20, fine, 6), box = (l, w, y0, y1, dye, kind, o = 0) => n.sheet((u, v) => { const [y, d] = [[y0, -0.10], [y0 + 0.05, 0], [y1 - 0.03, 0], [y1, -0.03], [y1, -9]][Math.round(v * 4)], c = u * TURN, p = 0.32, k = Math.max(0, d < -5 ? 0 : 1), x = Math.sign(Math.cos(c)) * Math.abs(Math.cos(c)) ** p * (l + d + o) * k, z = Math.sign(Math.sin(c)) * Math.abs(Math.sin(c)) ** p * (w + d + o) * k; return [x, y, z]; }, less(32, fine, 12), 4, dye, kind, { flip: true });
  box(2.15, 0.95, 0.24, 0.40, DEEP, OF.shell); if (fine > 0.2) box(2.15, 0.95, 0.30, 0.34, GOLD, OF.metal, 0.02); n.sheet((u, v) => [(u - 0.5) * 3.6, 0.225, (v - 0.5) * 1.5], 1, 1, GLOW, OF.light, { face: DOWN, flip: true }); n.sheet((u, v) => { const c = u * TURN; return [Math.cos(c) * 1.9 * v, 0.02, Math.sin(c) * 0.85 * v]; }, less(18, fine, 8), 1, (_, v) => tone(GLOW, 0.5 * (1 - v) + 0.02), OF.light, { ...WHITE, face: UP, flip: true });
  // A capsule lies along z: ribs of gold, a round window at its end that says what is in it.
  const pod = (x, y, r, l, dye, eye) => { const on = (t) => { const e = Math.abs(t * 2 - 1), k = e < 0.8 ? 1 : Math.sqrt(Math.max(0, 1 - ((e - 0.8) / 0.2) ** 2)) * 0.42 + 0.58; return [(t - 0.5) * 2 * l, r * k]; }; n.sheet((u, v) => { const [z, q] = on(v), c = u * TURN; return [x + Math.cos(c) * q, y + Math.sin(c) * q, z]; }, S, less(12, fine, 5), dye, OF.shell, { flip: true }); for (const e of [-1, 1]) { n.sheet((u, v) => { const c = u * TURN; return [x + Math.cos(c) * r * 0.58 * v, y + Math.sin(c) * r * 0.58 * v, e * l]; }, S, 1, "#e6e2d6", OF.shell, { face: () => [0, 0, e], flip: e < 0 }); if (fine > 0.2) { n.sheet((u, v) => { const c = u * TURN, q = r * mix(0.30, 0.38, v); return [x + Math.cos(c) * q, y + Math.sin(c) * q, e * (l + 0.012)]; }, S, 1, GOLD, OF.metal, { face: () => [0, 0, e], flip: e < 0 }); n.sheet((u, v) => { const c = u * TURN, q = r * 0.30 * v; return [x + Math.cos(c) * q, y + Math.sin(c) * q, e * (l + 0.014)]; }, S, 1, eye, OF.light, { ...WHITE, face: () => [0, 0, e], flip: e < 0 }); } } if (fine > 0.2) for (const z of near ? [-0.62, -0.2, 0.2, 0.62] : [-0.5, 0.5]) n.sheet((u, v) => { const c = u * TURN; return [x + Math.cos(c) * (r + 0.022), y + Math.sin(c) * (r + 0.022), (z * l) + (v - 0.5) * 0.07]; }, S, 1, GOLD, OF.metal, { flip: true }); };
  const dyes = [PEARL, "#2a7f86", "#e8d6b0", "#f2f4f0"], eyes = [tone("#6fe9df", 0.9), tone("#ffc070", 0.9)]; for (const [k, [x, y]] of [[-1.42, 0.86], [-0.47, 0.86], [0.48, 0.86], [1.43, 0.86], ...(seed ? [[-0.95, 1.67], [0.0, 1.67], [0.95, 1.67]] : [[-0.95, 1.67]])].entries()) pod(x, y, 0.455, 0.86, dyes[Math.floor(hash(k, seed, 5) * 4)], eyes[k % 2]);
  // (A bar to steer it by.)
  for (const z of [-0.6, 0.6]) n.bar([2.1, 0.36, z], [2.35, 1.12, z * 0.7], 0.03, 0.03, less(6, fine, 3), GOLD, OF.metal); n.bar([2.35, 1.12, -0.45], [2.35, 1.12, 0.45], 0.035, 0.035, less(6, fine, 3), GOLD, OF.metal); return n.done();
};

/** The tower of the harbour watch, out in the water: a stem with two gardens round it, and on it a room of glass under a white flower. */
const watch = (fine) => {
  const n = createNet(), rich = fine > 0.3, N = less(64, fine, 14), F = 24, lathe = (rows, dye, kind, more) => n.lathe(rows, N, dye, kind, more), fluted = near => near ? { ruffle: (b) => 1 - 0.035 * Math.abs(Math.cos(b * 6)) } : {};
  n.lathe([[-66, 7.5], [-40, 6.2], [-12, 4.6], [6, 3.7], [24, 2.9], [38, 2.6]], less(72, fine, 14), PEARL, OF.shell, fluted(rich));
  // Lines of light that wind round it.
  for (let k = 0; k < 3; k += 1) n.sheet((u, v) => { const y = mix(-38, 39, v), r = mix(6.2, 2.62, Math.min(1, Math.max(0, (y + 40) / 76)) ** 0.75) + 0.10, a = (k / 3) * TURN + v * 4.2 + ((u - 0.5) * 0.24) / r; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, 1, less(56, fine, 12), k ? GLOW : SOFT, OF.light);
  for (const [y, r] of [[10, 8.2], [23, 6.8]]) {
    n.lathe([[y - 3.4, 3.1], [y - 1.5, 4.6], [y - 0.45, r - 0.5]], rich ? F * 4 : N, SHELL, OF.litshell, { skin: (u, v) => [mix(0.9, 0.5, v), u * F] }); lathe([[y - 0.45, r - 0.5], [y - 0.35, r], [y + 0.25, r + 0.05], [y + 0.32, r - 0.2], [y, r - 0.4]], PEARL, OF.shell); lathe([[y - 0.28, r + 0.02], [y - 0.12, r + 0.04]], GLOW, OF.light); if (rich) lathe([[y + 0.22, r + 0.06], [y + 0.30, r + 0.12], [y + 0.38, r + 0.02]], GOLD, OF.metal); n.lathe([[y, r - 0.3], [y + 0.01, 2.4]], N, FLOOR, OF.paved);
    if (fine > 0.15) for (let k = 0; k < less(15, fine, 7); k += 1) { const a = (k + 0.4 * hash(k, y)) * (TURN / less(15, fine, 7)), s = 0.9 + 0.7 * hash(k, y, 3), q = r - 1.2; leafy(n, OF, [Math.cos(a) * q, y + s * 0.6, Math.sin(a) * q], s, { many: less(20, fine, 6), size: 0.95 / Math.sqrt(Math.max(0.35, fine)), flat: 1.0, seed: k + y, hue: (v) => LEAF(0.2 + v * 0.8), low: -0.3, name: k % 3 ? "fine" : "spray" }); }
  }
  // The room: its foot opens like a lily, lit; a floor, desks with light on them, glass that leans outwards, gold between.
  n.lathe([[33, 2.7], [38, 3.1], [41.5, 4.6], [43.6, 7.4], [44.3, 9.6]], rich ? F * 4 : N, SHELL, OF.litshell, { skin: (u, v) => [mix(1, 0.5, v), u * F] }); lathe([[44.3, 9.6], [44.4, 10.1], [45.0, 10.2], [45.1, 9.9], [44.8, 9.7]], PEARL, OF.shell); lathe([[44.5, 10.18], [44.72, 10.22]], GLOW, OF.light); if (rich) lathe([[45.0, 10.2], [45.1, 10.32], [45.22, 10.2], [45.1, 10.08]], GOLD, OF.metal, { flip: true }); n.lathe([[44.8, 9.8], [44.81, 0.5]], N, FLOOR, OF.paved);
  const warm = blend([[0, "#b8803f", 0.20], [0.5, "#ffc98a", 0.34], [1, "#ffe6be", 0.62]]); lathe([[44.85, 3.2], [46.5, 3.0], [49.6, 3.6]], (_, v) => warm(v), OF.light, WHITE); n.lathe([[49.6, 3.6], [49.75, 8.4]], N, tone(SOFT, 0.55), OF.light, WHITE); if (rich) { n.lathe([[44.85, 5.9], [45.75, 6.1], [45.8, 5.2], [44.85, 5.1]], N, "#e6e2d6", OF.shell); n.lathe([[45.82, 6.0], [45.83, 5.3]], N, tone(GLOW, 0.8), OF.light, WHITE); for (let k = 0; k < 14; k += 1) { const a = ((k + 0.5) / 14) * TURN; n.sheet((u, v) => { const b = a + (u - 0.5) * 0.24; return [Math.cos(b) * 5.6, 46.1 + v * 0.8, Math.sin(b) * 5.6]; }, 2, 1, tone(k % 3 ? "#5fd8d2" : "#ffb870", 0.7), OF.light, WHITE); } }
  lathe([[45.0, 7.2], [49.7, 8.5]], "#a9dedd", OF.glass, { skin: () => [0, 9] }); if (fine > 0.15) for (let k = 0; k < (rich ? 24 : 12); k += 1) { const a = (k / (rich ? 24 : 12)) * TURN; n.bar([Math.cos(a) * 7.22, 44.9, Math.sin(a) * 7.22], [Math.cos(a) * 8.52, 49.75, Math.sin(a) * 8.52], 0.07, 0.05, 4, GOLD, OF.metal); }
  // Its roof: twelve petals, a garden of masts and rings above.
  const P = 12, petal = (u) => Math.abs(Math.cos(u * P * Math.PI)) ** 0.6, rim = (u) => 9.4 + 2.5 * petal(u), M = less(144, fine, 36), roof = (u, v, o) => { const a = u * TURN, r = mix(0.6, rim(u), v); return [Math.cos(a) * r, 49.8 + o + 1.9 * v ** 3 * petal(u) + 1.2 * (1 - v) ** 2, Math.sin(a) * r]; }; n.sheet((u, v) => roof(u, v, 0.55), M, less(8, fine, 3), PEARL, OF.shell, { flip: true }); n.sheet((u, v) => roof(u, mix(0.6, 1, v), -0.02), M, less(5, fine, 2), SHELL, OF.litshell, { skin: (u, v) => [mix(0.95, 0.5, v), u * P * 2] }); n.sheet((u, v) => { const p = roof(u, 1, mix(-0.04, 0.57, v)); return [p[0] * 1.002, p[1], p[2] * 1.002]; }, M, 1, GOLD, OF.metal, { flip: true });
  n.lathe([[51, 2.2], [52.4, 1.5], [54, 0.7], [58, 0.34], [66, 0.12], [72, 0.02]], less(20, fine, 6), PEARL, OF.shell); for (const [y, r, dye] of [[54.5, 4.2, GOLD], [57.6, 3.0, GOLD], [60.4, 2.0, GOLD]]) { n.sheet((u, v) => { const a = u * TURN, c = v * TURN, q = r + Math.cos(c) * 0.12; return [Math.cos(a) * q, y + Math.sin(c) * 0.12 + 0.35 * Math.sin(a) * (r / 3), Math.sin(a) * q]; }, less(48, fine, 12), less(6, fine, 3), dye, OF.metal, { flip: true }); n.sheet((u, v) => { const a = u * TURN, q = r - 0.14; return [Math.cos(a) * q, y - 0.05 + v * 0.10 + 0.35 * Math.sin(a) * (r / 3), Math.sin(a) * q]; }, less(48, fine, 12), 1, SOFT, OF.light); if (rich) for (const a of [0.4, 0.4 + TURN / 3, 0.4 + (TURN * 2) / 3]) n.bar([0, y - 0.8, 0], [Math.cos(a) * r, y + 0.35 * Math.sin(a) * (r / 3), Math.sin(a) * r], 0.04, 0.04, 4, GOLD, OF.metal); }
  n.lathe([[71.4, 0.02], [71.8, 0.32], [72.2, 0.32], [72.6, 0.02]], less(12, fine, 5), GLOW, OF.light, { flip: true }); return n.done();
};

/** What stops one: the shells' feet and pots, the ribs' feet, the sleds. (`wall`: solids.js.) */
const feet = (many) => Array.from({ length: many }, (_, k) => (k - (many - 1) / 2) * BAY).flatMap((a) => [[Math.sin(a) * (BACK + 0.35), Math.cos(a) * (BACK + 0.35), 1.5], ...[-1, 1].map((e) => { const b = a + (e * 3.6) / 36; return [Math.sin(b) * 36.3, Math.cos(b) * 36.3, 1.05]; })]);
export const portShapes = ({ wall }) => ({
  shells7: [shells(7), [70, 180, 700, 5000], true, feet(7)], shells3: [shells(3), [60, 160, 600, 4000], true, feet(3)],
  cradle: [cradle, [70, 190, 800, 6000], true, [0, 1, 2, 3].map((k) => { const a = ((k + 0.5) / 4) * TURN; return [Math.cos(a) * (RIB + 0.4), Math.sin(a) * (RIB + 0.4), 2.1]; })],
  cargo0: [cargo(0), [24, 70, 260], true, [wall(-2.2, -1.0, 2.45, 1.0)]], cargo1: [cargo(1), [24, 70, 260], true, [wall(-2.2, -1.0, 2.45, 1.0)]],
  harbourwatch: [watch, [150, 420, 1600, 9000], true, 0],
});
