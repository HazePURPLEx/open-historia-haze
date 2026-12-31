/*! Open Historia — the Liss' ships of war as files, for a battle: the same shapes as the fleets round their ring © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node warships.mjs <out folder>, then python scripts/space-age/traffic/ships/liss.py <that folder> public/space-age/fleet-ships     writes liss-lance.bin, liss-warden.bin and liss-wing.bin
import fs from "node:fs";
import path from "node:path";
import { SHIPS_OF_WAR, warship } from "../../../src/Game/Space/made/planet/ring/warships.js";
const [out] = process.argv.slice(2), FINE = { lance: 0.8, warden: 0.7, wing: 0.55 };
fs.mkdirSync(out, { recursive: true });
for (const [key, { long, size, ring, wide }] of Object.entries(SHIPS_OF_WAR)) {
  // (One length of the shape is ten metres, `size` times as large. Its fire comes out of the hoop of its drive.)
  const stern = long * 0.40 + 0.3, told = { key, long: long * 10 * size, larger: 10 * size, engines: [[0, 0, stern, (ring || wide) * 0.42]], parts: {} };
  for (const [name, fine] of [["near", FINE[key]], ["far", 0.14]]) { const { attributes: { position, normal, dye, stuff }, index } = warship(key, fine); told.parts[name] = { points: position.count, corners: index.count }; for (const [what, one, As] of [["at", position, Float32Array], ["n", normal, Int8Array], ["dye", dye, Uint8Array], ["stuff", stuff, Float32Array], ["index", index, Uint32Array]]) fs.writeFileSync(path.join(out, `${key}-${name}-${what}`), Buffer.from(As.from(one.array).buffer)); }
  fs.writeFileSync(path.join(out, `${key}.json`), JSON.stringify(told));
}
