/*! Open Historia — the superweapons one steers, as the flight draws them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For shootCraft.mjs: one of them alone in the dark, from beside it, from close by, or from its bridge. `sun`: where its star is, as [right, up, to him].
import * as THREE from "three";
import { craftOfWeapon } from "../../../src/Game/Space/fly/weaponCraft.js";

const canvas = document.createElement("canvas"), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }), crafts = new Map(); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x030407, 1); renderer.debug.checkShaderErrors = true;
window.shot = (kind, view, w, h, { sun = [0.55, 0.6, 0.35], seconds = 3, from, near = 1, power = 0 } = {}) => {
  renderer.setSize(w, h, false); let one = crafts.get(kind); if (!one) { const made = craftOfWeapon(kind), craft = made.make(), scene = new THREE.Scene(); scene.add(craft.group); one = { craft, scene }; crafts.set(kind, one); } const { craft, scene } = one, L = craft.long, camera = new THREE.PerspectiveCamera(view === "bridge" ? 62 : 38, w / h, L / 4000, L * 60);
  if (view === "bridge") { camera.position.copy(craft.bridge); camera.rotation.set(0, 0, 0); } else { camera.position.set(...(from || (view === "close" ? [0.34, 0.2, -0.42] : [0.95, 0.5, -1.05]))).multiplyScalar(L * near); camera.lookAt(0, 0, 0); }
  camera.updateMatrixWorld(); const light = new THREE.Vector3(...sun).normalize(), t = performance.now(); craft.set({ sun: light, eye: camera.position, seconds, deed: { power, s: null } }); scene.updateMatrixWorld(true); renderer.render(scene, camera); const gl = renderer.getContext(); gl.finish();
  return { url: canvas.toDataURL("image/jpeg", 0.93), ms: Math.round(performance.now() - t), triangles: renderer.info.render.triangles, calls: renderer.info.render.calls, error: gl.getError() };
};
