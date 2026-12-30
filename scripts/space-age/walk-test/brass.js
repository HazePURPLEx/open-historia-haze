/*! Open Historia — the test page of the round city of the Kessari: draws one picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `folk`: [[x, z, turn in degrees, file]] for bodies that stand there, each a .glb that the server of the page gives.
// window.shoot({ w, h, hour, from: [x, y, z], to: [x, y, z], fov }) gives { url, said }. One city is made for all pictures; the hour is Game/Space/talk/night.js's.
import { AnimationMixer } from "three";
import { createBrass } from "../../../src/Game/Space/walk/brass/scene.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createNight } from "../../../src/Game/Space/talk/night.js";

const canvas = document.getElementById("c"); let city = null, night = null, hour = null, folk = [];
window.shoot = async (one) => {
  await surfacesReady(); const from = performance.now(); if (!city) { city = await createBrass({ canvas }); night = createNight(city, { hour: one.hour, lamps: city.lamps }); city.set({ full: true }); hour = one.hour; } if (hour !== one.hour) { night.at(one.hour); hour = one.hour; } const made = Math.round(performance.now() - from);
  for (const body of folk) city.scene.remove(body); folk = await Promise.all((one.folk || []).map(async ([x, z, turn, file]) => { const { scene, animations } = await new GLTFLoader().loadAsync(file); scene.traverse((mesh) => { if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; } }); if (animations.length) { const mixer = new AnimationMixer(scene); mixer.clipAction(animations.find(({ name }) => /stand|idle/i.test(name)) || animations[0]).play(); mixer.update(1.3); } scene.position.set(x, city.ground(x, z), z); scene.rotation.y = (turn * Math.PI) / 180; city.scene.add(scene); return scene; }));
  city.size(one.w, one.h); const [x, y, z] = one.from, { camera } = city; camera.fov = one.fov || 65; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(...one.to); camera.updateMatrixWorld(); night.follow(x, z, Math.atan2(one.to[0] - x, z - one.to[2])); city.follow(x, z, true); const said = city.render(night.eye);
  return { url: canvas.toDataURL("image/jpeg", 0.93), said: { ...said, made } };
};
window.ready = true;
