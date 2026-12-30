/*! Open Historia — the test page of the city of the Ouranth: draws one picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// window.shoot({ w, h, ratio, from: [x, y, z] (y null: at the height of somebody who stands there, high up on a bridge with `high`), to: [x, y, z], fov, light: true for the lighter setting, wide: how far shadows reach, folk: [[x, z, turn in degrees, file, y, how tall, when, act]] }) gives { url, said }.
import { AnimationMixer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { marksReady } from "../../../src/Game/Space/walk/shell/marks.js";
import { createShell } from "../../../src/Game/Space/walk/shell/scene.js";

const canvas = document.getElementById("c"), BODY = "/space-age/races/ouranth"; let city = null, folk = [];
// (They are as bright as a window: their own skin gives light.)
const shine = (stuff, much) => { stuff.emissiveMap = stuff.map; stuff.emissive.setRGB(1.0 * much, 0.93 * much, 0.96 * much); stuff.needsUpdate = true; return stuff; };
const load = async (file, act, when) => { const { scene, animations } = await new GLTFLoader().loadAsync(file), mixer = new AnimationMixer(scene); mixer.clipAction(animations.find(({ name }) => name.startsWith(act)) || animations[0]).play(); mixer.update(when); scene.updateMatrixWorld(true); return scene; };
window.shoot = async (one) => {
  await Promise.all([surfacesReady(), marksReady()]); const from = performance.now(); if (!city) { city = await createShell({ canvas }); } city.set({ full: !one.light, far: one.wide }); const made = Math.round(performance.now() - from);
  for (const body of folk) city.scene.remove(body); folk = await Promise.all((one.folk || []).map(async ([x, z, turn, file, height, tall = 1, when = 1.3, act = "stand"]) => { const body = await load(file, act, when); body.traverse((mesh) => { if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; if (file.startsWith(BODY)) shine(mesh.material, 0.22); } }); body.position.set(x, height ?? city.ground(x, z), z); body.scale.setScalar(tall); body.rotation.y = Math.PI - (turn * Math.PI) / 180; city.scene.add(body); return body; }));
  city.all.seconds.value = one.seconds || 40; city.size(one.w, one.h, one.ratio || 1); const { from: [x, eye, z] } = one, y = eye ?? city.ground(x, z, one.high) + 1.75, { camera } = city; camera.fov = one.fov || 65; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(...one.to); camera.updateMatrixWorld(); const look = one.look || [x, y, z]; city.follow(x, z, true, y); if (one.look) city.follow(look[0], look[2], false, look[1]); const first = city.render(one.open || 1), said = { ...city.render(one.open || 1), first: first.triangles }; // (The first draws the shadows too, which are kept.)
  return { url: canvas.toDataURL("image/jpeg", 0.94), said: { ...said, made } };
};
window.ready = true;
