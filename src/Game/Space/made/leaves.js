/*! Open Historia — made worlds: leaves, painted here © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One small picture for every tree, bush and palm of every world: a twig of broad leaves, a palm's frond, a fern's and a spray of narrow leaves. It says how light each leaf is and where there is none;
// the colour is the plant's own. Cards of it stand where solid heaps would look like toys.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat } from "three";
import { hash } from "./noise.js";

const SIZE = 1024, HALF = SIZE / 2;
/** Where each lies: [x, y, wide, high] in the picture; its foot is at the bottom of its square, in the middle. */
export const LEAVES = Object.freeze({ twig: [0, 0], frond: [1, 0], fern: [0, 1], spray: [1, 1] });
export const onLeaf = (name) => { const [i, j] = LEAVES[name], e = 0.004; return (u, v) => [(i + e + (1 - 2 * e) * u) / 2, (j + 1 - e - (1 - 2 * e) * v) / 2]; };

export const paintLeaves = () => {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = SIZE; const c = canvas.getContext("2d", { willReadFrequently: true });
  const tone = (k, warm) => `rgb(${Math.round(255 * Math.min(1, k * (1 + 0.14 * warm)))},${Math.round(255 * Math.min(1, k))},${Math.round(255 * Math.min(1, k * (1 - 0.22 * warm)))})`;
  // A leaf from its stalk to its point: two halves of different light with a vein between.
  const leaf = (x, y, way, long, wide, k, warm, bend = 0) => { c.save(); c.translate(x, y); c.rotate(way); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(long * 0.35, s * wide, long, bend); c.quadraticCurveTo(long * 0.5, bend * 0.4, 0, 0); c.fillStyle = tone(k * (s > 0 ? 0.86 : 1.06), warm); c.fill(); } c.strokeStyle = tone(k * 1.2, warm); c.lineWidth = Math.max(1, wide * 0.09); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(long * 0.5, bend * 0.4, long * 0.94, bend); c.stroke(); c.restore(); };
  const stem = (from, to, wide, k = 0.5) => { c.strokeStyle = tone(k, 1); c.lineWidth = wide; c.lineCap = "round"; c.beginPath(); c.moveTo(...from); c.quadraticCurveTo((from[0] + to[0]) / 2 + 12, (from[1] + to[1]) / 2, ...to); c.stroke(); };
  const within = ([i, j], draw) => { c.save(); c.beginPath(); c.rect(i * HALF, j * HALF, HALF, HALF); c.clip(); c.translate(i * HALF, j * HALF); draw(HALF); c.restore(); }, UP = -Math.PI / 2;
  within(LEAVES.twig, (w) => { const arms = [[0.5, 0.06, 0], [0.16, 0.30, 1], [0.84, 0.26, 2], [0.24, 0.62, 3], [0.78, 0.60, 4], [0.40, 0.10, 5], [0.66, 0.12, 6]]; for (const [x, y] of arms) stem([w * 0.5, w * 0.99], [w * x, w * y], 5); for (let layer = 0; layer < 2; layer += 1) for (const [x, y, id] of arms) for (let n = 0; n < 11; n += 1) { const t = 0.30 + 0.70 * (n / 10), px = w * (0.5 + (x - 0.5) * t), py = w * (0.99 + (y - 0.99) * t), r = hash(n, id, 60 + layer); leaf(px, py, UP + (x - 0.5) * 1.3 + (n % 2 ? 1 : -1) * (0.5 + 0.7 * r) * (n === 10 ? 0.15 : 1), w * (0.10 + 0.055 * hash(n, id, 62)), w * 0.034, (layer ? 0.80 : 0.52) + 0.26 * r, hash(n, id, 64) * 1.2 - 0.2); } });
  within(LEAVES.frond, (w) => { stem([w * 0.5, w], [w * 0.5, w * 0.02], 7, 0.75); for (let n = 0; n < 62; n += 1) for (const s of [-1, 1]) { const t = n / 61, y = w * (0.93 - 0.90 * t), r = hash(n, s + 2, 66), long = w * 0.49 * Math.sin(Math.PI * Math.min(1, 0.16 + 0.80 * t)) ** 0.55 * (0.88 + 0.12 * r); if (r > 0.95) continue; leaf(w * 0.5, y, UP + s * (1.16 - 0.72 * t + 0.10 * (r - 0.5)), long, w * 0.011, 0.60 + 0.34 * hash(n, s + 5, 67), hash(n, s, 68) * 1.1 - 0.2, s * long * 0.10); } });
  within(LEAVES.fern, (w) => { stem([w * 0.5, w], [w * 0.5, w * 0.03], 5, 0.6); for (let n = 0; n < 30; n += 1) for (const s of [-1, 1]) { const t = n / 29, y = w * (0.92 - 0.88 * t), long = w * 0.46 * (1 - t) ** 0.7 + 6, way = UP + s * 1.12; for (let k = 0; k < 13; k += 1) { const q = k / 12, x0 = w * 0.5 + Math.cos(way) * long * q, y0 = y + Math.sin(way) * long * q; for (const p of [-1, 1]) leaf(x0, y0, way + p * 0.95, w * 0.034 * (1.1 - q * 0.8), w * 0.007, 0.58 + 0.34 * hash(n, k, 69), 0.3); } } });
  within(LEAVES.spray, (w) => { for (let n = 0; n < 46; n += 1) { const r = hash(n, 1, 71), a = (hash(n, 2, 71) - 0.5) * 1.9; leaf(w * (0.5 + 0.05 * (r - 0.5)), w * 0.99, UP + a, w * (0.55 + 0.42 * hash(n, 3, 71)) * (1 - 0.32 * Math.abs(a)), w * 0.020, 0.72 + 0.28 * r, hash(n, 4, 71) * 1.2 - 0.2, a * w * 0.12); } });
  // (Where there is no leaf the colour goes on, or every edge would be dark from further off.)
  const { data } = c.getImageData(0, 0, SIZE, SIZE), out = new Uint8Array(data.length); for (let n = 0; n < data.length; n += 4) { const a = data[n + 3] / 255; out[n] = data[n] * a + 178 * (1 - a); out[n + 1] = data[n + 1] * a + 175 * (1 - a); out[n + 2] = data[n + 2] * a + 150 * (1 - a); out[n + 3] = data[n + 3]; }
  const t = new DataTexture(out, SIZE, SIZE, RGBAFormat); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
};
/** Cards of leaves on a ball of them: `n` a net, [x, y, z] its middle, `r` how wide, `flat` how much flatter. `size`: of a card. They face outwards, so the ball is lit as one. */
export const leafy = (n, OF, [x, y, z], r, { many = 24, size = 0.9, flat = 0.8, seed = 1, hue, name = "twig", sway = 0.35, low = -0.55, at: foot = null, k: big = null } = {}) => {
  // (`at` and `k`: the ball is put there, so many times as large each way: for shapes that are stretched afterwards.)
  const on = onLeaf(name), laid = foot ? (p) => p.map((v, i) => foot[i] + v * big[i]) : (p) => p; for (let k = 0; k < many; k += 1) {
    const h = 1 - (1 - low) * ((k + 0.5) / many), a = k * 2.39996 + seed, c = Math.sqrt(Math.max(0, 1 - h * h)), out = [Math.cos(a) * c, h, Math.sin(a) * c], far = r * (0.72 + 0.3 * hash(k, seed, 73)), at = [x + out[0] * far, y + out[1] * far * flat, z + out[2] * far];
    // (It grows out and up, and lies aslant to the ball.)
    const b = hash(k, seed, 74) * 6.283, side = [-Math.sin(a), 0, Math.cos(a)], up = [side[1] * out[2] - side[2] * out[1], side[2] * out[0] - side[0] * out[2], side[0] * out[1] - side[1] * out[0]].map((v) => -v), lean = 0.55 + 0.5 * hash(k, seed, 75), p = side.map((v, i) => v * Math.cos(b) + up[i] * Math.sin(b)), q = side.map((v, i) => -v * Math.sin(b) + up[i] * Math.cos(b) + out[i] * lean), s = size * (0.75 + 0.5 * hash(k, seed, 76)), k_ = hue((h * 0.5 + 0.5) * 0.8 + 0.2 * hash(k, seed, 77)), dark = 0.62 + 0.38 * Math.min(1, h * 0.6 + 0.7);
    n.sheet((u, v) => laid(at.map((m, i) => m + p[i] * (u - 0.5) * s + q[i] * (v - 0.5) * s + out[i] * s * 0.16 * (1 - (u * 2 - 1) ** 2))), 2, 1, () => k_.map((v) => v * dark), OF.leaves, { skin: on, sway: (_, v) => sway * (0.6 + 0.6 * v), face: () => { const f = [out[0], out[1] + 0.25, out[2]], l = Math.hypot(...f); return f.map((v) => v / l); } });
  }
};
