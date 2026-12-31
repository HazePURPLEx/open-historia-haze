/*! Open Historia — made worlds: what grows low on the Liss' islands: plants whose shapes come out of their sea, in colours of each island © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Goes with kitLissWood.js, in place of bushes, ferns and flowers like those of Earth. Eight kinds: `mound` (a bush of ruffled cups, one over the other), `plume` (a feather star: arms with a comb on both sides that roll in at the tip), `vase` (upright tubes, open at the top, lit from inside), `ribbon` (straps that wind
// round themselves), `glass` (a crowd of thin stalks, each with a ribbed dish), `frill` (a crown of soft fingers with a light at every tip); `pads`, which cover the ground; and `fringe`, which hangs from cliffs. `plantShapes` gives every island its own. Metres; y = 0 is the ground.
import { ball, by, TURN } from "./kitIsles.js";
import { onLeaf } from "./leaves.js";
import { blend, createNet, OF } from "./net.js";
import { hash, mix, rgb, soft } from "./noise.js";
import { bend, pipe, unit } from "./kitLissWood.js";

const PLAIN = () => [0, 0];
/** `dyes`: from the depth of a cup to its rim; `moss`: what one sees between the cups. */
const mound = ({ seed = 1, tall = 1.9, wide = 1.7, cups = 22, dyes, moss }) => (fine) => {
  const n = createNet(), near = fine > 0.6, mid = fine > 0.3, least = fine < 0.15, hue = blend(dyes), dark = blend(moss), many = near ? cups : mid ? Math.round(cups * 0.8) : least ? 5 : 9, big = near ? 1 : mid ? 1.12 : least ? 1.9 : 1.5;
  n.lathe([[tall * 0.62, 0.01], [tall * 0.52, wide * 0.30], [tall * 0.28, wide * 0.52], [-0.1, wide * 0.44]], near ? 12 : 6, (_, v) => by(dark(0.2 + 0.4 * (1 - v)), 0.75), OF.leaf, { skin: PLAIN });
  for (let k = 0; k < many; k += 1) {
    const q = (k + 0.4) / many, a = k * 2.39996 + seed, e = mix(1.42, 0.22, q ** 0.8) + 0.22 * (hash(k, 1, seed) - 0.5), c = Math.cos(a), s = Math.sin(a), R = wide * (0.27 + 0.15 * hash(k, 2, seed)) * big, o = wide * 0.60 * Math.sqrt(q), at = [c * o, tall * (0.09 + 0.59 * (1 - q) ** 0.9 + 0.10 * hash(k, 3, seed)), s * o], d = [Math.cos(e) * c, Math.sin(e), Math.cos(e) * s], x = [-s, 0, c], y = [-Math.sin(e) * c, Math.cos(e), -Math.sin(e) * s], folds = 5 + (k % 3), b0 = hash(k, 4, seed) * TURN, tone = 0.78 + 0.30 * hash(k, 5, seed), low = 0.60 + 0.40 * Math.min(1, (at[1] / tall) * 1.8);
    // (A cup: narrow in its depth, its rim rolled outwards in round lobes.)
    n.sheet((u, v) => { const b = u * TURN, f = Math.sin(b * folds + k), r = R * Math.sin(v * 1.75) ** 0.8 * (1 + 0.09 * f * v ** 3 + 0.18 * Math.cos(b - b0) * v), h = R * (0.62 * Math.sin(v * 2.05) ** 1.4 - 0.30 + 0.09 * f * v ** 4); return at.map((p, i) => p + (x[i] * Math.cos(b) + y[i] * Math.sin(b)) * r + d[i] * h); }, near ? folds * 6 : mid ? folds * 3 : least ? 5 : 7, near ? 7 : mid ? 4 : 2, (u, v) => by(hue(0.12 + 0.70 * v ** 1.25 + 0.18 * v ** 12 + 0.14 * (soft(u * 16, v * 5, seed + k) - 0.5) * (1 - v)), tone * low * (0.80 + 0.22 * Math.cos(u * TURN * folds * 4) * v)), OF.sheen, { skin: PLAIN, sway: (_, v) => 0.08 * v });
  }
  return n.done();
};
/** `bands`: how often light and dark follow each other along an arm. */
const plume = ({ seed = 1, many = 13, long = 1.45, rows = 22, bands = 5, dyes, glow = null }) => (fine) => {
  const n = createNet(), near = fine > 0.6, hue = blend(dyes), card = onLeaf("fern"), arms = near ? many : fine > 0.3 ? 9 : 6; for (let k = 0; k < arms; k += 1) {
    const ring = (k + 0.5) / arms, a = k * 2.39996 + 0.5 * hash(k, 1, seed), c = Math.cos(a), s = Math.sin(a), l = long * (0.75 + 0.45 * hash(k, 2, seed)), up = 1.42 - 0.80 * ring, turn = 0.35 * (hash(k, 3, seed) - 0.5), N = 16, line = [[0.05, 0]]; { let e = up; for (let i = 0; i < N; i += 1) { const t = i / N, [r, y] = line.at(-1); line.push([r + (l / N) * Math.cos(e), Math.max(0.03, y + (l / N) * Math.sin(e))]); e += t < 0.5 ? -0.10 : 0.30 + 1.5 * (t - 0.5); } }
    // (Out in a bow, then up and in again, like the arm of a feather star.)
    const rib = (t) => { const q = Math.min(N - 1e-6, Math.max(0, t * N)), i = Math.floor(q), r = mix(line[i][0], line[i + 1][0], q - i), y = mix(line[i][1], line[i + 1][1], q - i), b = a + turn * t; return [Math.cos(b) * r, y, Math.sin(b) * r]; }, tint = (t, w) => by(hue(0.10 + 0.55 * t + 0.35 * w), (0.70 + 0.34 * (0.5 + 0.5 * Math.sin(t * TURN * bands + k))) * (0.84 + 0.26 * hash(k, 4, seed)));
    if (!near) { n.sheet((u, v) => { const p = rib(v), x = (u - 0.5) * l * 0.40 * Math.sin(Math.PI * (0.16 + 0.78 * v)); return [p[0] - s * x, p[1] + Math.abs(x) * 0.3, p[2] + c * x]; }, 2, fine > 0.3 ? 7 : 4, (u, v) => tint(v, Math.abs(u - 0.5) * 2), OF.sheens, { skin: card, sway: (_, v) => 0.3 * v }); continue; }
    pipe(n, rib, (t) => 0.022 * (1 - 0.8 * t), 3, 16, (_, v) => by(hue(0.2 + 0.4 * v), 0.8), OF.sheen, [-s, 0, c]);
    for (let q = 0; q < rows; q += 1) for (const side of [-1, 1]) { const t = 0.10 + 0.88 * (q / rows), p = rib(t), g = rib(Math.min(1, t + 0.03)), f = unit(g.map((v, i) => v - p[i] + 1e-6)), w = l * 0.20 * Math.sin(Math.PI * (0.14 + 0.80 * (q / rows))) ** 0.7, b = l * 0.013; n.sheet((u, v) => { const x = side * v * w, z = (u - 0.5) * 2 * b * (1 - 0.75 * v) * side + v * w * 0.45; return [p[0] - s * x + f[0] * z, p[1] + f[1] * z + 0.36 * v * v * w, p[2] + c * x + f[2] * z]; }, 1, 2, (_, v) => tint(t, v), OF.sheen, { skin: PLAIN, sway: () => 0.3 * t }); }
    if (glow) ball(n, rib(1), 0.022, 4, glow, OF.lamp);
  } return n.done();
};
/** `inner`: the light in the tubes. */
const vase = ({ seed = 1, tall = 1.5, many = 6, thick = 0.17, dyes, inner }) => (fine) => {
  const n = createNet(), near = fine > 0.6, mid = fine > 0.3, hue = blend(dyes), tubes = mid ? many : Math.min(many, 4); for (let k = 0; k < tubes; k += 1) {
    const a = k * 2.39996 + seed, c = Math.cos(a), s = Math.sin(a), o = k ? 0.20 + 0.16 * hash(k, 1, seed) : 0, h = tall * (k ? 0.40 + 0.48 * hash(k, 2, seed) : 1), out = 0.16 + 0.30 * hash(k, 3, seed), w = thick * (0.75 + 0.5 * hash(k, 4, seed)) * (0.6 + 0.4 * h / tall), way = bend([c * o * 0.5, -0.12, s * o * 0.5], [c * (o + out * h * 0.8), h * 0.5, s * (o + out * h * 0.8)], [c * (o + out * h * 0.7), h, s * (o + out * h * 0.7)]), wide = (t) => w * (0.62 + 0.30 * Math.sin(t * 7 + k) * 0.35 + 0.50 * t ** 2.2 + (near ? 0.05 * Math.cos(t * 46) : 0)), sides = near ? (thick > 0.15 ? 12 : 9) : mid ? 7 : 5;
    pipe(n, way, wide, sides, near ? (thick > 0.15 ? 14 : 9) : mid ? 6 : 3, (u, v) => by(hue(v ** 1.2), (0.66 + 0.34 * Math.abs(Math.cos(u * TURN * 3))) * (0.86 + 0.22 * soft(u * 14, v * 18, seed + k))), OF.sheen, [-s, 0, c], { folds: near ? 4 : 0, deep: 0.03 });
    // (Its inside: the same way back, from the rim down.)
    if (mid) pipe(n, (t) => way(1 - 0.5 * t), (t) => wide(1 - 0.5 * t) * (0.99 - 0.10 * Math.min(1, t * 6)), sides, near ? 5 : 2, (_, v) => by(rgb(inner), 1 - 0.55 * v), OF.litshell, [-s, 0, c], { folds: near ? 4 : 0, deep: 0.03 });
    if (near) pipe(n, (t) => { const b = t * TURN, p = way(1), w = wide(1) * 0.985; return [p[0] - s * Math.cos(b) * w + c * Math.sin(b) * w, p[1] + 0.004, p[2] + c * Math.cos(b) * w + s * Math.sin(b) * w]; }, () => 0.016, 4, sides * 2, by(hue(1), 1), OF.sheen, [0, 1, 0]);
  }
  return n.done();
};
const ribbon = ({ seed = 1, tall = 1.7, many = 13, wide = 0.15, dyes }) => (fine) => {
  const n = createNet(), near = fine > 0.6, hue = blend(dyes), all = near ? many : fine > 0.3 ? 9 : 6; for (let k = 0; k < all; k += 1) {
    const ring = (k + 0.5) / all, a = k * 2.39996 + seed, c = Math.cos(a), s = Math.sin(a), h = tall * (1.05 - 0.55 * ring) * (0.8 + 0.4 * hash(k, 1, seed)), lean = 0.12 + 0.62 * ring, twist = (1.2 + 1.3 * hash(k, 2, seed)) * (k % 2 ? 1 : -1) * Math.PI, w = wide * (near ? 1 : 1.5), tone = 0.8 + 0.3 * hash(k, 3, seed);
    n.sheet((u, v) => { const g = a + twist * v ** 1.2, x = (u - 0.5) * 2 * w * Math.sin(Math.PI * Math.min(1, 0.22 + 0.76 * v)) ** 0.8, r = 0.05 + lean * h * v ** 1.6, y = h * (v - 0.22 * ring * v ** 3); return [c * r - Math.sin(g) * x, y + 0.02 * Math.abs(u - 0.5), s * r + Math.cos(g) * x]; }, near ? 4 : 1, near ? 14 : 5, (u, v) => by(hue(0.55 * v + 0.45 * Math.abs(u * 2 - 1) ** 3), tone * (0.60 + 0.45 * v)), OF.sheen, { skin: PLAIN, sway: (_, v) => 0.4 * v });
  } return n.done();
};
/** `lit`: how much light its dishes hold. */
const glass = ({ seed = 1, many = 15, tall = 0.46, wide = 0.17, spread = 0.62, dyes, lit = 0.30 }) => (fine) => {
  const n = createNet(), near = fine > 0.6, hue = blend(dyes), all = near ? many : fine > 0.3 ? 9 : 5, big = near ? 1 : fine > 0.3 ? 1.35 : 1.8; for (let k = 0; k < all; k += 1) {
    const a = k * 2.39996 + seed, o = spread * Math.sqrt((k + 0.3) / all), h = tall * (0.45 + 0.75 * hash(k, 1, seed)) * (1 - 0.3 * o / spread), x = Math.cos(a) * o, z = Math.sin(a) * o, r = wide * (0.65 + 0.6 * hash(k, 2, seed)) * big, tilt = 0.28 * o / spread, c = Math.cos(a), s = Math.sin(a), top = [x + c * tilt * h, h, z + s * tilt * h], sides = near ? 18 : 6; if (near) n.bar([x * 0.8, -0.03, z * 0.8], [top[0], h - r * 0.20, top[2]], 0.010, 0.007, 3, by(hue(0.75), 0.8), OF.plain);
    n.sheet((u, v) => { const b = -u * TURN, q = r * v * (1 + 0.05 * Math.cos(b * 6)), p = Math.cos(b) * q, g = Math.sin(b) * q; return [top[0] + p, h - r * 0.22 + r * 0.40 * v ** 1.7 - (p * c + g * s) * tilt * 1.4, top[2] + g]; }, sides, near ? 2 : 1, (u, v) => by(hue(v), 0.80 + 0.22 * Math.abs(Math.cos(u * Math.PI * 9))), OF.litshell, { skin: () => [lit, k], sway: () => 0.10 });
  } return n.done();
};
const frill = ({ seed = 1, many = 17, long = 0.40, dyes, tip = "#d8fff2" }) => (fine) => {
  const n = createNet(), near = fine > 0.6, hue = blend(dyes), all = near ? many : fine > 0.3 ? 9 : 6; n.lathe([[-0.04, 0.07], [0.06, 0.055], [0.12, 0.075], [0.13, 0.0]], near ? 8 : 4, by(hue(0.1), 0.8), OF.sheen, { skin: PLAIN }); for (let k = 0; k < all; k += 1) {
    const ring = (k + 0.5) / all, a = k * 2.39996 + seed, c = Math.cos(a), s = Math.sin(a), l = long * (0.75 + 0.4 * hash(k, 1, seed)), g = 0.5 * (hash(k, 2, seed) - 0.5), way = bend([c * 0.05, 0.11, s * 0.05], [c * l * (0.15 + 0.5 * ring), 0.11 + l * 0.9, s * l * (0.15 + 0.5 * ring)], [Math.cos(a + g) * l * (0.25 + 0.95 * ring), 0.11 + l * (1.0 - 0.75 * ring), Math.sin(a + g) * l * (0.25 + 0.95 * ring)]);
    pipe(n, way, (t) => (near ? 0.016 : 0.028) * (1 - 0.6 * t), 3, near ? 6 : 3, (_, v) => hue(v), OF.sheen, [-s, 0, c]); if (near) ball(n, way(1), 0.017, 4, tip, OF.lamp);
  } return n.done();
};
/** What covers the ground: small round pads on short stalks, hollow like a hand, one over the other. As light as grass. */
const pads = ({ seed = 1, many = 17, wide = 0.085, spread = 0.46, dyes }) => (fine) => {
  const n = createNet(), near = fine > 0.6, hue = blend(dyes), all = near ? many : 9; for (let k = 0; k < all; k += 1) {
    const a = k * 2.39996 + seed, o = spread * Math.sqrt((k + 0.3) / all) * (0.8 + 0.4 * hash(k, 1, seed)), x = Math.cos(a) * o, z = Math.sin(a) * o, r = wide * (0.55 + 0.85 * hash(k, 2, seed)) * (near ? 1 : 1.35), y = 0.015 + 0.13 * hash(k, 3, seed) * (1 - 0.6 * o / spread), g = hash(k, 4, seed) * TURN, tilt = 0.22 + 0.30 * hash(k, 5, seed), c = Math.cos(g), s = Math.sin(g), tone = 0.80 + 0.32 * hash(k, 6, seed);
    n.sheet((u, v) => { const b = -u * TURN, q = r * v * (1 + (near ? 0.07 * Math.cos(b * 5 + k) * v : 0)), i = Math.cos(b) * q, m = Math.sin(b) * q; return [x + i, y + r * 0.42 * v * v + (i * c + m * s) * tilt, z + m]; }, near ? 10 : 5, near ? 2 : 1, (_, v) => by(hue(0.46 + 0.50 * v ** 1.8), tone), OF.sheen, { skin: PLAIN, sway: () => 0.06, face: (u, v) => { const b = -u * TURN; return unit([-c * tilt - Math.cos(b) * 0.5 * v, 1, -s * tilt - Math.sin(b) * 0.5 * v]); } });
  } return n.done();
};
/** What hangs from a cliff's edge: a few cups on top, and long wavy bands below them all round, a drop of light at the end of some. */
const fringe = ({ seed = 1, long = 6, wide = 1.5, bands = 20, dyes, glow }) => (fine) => {
  const n = createNet(), near = fine > 0.6, mid = fine > 0.3, least = fine < 0.15, hue = blend(dyes), all = near ? bands : mid ? 14 : least ? 6 : 9; for (let k = 0; k < (near ? 9 : mid ? 6 : 3); k += 1) {
    const a = k * 2.39996 + seed, R = wide * (0.34 + 0.16 * hash(k, 1, seed)) * (mid ? 1 : 1.5), o = wide * 0.5 * Math.sqrt(k / 8), x = Math.cos(a) * o, z = Math.sin(a) * o, y = wide * (0.10 + 0.22 * hash(k, 2, seed)) - 0.2 * o, lobes = 5 + (k % 3), tone = 0.80 + 0.28 * hash(k, 3, seed);
    n.sheet((u, v) => { const b = -u * TURN, f = Math.sin(b * lobes + k), r = R * Math.sin(v * 1.8) ** 0.8 * (1 + 0.10 * f * v ** 3); return [x + Math.cos(b) * r, y + R * (0.55 * Math.sin(v * 2.2) ** 1.3 - 0.25 - 0.5 * v ** 5 + 0.09 * f * v ** 4), z + Math.sin(b) * r]; }, near ? lobes * 5 : mid ? 12 : 6, near ? 6 : 2, (u, v) => by(hue(0.1 + 0.80 * v ** 1.5), tone), OF.sheen, { skin: PLAIN, sway: (_, v) => 0.06 * v });
  }
  for (let k = 0; k < all; k += 1) {
    const a = k * 2.39996 + seed * 2, c = Math.cos(a), s = Math.sin(a), l = long * (0.28 + 0.72 * hash(k, 4, seed) ** 1.3), o = wide * (0.40 + 0.40 * hash(k, 5, seed)), turns = (k % 2 ? 1 : -1) * l * (1.1 + 1.3 * hash(k, 9, seed)), w = (0.05 + 0.075 * hash(k, 6, seed)) * (near ? 1 : mid ? 1.4 : least ? 3.4 : 2.2), tone = 0.72 + 0.36 * hash(k, 7, seed), waves = 9 + 7 * hash(k, 8, seed), at = (v) => o + 0.16 * Math.sin(v * waves * 0.5 + k) * v;
    n.sheet((u, v) => { const x = (u - 0.5) * 2 * w * (1 - 0.80 * v ** 2), f = Math.sin(v * waves * 2 + (u > 0.5 ? 0.9 : 0) + k) * 0.05, r = at(v) + f, g = near || mid ? turns * v : 0, p = x * Math.cos(g), q = x * Math.sin(g); return [c * (r + q) - s * p, 0.10 - l * v, s * (r + q) + c * p]; }, 1, near ? 22 : mid ? 6 : 2, (_, v) => by(hue(0.40 + 0.45 * v), tone * (0.66 + 0.30 * v)), OF.sheen, { skin: PLAIN, sway: (_, v) => 0.05 + 0.40 * v, face: () => [c * 0.95, 0.3, s * 0.95] });
    if (near && k % 3 === 0) ball(n, [c * at(1), 0.06 - l, s * at(1)], 0.045, 5, glow, OF.lamp);
  } return n.done();
};

