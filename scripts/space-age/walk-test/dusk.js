/*! Open Historia — the test page of the floating town of the Velune: draws one picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// window.shoot({ w, h, hour, from: [x, y, z], to: [x, y, z], fov, seconds }) gives { url, said }. One town is made for all pictures.
import { createVelune } from "../../../src/Game/Space/walk/dusk/scene.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { createNight } from "../../../src/Game/Space/talk/night.js";

const canvas = document.getElementById("c"); let city = null, night = null;
window.shoot = async (one) => {
  await surfacesReady(); const from = performance.now(); if (!city) { city = await createVelune({ canvas }); night = createNight(city, { hour: 11, lamps: city.lamps, own: false }); night.dark(1); city.set({ full: true }); } city.hourAt(one.hour); const made = Math.round(performance.now() - from); city.all.seconds.value = one.seconds || 20;
  city.size(one.w, one.h); const [x, y, z] = one.from, { camera } = city; camera.fov = one.fov || 65; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(...one.to); camera.updateMatrixWorld(); night.follow(x, z, Math.atan2(one.to[0] - x, z - one.to[2])); city.follow(x, z, true); city.render(night.eye); const said = city.render(night.eye);
  return { url: canvas.toDataURL("image/jpeg", 0.93), said: { ...said, made } };
};
window.ready = true;
