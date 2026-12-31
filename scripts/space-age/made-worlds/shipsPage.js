/*! Open Historia — the ships of a made city by themselves, close up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shootShips.mjs opens it: the same light, air and materials as in the city, without the city, so that a picture takes seconds.
import { WebGLRenderer } from "three";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import city from "../../../src/Game/Space/made/worlds/liss-city.js";
const canvas = document.getElementById("c"); let it = null, was = "";
window.shoot = async ({ hour, at, eye, to, fov = 40, w = 1100, h = 620, graphics = "maximum", lights = false }) => {
  if (was !== hour) { it?.dispose?.(); const say = { ...city, insides: null, city: { ...city.city, districts: [{ name: "none", at: [0, 0], wide: 900, high: 10, shapes: [["blade0", 5]], tints: [] }], reach: 10, marks: [], floors: [], ways: [], places: [], under: null, lanes: null }, lights: lights ? city.lights : null }; it = createMade({ canvas, renderer: new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }), say, hour, worker: () => new Worker("/landWorker.js", { type: "module" }) }); was = hour; it.graphics(graphics); }
  it.size(w, h, 1); const c = it.camera; c.fov = fov; c.updateProjectionMatrix(); c.position.set(...eye); c.lookAt(...to); c.updateMatrixWorld(); it.follow(eye[0], eye[2], true); it.all.seconds.value = 12; await it.settled(); const by = {}; for (const [shape, x, y, z, turn, bank = 0, pitch = 0, size = 1] of at) (by[shape] ||= []).push(x, y, z, turn, size, size, bank, pitch, 1, 2.37); for (const [shape, rows] of Object.entries(by)) (window.nets_ ||= {})[`${hour}${shape}`] ||= it.moving(shape); for (const [key, show] of Object.entries(window.nets_)) if (key.startsWith(hour)) show(new Float32Array(0), 0); for (const [shape, rows] of Object.entries(by)) window.nets_[`${hour}${shape}`](new Float32Array(rows), rows.length / 10);
  it.render(); const said = it.render(); return { url: canvas.toDataURL("image/jpeg", 0.93), said };
};
window.ready = true;
