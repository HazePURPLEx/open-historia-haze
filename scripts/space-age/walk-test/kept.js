/*! Open Historia — the test page of the city of the Ordin: draws one picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// window.shoot({ w, h, ratio, from: [x, y, z], to: [x, y, z], fov, wide: how far shadows reach, sun, folk: [[x, z, turn in degrees, file, y, how tall, when, act]] }) gives { url, said }.
import { AnimationMixer, BufferAttribute, Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { surfacesReady } from "../../../src/Game/Space/human/surfaces.js";
import { marksReady } from "../../../src/Game/Space/walk/kept/marks.js";
import { createKept } from "../../../src/Game/Space/walk/kept/scene.js";

const canvas = document.getElementById("c"), BODY = "/space-age/races/soldier"; let city = null, folk = [];
const load = async (file, act, when) => { const { scene, animations } = await new GLTFLoader().loadAsync(file), mixer = new AnimationMixer(scene); mixer.clipAction(animations.find(({ name }) => name.startsWith(act)) || animations[0]).play(); mixer.update(when); scene.updateMatrixWorld(true); return scene; };
const walking = async () => { let made = null; (await load(`${BODY}-far.glb`, "walk", 0.35)).traverse((mesh) => { if (!mesh.isMesh || made) return; const net = mesh.geometry.clone(), at = net.attributes.position, out = new Float32Array(at.count * 3), v = new Vector3(); for (let n = 0; n < at.count; n += 1) { mesh.getVertexPosition(n, v).applyMatrix4(mesh.matrixWorld); out.set([-v.x, v.y, -v.z], n * 3); } net.setAttribute("position", new BufferAttribute(out, 3)); net.deleteAttribute("skinIndex"); net.deleteAttribute("skinWeight"); net.computeVertexNormals(); made = [net, mesh.material.clone()]; }); return made; };
window.shoot = async (one) => {
  await Promise.all([surfacesReady(), marksReady()]); const from = performance.now(); if (!city) { city = createKept({ canvas }); await city.ready; city.walking(...await walking()); } city.set({ full: true, wide: one.wide }); const made = Math.round(performance.now() - from);
  if (one.sun) { const [h, w] = one.sun.map((v) => (v * Math.PI) / 180); city.sunAt(new Vector3(Math.cos(h) * Math.sin(w), Math.sin(h), -Math.cos(h) * Math.cos(w))); }
  for (const body of folk) city.scene.remove(body); folk = await Promise.all((one.folk || []).map(async ([x, z, turn, file, height, tall = 1, when = 1.3, act = "stand"]) => { const body = await load(file, act, when); body.traverse((mesh) => { if (mesh.isMesh) { mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; } }); body.position.set(x, height ?? city.ground(x, z), z); body.scale.setScalar(tall); body.rotation.y = Math.PI - (turn * Math.PI) / 180; city.scene.add(body); return body; }));
  city.all.seconds.value = one.seconds || 40; city.size(one.w, one.h, one.ratio || 1); const [x, y, z] = one.from, { camera } = city; camera.fov = one.fov || 65; camera.updateProjectionMatrix(); camera.position.set(x, y, z); camera.lookAt(...one.to); camera.updateMatrixWorld(); const look = one.look || [x, y, z]; city.follow(x, z, true, y); if (one.look) city.follow(look[0], look[2], false, look[1]); const said = city.render(one.open || 1);
  return { url: canvas.toDataURL("image/jpeg", 0.94), said: { ...said, made } };
};
window.ready = true;
