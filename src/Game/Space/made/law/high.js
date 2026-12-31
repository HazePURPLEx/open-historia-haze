/*! Open Historia — made worlds: a high person of a people, out among everybody © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The game's own whole model of her (arms/people.js draws it): stands, walks away from whoever attacks her, falls. What happens to her is watch.js.
import { fitted } from "../look.js";

const PACE = 1.0, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** `one`: { id, name, x, y, z, turn, row }: `row` as arms/people.js draws somebody; `folk`: createPeople's, for her alone; `may(x, z)`: whether somebody can stand there. */
export const createHigh = async ({ made, one, folk, may }) => {
  let aside = 0, first = true; const row = { ...one.row, stays: true, x: one.x, z: one.z, turn: one.turn, acts: { step(body, dt) {
    let speed = 0; if (one.state === "backs" && one.goes) { const { goes } = one, away = Math.atan2(goes.x, -goes.z); one.turn += wrap(away + aside - one.turn) * (1 - Math.exp(-dt * 3.5)); const s = Math.sin(one.turn), c = -Math.cos(one.turn); if (may(one.x + s * 0.7, one.z + c * 0.7)) { one.x += s * PACE * dt; one.z += c * PACE * dt; one.y = made.ground(one.x, one.z, one.y + 1); speed = PACE; aside *= Math.exp(-dt * 0.4); } else aside += (aside < 0 ? -1 : 1) * dt * 2.5; }
    Object.assign(body, { x: one.x, z: one.z, turn: one.turn, speed });
  }, pose() {} } };
  await folk.fill([row]); const { body } = row; body.view.person.root.traverse((mesh) => { if (mesh.isMesh) mesh.castShadow = !mesh.userData.clear; for (const material of [mesh.material].flat()) if (material) fitted(material, made.all); });
  return { body, step(dt, camera) { if (first) { /* (Her shadow too is made ready before he comes near, so it is left on until then.) */ first = false; return; } body.view.group.visible = one.state !== "gone"; if (one.state === "gone") return; if (one.state === "down" && body.health > 0) folk.hurt(body, 1e6, [one.x - camera.position.x, one.z - camera.position.z]); folk.step(dt, { threat: null, camera, reach: 60 }); body.view.group.position.y = one.y; body.view.group.updateMatrixWorld(true); } };
};
