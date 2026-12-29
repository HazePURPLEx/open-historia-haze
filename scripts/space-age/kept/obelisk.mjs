/*! Open Historia — makes the obelisk of the Ordin's city light enough to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node obelisk.mjs <the model as it came, .glb> <out dir>. Needs meshoptimizer and @gltf-transform/{core,extensions,functions} beside sharp; they aren't among the game's own packages.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [, , from, out] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
const doc = await io.read(from); let many = 0; for (const mesh of doc.getRoot().listMeshes()) for (const part of mesh.listPrimitives()) many += part.getIndices().getCount() / 3;
await doc.transform(dedup(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 15000 / many, error: 0.05 }), prune());
for (const material of doc.getRoot().listMaterials()) { for (const [name, size, quality] of [["BaseColor", 2048, 86], ["Normal", 1024, 86], ["MetallicRoughness", 1024, 80]]) { const picture = material[`get${name}Texture`](); if (picture) picture.setImage(await sharp(picture.getImage()).resize(size).webp({ quality }).toBuffer()).setMimeType("image/webp"); } }
await io.write(`${out}/obelisk.glb`, doc);
