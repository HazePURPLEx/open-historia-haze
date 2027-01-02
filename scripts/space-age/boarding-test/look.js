/*! Open Historia — draws single pictures of the deck one boards, to look at © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. look.mjs opens it.
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { deckOf, dressed } from "../../../src/Game/Space/made/boarding/deck.js";
const canvas = document.getElementById("c"); let made = null, key = "";
window.shoot = async ({ look = "worn", graphics = "medium", eye, to, w = 1280, h = 720, fov = 65 }) => {
  if (key !== look + graphics) { made?.dispose(); const fresh = canvas.cloneNode(); const old = document.getElementById("c"); old.replaceWith(fresh); const { say, shapes } = deckOf(look); made = createMade({ canvas: fresh, say, shapes, worker: () => new Worker("/landWorker.js", { type: "module" }) }); dressed(made, look); made.graphics(graphics); key = look + graphics; made.size(w, h, 1); made.follow(eye[0], eye[2], true); await made.ready(); }
  const c = made.camera; c.fov = fov; c.updateProjectionMatrix(); c.position.set(...eye); c.lookAt(...to); made.follow(eye[0], eye[2], true); await made.settled(); made.render(); for (const one of made.scene.children) if (one.userData.land) one.layers.set(31); made.shadows(); const from = performance.now(); let said; for (let n = 0; n < 4; n += 1) said = made.render(); said.ms = Math.round((performance.now() - from) / 4); return { url: made.renderer.domElement.toDataURL("image/jpeg", 0.9), said };
};
window.ready = true;
