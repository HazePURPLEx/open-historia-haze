/*! Open Historia — the map of the molten world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its rivers of fire lie where they lie on the owner's own planet, "Molten Core", laid out flat (public/space/worlds/molten.webp); its crust is as black as on "Molten Heart". Pure.
import { heightAt, heightTo } from "./worldMaps.js";

const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, CRUST = [[13, 10, 11], [40, 27, 24]], VALLEY = 700;
/** `maps`: madeMaps.js's; `picture`: { w, h, data (rgba) }. Gives the same maps with the picture's rivers: they glow by themselves (the fourth colour, as in madeMaps.js), and lie in valleys. */
export const moltenMaps = (maps, { w, h, data }) => {
  const base = new Uint8ClampedArray(w * h * 4), hot = new Float32Array(w * h), high = maps.heights, heights = new Uint8ClampedArray(high.data);
  for (let y = 0; y < h; y += 1) {
    // (Laid out flat, what lies at a pole is drawn out to a line: nothing glows there.)
    const lat = Math.abs(0.5 - (y + 0.5) / h) * 180, there = 1 - soft(62, 74, lat);
    for (let x = 0; x < w; x += 1) {
      const n = y * w + x, at = n * 4, much = soft(48, 122, data[at + 1]) ** 1.4 * there, k = soft(18, 60, data[at]) * 0.25 + soft(60, 100, data[at]) * 0.75; hot[n] = much;
      for (let c = 0; c < 3; c += 1) base[at + c] = (CRUST[0][c] + (CRUST[1][c] - CRUST[0][c]) * k) * (1 - 0.5 * much) + [150, 34, 6][c] * 0.5 * much; base[at + 3] = 255 - 135 * much;
    }
  }
  for (let y = 0; y < high.h; y += 1) for (let x = 0; x < high.w; x += 1) { const at = (y * high.w + x) * 4, n = Math.floor((y + 0.5) * h / high.h) * w + Math.floor((x + 0.5) * w / high.w); if (hot[n] > 0) heights.set(heightTo(heightAt(heights[at], heights[at + 1]) - VALLEY * hot[n]), at); }
  return { ...maps, heights: { ...high, data: heights }, base: { w, h, data: base, merc: false } };
};
