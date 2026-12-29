/*! Open Historia — vehicles of people's that stand about © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Shaped and painted by scripts/space-age/vehicles, drawn as shaped.js has it: finely near by, and with a tenth of the triangles from FAR metres. quarters.js and pad.js say where one stands, things.js asks for them.
import { InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3 } from "three";
import { lit, shaped, stuffOf } from "./shaped.js";

const FAR = 26;
/** All of one kind in a place: `kind` is its file ("runabout"), `places`: [{ at, turn }], its front looks along z before it is turned. `dust`: the colour of the ground there; `worn`: how much of it lies on them; `light(material)`: how the place lights what stands in it. Gives { meshes, near(x, z, reach), dispose() }. */
export const vehicles = async (base, kind, places, { dust = "#8a5a42", worn = 0.7, light = (one) => one } = {}) => {
  const it = await shaped(base, `vehicles/${kind}`), all = places.map(({ at, turn }) => ({ x: at[0], z: at[2], put: new Matrix4().compose(new Vector3(...at), new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn), new Vector3(1, 1, 1)) }));
  const meshes = [it.near, it.far].map(({ shape }, n) => { const mesh = new InstancedMesh(shape, lit(stuffOf(n ? null : it, { dust, worn }), light), all.length); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return mesh; });
  // (The ground under it is darker, more so at the wheels: without that it seems to float.)
  const [x0, z0, x1, z1] = it.near.under, shade = new InstancedMesh(new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0.02, (z0 + z1) / 2), new MeshBasicMaterial({ color: "#000000", alphaMap: it.under, transparent: true, opacity: 0.85, depthWrite: false }), all.length); shade.count = 0; shade.frustumCulled = false; meshes.push(shade);
  const show = (mesh, some) => { some.forEach(({ put }, k) => mesh.setMatrixAt(k, put)); mesh.count = some.length; mesh.visible = some.length > 0; mesh.instanceMatrix.needsUpdate = true; };
  return {
    meshes,
    near(x, z, reach) { const near = [], far = []; for (const one of all) { const d = Math.hypot(one.x - x, one.z - z); if (d < FAR) near.push(one); else if (d < reach) far.push(one); } show(meshes[0], near); show(meshes[1], far); show(shade, near); },
    dispose() { for (const mesh of meshes) { mesh.removeFromParent(); mesh.material.dispose(); mesh.dispose(); } shade.geometry.dispose(); it.done(); },
  };
};
