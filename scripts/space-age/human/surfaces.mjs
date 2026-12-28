/*! Open Historia — makes the worn surfaces that human places are built of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Scans from Poly Haven (CC0), made ready for walk/stuff.js: each gives two pictures in public/space-age/human/, `<name>-colour.webp` (its colour against its own middle, so that a wall keeps the colour it is painted in)
// and `<name>-lie.webp` (red and green: which way it leans; blue: how rough). Read by src/Game/Space/human/surfaces.js. Only run again for another surface:   node scripts/space-age/human/surfaces.mjs [names]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../public/space-age/human"), WIDE = 1024;
// `hue`: how much of its own colours it keeps, 0 to 1; `deep`: how much stronger or weaker its marks become.
const FROM = {
  layers: { id: "concrete_layers_02", hue: 0.35, deep: 1.15 }, render: { id: "painted_plaster_wall", hue: 0.5, deep: 1.5 }, plate: { id: "blue_metal_plate", hue: 0, deep: 0.8 },
  stones: { id: "concrete_pavement", hue: 0.6, deep: 1.1 }, slab: { id: "hangar_concrete_floor", hue: 0.4, deep: 0.9 }, cast: { id: "concrete_wall_008", hue: 0.4, deep: 1.2 }, turf: { id: "leafy_grass", hue: 0.7, deep: 1.0 },
};
const get = async (url) => { const answer = await fetch(url, { headers: { "user-agent": "asset-fetch/1.0" } }); if (!answer.ok) throw new Error(`${url}: ${answer.status}`); return answer; };
const pixels = async (url) => sharp(Buffer.from(await (await get(url)).arrayBuffer())).resize(WIDE, WIDE).removeAlpha().toColourspace("srgb").raw().toBuffer();
fs.mkdirSync(out, { recursive: true });
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(FROM)) {
  const { id, hue, deep } = FROM[name], all = await (await get(`https://api.polyhaven.com/files/${id}`)).json(), [skin, leans, arm] = await Promise.all(["Diffuse", "nor_gl", "arm"].map((what) => pixels(all[what]["1k"].jpg.url))), many = WIDE * WIDE, light = Float32Array.from(skin, (v) => (v / 255) ** 2.2), middle = [0, 0, 0];
  for (let n = 0; n < many; n += 1) for (let k = 0; k < 3; k += 1) middle[k] += light[n * 3 + k] / many;
  const colour = Buffer.alloc(many * 3), lie = Buffer.alloc(many * 3);
  // (Kept as the root of a quarter of the share: 128 is its own middle, 255 four times as bright.)
  for (let n = 0; n < many; n += 1) { const own = [0, 1, 2].map((k) => light[n * 3 + k] / middle[k]), grey = own[0] * 0.3 + own[1] * 0.5 + own[2] * 0.2; for (let k = 0; k < 3; k += 1) { const share = Math.max(0, grey + (own[k] - grey) * hue) ** deep; colour[n * 3 + k] = Math.min(255, Math.round(Math.sqrt(share / 4) * 255)); } lie[n * 3] = leans[n * 3]; lie[n * 3 + 1] = leans[n * 3 + 1]; lie[n * 3 + 2] = arm[n * 3 + 1]; }
  const raw = { raw: { width: WIDE, height: WIDE, channels: 3 } }; await sharp(colour, raw).webp({ quality: 80 }).toFile(path.join(out, `${name}-colour.webp`)); await sharp(lie, raw).webp({ quality: 86 }).toFile(path.join(out, `${name}-lie.webp`));
  let rough = 0; for (let n = 0; n < many; n += 1) rough += arm[n * 3 + 1] / many / 255; console.log(name, id, "rough", rough.toFixed(2), (await (await get(`https://api.polyhaven.com/info/${id}`)).json()).dimensions);
}
