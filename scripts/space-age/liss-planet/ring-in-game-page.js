/*! Open Historia — the test page for the Liss' ring where the game itself draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. ring-in-game.mjs opens it: the map of space (zoom/zoomView.js) and the flight (fly/scene.js), as they are, at the Liss' world.
import * as THREE from "three";
import { OWN_SHIPS } from "../../../src/runtime/space/age/ownShips.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { skyAhead } from "../../../src/Game/Space/walk/skySkins.js";
import { createZoom } from "../../../src/Game/Space/zoom/zoomView.js";
import { earthMaps } from "../../../src/Game/Space/zoom/earthMaps.js";
import { frameOf, OUT, pointOf } from "../../../src/Game/Space/made/planet/ring/plan.js";

const PLACE = "p:r165-3:3", BARS = { air: 0.8, warmth: 0.75, water: 0.95, life: 0.62, frost: 0 }, rest = (ms = 0) => new Promise((go) => { setTimeout(go, ms); }), ship = Object.keys(OWN_SHIPS)[0]; let zoom = null, box = null, fly = null, canvas = null;
document.getElementById("c")?.remove();
const clear = () => { zoom?.destroy(); box?.remove(); fly?.dispose(); canvas?.remove(); zoom = box = fly = canvas = null; };
/** The map, at the Liss' world. */
window.map = async ({ w, h, wait = 6000 }) => { clear(); box = document.createElement("div"); box.style.cssText = `position:relative;width:${w}px;height:${h}px`; document.body.append(box); let ready = false; zoom = createZoom(box, { earthMaps, onReady: () => { ready = true; } }); zoom.show({ homes: { [PLACE]: "liss" } }); zoom.start(); for (let n = 0; n < 900 && !ready; n += 1) await rest(20); zoom.to({ level: 1, place: PLACE }); await rest(wait); return zoom.at().world?.name; };
/** The flight: `by`: [piece of the ring, along, up, out], where his ship is; `to`: the same, what it flies at. */
window.fly = async ({ w, h, by, to, dt = 0.02, many = 40, ahead = 0 }) => {
  if (!fly) { clear(); canvas = document.createElement("canvas"); document.body.append(canvas); await foundReady([ship]); const made = await placeToFly({ place: PLACE, bars: BARS, home: "liss", settled: "liss", over: "base", marks: [{ key: "base", name: "Base", lng: -111, lat: 36 }] }); await skyAhead(made, 24); fly = createFly(canvas, { place: made, craft: craftOf(ship), calm: false }); fly.size(w, h, 1); await fly.ready(); fly.begin(); }
  const k = 1109.5 / 1000, spot = ([n, x, y, z]) => { const a = (n / 126) * Math.PI * 2, f = frameOf(a); return new THREE.Vector3(...pointOf(a, OUT + z, y).map((v, i) => (v + f.x[i] * x) * k)); }, at = spot(by), goal = spot(to), up = new THREE.Vector3(...frameOf(0).y);
  for (let n = 0; n < many; n += 1) { fly.state.at.copy(at); fly.state.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, goal, up)); fly.state.way.set(0, 0, 0); fly.frame(dt, {}, { x: 0, y: 0 }); if (n % 8 === 0) await rest(); } /* `ahead`: and then so many seconds straight on, to see where he comes to a stop. */ let steps = 0; for (let t = 0; t < ahead; t += dt) { const from = performance.now(); fly.frame(dt, { ahead: true, boost: true }, { x: 0, y: 0 }); steps = Math.max(steps, performance.now() - from); if (Math.round(t / dt) % 8 === 0) await rest(); } const local = fly.state.at.clone().divideScalar(k), it = frameOf((by[0] / 126) * Math.PI * 2), o = pointOf((by[0] / 126) * Math.PI * 2), ended = ["x", "y", "z"].map((key) => Math.round(it[key].reduce((sum, v, i) => sum + v * (local.getComponent(i) - o[i]), 0) * 10) / 10);
  const { render } = fly.renderer.info; return { calls: render.calls, triangles: render.triangles, r: made_(fly), ended, longest: Math.round(steps) };
};
const made_ = (it) => it.state.at.length();
window.ready = true;
