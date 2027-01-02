/*! Open Historia — hands the two rifles of the Ordin to the corner's maker © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/ordin/corner/rifles.mjs <folder>: rifles 4 and 14 of the game (arms/rifles/strange.js) as plain rows of numbers, for corner.py.
// Each point: where (3), which way it faces (3), its colour (3), then how rough, how much metal, which kind, how worn.
import fs from "node:fs";
import path from "node:path";
import { STRANGE } from "../../../../src/Game/Space/arms/rifles/strange.js";

const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
for (const name of ["slab", "lintel"]) {
  const made = STRANGE[name](), rows = []; for (const one of [made.body, ...Object.values(made.parts)]) { const g = one.done(), { position, normal, tint, stuff } = g.attributes; for (let n = 0; n < position.count; n += 1) rows.push(...[position, normal, tint].flatMap((a) => [a.getX(n), a.getY(n), a.getZ(n)]), stuff.getX(n), stuff.getY(n), stuff.getZ(n), stuff.getW(n)); }
  fs.writeFileSync(path.join(out, `${name}.f32`), Buffer.from(Float32Array.from(rows).buffer)); console.log(name, rows.length / 13 / 3, "triangles");
}
