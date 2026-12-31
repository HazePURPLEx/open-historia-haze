/*! Open Historia — the test page for the ring of docks round the Liss' world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. ring.mjs opens it: the planet, its sky and the ring, drawn as the flight draws them, from anywhere.
import * as THREE from "three";
import { createSky } from "../../../src/Game/Space/fly/earth.js";
import { createWorld } from "../../../src/Game/Space/fly/planet.js";
import { loadMaps } from "../../../src/Game/Space/world/worldMaps.js";
import { worldLook } from "../../../src/Game/Space/world/worldLook.js";
import { HOME_LOOKS } from "../../../src/Game/Space/world/exotic.js";
import { createRing, shapesReady } from "../../../src/Game/Space/made/planet/ring/ring.js";
import { AXIS, frameOf, OUT, pointOf } from "../../../src/Game/Space/made/planet/ring/plan.js";

const canvas = document.getElementById("c"), WORLD = "p:r165-3:3", SIZE = 1109.5, V = (a) => new THREE.Vector3(...a); let it = null;
const open = async () => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0, 1); renderer.autoClear = false;
  const look = HOME_LOOKS.liss, [air, warmth, water, life] = look.air, bars = { air: air / 100, warmth: warmth / 100, water: water / 100, life: life / 100, frost: 0 }, maps = await loadMaps(WORLD), sun = new THREE.Vector3(1, 0, 0);
  const world = createWorld({ maps, odd: look.odd, look: worldLook(WORLD, bars), seaTint: look.sea }, SIZE), far = new THREE.Scene(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(52, 1, 0.12, 24000), sky = createSky(renderer, sun, { ours: false, balls: [{ at: new THREE.Vector3(), r: SIZE }] });
const t = performance.now(), ring = createRing(await shapesReady(), { size: SIZE }); console.info(`shapes ${Math.round(performance.now() - t)} ms`);
  far.add(sky.group, world.shell); scene.add(world.solid, ring.group); it = { renderer, world, far, scene, camera, sky, sun, ring };
};
/** `at`: where he is, `to`: what he looks at, in mil; or `by`: [piece of the ring, along, up, out] for either (`atBy`, `toBy`). `sun`: a way. */
window.by = ([n, x, y, z]) => { const a = (n / 126) * Math.PI * 2, f = frameOf(a), p = pointOf(a, OUT + z, y); return p.map((v, k) => v + f.x[k] * x); };
window.shoot = async (one) => {
  // (A picture may say what is going on as a piece of script: it is given `by`, the ring's own parts and its plan.)
  if (!it) await open(); const { renderer, world, far, scene, camera, sky, sun, ring } = it; if (typeof one.act === "string") one.act = new Function("by", "ring", "seconds", `return (${one.act})`)(window.by, ring, one.seconds ?? 20); const { w = 1600, h = 900, fov = 52, seconds = 20 } = one; renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = fov; camera.near = one.near || 0.5; camera.updateProjectionMatrix();
  const eye = V(one.atBy ? window.by(one.atBy) : one.at), to = V(one.toBy ? window.by(one.toBy) : one.to || [0, 0, 0]), k = SIZE / 1000; camera.up.set(...(one.up || AXIS)); camera.position.copy(eye).multiplyScalar(k); camera.lookAt(to.multiplyScalar(k)); camera.updateMatrixWorld(true); sun.set(...(one.sun || [0.7, 0.3, 0.6])).normalize();
  const lens = (fov * Math.PI) / 180, seen = { tall: h, aspect: w / h, lens, seconds }; world.set({ ...seen, eye: camera.position, sun }); sky.set({ eye: camera.position, ratio: 1, drawn: 1, ...seen }); ring.more.act(one.act);
  const draw = () => { renderer.info.reset(); ring.set({ renderer, camera, sun, seconds, tall: h }); renderer.info.autoReset = false; camera.near = 1; camera.updateProjectionMatrix(); renderer.clear(); renderer.render(far, camera); camera.near = one.near || 0.5; camera.updateProjectionMatrix(); renderer.clearDepth(); renderer.info.reset(); renderer.render(scene, camera); return { ...renderer.info.render }; };
  const t = performance.now(), said = draw(); renderer.getContext().finish(); return { url: canvas.toDataURL("image/jpeg", 0.93), said: { calls: said.calls, triangles: said.triangles, ms: Math.round(performance.now() - t) } };
};
window.it = () => it; window.ready = true;
