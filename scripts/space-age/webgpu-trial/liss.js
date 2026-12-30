/*! Open Historia — the Liss' canal street from the made worlds, in the test app © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The street as src/Game/Space/made/ draws it, with its own graphics setting. WebGL only: its surfaces are GLSL and haven't been converted.
import { WebGLRenderer } from "three";
import { createMade } from "../../../src/Game/Space/made/scene.js";
import { createCrowd } from "../../../src/Game/Space/made/crowd/crowd.js";
import { placeOfCity } from "../../../src/Game/Space/made/crowd/ofCity.js";
import people from "../../../src/Game/Space/made/crowd/peoples/liss.js";
import say from "../../../src/Game/Space/made/worlds/liss-city.js";
import { clockOf, startTrial } from "./trial.js";

const PEOPLE = 400, ways = { high: { name: "WebGL, high graphics", says: `as made for the new worlds, ${PEOPLE} people` }, light: { name: "WebGL, light graphics", says: `the same place with less, ${PEOPLE} people` } };
const views = [{ name: "The canal", at: [-2, 2.6, -84], to: [0, 22, -240], fov: 62 }, { name: "The promenade", at: [-34, 1.7, -96], to: [-33, 3.2, -160], fov: 62 }, { name: "The station", at: [27, 1.7, -78], to: [28, 3, -140], fov: 62 }];
const make = async (way, him) => {
  const canvas = document.createElement("canvas"); canvas.className = "stage"; const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: "high-performance" }), made = createMade({ canvas, renderer, say, hour: "night", base: "./", worker: () => new Worker("./landWorker.js", { type: "module" }) }), { camera } = made, clock = clockOf({ renderer, gl: renderer.getContext() });
  camera.near = 0.2; const stand = () => { camera.position.copy(him.eye); camera.rotation.set(him.tilt, him.turn, 0, "YXZ"); camera.fov = him.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); }; const size = (w, h, ratio) => { made.size(w, h, ratio); canvas.style.width = `${w}px`; canvas.style.height = `${h}px`; };
  size(innerWidth, innerHeight, devicePixelRatio); stand(); made.graphics(way); made.follow(him.eye.x, him.eye.z, true); await made.ready();
  const place = placeOfCity({ city: say.city, besides: made.land.besides, clear: made.solid().clear, near: { x: 0, z: -200, r: 260 } }), file = await fetch(`./space-age/made/${people.pack}`).then((got) => got.arrayBuffer()), crowd = await createCrowd({ made, place, people, file, most: PEOPLE, hour: 20 }); crowd.many(PEOPLE, him.eye); for (let n = 0; n < 60; n += 1) crowd.step(0.1, { x: him.eye.x, y: 0, z: him.eye.z });
  let told = { calls: 0, triangles: 0 }, before = him.moment; const draw = () => { stand(); const dt = Math.max(0, Math.min(0.1, him.moment - before)); before = him.moment; made.follow(him.eye.x, him.eye.z); crowd.step(dt, { x: him.eye.x, y: 0, z: him.eye.z }); crowd.show(dt); made.all.seconds.value = crowd.mind.seconds; clock.begin(); told = made.render(); clock.end(); }, gl = renderer.getContext();
  return { way, canvas, renderer, size, draw, ...clock, lost: [], name: gl.getParameter(gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL), calls: () => ({ calls: told.calls, triangles: told.triangles }), dispose() { crowd.dispose(); made.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); } };
};
startTrial({ name: "Canal street of the Liss", ways, views, make });
