/*! Open Historia — makes plainer bodies of the machine that marches in the Ordin's city, for those far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node march.mjs <public/space-age/races/soldier-far.glb> <out dir>. Writes march-mid.glb and march-low.glb: the same bones, the same step and the same stand, and each point has its colour with it in place of pictures.
// Needs meshoptimizer, sharp and @gltf-transform/{core,extensions,functions}; they aren't among the game's own packages.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { prune, simplify, weld } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";

const [, , from, out] = process.argv, io = new NodeIO().registerExtensions(ALL_EXTENSIONS); await MeshoptSimplifier.ready;
for (const [name, many, error] of [["mid", 2400, 0.05], ["low", 420, 0.5]]) {
  const doc = await io.read(from), root = doc.getRoot(); for (const one of root.listAnimations()) if (!/^(walk|stand)/.test(one.getName())) one.dispose();
  const part = root.listMeshes()[0].listPrimitives()[0], { data, info } = await sharp(part.getMaterial().getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const at = part.getAttribute("POSITION").getArray().slice(), uv = part.getAttribute("TEXCOORD_0").getArray().slice(), line = (v) => (v / 255) ** 2.2;
  for (const material of root.listMaterials()) material.dispose();
  // (The seams of its picture would keep every plate apart: points are joined by where they are.)
  part.setAttribute("TEXCOORD_0", null).setAttribute("NORMAL", null);
  await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: many / 10000, error }));
  const points = part.getAttribute("POSITION"), tint = new Float32Array(points.getCount() * 3), p = [0, 0, 0];
  for (let n = 0; n < points.getCount(); n += 1) { points.getElement(n, p); let best = 0, near = Infinity; for (let k = 0; k < at.length; k += 3) { const d = (at[k] - p[0]) ** 2 + (at[k + 1] - p[1]) ** 2 + (at[k + 2] - p[2]) ** 2; if (d < near) { near = d; best = k / 3; } } const x = Math.floor((((uv[best * 2] % 1) + 1) % 1) * info.width), y = Math.floor((((uv[best * 2 + 1] % 1) + 1) % 1) * info.height), o = (y * info.width + x) * 3; for (let k = 0; k < 3; k += 1) tint[n * 3 + k] = line(data[o + k]); }
  part.setAttribute("COLOR_0", doc.createAccessor().setType("VEC3").setArray(tint).setBuffer(root.listBuffers()[0]));
  await doc.transform(prune({ keepAttributes: true })); console.log(name, part.getIndices().getCount() / 3, part.listSemantics().join()); await io.write(`${out}/march-${name}.glb`, doc);
}
