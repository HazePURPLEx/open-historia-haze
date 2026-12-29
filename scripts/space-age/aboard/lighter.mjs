/*! Open Historia — fewer triangles for a found model, its seams and edges kept © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node lighter.mjs <folder> <triangles>   pos, attr (the way it faces and where on its picture) and idx go in, low comes out. jump.py calls it. Needs meshoptimizer (npm i --no-save meshoptimizer).
import fs from "node:fs";
import { MeshoptSimplifier as S } from "meshoptimizer";

await S.ready; const [,, d, most] = process.argv, read = (f, K) => { const b = fs.readFileSync(`${d}/${f}`); return new K(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const [low, error] = S.simplifyWithAttributes(read("idx", Uint32Array), read("pos", Float32Array), 3, read("attr", Float32Array), 5, [0.4, 0.4, 0.4, 0.6, 0.6], null, Number(most) * 3, 0.05, []);
console.log("off by", error, "triangles", low.length / 3); fs.writeFileSync(`${d}/low`, Buffer.from(low.buffer, low.byteOffset, low.byteLength));
