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
import { beltsOf, isGiant, SKIN, skinOf, sparksOf } from "../globes.js";
import { mapsBeside } from "./mapsBeside.js";
import { COMES, windsOf } from "./windsGl.js";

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
const pointsHere = async (url) => {
  const image = new Image(); image.src = URL.createObjectURL(await (await fetch(url)).blob()); await image.decode(); URL.revokeObjectURL(image.src);
  const canvas = document.createElement("canvas"); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight; const g = canvas.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0);
  return { w: canvas.width, h: canvas.height, data: g.getImageData(0, 0, canvas.width, canvas.height).data };
};
export const pointsOf = (url) => mapsBeside({ points: url }, () => pointsHere(url));
const kept = new Map(), once = (key, make) => { if (!kept.has(key)) kept.set(key, make().catch((error) => { kept.delete(key); throw error; })); return kept.get(key); };
const file = (path) => once(path, () => pointsOf(`${BASE}${path}`));
/** A picture under public/: { w, h, data (rgba) }. */
export const loadPicture = file;
// The worlds that have maps of their own, under public/: heights, rivers, clouds, and what they look like today.
export const FILES = Object.freeze({
  mars: ["mars/heights.webp", "mars/rivers.webp", "mars/clouds.webp", "mars/mars.jpg"],
  moon: ["moon/heights.webp", "moon/rivers.webp", "moon/clouds.webp", "moon/moon.jpg"],
  venus: ["venus/heights.webp", "venus/rivers.webp", "venus/clouds.webp", "venus/base.webp"],
  [NOVA]: ["nova/heights.webp", "nova/rivers.webp", "nova/clouds.webp", "nova/base.webp"],
});
// The clouds of a giant that has a picture of its own (scripts/space-age/giants/), by its place or by what its skin is called (worldTypes.js `globe`), as fly/planet.js createGiant takes them; null for any other.
const CLOUDED = Object.freeze({ jupiter: "space/giants/jupiter.webp", saturn: "space/giants/saturn.webp", violet: "space/giants/violet.webp" });
// The giants of other stars wear one set of whirls, each in its own colours: `data` is that set (red: how far each bit of cloud has come, green: its threads), and `belts`, `dyed` and `winds` are its own.
const whirls = () => once("whirls", async () => { const [came, threads] = await Promise.all(["whirls", "threads"].map((name) => pointsOf(`${BASE}space/giants/${name}.webp`))), data = new Uint8Array(came.w * came.h * 2); for (let n = 0; n < data.length; n += 2) { data[n] = came.data[n * 2]; data[n + 1] = threads.data[n * 2]; } return { w: came.w, h: came.h, data }; });
export const loadGiant = async (key) => {
  if (CLOUDED[key]) return { ...(await file(CLOUDED[key])), whole: true, ...(key === "violet" ? { winds: windsOf(null) } : {}) };
  if (!isGiant(key)) return null; const { strong, dice, ...belts } = beltsOf(key); return { ...(await whirls()), whole: true, belts, dyed: strong, winds: windsOf(dice), sparks: sparksOf(key) };
};
// The same one as a small plain picture, for a ball that is drawn as one (globes.js) and for the sky over its moon: { w, h, data (rgb) }; null for those who have none.
export const loadGiantSkin = async (key, w = 1024, h = w / 2) => (key === "violet" || (isGiant(key) && !CLOUDED[key]) ? once(`small:${key}:${w}`, async () => smallGiant(await loadGiant(key), w, h)) : null);
export const smallGiant = (all, w, h) => (all.belts ? dyedSkin(all, w, h) : smaller(all, w, h));
export const dyedSkin = ({ w: wide, h: tall, data, belts, dyed, winds }, w, h) => {
  const out = new Uint8ClampedArray(w * h * 3), n = Math.max(1, Math.floor(wide / w)), last = belts.rows - 1;
  for (let y = 0; y < h; y += 1) {
    const lat = 90 - ((y + 0.5) * 180) / h, band = winds.edges.filter((at) => lat > at).length, row = Math.min(tall - 1, Math.floor((0.5 - (lat * winds.mirror) / 180) * tall)), first = Math.floor((1 - ((winds.starts[band] / (Math.PI * 2)) % 1)) * wide);
    for (let x = 0; x < w; x += 1) {
      let came = 0, thread = 0; for (let k = 0; k < n; k += 1) { const at = (row * wide + ((Math.floor((x * wide) / w) + k + first) % wide)) * 2; came += data[at]; thread += data[at + 1]; }
      came = came / n / 255 - 0.5; thread = (thread / n / 255 - 0.5) * 1.6; const from = Math.max(0, Math.min(last, Math.round(((lat + (came * COMES * winds.mirror + thread * 1.6) * dyed) / 180 + 0.5) * last))) * 4, light = 1 + thread * 0.5 * Math.min(1, dyed), to = (y * w + x) * 3;
      for (let k = 0; k < 3; k += 1) out[to + k] = belts.data[from + k] * light;
    }
  }
  return { w, h, data: out };
};
export const smaller = ({ w: wide, h: tall, data }, w, h) => { const out = new Uint8ClampedArray(w * h * 3), n = wide / w, m = tall / h; for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let r = 0, g = 0, b = 0, much = 0; for (let v = Math.floor(y * m); v < (y + 1) * m; v += 1) for (let u = Math.floor(x * n); u < (x + 1) * n; u += 1) { const at = (v * wide + u) * 4; r += data[at]; g += data[at + 1]; b += data[at + 2]; much += 1; } const to = (y * w + x) * 3; out[to] = r / much; out[to + 1] = g / much; out[to + 2] = b / much; } return { w, h, data: out }; };
// The made ones, shared by every world that wears that skin.
// The moons of the giants made from the owner's models have craters as real as our Moon's: they are the Moon's own, turned round and upside down, and dyed, from the darkest to the lightest.
// (silver: the owner's own "Silver Moon", under the violet giant. slate and cream: under the thunder world and the blue giant, in colours that go with theirs.)
export const DYES = Object.freeze({ silver: [[10, 17, 23], [27, 41, 51], [74, 92, 105], [150, 168, 180], [214, 226, 234]], slate: [[6, 11, 20], [18, 31, 50], [44, 66, 92], [96, 126, 156], [176, 204, 226]], cream: [[34, 26, 24], [74, 58, 52], [138, 114, 102], [204, 178, 160], [240, 224, 210]], patina: [[22, 13, 8], [82, 50, 32], [118, 106, 84], [142, 166, 146], [214, 226, 210]] });
export const silvered = ({ w, h, data }, dye = null) => {
  const out = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const at = (y * w + x) * 4, from = ((h - 1 - y) * w + ((x + (w >> 1)) % w)) * 4; for (let n = 0; n < 4; n += 1) out[at + n] = data[from + n]; if (!dye) continue;
    const t = Math.max(0, Math.min(3.999, ((data[from] * 0.3 + data[from + 1] * 0.59 + data[from + 2] * 0.11 - 42) / 175) * 4)), k = Math.floor(t); for (let n = 0; n < 3; n += 1) out[at + n] = dye[k][n] + (dye[k + 1][n] - dye[k][n]) * (t - k);
  } return { w, h, data: out };
};
const dyedMoon = async (dye) => { const { heights, rivers, base } = await loadMaps("moon"); return { heights: silvered(heights), rivers: silvered(rivers), base: { ...silvered(base, dye), merc: base.merc } }; };
// (The moon of sulphur, under the violet storm, has maps of its own: scripts/space-age/sulphur/bake.py.)
const sulphur = async () => { const [heights, base] = await Promise.all(["heights", "base"].map((name) => file(`space/worlds/sulphur/${name}.webp`))); return { heights, rivers: { w: 4, h: 4, data: new Uint8ClampedArray(64) }, base: { ...base, merc: false } }; };
export const loadSkin = (skin) => once(`skin:${skin}`, async () => ({ ...(skin === "sulphur" ? await sulphur() : DYES[skin] ? await dyedMoon(DYES[skin]) : await mapsBeside({ rough: skin }, () => roughMaps(skin))), clouds: await file("mars/clouds.webp") }));
// Everything of one world, fetched or made the first time it is looked at.
export const loadMaps = (place) => once(`world:${place}`, async () => {
  if (!FILES[place]) return loadSkin(skinFor(place));
  const [heights, rivers, clouds, base] = await Promise.all(FILES[place].map((path) => file(path)));
  return { heights, rivers, clouds, base: { ...base, merc: FILES[place][3].endsWith(".jpg") } };
});
