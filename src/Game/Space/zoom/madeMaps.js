/*! Open Historia — the maps of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world round any star, drawn like Mars is (world/globeGl.js): its heights, its damp ground and its colours, worked out from its name alone, so it is
// the same each time and nothing of it is kept in a save. A few rows at a time, so that nothing on the screen waits.
import { LOWEST, STEP } from "../world/worldMaps.js";
import { paintOf } from "../world/worldPaint.js";
import { cloudy, madeGround, seedOf } from "../../../runtime/space/age/madeGround.js";

export { seedOf };
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), mix = (a, b, t) => { const k = Math.min(1, Math.max(0, t)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }, soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export function* madeMaps({ key, kind }, w = 768, h = 384) {
  const { at: groundAt } = madeGround({ key, kind }), [low, mid, high, patch] = paintOf({ key, kind }).map(rgb);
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
