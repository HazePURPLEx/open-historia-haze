/*! Open Historia — London: the test page, which draws single pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it.
import { WebGLRenderer } from "three";
import { SHOTS } from "./shots.js";
import { createBridge } from "../../../src/Game/Space/london/bridge.js";
const canvas = document.getElementById("c"), renderer = new WebGLRenderer({ canvas, antialias: false, stencil: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
let it = null, of = "";
window.shoot = async ({ name, w = 1280, h = 720, change = {} }) => {
  const from = performance.now(), one = { ...SHOTS[name], ...change }; if (of !== one.place) { it = await createBridge({ renderer, base: "/london/", people: "/scene-maker/assets/", ...one }); of = one.place; } const made = performance.now() - from; it.size(w, h); const c = it.camera; c.fov = one.fov ?? 62; c.updateProjectionMatrix(); c.position.set(...(one.eye === "mine" ? it.eyes() : one.eye)); if (one.at === "ring") one.to = it.ring.position.toArray(); c.lookAt(...one.to); c.updateMatrixWorld();
  it.all.seconds.value = one.seconds ?? 12; it.fireworks.uniforms.show.value = one.show ?? 2; it.rain.uniforms.time.value = one.seconds ?? 12; it.flows(one.flows ?? 0); it.fire(one.fires ?? []); if (it.ring && one.glow) it.ringLight(it.ring.position.toArray(), one.glow); it.still(); it.render(); it.still(); const said = it.render(); renderer.getContext().finish();
  return { url: canvas.toDataURL("image/jpeg", .95), said: { ...said, made: Math.round(made), all: Math.round(performance.now() - from) } };
};
window.ready = true;
