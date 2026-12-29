/*! Open Historia — makes the owner's own models for the Hurn's canyon city light enough to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node --max-old-space-size=13000 guests.mjs <folder with the models as they came: circle.glb, monolith.glb, heart.glb, tree.glb> <public/space-age/hold>
// Needs meshoptimizer and @gltf-transform/{core,extensions,functions} beside sharp; they aren't among the game's own packages.
import fs from "node:fs";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTTextureWebP } from "@gltf-transform/extensions";
import { dedup, prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [, , from, out] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
const count = (doc) => doc.getRoot().listMeshes().flatMap((mesh) => mesh.listPrimitives()).reduce((sum, part) => sum + part.getIndices().getCount() / 3, 0);
/** Smaller pictures, as webp. */
const pictures = async (doc, sizes) => { doc.createExtension(EXTTextureWebP).setRequired(true); for (const material of doc.getRoot().listMaterials()) for (const [name, size, quality] of sizes) { const picture = material[`get${name}Texture`](); if (picture) picture.setImage(await sharp(picture.getImage()).resize(size).webp({ quality }).toBuffer()).setMimeType("image/webp"); } };
const thin = async (doc, many, error) => { await doc.transform(dedup(), weld()); await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: many / count(doc), error }), prune()); };
const PICTURES = [["BaseColor", 2048, 86], ["Emissive", 1024, 86], ["Normal", 1024, 86], ["MetallicRoughness", 1024, 78]];

for (const [name, many, error] of [["circle", 9000, 0.02], ["monolith", 0, 0], ["heart", 10000, 0.02]]) { const doc = await io.read(`${from}/${name}.glb`); if (many) await thin(doc, many, error); await pictures(doc, PICTURES); await io.write(`${out}/${name}.glb`, doc); console.log(name, count(doc), "triangles"); }

// The tree: its wood and the resin that hangs from it as they are, only thinner; its foliage, 1.8 million triangles of it, becomes sprays of leaves (spray.webp, made by marks.py) in the same places. tree.bin: for each spray
// where it is, which way the leaves there look, how large it is and how it is turned: 8 numbers of 16 bits.
{
  const doc = await io.read(`${from}/tree.glb`), part = doc.getRoot().listMeshes()[0].listPrimitives()[0]; await doc.transform(dedup(), weld()); const at = part.getAttribute("POSITION").getArray(), way = part.getAttribute("NORMAL").getArray(), uv = part.getAttribute("TEXCOORD_0").getArray(), index = part.getIndices().getArray(), tris = index.length / 3;
  const { data, info } = await sharp(doc.getRoot().listMaterials()[0].getBaseColorTexture().getImage()).raw().toBuffer({ resolveWithObject: true }), wood = new Uint8Array(tris);
  for (let t = 0; t < tris; t += 1) { const [a, b, c] = [index[t * 3], index[t * 3 + 1], index[t * 3 + 2]], pick = (k, size) => Math.min(size - 1, Math.floor(((uv[a * 2 + k] + uv[b * 2 + k] + uv[c * 2 + k]) / 3) * size)), o = (pick(1, info.height) * info.width + pick(0, info.width)) * info.channels; wood[t] = data[o] < data[o + 1] * 2.4 || data[o + 1] > 62 ? 1 : 0; }
  // (Red spots on the bark itself: whatever has wood on most of its sides is wood.)
  const spot = new Map(), same = new Uint32Array(at.length / 3); for (let n = 0; n < same.length; n += 1) { const key = `${Math.round(at[n * 3] * 2e4)},${Math.round(at[n * 3 + 1] * 2e4)},${Math.round(at[n * 3 + 2] * 2e4)}`; if (!spot.has(key)) spot.set(key, n); same[n] = spot.get(key); } spot.clear();
  const edges = new Map(), beside = new Int32Array(tris * 3).fill(-1); for (let t = 0; t < tris; t += 1) for (let k = 0; k < 3; k += 1) { const p = same[index[t * 3 + k]], q = same[index[t * 3 + ((k + 1) % 3)]], key = Math.min(p, q) * 4194304 + Math.max(p, q), other = edges.get(key); if (other === undefined) edges.set(key, t * 3 + k); else { beside[t * 3 + k] = Math.floor(other / 3); beside[other] = t; edges.delete(key); } } edges.clear();
  for (let go = 0; go < 14; go += 1) { const more = []; for (let t = 0; t < tris; t += 1) if (!wood[t] && [0, 1, 2].reduce((sum, k) => sum + (beside[t * 3 + k] >= 0 ? wood[beside[t * 3 + k]] : 0), 0) >= 2) more.push(t); for (const t of more) wood[t] = 1; }
  for (let go = 0; go < 6; go += 1) { const less = []; for (let t = 0; t < tris; t += 1) if (wood[t] && [0, 1, 2].reduce((sum, k) => sum + (beside[t * 3 + k] >= 0 ? wood[beside[t * 3 + k]] : 0), 0) < 2) less.push(t); for (const t of less) wood[t] = 0; }
  // Sprays: spread over the foliage by a grid, one for every cell that has leaves in it, at their middle.
  const CELL = 0.034, cells = new Map(); for (let t = 0; t < tris; t += 1) { if (wood[t]) continue; const [x, y, z] = [0, 1, 2].map((k) => (at[index[t * 3] * 3 + k] + at[index[t * 3 + 1] * 3 + k] + at[index[t * 3 + 2] * 3 + k]) / 3), key = `${Math.floor(x / CELL)},${Math.floor(y / CELL / 0.8)},${Math.floor(z / CELL)}`; if (!cells.has(key)) cells.set(key, [0, 0, 0, 0, 0, 0, 0]); const one = cells.get(key); one[0] += 1; one[1] += x; one[2] += y; one[3] += z; for (let k = 0; k < 3; k += 1) one[4 + k] += way[index[t * 3] * 3 + k]; }
  const rows = [...cells.values()].filter(([many]) => many > 40), dice = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }, bin = new Int16Array(rows.length * 8); rows.forEach(([many, x, y, z, nx, ny, nz], n) => { const l = Math.hypot(nx, ny, nz) || 1; bin.set([x / many, y / many, z / many, nx / l, ny / l, nz / l, 0.55 + 0.4 * Math.min(1, many / 260), dice(n)].map((v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767)), n * 8); }); fs.writeFileSync(`${out}/tree.bin`, Buffer.from(bin.buffer));
  part.getIndices().setArray(Uint32Array.from(index.filter((_, n) => wood[Math.floor(n / 3)]))); console.log("wood", part.getIndices().getCount() / 3, "sprays", rows.length);
  await doc.transform(prune()); await thin(doc, 16000, 0.004); await pictures(doc, [["BaseColor", 2048, 88], ["Normal", 512, 80], ["MetallicRoughness", 512, 78]]); await io.write(`${out}/tree.glb`, doc); console.log("tree", count(doc), "triangles");
}
