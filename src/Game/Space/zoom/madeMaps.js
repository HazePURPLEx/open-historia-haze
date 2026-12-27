/*! Open Historia — the maps of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world round any star, drawn like Mars is (world/globeGl.js): its heights, its damp ground and its colours, worked out from its name alone, so it is
// the same each time and nothing of it is kept in a save. A few rows at a time, so that nothing on the screen waits.
import { LOWEST, STEP } from "../world/worldMaps.js";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";

const hash = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) & 0xffffff) / 16777216; };
const noise = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), a = x - i, b = y - j, c = z - k, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), w = c * c * (3 - 2 * c), m = (p, q, t) => p + (q - p) * t; return m(m(m(hash(i, j, k), hash(i + 1, j, k), u), m(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), m(m(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), m(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w); };
const cloudy = (x, y, z, turns, sharp = false) => { let sum = 0, size = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { const v = noise(x, y, z); sum += size * (sharp ? 1 - Math.abs(v * 2 - 1) : v); all += size; size *= 0.52; const X = x * 1.6 + y * 1.2 + 7.1; y = -x * 1.2 + y * 1.6 + 3.3; x = X; z = z * 2.01 + 1.7; } return sum / all; };
export const seedOf = (text) => { let n = 2166136261; for (let at = 0; at < text.length; at += 1) n = Math.imul(n ^ text.charCodeAt(at), 16777619); return n >>> 0; };
// Low ground, middle, high, and what lies on it in patches.
const PAINT = {
  rock: [["#4c3a30", "#9a6a48", "#c79a70", "#6b4636"], ["#3b3a3a", "#7d766c", "#b3aa9a", "#57514b"], ["#5a4a2c", "#a88a52", "#d6bf88", "#7a6238"], ["#2e3336", "#5f6a6c", "#9aa3a0", "#73604c"], ["#5b2f22", "#a45a3a", "#d39a72", "#7a3a28"], ["#4a4038", "#8c8468", "#c8c0a0", "#5c6048"]],
  lava: [["#1a1210", "#2e2320", "#54443c", "#ff6a1a"], ["#14100f", "#3a2520", "#6a4a3a", "#ff8a2a"]],
  ice: [["#8fb0c4", "#d2dfe8", "#f4f8fa", "#7d95a8"], ["#a8a49a", "#ddd6c8", "#f6f2ea", "#9a7a5c"], ["#6f9ab0", "#b8d4dc", "#eef6f8", "#c89a86"]],
  sea: [["#5c5a48", "#8a8264", "#b8ae90", "#4c5a48"], ["#4a4644", "#7c7068", "#aea298", "#5a5046"]],
  green: [["#7a6a48", "#9a8658", "#b8a888", "#86603c"], ["#6a5a48", "#8c7a5c", "#a89c88", "#74523a"]],
};
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), mix = (a, b, t) => { const k = Math.min(1, Math.max(0, t)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }, soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function* madeMaps({ key, kind }, w = 768, h = 384) {
  const dice = sameDice(seedOf(key)), of = (list) => list[Math.floor(dice() * list.length)], [low, mid, high, patch] = of(PAINT[kind] || PAINT.rock).map(rgb), off = [dice() * 90, dice() * 90, dice() * 90], size = 1.3 + dice() * 1.5, hills = 0.25 + dice() * 0.45, patchy = 1.4 + dice() * 3;
  const pits = kind === "rock" || kind === "ice" ? Array.from({ length: 20 + Math.floor(dice() * 90) }, () => { const z = dice() * 2 - 1, t = dice() * Math.PI * 2, r = Math.sqrt(1 - z * z); return [r * Math.cos(t), z, r * Math.sin(t), 0.02 + 0.16 * dice() ** 3]; }) : [];
  const heights = new Uint8ClampedArray(w * h * 4), rivers = new Uint8ClampedArray(w * h * 4), base = new Uint8ClampedArray(w * h * 4);
  for (let row = 0; row < h; row += 1) {
    const la = (0.5 - (row + 0.5) / h) * Math.PI, y = Math.sin(la), r = Math.cos(la);
    for (let col = 0; col < w; col += 1) {
      const lo = ((col + 0.5) / w - 0.5) * Math.PI * 2, x = r * Math.cos(lo), z = r * Math.sin(lo), X = x * size + off[0], Y = y * size + off[1], Z = z * size + off[2], bend = noise(X * 1.7, Y * 1.7, Z * 1.7) - 0.5;
      let up = (cloudy(X + bend, Y + bend, Z, 6) - 0.5) * 2.3; const ridge = cloudy(X * 2.1 + 9, Y * 2.1, Z * 2.1 + bend, 4, true) - 0.62; up += Math.max(0, ridge) * hills * 5 * soft(-0.1, 0.35, up);
      let ring = 0; for (const [a, b, c, wide] of pits) { const d = Math.hypot(x - a, y - b, z - c) / wide; if (d < 1.35) ring += (d < 0.85 ? -0.5 * (1 - (d / 0.85) ** 3) : 0.3 * (1 - Math.abs(d - 1) / 0.35)) * Math.min(1, wide * 14); }
      up += ring; const n = cloudy(X * patchy + 31, Y * patchy, Z * patchy, 4), fine = noise(x * 60, y * 60, z * 60), metres = Math.max(-7900, Math.min(12000, up * 5200 - ({ green: 2100, sea: 4300 }[kind] || 400) + (fine - 0.5) * 160)), code = Math.round((metres - LOWEST) / STEP), at = (row * w + col) * 4;
      heights[at] = code >> 4; heights[at + 1] = (code & 15) * 17; heights[at + 3] = 255; rivers[at + 1] = 255 * soft(0.3, 0.68, n * 0.7 + 0.05 + 0.24 * soft(-400, -3200, metres)); rivers[at + 3] = 255;
      let c = up < 0.05 ? mix(low, mid, (up + 0.9) / 0.95) : mix(mid, high, (up - 0.05) / 1.1);
      if (kind === "lava") c = mix(c, patch, soft(0.86, 0.97, cloudy(X * 2.4 + bend * 2, Y * 2.4, Z * 2.4, 4, true)) * soft(0.5, -0.3, up)); else if (kind === "ice") c = mix(c, patch, soft(0.93, 0.985, cloudy(X * 1.6 + bend * 2.4, Y * 1.6, Z * 1.6, 3, true)) * 0.75); else c = mix(c, patch, soft(0.4, 0.74, n) * 0.85);
      const k = 0.9 + 0.2 * fine; base[at] = c[0] * k; base[at + 1] = c[1] * k; base[at + 2] = c[2] * k; base[at + 3] = 255;
    }
    if (row % 6 === 5) yield;
  }
  return { heights: { w, h, data: heights }, rivers: { w, h, data: rivers }, base: { w, h, data: base, merc: false } };
}
