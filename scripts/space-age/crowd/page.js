/*! Open Historia — a crowd in a street: draws single pictures and measures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs beside it opens it.
import { WebGLRenderer } from "three";
import { createCrowd } from "../../../src/Game/Space/made/crowd/crowd.js";
import liss from "../../../src/Game/Space/made/crowd/peoples/liss.js";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { PLACE, SAY, shapes } from "./street/street.js";

const canvas = document.getElementById("c"); let made = null, crowd = null;
window.open_ = async ({ w = 1280, h = 720, hour = 13 } = {}) => { const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }); made = createMade({ canvas, renderer, say: SAY, shapes: shapes(), worker: () => new Worker("/landWorker.js", { type: "module" }) }); made.size(w, h, 1); const file = await (await fetch(`/space-age/made/${liss.pack}`)).arrayBuffer(), t = performance.now(); crowd = await createCrowd({ made, place: PLACE, people: liss, file, most: 1500, hour }); return { crowdMs: Math.round(performance.now() - t), wrong: crowd.place.wrong }; };
/** `many` people, `run` more seconds of their lives, then a picture. */
window.shoot = async ({ eye, to, fov = 60, many = 300, run = 20, fresh = false }) => {
  const c = made.camera; c.fov = fov; c.near = 0.08; c.updateProjectionMatrix(); c.position.set(...eye); c.lookAt(...to); c.updateMatrixWorld(); if (fresh) crowd.many(0); crowd.many(many); const him = { x: eye[0], y: 0, z: eye[2] }; for (let n = 0; n < run * 30; n += 1) crowd.step(1 / 30, eye[1] < 4 ? him : null); for (let n = 0; n < 12; n += 1) { crowd.step(1 / 30, eye[1] < 4 ? him : null); crowd.show(1 / 30); }
  made.all.seconds.value = crowd.mind.seconds; made.follow(eye[0], eye[2], true); await made.ready(); made.shadows(); const said = made.render(); made.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.93), said, drawn: crowd.figures.drawn, triangles: crowd.figures.triangles, spoken: crowd.spoken.map((one) => one.text), near: crowd.mind.list.filter((one) => one.off < 12).map((one) => `${one.look_ || crowd.pack.looks[one.which].name}:${one.state}:${one.name}`) };
};
window.made_ = () => made; window.crowd_ = () => crowd; window.ready = true;
