/*! Open Historia — the page that photographs one ship by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: shots.mjs opens it (its fourth argument). On black, as the owner's designs are. A shot: { name, key (made/ships/index.js), from: [right, up, back], off (in lengths of the ship), sun: [right, up, back], burn, w, h, points (so many points long it is taken to be: which of its shapes is drawn) }.
import * as THREE from "three";
import { createHulls } from "../../../src/Game/Space/made/battle/hulls.js";
import { FLASHES } from "../../../src/Game/Space/made/ships/look.js";

const V = (...a) => new THREE.Vector3(...a), canvas = document.getElementById("c"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x050506, 1);
window.shoot = async ({ key, from = [-0.75, 0.42, -0.95], off = 1.5, sun = [-0.5, 0.75, -0.15], burn = 0.6, w = 1200, h = 800 }) => {
  const none = new THREE.DataTexture(new Float32Array([1]), 1, 1, THREE.RedFormat, THREE.FloatType); none.needsUpdate = true;
  const all = { sun: { value: V(...sun).normalize() }, eye: { value: V() }, earth: { value: V(0, -1, 0) }, below: { value: V(0.1, 0.1, 0.11) }, seconds: { value: 3 }, reach: { value: 130 }, flash: { value: Array.from({ length: FLASHES }, () => new THREE.Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => V()) }, near: { value: none }, nearAt: { value: new THREE.Matrix4().makeTranslation(9, 9, 9) } };
  const hulls = createHulls({ [key]: null }, () => 1, all), scene = new THREE.Scene(), { long } = hulls.kinds.get(key), camera = new THREE.PerspectiveCamera(30, w / h, long / 50, long * 20); scene.add(hulls.group);
  camera.position.copy(V(...from).normalize().multiplyScalar(long * off)); camera.lookAt(0, 0, 0); all.eye.value.copy(camera.position); renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.getDrawingBufferSize(new THREE.Vector2());
  for (let n = 0; n < 2; n += 1) { hulls.begin(camera); hulls.put(key, new THREE.Matrix4(), { burn, mark: [0.24, 0.09, 0.03] }); hulls.end(); renderer.render(scene, camera); }
  const url = canvas.toDataURL("image/jpeg", 0.93), { triangles } = renderer.info.render; hulls.dispose(); return { url, said: { triangles } };
};
window.ready = true;
