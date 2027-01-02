/*! Open Historia — draws and measures single pictures of the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it.
import { openOrdin } from "../../../src/Game/Space/made/street/ordin.js";
let canvas = document.getElementById("c"); let it = null, key = "";
window.shoot = async (one) => {
  const { hour = "day", graphics = "maximum", w = 1280, h = 720, eye, to, fov = 65, seconds = 12, soldiers = true } = one, now = `${hour},${soldiers}`; if (key !== now) { if (it) { it.dispose(); const next = canvas.cloneNode(); canvas.replaceWith(next); canvas = next; } it = openOrdin({ canvas, hour, soldiers, worker: () => new Worker("/landWorker.js", { type: "module" }) }); key = now; } it.size(w, h, 1); it.graphics(graphics);
  const c = it.camera; c.fov = fov; c.updateProjectionMatrix(); c.position.set(...eye); c.lookAt(...to); c.updateMatrixWorld(); it.follow(eye[0], eye[2], true); it.all.seconds.value = seconds; await it.ready({ card: false }); await it.settled(); it.shadows(); it.render(); const said = it.render(); it.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.92), said: { ...said, programs: it.renderer.info.programs.length } };
};
window.it = () => it; window.ready = true;