const BUSH = [11, 30, 95, 420], LOW = [9, 32, 120, 260], FLOOR = [10, 42, 0], HANG = [26, 60, 160, 700];
/** Every island's own, for kit.js; the names begin as those of its trees do (kitLissWood.js), `tide…` is for Neritha and Oravel. `a`, `b`: its two colours, each from the depth to the rim; `moss`: the dark between its cups; `turf`: what covers its ground; `glow`: its light. */
const ISLES = {
  ember: { a: [[0, "#0c1f20"], [0.5, "#1d4a44"], [0.84, "#4a6440"], [1, "#e07a34"]], b: [[0, "#1c0f12"], [0.5, "#5a2324"], [0.85, "#a8442a"], [1, "#f5a04e"]], moss: [[0, "#14301f"], [1, "#5f8842"]], turf: [[0, "#122420"], [0.7, "#4a6a44"], [1, "#c8843e"]], glow: "#ffb060", inner: "#ff7a30" },
  mist: { a: [[0, "#0f3236"], [0.5, "#2c7472"], [0.84, "#86c2b2"], [1, "#f2fbf2"]], b: [[0, "#2a3558"], [0.5, "#6078a4"], [0.85, "#b4c6de"], [1, "#fafcff"]], moss: [[0, "#163a2c"], [1, "#7fae78"]], turf: [[0, "#12382f"], [0.7, "#4f9684"], [1, "#c4e8d8"]], glow: "#c8f6ff", inner: "#a8f0f0" },
  rose: { a: [[0, "#4a1a34"], [0.5, "#a83c64"], [0.84, "#ee9aa8"], [1, "#fff0e6"]], b: [[0, "#5a2c1c"], [0.5, "#c86a3c"], [0.85, "#f6b880"], [1, "#fff4dc"]], moss: [[0, "#4a2a3c"], [1, "#c88a90"]], turf: [[0, "#1f463c"], [0.7, "#6fae90"], [1, "#ffd0c4"]], glow: "#ffd8c0", inner: "#ff6a70" },
  ivory: { a: [[0, "#2f4a3c"], [0.5, "#7c9a7a"], [0.84, "#d0d8b4"], [1, "#fffaea"]], b: [[0, "#5a4a38"], [0.5, "#b09a78"], [0.85, "#eadcbc"], [1, "#fffdf4"]], moss: [[0, "#3a5a44"], [1, "#c4d0a0"]], turf: [[0, "#2f4a38"], [0.7, "#90ac84"], [1, "#f0eccc"]], glow: "#d8fff2", inner: "#a8e8d0" },
  sun: { a: [[0, "#28463a"], [0.5, "#8a9c5c"], [0.84, "#ecd48c"], [1, "#fff6da"]], b: [[0, "#12443e"], [0.5, "#3a9a88"], [0.85, "#a8e0c4"], [1, "#fff6c8"]], moss: [[0, "#4c5424"], [1, "#d0cc70"]], turf: [[0, "#3a5c48"], [0.7, "#9cac6c"], [1, "#f6e6a8"]], glow: "#ffe9a8", inner: "#ffc85a" },
  deep: { a: [[0, "#34484a"], [0.5, "#6c8a84"], [0.84, "#aebfac"], [1, "#e8e8d4"]], b: [[0, "#4a4250"], [0.5, "#8c808c"], [0.85, "#c0b6b8"], [1, "#f0e8e0"]], moss: [[0, "#20382f"], [1, "#8fa684"]], turf: [[0, "#26382f"], [0.7, "#74887a"], [1, "#ccccb4"]], glow: "#c4f0f4", inner: "#8fd0d4" },
  song: { a: [[0, "#142a48"], [0.5, "#34689c"], [0.84, "#8cb8de"], [1, "#fbe4b0"]], b: [[0, "#143c40"], [0.5, "#348488"], [0.85, "#94d4c8"], [1, "#fff2cc"]], moss: [[0, "#1b3f3c"], [1, "#7fb59a"]], turf: [[0, "#123440"], [0.7, "#4f98a0"], [1, "#c8ead8"]], glow: "#ffe2a8", inner: "#ffc878" },
  tide: { a: [[0, "#123c46"], [0.5, "#2c8488"], [0.84, "#90d0b8"], [1, "#f4ecc0"]], b: [[0, "#5a2430"], [0.5, "#c0604c"], [0.85, "#f0ac84"], [1, "#fdeccc"]], moss: [[0, "#1c4f48"], [1, "#a0d4a8"]], turf: [[0, "#1c4a42"], [0.7, "#6cac90"], [1, "#e4e8b8"]], glow: "#d8fff2", inner: "#ff9a70" },
};
export const plantShapes = (...isles) => Object.assign({}, ...isles.map((name, id) => {
  const { a, b, moss, turf, glow, inner } = ISLES[name], s = name.length * 3 + id; return {
    [`${name}mound0`]: [mound({ seed: 2 + s, dyes: a, moss }), BUSH, true, 0], [`${name}mound1`]: [mound({ seed: 5 + s, tall: 1.35, wide: 1.35, cups: 18, dyes: b, moss }), BUSH, true, 0], [`${name}mound2`]: [mound({ seed: 9 + s, tall: 2.4, wide: 1.9, cups: 28, dyes: a, moss }), BUSH, true, 0],
    [`${name}plume0`]: [plume({ seed: 3 + s, dyes: a, glow }), LOW, true, 0], [`${name}plume1`]: [plume({ seed: 6 + s, many: 11, long: 1.05, rows: 18, bands: 4, dyes: b, glow }), LOW, true, 0],
    [`${name}vase0`]: [vase({ seed: 1 + s, dyes: b, inner }), LOW, true, 0], [`${name}vase1`]: [vase({ seed: 4 + s, tall: 1.0, many: 8, thick: 0.13, dyes: a, inner }), LOW, true, 0], [`${name}vase2`]: [ribbon({ seed: 7 + s, dyes: a }), LOW, true, 0],
    [`${name}glass0`]: [glass({ seed: 2 + s, dyes: a }), FLOOR, false, 0], [`${name}glass1`]: [glass({ seed: 8 + s, many: 11, tall: 0.34, wide: 0.21, dyes: b }), FLOOR, false, 0], [`${name}fringe0`]: [fringe({ seed: 2 + s, dyes: a, glow }), HANG, true, 0], [`${name}fringe1`]: [fringe({ seed: 6 + s, long: 9.5, wide: 2.1, bands: 26, dyes: a, glow }), HANG, true, 0], [`${name}pads`]: [pads({ seed: 3 + s, dyes: turf }), FLOOR, false, 0], [`${name}frill`]: [frill({ seed: 1 + s, dyes: b, tip: glow }), FLOOR, false, 0],
  };
}));
