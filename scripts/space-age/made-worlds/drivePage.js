/*! Open Historia — the page that photographs the rover on empty made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. drive.mjs opens it and hands it a description.
import { rideOnMade } from "../../../src/Game/Space/drive/onMade.js";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { createWalker, EYE } from "../../../src/Game/Space/walk/walker.js";

const canvas = document.getElementById("c"); let it = null, ride = null, walker = null;
window.open_ = async (say, graphics, ratio = 1) => { it = createMade({ canvas, say, worker: () => new Worker("/landWorker.js", { type: "module" }) }); it.size(1280, 720, ratio); it.graphics(graphics); const { x, z, turn } = say.start; walker = createWalker({ x, z, turn, solid: it.solid(), ground: it.ground, sea: it.sea, gravity: say.pull }); it.camera.position.set(x, it.land.height(x, z) + EYE, z); it.follow(x, z, true); await it.settled(); ride = await rideOnMade({ made: it, walker, gravity: say.pull }); it.all.seconds.value = 60; return { most: ride.most, at: [ride.car.x - x, ride.car.z - z] }; };
/** `keys`: [[seconds, { ahead: true, … }], …]; then a picture. `from`: a spot beside the car to look from, in its own directions, or nothing for the camera behind it. */
window.shot = async ({ keys = [], from = null, at = [0, 0.9, 0], fov = 65, get = "" }) => {
  if (get) { const [x, , z] = ride.spotOf(-1.9, 0, 0); Object.assign(walker.me, { x, z, y: it.land.height(x, z) }); ride.use(); } for (const [seconds, held] of keys) for (let t = 0; t < seconds * 60; t += 1) { it.all.seconds.value += 1 / 60; ride.step(1 / 60, held); if (t % 6 === 0) { it.camera.position.set(ride.car.x, ride.car.y + 2, ride.car.z); it.follow(ride.car.x, ride.car.z); await new Promise((go) => { setTimeout(go, 0); }); } }
  const c = it.camera, [X, , Z] = [0, 1, 2].map((k) => { const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]][k]; const a = ride.spotOf(...v), o = ride.spotOf(0, 0, 0); return a.map((p, n) => p - o[n]); }); c.fov = fov; c.updateProjectionMatrix();
  if (from) { const { x, z } = ride.car, px = x + X[0] * from[0] + Z[0] * from[2], pz = z + X[2] * from[0] + Z[2] * from[2]; c.position.set(px, Math.max(it.land.height(px, pz) + 0.4, it.land.height(x, z) + from[1]), pz); const [a, b, d] = ride.spotOf(...at); c.lookAt(a, b, d); } else { ride.step(1 / 60, {}); ride.view(c); }
  c.updateMatrixWorld(); it.follow(c.position.x, c.position.z, true); await it.settled(); it.render(); const told = it.render(); it.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.92), speed: ride.car.speed, triangles: told.triangles, calls: told.calls };
};
window.ready = true;
