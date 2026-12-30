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
/** One picture further, `dt` seconds on. `walk`: metres a second he goes where he looks. */
window.next = async ({ eye, to, walk = 0 }, dt, n) => { const c = made.camera, d = [to[0] - eye[0], to[2] - eye[2]], l = Math.hypot(...d), s = walk * dt * (n + 1), x = eye[0] + (d[0] / l) * s, z = eye[2] + (d[1] / l) * s; c.position.set(x, eye[1], z); c.lookAt(to[0] + (d[0] / l) * s, to[1], to[2] + (d[1] / l) * s); c.updateMatrixWorld(); for (let k = 0; k < 2; k += 1) crowd.step(dt / 2, eye[1] < 4 ? { x, y: 0, z } : null); crowd.show(dt); made.all.seconds.value = crowd.mind.seconds; made.follow(x, z); await made.settled(); made.render(); return canvas.toDataURL("image/jpeg", 0.9); };
/** What a picture costs, in milliseconds, the middle one of five: thinking, making ready to draw, drawing (up to the last dot). */
window.cost = () => { const gl = made.renderer.getContext(), dot = new Uint8Array(4), rows = [[], [], []]; let said = null; for (let n = 0; n < 5; n += 1) { const a = performance.now(); crowd.step(1 / 60, null); const b = performance.now(); crowd.show(1 / 60); const c = performance.now(); said = made.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot); const d = performance.now(); [b - a, c - b, d - c].forEach((v, k) => rows[k].push(v)); } const [think, ready, draw] = rows.map((r) => +r.sort((p, q) => p - q)[2].toFixed(2)); return { think, ready, draw, calls: said.calls, triangles: said.triangles, people: Math.round(crowd.figures.triangles), drawn: crowd.figures.drawn }; };
window.made_ = () => made; window.crowd_ = () => crowd; window.ready = true;
