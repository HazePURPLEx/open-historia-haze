/*! Open Historia — the test page for the portal and the works of the Liss where the game itself draws them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. in-game.mjs opens it: the map of space (zoom/zoomView.js) and the flight (fly/scene.js), as they are, at a world of the Liss.
import * as THREE from "three";
import { OWN_SHIPS } from "../../../src/runtime/space/age/ownShips.js";
import { landsOn } from "../../../src/runtime/space/age/lands.js";
import { placeAt } from "../../../src/runtime/space/places.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { skyAhead } from "../../../src/Game/Space/walk/skySkins.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { createZoom } from "../../../src/Game/Space/zoom/zoomView.js";
import { earthMaps } from "../../../src/Game/Space/zoom/earthMaps.js";
import * as STANDS from "../../../src/Game/Space/made/system/stands.js";

const HOME = "p:r165-3:3", rest = (ms = 0) => new Promise((go) => { setTimeout(go, ms); }), ship = Object.keys(OWN_SHIPS)[0], V = (a) => new THREE.Vector3(...a); let zoom = null, box = null, fly = null, canvas = null, there = "", made = null, later = 0;
document.getElementById("c")?.remove();
const clear = () => { zoom?.destroy(); box?.remove(); fly?.dispose(); canvas?.remove(); zoom = box = fly = canvas = null; there = ""; };
/** The map, at a world. */
window.map = async ({ place, w, h, wait = 6000, level = 1, turn = null }) => { clear(); box = document.createElement("div"); box.style.cssText = `position:relative;width:${w}px;height:${h}px`; document.body.append(box); let ready = false; zoom = createZoom(box, { earthMaps, onReady: () => { ready = true; } }); zoom.show({ homes: { [HOME]: "liss" } }); zoom.start(); for (let n = 0; n < 900 && !ready; n += 1) await rest(20); zoom.to({ level, place, ...(turn || {}) }); await rest(wait); return zoom.at().world?.name; };
/** The flight. `by`: where his ship is, `to`: what it flies at, both in halves of the world's width, in its own frame; or `near`: the name of something of stands.js, with `by` told from there. `seconds`: how long it has been going on. */
window.fly = async ({ place, w, h, by, to = [0, 0, 0], near = "", up = [0, 1, 0], dt = 0.02, many = 24, seconds = 0 }) => {
  later = seconds; const its = placeAt(place), home = place === HOME ? "liss" : "", land = landsOn(place)[0]; if (there !== place) { clear(); there = place; canvas = document.createElement("canvas"); document.body.append(canvas); await foundReady([ship]); made = await placeToFly({ place, bars: home ? { air: 0.8, warmth: 0.75, water: 0.95, life: 0.62, frost: 0 } : barsNow(its.bars), home, settled: "liss", over: "base", marks: [{ key: "base", name: "Base", lng: home ? -111 : land.lng, lat: home ? 36 : land.lat }] }); const hangs = made.docks; made.docks = hangs && ((how) => { const it = hangs(how); return { ...it, set: (now) => it.set({ ...now, seconds: now.seconds + later }) }; }); await skyAhead(made, 24); fly = createFly(canvas, { place: made, craft: craftOf(ship), calm: false }); fly.size(w, h, 1); await fly.ready(); fly.begin(); }
  const giant = made.balls.length > 1 && made.giant, ball = made.balls[giant ? 1 : 0], frame = giant ? new THREE.Matrix4().makeBasis(...STANDS.giantStands(ball.at, made.begin.sun).map(V)) : new THREE.Matrix4(), out = (p) => V(p).multiplyScalar(ball.r).applyMatrix4(frame).add(V(ball.at || [0, 0, 0])), spot = near ? V(near === "town" ? STANDS.TOWNS[0].up : near === "bell" ? STANDS.BELLS[0].up.map((v) => v * STANDS.BELLS[0].high) : STANDS[near].at) : null, at = out(spot ? V(by).add(spot).toArray() : by), goal = out(spot ? V(to).add(spot).toArray() : to), head = V(up).transformDirection(frame);
  for (let n = 0; n < many; n += 1) { fly.state.at.copy(at); fly.state.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(at, goal, head)); fly.state.way.set(0, 0, 0); fly.frame(dt, {}, { x: 0, y: 0 }); if (n % 8 === 0) await rest(); } const { render } = fly.renderer.info; return { calls: render.calls, triangles: render.triangles, r: Math.round(ball.r), sun: made.begin.sun };
};
window.ready = true;
