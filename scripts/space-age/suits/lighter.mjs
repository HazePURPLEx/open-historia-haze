/*! Open Historia — fewer triangles for the parts of a suit, no holes in them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node lighter.mjs <folder>   list.json there: [[name, triangles wanted]]; <name>.pos and <name>.idx go in, <name>.low comes out. bake.py calls it. Needs meshoptimizer (npm i --no-save meshoptimizer).
import fs from "node:fs";
import { MeshoptSimplifier as S } from "meshoptimizer";

await S.ready; const d = process.argv[2], read = (f, K) => { const b = fs.readFileSync(`${d}/${f}`); return new K(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
for (const [name, most] of JSON.parse(fs.readFileSync(`${d}/list.json`, "utf8"))) { const at = read(`${name}.pos`, Float32Array); let all = read(`${name}.idx`, Uint32Array); for (const how of [[], ["Prune"]]) if (all.length > most * 3) [all] = S.simplify(all, at, 3, most * 3, 0.08, how); fs.writeFileSync(`${d}/${name}.low`, Buffer.from(all.buffer, all.byteOffset, all.byteLength)); }
