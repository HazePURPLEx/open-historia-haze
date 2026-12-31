/*! Open Historia — made worlds: can the people of the city get to each place that is meant for them? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/city-life/ways.mjs [x z r]: says which places (seats, counters, stalls) no way leads to, within r metres of x, z; without: in the restaurant and before it.
import { KITS, shapesOf } from "../../../src/Game/Space/made/kit.js";
import { CITY } from "../../../src/Game/Space/made/city.js";
import { placeOfCity } from "../../../src/Game/Space/made/crowd/ofCity.js";
import { stopsOf } from "../../../src/Game/Space/made/inside/stops.js";
import { createLand } from "../../../src/Game/Space/made/land.js";
import { createStops } from "../../../src/Game/Space/made/stops.js";
import LISS_CITY from "../../../src/Game/Space/made/doings/liss/city.js";

const [x, z, r] = process.argv.length > 4 ? process.argv.slice(2).map(Number) : [48, -200, 40], { say } = LISS_CITY, kit = { ...shapesOf(say.dyes), ...KITS[say.kit]() }, land = createLand(say), stops = createStops(land, (name) => kit[name]?.[3] || 0);
if (say.insides) stops.fixed(stopsOf(say.insides.units));
for (let i = Math.floor((x - r - 60) / CITY); i <= Math.floor((x + r + 60) / CITY); i += 1) for (let j = Math.floor((z - r - 60) / CITY); j <= Math.floor((z + r + 60) / CITY); j += 1) stops.add(`${i},${j}`, Object.entries(land.city.rowsIn(i, j)));
const place = placeOfCity({ city: say.city, besides: land.besides, clear: stops.clear, near: { x, z, r } }), many = {}; for (const { does, post } of place.spots) { const name = post ? `${does} (stays there)` : does; many[name] = (many[name] || 0) + 1; }
console.log(`${place.spots.length} places: ${Object.entries(many).map(([name, n]) => `${name} ${n}`).join(", ")}`); for (const one of place.wrong) console.log(`  ${one}`); process.exitCode = place.wrong.length ? 1 : 0;
