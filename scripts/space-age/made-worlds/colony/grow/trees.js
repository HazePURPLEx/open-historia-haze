/*! Open Historia — trees for the pictures of how colonies grow, in the shapes today's colonies plant © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { Color, DoubleSide, InstancedMesh, Matrix4, MeshLambertMaterial } from "three";
import { hash } from "../../../../../src/Game/Space/ground/land.js";
import { fitted } from "../../../../../src/Game/Space/made/look.js";
import { createTreeShapes } from "../../../../../src/Game/Space/walk/green.js";

let shapes = null, leaf = null, wood = null;
/** Meshes for trees [{ x, y, z, r, bush }], in metres of the made world. `far`: plain balls of leaves, for seeing from high up. */
export const treesOf = (all, trees, far = false) => {
  if (!shapes) { shapes = createTreeShapes(all); leaf = new MeshLambertMaterial({ map: shapes.leafy.map, vertexColors: true, alphaTest: 0.35, side: DoubleSide }); wood = new MeshLambertMaterial({ color: "#5a4636" }); fitted(leaf, all); fitted(wood, all); }
  const out = [], put = (shape, look, list, high) => { if (!list.length) return; const mesh = new InstancedMesh(shape, look, list.length), m = new Matrix4(), t = new Matrix4(), c = new Color(); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; if (look === leaf) mesh.customDepthMaterial = undefined; list.forEach(({ x, y, z, r }, n) => { const a = hash(Math.round(x * 9), Math.round(z * 9), 5) * 6.283, s = r * (0.9 + 0.3 * hash(n, 2, 5)); m.makeScale(s, s * high, s); t.makeRotationY(a); m.premultiply(t).setPosition(x, y, z); mesh.setMatrixAt(n, m); mesh.setColorAt(n, look === leaf ? c.setRGB(0.95 + 0.5 * hash(n, 3, 5), 1.05, 0.7) : c.setRGB(1, 1, 1)); }); out.push(mesh); };
  const big = trees.filter((one) => !one.bush), small = trees.filter((one) => one.bush);
  if (far) { put(shapes.far, leaf, [...big.map((one) => ({ ...one, y: one.y + one.r * 1.3 })), ...small], 1.2); return out; }
  for (let k = 0; k < 3; k += 1) { const own = big.filter((_, n) => n % 3 === k); put(shapes.whole[k].wood, wood, own, 1.1); put(shapes.whole[k].leaves, leaf, own, 1.1); } put(shapes.bush, leaf, small, 1); return out;
};
