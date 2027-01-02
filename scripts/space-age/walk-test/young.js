/*! Open Historia — standalone Berrotur walk, ?night for the same streets after dark © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";
import { start } from "../../../src/Game/Space/young/terraces/plan.js";
import { createTerraces } from "../../../src/Game/Space/young/terraces/scene.js";

const canvas = document.querySelector("canvas");
const city = createTerraces({ canvas, dark: new URLSearchParams(location.search).has("night") });
const walker = createWalker({ ...start, solid: city.solid(), ground: city.ground, edge: city.edge });
const keys = new Set();
let changed = true, previous = performance.now();
function size() {
  city.size(innerWidth, innerHeight);
  changed = true;
}
size();
window.addEventListener("resize", size);
window.addEventListener("keydown", (event) => keys.add(event.code));
window.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());
canvas.addEventListener("click", () => canvas.requestPointerLock());
document.addEventListener("pointerlockchange", () => keys.clear());
document.addEventListener("mousemove", (event) => {
  if (document.pointerLockElement !== canvas) return;
  walker.look(event.movementX * 0.002, -event.movementY * 0.002);
  changed = true;
});

function frame(now) {
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  const { x, z, y, turn, up, vx, vz } = walker.step(dt, {
    ahead: keys.has("KeyW"), back: keys.has("KeyS"), left: keys.has("KeyA"), right: keys.has("KeyD"),
    fast: keys.has("ShiftLeft") || keys.has("ShiftRight"),
  });
  if (changed || vx || vz || city.camera.position.y !== y + EYE) {
    city.camera.position.set(x, y + EYE, z);
    city.camera.rotation.set(up, -turn, 0, "YXZ");
    city.render();
    changed = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
