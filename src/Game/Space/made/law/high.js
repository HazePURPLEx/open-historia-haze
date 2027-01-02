/*! Open Historia — made worlds: a high person of a people, out among everybody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own whole model of her (arms/people.js draws it): stands, walks away from whoever attacks her, falls. What happens to her is watch.js.
import { fitted } from "../look.js";

/** `one`: { id, name, x, y, z, turn, row }: `row` as arms/people.js draws somebody; `folk`: createPeople's, for her alone. */
export const createHigh = async ({ made, one, folk }) => {
  let first = true; const row = { ...one.row, stays: true, x: one.x, z: one.z, turn: one.turn, acts: { step(body) {
    Object.assign(body, { x: one.x, z: one.z, turn: one.turn, speed: one.v || 0 });
  }, pose() {} } };
  await folk.fill([row], () => {}, { wears: (person) => person.root.traverse((mesh) => { if (mesh.isMesh) mesh.castShadow = !mesh.userData.clear; for (const material of [mesh.material].flat()) if (material) fitted(material, made.all); }) }); const { body } = row;
  return { body, step(dt, camera) { if (first) { /* (Her shadow too is made ready before he comes near, so it is left on until then.) */ first = false; return; } body.view.group.visible = one.state !== "gone"; if (one.state === "gone") return; if (one.state === "down" && body.health > 0) folk.hurt(body, 1e6, [one.x - camera.position.x, one.z - camera.position.z]); folk.step(dt, { threat: null, camera, reach: 60 }); body.view.group.position.y = one.y; body.view.group.updateMatrixWorld(true); } };
};
