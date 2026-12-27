/*! Open Historia — the maps of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world round any star, drawn like Mars is (world/globeGl.js): its heights, its damp ground and its colours, worked out from its name alone, so it is
// the same each time and nothing of it is kept in a save. A few rows at a time, so that nothing on the screen waits.
import { LOWEST, STEP } from "../world/worldMaps.js";
import { cloudy, madeGround, seedOf } from "../../../runtime/space/age/madeGround.js";

export { seedOf };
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
  const { paint, at: groundAt } = madeGround({ key, kind }), looks = PAINT[kind] || PAINT.rock, [low, mid, high, patch] = looks[Math.floor(paint * looks.length)].map(rgb);
  const heights = new Uint8ClampedArray(w * h * 4), rivers = new Uint8ClampedArray(w * h * 4), base = new Uint8ClampedArray(w * h * 4);
  for (let row = 0; row < h; row += 1) {
    const la = (0.5 - (row + 0.5) / h) * Math.PI, y = Math.sin(la), r = Math.cos(la);
    for (let col = 0; col < w; col += 1) {
      const lo = ((col + 0.5) / w - 0.5) * Math.PI * 2, { up, metres, X, Y, Z, bend, n, fine } = groundAt(r * Math.cos(lo), y, r * Math.sin(lo)), code = Math.round((metres - LOWEST) / STEP), at = (row * w + col) * 4;
      heights[at] = code >> 4; heights[at + 1] = (code & 15) * 17; heights[at + 3] = 255; rivers[at + 1] = 255 * soft(0.3, 0.68, n * 0.7 + 0.05 + 0.24 * soft(-400, -3200, metres)); rivers[at + 3] = 255;
      let c = up < 0.05 ? mix(low, mid, (up + 0.9) / 0.95) : mix(mid, high, (up - 0.05) / 1.1);
      if (kind === "lava") c = mix(c, patch, soft(0.86, 0.97, cloudy(X * 2.4 + bend * 2, Y * 2.4, Z * 2.4, 4, true)) * soft(0.5, -0.3, up)); else if (kind === "ice") c = mix(c, patch, soft(0.93, 0.985, cloudy(X * 1.6 + bend * 2.4, Y * 1.6, Z * 1.6, 3, true)) * 0.75); else c = mix(c, patch, soft(0.4, 0.74, n) * 0.85);
      const k = 0.9 + 0.2 * fine; base[at] = c[0] * k; base[at + 1] = c[1] * k; base[at + 2] = c[2] * k; base[at + 3] = 255;
    }
    if (row % 6 === 5) yield;
  }
  return { heights: { w, h, data: heights }, rivers: { w, h, data: rivers }, base: { w, h, data: base, merc: false } };
}
