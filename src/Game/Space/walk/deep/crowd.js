/*! Open Historia — many of the same thing, drawn finely only where he is near © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Dark water hides what is far off, so a thing is drawn whole near by, with fewer corners further off, and not at all where nobody could see it any more.
import { Color, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";

const place = new Matrix4(), turn = new Quaternion(), axis = new Vector3(0, 1, 0), size = new Vector3(), where = new Vector3(), tone = new Color();
export const createCrowd = (scene) => {
  const kinds = [], held = [];
  return {
    /** `levels`: [fine, rough], each the nets of one thing; `rows`: { x, y, z, a (turn), s (size), hex }; `reach`: up to how far, in metres, each is drawn. */
    add(levels, rows, stuff, reach, shade = true) { kinds.push({ rows, reach, meshes: levels.map((nets, k) => nets.map((net) => { const mesh = new InstancedMesh(net, stuff, rows.length); mesh.setColorAt(0, tone.set("#ffffff")); mesh.castShadow = shade && !k; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh); held.push(mesh, net); return mesh; })) }); },
    /** He stands at x, z. */
    follow(x, z) { for (const { rows, reach, meshes } of kinds) { const many = meshes.map(() => 0); for (const { x: px, y, z: pz, a, s = 1, hex = "#ffffff" } of rows) { const far = Math.hypot(px - x, pz - z), k = reach.findIndex((w) => far < w * (0.6 + 0.4 * s)); if (k < 0) continue; place.compose(where.set(px, y, pz), turn.setFromAxisAngle(axis, a), size.setScalar(s)); tone.set(hex); for (const mesh of meshes[k]) { mesh.setMatrixAt(many[k], place); mesh.setColorAt(many[k], tone); } many[k] += 1; } meshes.forEach((nets, k) => { for (const mesh of nets) { mesh.count = many[k]; mesh.visible = many[k] > 0; mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true; } }); } },
    dispose() { for (const one of held) { one.removeFromParent?.(); one.dispose(); } },
  };
};
