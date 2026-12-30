/*! Open Historia — the maps of the molten and the frozen world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its rivers of fire lie where they lie on the owner's own planet, "Molten Core", laid out flat (public/space/worlds/molten.webp); its crust is as black as on "Molten Heart".
// The frozen world's cracks are drawn by scripts/space-age/ground/frozen-map.py (public/space/worlds/frozen.webp). Pure.
import { FROZEN_SEA } from "../../../runtime/space/age/frozenWorld.js";
import { MOLTEN } from "../../../runtime/space/age/moltenWorld.js";
import { GLASS } from "../../../runtime/space/age/glassWorld.js";
import { RED_SEA } from "../../../runtime/space/age/redSea.js";
import { ROSE } from "../../../runtime/space/age/roseWorld.js";
import { BASALT } from "../../../runtime/space/age/basaltWorld.js";
import { SPRINGS } from "../../../runtime/space/age/springsWorld.js";
import { heightAt, heightTo, loadPicture } from "./worldMaps.js";

const soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, CRUST = [[13, 10, 11], [40, 27, 24]], FIRE = [236, 98, 22], VALLEY = 700;
const fewer = ({ w: wide, h: tall, data }, w, h) => { const out = new Uint8ClampedArray(w * h * 4), n = wide / w, m = tall / h; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) for (let c = 0; c < 4; c += 1) { let sum = 0, most = 0, all = 0; for (let v = Math.floor(y * m); v < (y + 1) * m; v += 1) for (let u = Math.floor(x * n); u < (x + 1) * n; u += 1) { const one = data[(v * wide + u) * 4 + c]; sum += one; most = Math.max(most, one); all += 1; } out[(y * w + x) * 4 + c] = (sum / all + most) / 2; } return { w, h, data: out }; };
/** `maps`: madeMaps.js's; `picture`: { w, h, data (rgba) }. Gives the same maps with the picture's rivers: they glow by themselves (the fourth colour, as in madeMaps.js), and lie in valleys. */
const moltenMaps = (maps, whole) => {
  // (For a ball of a few points its rivers are evened out first, or they would break up into dots.)
  const { w, h, data } = maps.heights.w < 256 ? fewer(whole, maps.heights.w, maps.heights.h) : whole;
  const base = new Uint8ClampedArray(w * h * 4), hot = new Float32Array(w * h), high = maps.heights, heights = new Uint8ClampedArray(high.data);
  for (let y = 0; y < h; y += 1) {
    // (Laid out flat, what lies at a pole is drawn out to a line: nothing glows there.)
    const lat = Math.abs(0.5 - (y + 0.5) / h) * 180, there = 1 - soft(62, 74, lat);
    for (let x = 0; x < w; x += 1) {
      const n = y * w + x, at = n * 4, much = soft(48, 122, data[at + 1]) ** 1.4 * there, k = soft(18, 60, data[at]) * 0.25 + soft(60, 100, data[at]) * 0.75; hot[n] = much;
      for (let c = 0; c < 3; c += 1) base[at + c] = (CRUST[0][c] + (CRUST[1][c] - CRUST[0][c]) * k) * (1 - 0.8 * much) + FIRE[c] * 0.8 * much; base[at + 3] = 255 - 135 * much;
    }
  }
  for (let y = 0; y < high.h; y += 1) for (let x = 0; x < high.w; x += 1) { const at = (y * high.w + x) * 4, n = Math.floor((y + 0.5) * h / high.h) * w + Math.floor((x + 0.5) * w / high.w); if (hot[n] > 0) heights.set(heightTo(heightAt(heights[at], heights[at + 1]) - VALLEY * hot[n]), at); }
  return { ...maps, heights: { ...high, data: heights }, base: { w, h, data: base, merc: false } };
};
// The plates of the frozen world, where their ice is old and where it is clean, and the clear ice between them. (Its cracks shine a little too, in blue: fly/planet.js.)
const OLD = [150, 182, 206], CLEAN = [238, 245, 250], SHELF = [64, 142, 184], DEEP = [12, 66, 108], LEVEL = 0.35;
const frozenMaps = (maps, whole) => {
  const { w, h, data } = maps.heights.w < 256 ? fewer(whole, maps.heights.w, maps.heights.h) : whole, base = new Uint8ClampedArray(w * h * 4);
  for (let n = 0; n < w * h; n += 1) { const at = n * 4, k = soft(70, 215, data[at]), much = soft(30, 170, data[at + 1]); for (let c = 0; c < 3; c += 1) base[at + c] = (OLD[c] + (CLEAN[c] - OLD[c]) * k) * (1 - much) + (SHELF[c] + (DEEP[c] - SHELF[c]) * much) * much; base[at + 3] = 255 - 90 * much; }
  // (A frozen sea lies level: what is under it shows only as long, low swells.)
  const high = maps.heights, heights = new Uint8ClampedArray(high.data); let sum = 0; for (let n = 0; n < high.w * high.h; n += 1) sum += heightAt(heights[n * 4], heights[n * 4 + 1]); const middle = sum / (high.w * high.h);
  for (let n = 0; n < high.w * high.h; n += 1) heights.set(heightTo(middle + (heightAt(heights[n * 4], heights[n * 4 + 1]) - middle) * LEVEL), n * 4);
  return { ...maps, heights: { ...high, data: heights }, base: { w, h, data: base, merc: false } };
};
// (The red world with the blue seas has every map of its own, but for its clouds: scripts/space-age/redsea/bake.py.)
const redSea = async () => { const [heights, rivers, base] = await Promise.all(["heights", "rivers", "base"].map((name) => loadPicture(`space/worlds/redsea/${name}.webp`))); return { heights, rivers, base: { ...base, merc: false } }; };
// (The world of glass is drawn from one line of colours (glassGl.js); its map is what that drawing shows, laid flat: scripts/space-age/glass-look/flat.mjs.)
const glass = async (maps) => { const [bands, base] = await Promise.all([loadPicture("space/worlds/glass/bands.png"), loadPicture("space/worlds/glass/base.webp")]); return { ...maps, base: { ...base, merc: false }, bands }; };
// (The world of hot springs has its seas and springs, and the colours of its stone, from scripts/space-age/springs/bake.py. No river runs there: all water stands in pools. The same with the world of rose salt lakes: scripts/space-age/rose/bake.py, and with that of black columns: scripts/space-age/basalt/bake.py.)
const still = async (maps, folder) => { const [heights, base] = await Promise.all(["heights", "base"].map((name) => loadPicture(`space/worlds/${folder}/${name}.webp`))); return { ...maps, heights, rivers: { w: 4, h: 4, data: new Uint8ClampedArray(64) }, base: { ...base, merc: false } }; };
/** The maps a made world has after all: `maps` as madeMaps.js gave them for the world `key`, for the molten and the frozen one with what runs through them, for the red one its own, for the one of glass its colours, and for the one of hot springs and the one of salt lakes theirs, and the one of black columns its own. */
export const finished = async (key, maps) => (key === RED_SEA ? { ...maps, ...(await redSea()) } : key === GLASS ? glass(maps) : key === SPRINGS ? still(maps, "springs") : key === ROSE ? still(maps, "rose") : key === BASALT ? still(maps, "basalt") : key === MOLTEN ? moltenMaps(maps, await loadPicture("space/worlds/molten.webp")) : key === FROZEN_SEA ? frozenMaps(maps, await loadPicture("space/worlds/frozen.webp")) : maps);
