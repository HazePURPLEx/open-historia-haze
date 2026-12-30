/*! Open Historia — makes the obelisk of the Ordin's city light enough to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node obelisk.mjs <the model as it came, .glb> <out dir>. Writes obelisk.glb, and obelisk-far.glb for those far off. Needs meshoptimizer and @gltf-transform/{core,extensions,functions} beside sharp; they aren't among the game's own packages.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [, , from, out] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
const light = async (from_, name, wanted, error, sizes) => {
  const doc = await io.read(from_); let many = 0; for (const mesh of doc.getRoot().listMeshes()) for (const part of mesh.listPrimitives()) many += part.getIndices().getCount() / 3;
  await doc.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: wanted / many, error }), prune());
  for (const material of doc.getRoot().listMaterials()) { for (const [which, size, quality] of sizes) { const picture = material[`get${which}Texture`](); if (picture) picture.setImage(await sharp(picture.getImage()).resize(size).webp({ quality }).toBuffer()).setMimeType("image/webp"); } }
  for (const mesh of doc.getRoot().listMeshes()) for (const part of mesh.listPrimitives()) console.log(name, part.getIndices().getCount() / 3); await io.write(`${out}/${name}.glb`, doc);
};
if (from !== "far") await light(from, "obelisk", 15000, 0.05, [["BaseColor", 2048, 86], ["Normal", 1024, 86], ["MetallicRoughness", 1024, 80]]);
// (The far one borrows the pictures of the near one, so its own are left out by the scene and only as big as they must be.)
await light(`${out}/obelisk.glb`, "obelisk-far", 1800, 1, [["BaseColor", 8, 50], ["Normal", 8, 50], ["MetallicRoughness", 8, 50]]);
