/*! Open Historia — the test page for animals of made worlds: one kind close by, or all of a place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it. `studio`: calm water over sand and nothing else, so that a picture takes a moment; else one of made/worlds/.
import { WebGLRenderer } from "three";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import home from "../../../src/Game/Space/made/worlds/liss.js";
import { hoursOf } from "../../../src/Game/Space/made/lissHours.js";

const canvas = document.getElementById("c"), rest = (ms) => new Promise((go) => { setTimeout(go, ms); });
const studio = (wildlife) => ({ ...home, ...hoursOf({ way: 318, moon: [38, 196] }), name: "Studio", towns: null, base: -6, land: [{ shape: "rolling", high: 1.2, wide: 60 }], grows: [], sea: { at: 0, colour: "#1c8f9a", drink: [0.19, 0.036, 0.024], foam: "#ffffff", ledge: 1 }, wildlife });
let it = null, was = "";
window.shoot = async (one) => {
  const key = JSON.stringify([one.world, one.hour, one.wildlife]); const { w = 1280, h = 720, dots = 1 } = one;
  if (key !== was) { was = key; it?.dispose(); const say = one.world === "studio" ? studio(one.wildlife) : { ...(await import(`../../../src/Game/Space/made/worlds/${one.world}.js`)).default, ...(one.wildlife ? { wildlife: one.wildlife } : {}) }, renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, preserveDrawingBuffer: true }); it = createMade({ canvas, renderer, say, hour: one.hour || "day", worker: () => new Worker("/landWorker.js", { type: "module" }) }); it.graphics(one.graphics || "maximum"); it.size(w, h, dots); }
  const c = it.camera; c.fov = one.fov || 50; c.updateProjectionMatrix(); const at = (t) => { const from = one.eye, to = one.eye2 || from, k = t, a = one.to, b = one.to2 || a, on = (p, q) => p.map((v, n) => v + (q[n] - v) * k); c.position.set(...on(from, to)); c.lookAt(...on(a, b)); c.updateMatrixWorld(); it.follow(c.position.x, c.position.z, true); };
  at(0); const start = one.seconds ?? 20; it.all.seconds.value = start; if (one.first !== false) await it.ready(); await it.settled();
  // (So that whatever swims and flies has come into its stride: that much time goes by unseen.)
  const planes = () => it.wildlife && it.moment_?.(); void planes; const go = (seconds, rate = 30) => { for (let n = 0; n < seconds * rate; n += 1) { it.all.seconds.value += 1 / rate; it.wildlife?.step(it.all.seconds.value, c.position, NONE); } };
  go(one.warm ?? 3); if (one.frames) { window.at_ = at; window.go_ = go; return { said: it.render() }; }
  const said = it.render(); it.renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.93), said: { ...said, animals: it.wildlife?.many } };
};
const NONE = Array.from({ length: 6 }, () => ({ normal: { x: 0, y: 0, z: 0 }, constant: 1 }));
/** One picture of a film: `k` 0 to 1 on the camera's way, a thirtieth of a second later. */
window.frame = (k, dt = 1 / 30) => { window.at_(k); it.all.seconds.value += dt; it.render(); it.renderer.getContext().finish(); return canvas.toDataURL("image/jpeg", 0.92); };
window.it = () => it; void rest; window.ready = true;
