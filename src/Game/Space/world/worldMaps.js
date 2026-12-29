/*! Open Historia — the maps a world turning green is drawn from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Four pictures of a whole world, west to east from 180° and north down, all as rgba:
//   heights   red and green its height (heightAt), blue how deep a lake stands there once there is rain (ten metres a step)
//   rivers    red the rivers, green how damp the ground is
//   clouds    red the clouds and their storms, green the thin high cloud, blue the damp ground again
//   base      what it looks like today; `merc`: that one is in the map's own projection
// Mars and the Moon have their real ones, measured from orbit (public/mars/CREDITS.txt, public/moon/CREDITS.txt), and Nova Prime its own, made up (docs/integration/space-age/look/nova.c). Another world's are made from the skin its globe has (globes.js): the dark
// ground low and the bright ground high, spread as Mars's heights are, so that the same numbers bring the same amount of sea. Pure but for loadMaps.
import { placeAt } from "../../../runtime/space/places.js";
import { NOVA } from "../../../runtime/space/age/novaWorld.js";
import { SEA_DRY, seaLevel } from "../../../runtime/space/age/madeGround.js";
import { SKIN, skinOf } from "../globes.js";

export { SEA_DRY, seaLevel };
export const LOWEST = -8000, STEP = 8;
export const heightAt = (red, green) => LOWEST + STEP * (red * 16 + green / 17);
export const heightTo = (metres) => { const n = Math.max(0, Math.min(4095, Math.round((metres - LOWEST) / STEP))); return [n >> 4, (n & 15) * 17]; };

// Which skin a place wears: of the giants, the moon he can stand on.
export const SKIN_FOR = Object.freeze({ jupiter: "callisto", saturn: "titan", uranus: "ice", neptune: "triton" });
// How much of Mars lies below each height.
const SPREAD = [[0, -7500], [0.014, -5000], [0.092, -4000], [0.232, -3000], [0.323, -2000], [0.364, -1500], [0.5, 300], [0.8, 2300], [0.99, 7500], [1, 12000]];
const spread = (part) => { const n = Math.max(1, SPREAD.findIndex(([to]) => part <= to)), [a, low] = SPREAD[n - 1], [b, high] = SPREAD[n]; return low + ((high - low) * (part - a)) / (b - a); };
// Smoothed, round the world and not over the poles.
const softened = (from, w, h, r) => {
  const across = new Float32Array(w * h), out = new Float32Array(w * h), wide = r * 2 + 1;
  for (let y = 0; y < h; y += 1) { let sum = 0; for (let k = -r; k <= r; k += 1) sum += from[y * w + ((k + w) % w)]; for (let x = 0; x < w; x += 1) { across[y * w + x] = sum / wide; sum += from[y * w + ((x + r + 1) % w)] - from[y * w + ((x - r + w) % w)]; } }
  for (let x = 0; x < w; x += 1) for (let y = 0; y < h; y += 1) { let sum = 0, n = 0; for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r); k += 1) { sum += across[k * w + x]; n += 1; } out[y * w + x] = sum / n; }
  return out;
};
const skinFor = (place) => placeAt(place)?.skin || SKIN_FOR[place] || place;
export const roughMaps = (place) => {
  const { w, h } = SKIN, { data } = skinOf(skinFor(place)), light = new Float32Array(w * h), heights = new Uint8ClampedArray(w * h * 4), rivers = new Uint8ClampedArray(w * h * 4), base = new Uint8ClampedArray(w * h * 4);
  for (let n = 0; n < light.length; n += 1) light[n] = data[n * 3] * 0.3 + data[n * 3 + 1] * 0.59 + data[n * 3 + 2] * 0.11;
  const wide = softened(softened(light, w, h, 9), w, h, 9), near = softened(light, w, h, 1), all = near.map((one, n) => one * 0.45 + wide[n] * 1.2), rank = Uint32Array.from(all.keys()).sort((a, b) => all[a] - all[b]), metres = new Float32Array(w * h);
  // (By how much of the ball each row really is.)
  let whole = 0, under = 0; const share = Float32Array.from({ length: h }, (_, y) => Math.cos((((y + 0.5) / h) - 0.5) * Math.PI)); for (const one of share) whole += one * w;
  for (const n of rank) { under += share[(n / w) | 0]; metres[n] = spread(Math.min(1, under / whole)); }
  const damp = softened(metres.map((one) => (one < -1900 ? 1 : 0)), w, h, 7);
  for (let n = 0; n < metres.length; n += 1) { const [red, green] = heightTo(metres[n]), at = n * 4; heights.set([red, green, 0, 255], at); rivers.set([0, Math.min(1, damp[n] * 1.4) * 255, 0, 255], at); base.set([data[n * 3], data[n * 3 + 1], data[n * 3 + 2], 255], at); }
  return { heights: { w, h, data: heights }, rivers: { w, h, data: rivers }, base: { w, h, data: base, merc: false } };
};

const BASE = import.meta.env?.BASE_URL || "/";
export const pointsOf = async (url) => {
  const image = new Image(); image.src = URL.createObjectURL(await (await fetch(url)).blob()); await image.decode(); URL.revokeObjectURL(image.src);
  const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; const g = canvas.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0);
  return { w: canvas.width, h: canvas.height, data: g.getImageData(0, 0, canvas.width, canvas.height).data };
};
const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make().catch((error) => { kept.delete(key); throw error; })); return kept.get(key); };
const file = (path) => once(path, () => pointsOf(`${BASE}${path}`));
/** A picture under public/: { w, h, data (rgba) }. */
export const loadPicture = file;
// The worlds that have maps of their own, under public/: heights, rivers, clouds, and what they look like today.
export const FILES = Object.freeze({
  mars: ["mars/heights.webp", "mars/rivers.webp", "mars/clouds.webp", "mars/mars.jpg"],
  moon: ["moon/heights.webp", "moon/rivers.webp", "moon/clouds.webp", "moon/moon.jpg"],
  [NOVA]: ["nova/heights.webp", "nova/rivers.webp", "nova/clouds.webp", "nova/base.webp"],
});
// The clouds of a giant that has a picture of its own (scripts/space-age/giants/), by its place or by what its skin is called (worldTypes.js `globe`), as fly/planet.js createGiant takes them; null for any other.
const CLOUDED = Object.freeze({ jupiter: "space/giants/jupiter.webp", saturn: "space/giants/saturn.webp", violet: "space/giants/violet.webp" });
export const loadGiant = async (key) => (CLOUDED[key] ? { ...(await file(CLOUDED[key])), whole: true, windy: key === "violet" } : null);
// The violet one's, small, for a ball that is drawn as a picture (globes.js) and for the sky over its moon: { w, h, data (rgb) }; null for any other.
export const loadGiantSkin = async (key, w = 1024, h = w / 2) => { const all = key === "violet" && await loadGiant(key); return all ? once(`small:${key}:${w}`, async () => smaller(all, w, h)) : null; };
export const smaller = ({ w: wide, h: tall, data }, w, h) => { const out = new Uint8ClampedArray(w * h * 3), n = wide / w, m = tall / h; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let r = 0, g = 0, b = 0, much = 0; for (let v = Math.floor(y * m); v < (y + 1) * m; v += 1) for (let u = Math.floor(x * n); u < (x + 1) * n; u += 1) { const at = (v * wide + u) * 4; r += data[at]; g += data[at + 1]; b += data[at + 2]; much += 1; } const to = (y * w + x) * 3; out[to] = r / much; out[to + 1] = g / much; out[to + 2] = b / much; } return { w, h, data: out }; };
// The made ones, shared by every world that wears that skin.
export const loadSkin = (skin) => once(`skin:${skin}`, async () => ({ ...roughMaps(skin), clouds: await file("mars/clouds.webp") }));
// Everything of one world, fetched or made the first time it is looked at.
export const loadMaps = (place) => once(`world:${place}`, async () => {
  if (!FILES[place]) return loadSkin(skinFor(place));
  const [heights, rivers, clouds, base] = await Promise.all(FILES[place].map((path) => file(path)));
  return { heights, rivers, clouds, base: { ...base, merc: FILES[place][3].endsWith(".jpg") } };
});
