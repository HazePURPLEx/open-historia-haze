/*! Open Historia — made worlds: how one hour of a world goes over into another while he is there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A description says what its night and its dusk have otherwise (scene.js `atHour`). All of that is numbers of light, sky and film: here they go slowly from those of one hour to those of the next. Nothing is laid,
// loaded or built anew but the picture of the sky, which is drawn over the old one until that can't be seen any more. `sharedOf` (look.js) says what each number is.
import { Color, Vector3 } from "three";
import { rgb } from "./noise.js";

/** How long an hour takes to go over into the next, in seconds. */
export const TAKES = 20;
const WAYS = ["toSun", "sunA", "sunB"], EACH = ["glowA", "glowB", "wideOf", "top", "rim", "warm", "thick", "milk", "foam", "sunlit", "mfWarm", "mfTeal", "drink"], ONE = ["fall", "lamps", "mfDay", "cloudy"];
const tint = (hex) => { const c = new Color(...rgb(hex)); return new Vector3(c.r, c.g, c.b); };
/** All that an hour is, as numbers and as rows of three. `all`: look.js's `sharedOf` of that hour. `lights`: whether its lamps throw light on the streets; `film`: as film.js has it left out. */
export const toneOf = (say, all, film = {}) => ({
  ways: Object.fromEntries(WAYS.map((key) => [key, all[key].value.clone()])), each: { ...Object.fromEntries(EACH.map((key) => [key, all[key].value.clone()])), light: tint(say.sky.light.colour), high: tint(say.sky.shade[0]), low: tint(say.sky.shade[1]) },
  one: { ...Object.fromEntries(ONE.map((key) => [key, all[key].value])), strong: say.sky.light.strong, dim: say.sky.light.dim ?? 1, much: say.sky.shade[2], bright: say.sky.film?.bright ?? film.bright, shine: say.sky.film?.shine ?? film.shine },
});
/** Between two of them, `k` 0 to 1, written into `out`. */
export const toneBetween = (a, b, k, out) => {
  for (const key of Object.keys(b.ways)) out.ways[key].copy(a.ways[key]).lerp(b.ways[key], k).normalize(); for (const key of Object.keys(b.each)) out.each[key].copy(a.each[key]).lerp(b.each[key], k); for (const key of Object.keys(b.one)) out.one[key] = a.one[key] + (b.one[key] - a.one[key]) * k; return out;
};
export const toneCopy = (one) => ({ ways: Object.fromEntries(Object.entries(one.ways).map(([key, v]) => [key, v.clone()])), each: Object.fromEntries(Object.entries(one.each).map(([key, v]) => [key, v.clone()])), one: { ...one.one } });
/** Puts it into what every shader shares. (Into the same rows of three: others hold on to them.) */
export const toneInto = (tone, all) => { for (const key of WAYS) all[key].value.copy(tone.ways[key]); for (const key of EACH) all[key].value.copy(tone.each[key]); for (const key of ONE) all[key].value = tone.one[key]; };
