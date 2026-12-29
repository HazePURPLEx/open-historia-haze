/*! Open Historia — vehicles of people's that stand about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shaped and painted by scripts/space-age/vehicles, drawn as shaped.js has it: finely near by, and with a tenth of the triangles from FAR metres.
import { Group, Mesh } from "three";
import { shaped, stuffOf } from "./shaped.js";

const FAR = 26;
/** One of them: `kind` is its file ("runabout"). `dust`: the colour of the ground there; `worn`: how much of it lies on it; `light(material)`: how the place lights what stands in it. Gives { group, seenFrom(metres), dispose() }. */
export const vehicle = async (base, kind, { dust = "#8a5a42", worn = 0.7, light = (one) => one } = {}) => {
  const it = await shaped(base, `vehicles/${kind}`), group = new Group(), [near, far] = [it.near, it.far].map(({ shape }, n) => { const mesh = new Mesh(shape, light(stuffOf(n ? null : it, { dust, worn }))); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); return mesh; }); far.visible = false;
  return { group, seenFrom(metres) { near.visible = metres < FAR; far.visible = !near.visible; }, dispose() { group.removeFromParent(); for (const { material } of [near, far]) material.dispose(); it.done(); } };
};
