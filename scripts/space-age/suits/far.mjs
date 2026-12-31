/*! Open Historia — fewer triangles for the shape for far off, all parts off by the same © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node far.mjs <folder> <triangles wanted>   list.json there: [[name, how often it stands there]]; <name>.pos and <name>.idx go in, <name>.low comes out. far.py calls it. Needs meshoptimizer 1.x (npm i --no-save meshoptimizer).
import fs from "node:fs";
import { MeshoptSimplifier as S } from "meshoptimizer";

await S.ready; const [d, wanted] = process.argv.slice(2), read = (f, K) => { const b = fs.readFileSync(`${d}/${f}`); return new K(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const parts = JSON.parse(fs.readFileSync(`${d}/list.json`, "utf8")).map(([name, times]) => ({ name, times, at: read(`${name}.pos`, Float32Array), index: read(`${name}.idx`, Uint32Array) }));
// (A small part goes altogether only where it is smaller than what the rest is off by.)
const lighter = (off) => parts.map((one) => S.simplify(one.index.slice(), one.at, 3, 0, off, ["ErrorAbsolute", "Prune"])[0]), many = (all) => all.reduce((sum, one, n) => sum + (one.length / 3) * parts[n].times, 0);
let lo = 0.0002, hi = 0.2; for (let n = 0; n < 16; n += 1) { const mid = Math.sqrt(lo * hi); if (many(lighter(mid)) > Number(wanted)) lo = mid; else hi = mid; }
lighter(hi).forEach((one, n) => fs.writeFileSync(`${d}/${parts[n].name}.low`, Buffer.from(one.buffer, one.byteOffset, one.byteLength))); console.log(`off by ${(hi * 1000).toFixed(1)} mm`);
