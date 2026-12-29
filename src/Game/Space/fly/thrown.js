/*! Open Historia: the light a world throws up at a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The dark side of a ship over a world is lit by that world: in the colour of its ground, its seas, what grows there and its clouds, all taken together. So it is blue over a sea and warm over sand. Pure.
import { heightAt } from "../world/worldMaps.js";

const SEA = [0.03, 0.09, 0.2], GREEN = [0.09, 0.13, 0.045], CLOUD = [0.62, 0.64, 0.66], EACH = 24;
const mixed = (a, b, much) => a.map((v, n) => v + (b[n] - v) * much), bright = ([r, g, b]) => 0.21 * r + 0.72 * g + 0.07 * b, light = (byte) => (byte / 255) ** 2.2, coded = (text) => [1, 3, 5].map((at) => light(parseInt(text.slice(at, at + 2), 16)));

/** `maps`: { base, heights } as worldMaps.js has them; `look`: worldLook.js; `strength`: how bright it is to be. Gives [red, green, blue]. */
export const thrownBy = ({ maps: { base, heights }, look: { bars, sea, grows, veil, veilColour }, seaTint = [1, 1, 1], strength }) => {
  let all = 0, wet = 0, land = [0, 0, 0]; const pixel = ({ w, h, data }, u, v) => (Math.floor(v * h) * w + Math.floor(u * w)) * (data.length / (w * h));
  for (let row = 0; row < EACH; row += 1) for (let col = 0; col < EACH * 2; col += 1) {
    const u = (col + 0.5) / (EACH * 2), v = (row + 0.5) / EACH, lat = (0.5 - v) * Math.PI, much = Math.cos(lat), down = base.merc ? Math.min(0.999, Math.max(0, 0.5 - Math.asinh(Math.tan(lat)) / (2 * Math.PI))) : v, high = pixel(heights, u, v), at = pixel(base, u, down);
    all += much; if (heightAt(heights.data[high], heights.data[high + 1]) < sea) wet += much; else land = land.map((sum, n) => sum + light(base.data[at + n]) * much);
  }
  const dry = all - wet, ground = mixed(dry ? land.map((sum) => sum / dry) : SEA, grows ? coded(grows.open) : GREEN, 0.75 * Math.min(1, bars.life));
  const seen = mixed(mixed(mixed(ground, SEA.map((v, n) => v * seaTint[n]), wet / all), CLOUD, 0.35 * Math.min(1, bars.air) * Math.min(1, bars.water * 1.5)), veilColour, veil), now = bright(seen) || 1;
  // (Its air pales it on the way up.)
  return seen.map((v) => strength * (0.3 + (0.7 * v) / now));
};
