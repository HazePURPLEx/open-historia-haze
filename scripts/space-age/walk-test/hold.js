/*! Open Historia — the test page of the canyon city of the Hurn: draws one picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// window.shoot({ w, h, ratio, hour, sun: [how high, which way], from: [x, y, z], to: [x, y, z], fov, folk: [[x, z, turn in degrees, file, y, how tall, seconds into its move, move]], street: [the same, but how far along the street (z) and how far beside its middle (x)] }) gives { url, said }. With `hour` the light is Game/Space/talk/night.js's.
import { AnimationMixer, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { marksReady } from "../../../src/Game/Space/walk/hold/marks.js";
import { createNight } from "../../../src/Game/Space/talk/night.js";
import { along, axis } from "../../../src/Game/Space/walk/hold/plan.js";
import { createHold } from "../../../src/Game/Space/walk/hold/scene.js";

const canvas = document.getElementById("c"); let city = null, night = null, folk = []; const bodies = new Map(), bodyOf = (file) => { if (!bodies.has(file)) bodies.set(file, new GLTFLoader().loadAsync(file)); return bodies.get(file); };
window.shoot = async (one) => {
  await Promise.all([surfacesReady(), marksReady()]); const from = performance.now(); if (!city) { city = createHold({ canvas }); if (one.hour !== undefined) night = createNight(city, { hour: one.hour, lamps: city.lamps }); city.set({ full: true }); } if (night) night.at(one.hour); const made = Math.round(performance.now() - from);
  if (one.sun) { const [h, w] = one.sun.map((v) => (v * Math.PI) / 180); city.sunAt(new Vector3(Math.cos(h) * Math.sin(w), Math.sin(h), -Math.cos(h) * Math.cos(w))); }
  for (const body of folk) city.scene.remove(body); folk = await Promise.all([...(one.folk || []), ...(one.street || []).map(([z, x, turn, ...rest]) => { const a = along(z); return [axis(z) + x * Math.cos(a), z + x * Math.sin(a), turn + (a * 180) / Math.PI, ...rest]; })].map(async ([x, z, turn, file, height, tall = 1, when = 1.3, act = "stand"]) => { const y = height ?? city.ground(x, z); const { scene: first, animations } = await bodyOf(file), scene = clone(first); scene.traverse((mesh) => { if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; } }); if (animations.length) { const mixer = new AnimationMixer(scene); mixer.clipAction(animations.find(({ name }) => name.startsWith(act)) || animations[0]).play(); mixer.update(when); } scene.position.set(x, y, z); scene.scale.setScalar(tall); scene.rotation.y = Math.PI - (turn * Math.PI) / 180; city.scene.add(scene); return scene; }));
  city.all.seconds.value = one.seconds || 40; city.size(one.w, one.h, one.ratio || 1); const [x, y, z] = one.from, { camera } = city; camera.fov = one.fov || 65; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(...one.to); camera.updateMatrixWorld(); night?.follow(x, z, Math.atan2(one.to[0] - x, z - one.to[2])); const look = one.look || [x, y, z]; city.follow(look[0], look[2], true, look[1]); const first = city.render(night ? night.eye : one.open || 1), said = { ...city.render(night ? night.eye : one.open || 1), first: first.triangles };
  return { url: canvas.toDataURL("image/jpeg", 0.94), said: { ...said, made } };
};
window.ready = true;
