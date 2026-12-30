/*! Open Historia — a world turning green, without a graphics card © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The skin of a world as its four numbers have it, for the balls among the planets (globes.js ballOf) and for a computer with no 3D: the same maps and the
// same order as globeGl.js, in fewer steps. Pure sums on arrays.
import { clamp, smooth, worldLook } from "./worldLook.js";
import { heightAt } from "./worldMaps.js";
import { typeOf } from "./worldTypes.js";
import { starWorld } from "../../../runtime/space/age/stars.js";

const into = (to, rgb, part) => { if (part <= 0) return; for (let n = 0; n < 3; n += 1) to[n] += (rgb[n] - to[n]) * part; };
const OLIVE = [133, 122, 66], GRASS = [118, 135, 70], FOREST = [55, 86, 47], DEEP = [8, 44, 80], SHOAL = [44, 126, 138], ICE = [226, 234, 240], SNOW = [236, 240, 244], WHITE = [246, 248, 250];
// (A few rows at a time, for whoever has other things to do meanwhile; `worldSkin` does it at once.)
export const skinning = function* (maps, place, bars, w = 768, h = 384, home = "") {
  const out = new Uint8ClampedArray(w * h * 3), { heights, rivers, clouds, base } = maps, { sea, veil, veilColour, torn, iced, mud, grows } = worldLook(place, bars), cold = iced * (1 - torn * Math.min(1, veil * 1.05)), [olive, grass, forest] = grows ? [grows.dry, grows.open, grows.thick].map((text) => [1, 3, 5].map((at) => parseInt(text.slice(at, at + 2), 16))) : [OLIVE, GRASS, FOREST], { air, warmth, water, life, frost: rime = 0 } = bars, lakes = smooth(0.3, 0.65, water), frost = 84 - 44 * clamp((air - 0.01) / 0.15, 0, 1) ** 0.6, cover = smooth(0.1, 0.85, air) * smooth(0.05, 0.55, water), thin = 0.8 - 0.265 * cover, rgb = [0, 0, 0], hazy = veilColour.map((one) => (torn ? one ** 0.6 : one) * 255), own = starWorld(place), tint = (own && typeOf({ ...own, home }).sea) || [1, 1, 1], deepest = DEEP.map((one, n) => Math.min(255, one * tint[n])), shoal = SHOAL.map((one, n) => Math.min(255, one * tint[n]));
  const point = (map, x, y) => (Math.min(map.h - 1, Math.floor(y * map.h)) * map.w + Math.min(map.w - 1, Math.floor(x * map.w))) * 4;
  for (let row = 0; row < h; row += 1) {
    if (row % 8 === 7) yield; const y = (row + 0.5) / h, la = (0.5 - y) * Math.PI, lat = (la * 180) / Math.PI, cos = Math.cos(la), baseY = base.merc ? clamp(0.5 - Math.log(Math.tan(Math.PI / 4 + clamp(la, -1.4748, 1.4748) / 2)) / (2 * Math.PI), 0, 0.9999) : y;
    for (let col = 0; col < w; col += 1) {
      const x = (col + 0.5) / w, at = point(heights, x, y), a = heights.data, high = heightAt(a[at], a[at + 1]), next = point(heights, (x + 1 / w) % 1, y), slope = high - heightAt(a[next], a[next + 1]), lake = a[at + 2] * 10, r = point(rivers, x, y), river = rivers.data[r] / 255, damp = rivers.data[r + 1] / 255, c = point(clouds, x, y), cloud = clouds.data[c] / 255, grain = clouds.data[c + 1] / 255 - 0.5, b = point(base, x, baseY);
      const isSea = high < sea, isLake = !isSea && lakes > 0.02 && lake > 1700 - 1270 * lakes, temp = -52 + 67 * warmth + 30 * (cos * cos - 0.45) - (isSea ? 0 : Math.max(0, (high + 2000) / 1000) * 3.4 * smooth(0.1, 0.8, air)) + grain * 14;
      rgb[0] = base.data[b]; rgb[1] = base.data[b + 1]; rgb[2] = base.data[b + 2];
      if (isSea || isLake) { const deep = isSea ? sea - high : lake; rgb[0] = shoal[0]; rgb[1] = shoal[1]; rgb[2] = shoal[2]; into(rgb, deepest, smooth(20, 1500, deep)); into(rgb, ICE, (1 - smooth(-13, -5, temp)) * iced); }
      else {
        const moist = clamp(damp * 1.5 + grain * 0.4 + 0.1 * water + 0.62 * mud, 0, 1), ok = smooth(-7, 6, temp) * smooth(0.05, 0.42, moist + life * 0.33) * (1 - smooth(3500, 9000, high)), grow = smooth(0, 1, life * 1.45 + grain * 0.5 - (1 - moist) * 0.95) * ok, shade = 1 + clamp(slope / 5200, -0.3, 0.3);
        into(rgb, olive, smooth(0, 0.42, grow)); into(rgb, grass, smooth(0.12, 0.45, grow)); into(rgb, forest, smooth(0.42, 0.8, grow * (0.7 + 0.45 * moist))); for (let n = 0; n < 3; n += 1) rgb[n] *= shade;
        into(rgb, DEEP, smooth(0.1, 0.6, river) * lakes * 0.85 * smooth(-10, -2, temp)); into(rgb, SNOW, (1 - smooth(-20, -9, temp)) * smooth(0.1, 0.32, air) * smooth(0.08, 0.3, water) * 0.94 * cold); into(rgb, SNOW, smooth(frost, frost + 11, Math.abs(lat) + grain * 20) * 0.78 * (1 - smooth(-14, 2, temp)) * smooth(0.008, 0.02, air) * cold);
      }
      const cap = 80.5 + 4 * warmth + grain * 7; into(rgb, SNOW, smooth(cap, cap + 1.6, Math.abs(lat)) * (1 - 0.9 * smooth(0.55, 0.95, warmth) - (warmth > 0.995 ? 0.1 : 0)) * cold);
      if (rime) into(rgb, ICE, rime * (0.8 - 0.35 * smooth(-0.1, 0.25, grain)));
      into(rgb, WHITE, smooth(thin, thin + 0.13, cloud) * (0.55 + 0.42 * cover) * (cover > 0 ? 1 : 0)); if (veil && torn) { const thick = smooth(0.42, 0.92, grain + 0.5); into(rgb, hazy.map((one) => one * (0.72 + 0.4 * thick)), veil * (0.05 + 0.85 * thick)); } else if (veil) into(rgb, hazy, veil * (0.86 + 0.14 * cloud));
      const to = (row * w + col) * 3; out[to] = rgb[0]; out[to + 1] = rgb[1]; out[to + 2] = rgb[2];
    }
  }
  return { w, h, data: out };
};
export const worldSkin = (...its) => { const work = skinning(...its); for (;;) { const now = work.next(); if (now.done) return now.value; } };
