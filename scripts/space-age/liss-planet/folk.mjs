/*! Open Historia — works out where the people of the Liss' island towns walk, and keeps it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-planet/folk.mjs [towns…]      after every change to a town or to doings/liss/folk.js; --look: only says what there is, writes nothing
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { markOf, netOfIsland, placeOfIsland } from "../../../src/Game/Space/made/crowd/ofIsland.js";
import { FOLK, townOf } from "../../../src/Game/Space/made/doings/liss/folk.js";
import { createDrawn } from "../../../src/Game/Space/made/drawn.js";
import { KITS, shapesOf } from "../../../src/Game/Space/made/kit.js";
import { createLand } from "../../../src/Game/Space/made/land.js";
import { fetchPlace } from "../../../src/Game/Space/made/planet/list.js";
import { foundIn, wildIn } from "../../../src/Game/Space/made/spread.js";
import { createStops } from "../../../src/Game/Space/made/stops.js";
import { pieces } from "./pieces.mjs";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../src/Game/Space/made/doings/liss/folk"), NETS = { low: 32, mid: 64, tall: 128 }, asked = process.argv.slice(2).filter((one) => !one.startsWith("-")), look = process.argv.includes("--look"); fs.mkdirSync(out, { recursive: true });
for (const key of asked.length ? asked : Object.keys(FOLK)) {
  // (All that is solid there, as scene.js has it.)
  const { default: city } = await fetchPlace(key), { say, box } = city; pieces(say.laid); const kit = { ...shapesOf(say.dyes), ...KITS[say.kit]?.() }, land = createLand(say), stops = createStops(land, (name) => kit[name]?.[3] || 0, { drawn: createDrawn((name) => kit[name]?.[0](1) || null) }), nets = {}; stops.add("finds", Object.entries(foundIn(land)).filter(([name]) => kit[name]));
  say.grows.forEach((one, id) => (nets[one.net] ||= []).push({ ...one, id })); for (const [net, rows] of Object.entries(nets)) { const s = NETS[net]; if (net !== "low") for (let i = Math.floor(box[0] / s); i <= box[1] / s; i += 1) for (let j = Math.floor(box[2] / s); j <= box[3] / s; j += 1) stops.add(`${net},${i},${j}`, Object.entries(wildIn(land, rows, i, j, s)).filter(([name]) => kit[name])); }
  const from = performance.now(), of = { ...townOf(city), land, clear: (x, z, r, y) => stops.clear(x, z, r, y) }, { missed, ...net } = netOfIsland(of), kept = { mark: markOf(of), ...net }, took = performance.now() - from, place = placeOfIsland({ ...of, kept });
  if (!look) fs.writeFileSync(path.join(out, `${key}.js`), `/*! Open Historia — made worlds: where the people of ${say.name || key} walk; made by scripts/space-age/liss-planet/folk.mjs, not by hand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */\nexport default ${JSON.stringify(kept)};\n`);
  const apart = place.points.filter((_, n) => n && place.far(n, 0) > 1e8).length; console.log(`${key}: ${(took / 1000).toFixed(1)} s, ${place.points.length} points, ${Object.entries(place.by).map(([does, list]) => `${list.length} ${does}`).join(", ")}${missed.length ? `; no way to ${JSON.stringify(missed)}` : ""}${apart ? `; ${apart} points apart from the rest` : ""}${place.wrong.length ? `; ${place.wrong.length} left out` : ""}`);
}
