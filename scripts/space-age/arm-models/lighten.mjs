// Fewer triangles for one weapon, part by part (bake.py calls it): node lighten.mjs <folder>. In: <part>.pos (Float32), <part>.idx (Uint32); out: <part>.low (Uint32).
import fs from "node:fs";
import { MeshoptSimplifier } from "meshoptimizer";

await MeshoptSimplifier.ready;
const folder = process.argv[2], read = (name, Kind) => { const b = fs.readFileSync(`${folder}/${name}`); return new Kind(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
for (const [part, most] of Object.entries(JSON.parse(fs.readFileSync(`${folder}/parts.json`)))) {
  const at = read(`${part}.pos`, Float32Array), all = read(`${part}.idx`, Uint32Array);
  const [low, off] = MeshoptSimplifier.simplify(all, at, 3, most * 3, 0.02);
  fs.writeFileSync(`${folder}/${part}.low`, Buffer.from(low.buffer, low.byteOffset, low.byteLength)); console.log(part, all.length / 3, "->", low.length / 3, "off by", off.toFixed(5));
}
