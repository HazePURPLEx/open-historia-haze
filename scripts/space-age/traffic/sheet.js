/*! Open Historia — the test page for single ships: each of a list, from two sides and from far off © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. sheet.mjs opens it.
import * as THREE from "three";
import { createFlames } from "../../../src/Game/Space/fly/battle/fire.js";
import { calmReady, createHulls, FLASHES } from "../../../src/Game/Space/fly/battle/models.js";
import { fleetShip, fleetShipsReady } from "../../../src/Game/Space/ships/fleetShips.js";
const V = (...a) => new THREE.Vector3(...a);
window.sheet = async ({ keys, w = 700, h = 420, dots = 1, spins = [[35, 18], [-140, 12]], zoom = 1, below = [0.2, 0.3, 0.36], sun: sun_ = [0.55, 0.6, 0.5], close = true, across = spins.length, mark = [0.26, 0.035, 0.02] }) => {
  await fleetShipsReady(keys); await calmReady(keys); const rows = Math.ceil((keys.length * spins.length) / across), canvas = document.getElementById("c"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(dots); renderer.setSize(w * across, h * rows, false); renderer.setClearColor(0x05070a, 1); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.clear(); renderer.setScissorTest(true);
  const none = new THREE.DataTexture(new Float32Array([1]), 1, 1, THREE.RedFormat, THREE.FloatType); none.needsUpdate = true; const sun = V(...sun_).normalize(), all = { sun: { value: sun }, eye: { value: V() }, earth: { value: V(0, -1, 0) }, below: { value: V(...below) }, seconds: { value: 3 }, reach: { value: 1 }, flash: { value: Array.from({ length: FLASHES }, () => new THREE.Vector4()) }, flashTint: { value: Array.from({ length: FLASHES }, () => V()) }, near: { value: none }, nearAt: { value: new THREE.Matrix4().makeTranslation(9, 9, 9) } };
  const hulls = createHulls(Object.fromEntries(keys.map((key) => [key, null])), () => 4, all), flames = createFlames(all, 60), scene = new THREE.Scene(); scene.add(hulls.group, flames.mesh); let n = 0;
  for (const key of keys) for (const [spin, up] of spins) {
    const { long, engines } = hulls.kinds.get(key), camera = new THREE.PerspectiveCamera(24, w / h, 0.01, 5000), a = (spin * Math.PI) / 180, b = (up * Math.PI) / 180, far = (long * 1.75) / zoom; camera.position.set(Math.sin(a) * Math.cos(b), Math.sin(b), -Math.cos(a) * Math.cos(b)).multiplyScalar(far); camera.lookAt(0, 0, 0); camera.updateMatrixWorld(); all.eye.value.copy(camera.position);
    hulls.begin(camera); flames.begin(); hulls.put(key, new THREE.Matrix4(), { close, burn: 0.5, seed: 1, mark }); for (const it of engines) flames.add([it.at.x, it.at.y, it.at.z, it.r * 0.9], [0, 0, 0, 1], [...it.tint, 0.5], [it.r * 7 * it.long * 0.55]); hulls.end(); flames.end(); const x = (n % across) * w, y = Math.floor(n / across) * h; n += 1; renderer.setViewport(x, h * rows - y - h, w, h); renderer.setScissor(x, h * rows - y - h, w, h); renderer.render(scene, camera);
  }
  return canvas.toDataURL("image/jpeg", 0.95);
};
window.told = (keys) => keys.map((key) => [key, fleetShip(key)?.long]); window.ready = true;
