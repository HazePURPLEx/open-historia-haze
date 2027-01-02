/*! Open Historia — works out where the people of the Liss' capital and of Ismere walk, and keeps it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/folk.mjs [capital] [ismere]      after every change to either city; --look: only says what there is, writes nothing. (The island towns: scripts/space-age/liss-planet/folk.mjs.)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CITY } from "../../../src/Game/Space/made/city.js";
import { placeOfCity } from "../../../src/Game/Space/made/crowd/ofCity.js";
import { stopsOf } from "../../../src/Game/Space/made/inside/stops.js";
import { KITS, shapesOf } from "../../../src/Game/Space/made/kit.js";
import { createLand } from "../../../src/Game/Space/made/land.js";
import { createStops } from "../../../src/Game/Space/made/stops.js";
import { CITY_FOLK } from "../../../src/Game/Space/made/doings/liss/folk.js";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../src/Game/Space/made/doings/liss/folk"), asked = process.argv.slice(2).filter((one) => !one.startsWith("-")), look = process.argv.includes("--look"), FROM = { capital: "city", ismere: "ismere" };
for (const key of asked.length ? asked : Object.keys(CITY_FOLK)) {
  // (All that is solid there, as scene.js and doings/cityWalk.js have it.)
  const { default: { say, keepers = [] } } = await import(`../../../src/Game/Space/made/doings/liss/${FROM[key]}.js`), { near } = CITY_FOLK[key], kit = { ...shapesOf(say.dyes), ...KITS[say.kit]() }, land = createLand(say), stops = createStops(land, (name) => kit[name]?.[3] || 0), cell = (v) => Math.floor(v / CITY), far = near.r + 60;
  if (say.insides) stops.fixed(stopsOf(say.insides.units)); stops.fixed(keepers.map(({ at: [x, z] }) => ({ x, z, r: 0.3 }))); for (let i = cell(near.x - far); i <= cell(near.x + far); i += 1) for (let j = cell(near.z - far); j <= cell(near.z + far); j += 1) stops.add(`${i},${j}`, Object.entries(land.city.rowsIn(i, j)));
  const of = { city: say.city, besides: land.besides, clear: stops.clear, near }, from = performance.now(), first = placeOfCity(of), took = performance.now() - from, kept = first.keeps(), again = performance.now(), place = placeOfCity({ ...of, kept: JSON.parse(JSON.stringify(kept)) }), then = performance.now() - again;
  const text = `/*! Open Historia — made worlds: where the people of ${key === "capital" ? "the Liss' capital" : say.name || key} walk; made by scripts/space-age/city-life/folk.mjs, not by hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */\nexport default ${JSON.stringify(kept, (_, v) => (typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v))};\n`; if (!look) fs.writeFileSync(path.join(out, `${key}.js`), text);
  console.log(`${key}: ${(took / 1000).toFixed(1)} s, with what is kept ${(then / 1000).toFixed(2)} s; ${place.points.length} points, ${place.edges.length} ways, ${place.spots.length} places, ${place.wrong.length} left out, ${(text.length / 1024).toFixed(0)} KB`);
}
