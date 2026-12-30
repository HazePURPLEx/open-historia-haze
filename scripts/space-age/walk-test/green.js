/*! Open Historia — the test page of the town of the green Liss in the branches: draws one picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// window.shoot({ w, h, hour, from: [x, y, z], to: [x, y, z], fov, seconds }) gives { url, said }. One town is made for all pictures.
import { createGreen } from "../../../src/Game/Space/walk/bough/scene.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { createNight } from "../../../src/Game/Space/talk/night.js";

const canvas = document.getElementById("c"); let city = null, night = null;
window.shoot = async (one) => {
  await surfacesReady(); const from = performance.now(); if (!city) { city = await createGreen({ canvas }); night = createNight(city, { hour: 11, lamps: city.lamps, own: false }); await city.ready; city.set({ full: true }); } city.hourAt(one.hour ?? 15); night.dark(0.4 + 0.6 * city.all.dusk.value); const made = Math.round(performance.now() - from); city.all.seconds.value = one.seconds || 20;
  city.size(one.w, one.h); const [x, y, z] = one.from, { camera } = city; camera.fov = one.fov || 65; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(...one.to); camera.updateMatrixWorld(); city.follow(...(one.near || [x, z]), true); night.follow(x, z, Math.atan2(one.to[0] - x, z - one.to[2])); city.render(); const said = city.render();
  return { url: canvas.toDataURL("image/jpeg", 0.93), said: { ...said, made } };
};
window.ready = true;
