/*! Open Historia — the test page for shops: one of them alone, without its city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. inside/shoot.mjs opens it: a picture in a few seconds, to see how a shop is drawn near, with its pane behind the front, and as one pane from far off.
import { PerspectiveCamera, Scene, WebGLRenderer } from "three";
import { createInsides } from "../../../src/Game/Space/made/inside/insides.js";
import { grainOf, noted, sharedOf } from "../../../src/Game/Space/made/look.js";
import { atHour } from "../../../src/Game/Space/made/scene.js";
import { loadSkins } from "../../../src/Game/Space/made/skins.js";
import { createFilm } from "../../../src/Game/Space/made/film.js";

const canvas = document.getElementById("c"), renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }), kept = new Map(); renderer.autoClear = true;
/** `eye`, `to`: from the middle of the shop's front, metres, z inwards. */
window.shoot = async ({ world = "liss-city", shop, eye, to, fov = 65, w = 1280, h = 720, bright }) => {
  const key = shop; if (!kept.has(key)) { const { default: day } = await import(`../../../src/Game/Space/made/worlds/${world}.js`), say = atHour(day, "night"), all = sharedOf(say, grainOf()), scene = new Scene(); all.skins.value = await loadSkins("/space-age/made/skins.webp"); all.film.value = 1; all.seconds.value = 3; const own = createInsides({ say: { ...say.insides, units: [[shop, 0, 0, 0]] }, all, noted }); scene.add(own.group); await own.ready(); kept.set(key, { all, scene, own, say }); }
  const { all, scene, own, say } = kept.get(key), camera = new PerspectiveCamera(fov, w / h, 0.05, 400), film = createFilm({ renderer, ...say.sky.film }); renderer.setSize(w, h, false); film.size(w, h); camera.position.set(...eye); camera.lookAt(...to); camera.updateMatrixWorld(); all.eye.value.copy(camera.position); if (bright) own.group.children.forEach((one) => { one.material.uniforms.bright.value = bright; }); const long = Math.hypot(to[0] - eye[0], to[2] - eye[2]), way = { x: (to[0] - eye[0]) / long, z: (to[2] - eye[2]) / long }; own.step(camera.position, way);
  let said; film.render(camera, () => { renderer.setClearColor(0x05090c, 1); renderer.clear(); renderer.render(scene, camera); said = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; }); film.dispose(); return { url: canvas.toDataURL("image/jpeg", 0.93), said };
};
window.ready = true;
