/*! Open Historia — the test page for the stations, seen from outside: draws single pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it.
import * as THREE from "three";
import { createFly, craftOf } from "../../../src/Game/Space/fly/scene.js";
import { createShip } from "../../../src/Game/Space/fly/ships.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { modelOf } from "../../../src/Game/Space/stations/models.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { partsOf } from "../../../src/Game/Space/parts/parts.js";
import { createStation } from "../../../src/Game/Space/stations/look.js";

const V = (a) => new THREE.Vector3(...a), canvas = document.getElementById("c");
// `stations`: [{ key, at, turn }], in units from the middle of the picture; the frame there: x to the right, y away from the world, z towards him. `ships`: the same. `sun`, `eye`, `to` in that frame too.
// `dock`: { size, seconds, craft }: the game's own flight, so long after E was pressed; or, with `leave`, as he has just left it.
const docking = async ({ dock, place: key = "earth", over, w, h, dots = 1 }) => {
  const mark = { key: "s", name: "Station", lng: over[0], lat: over[1], dock: true, size: dock.size }, place = await placeToFly({ place: key, bars: barsNow(asFound(key)), towns: await fetch("earth/towns.json").then((answer) => answer.json()), marks: [mark], over: dock.leave || dock.from ? "s" : "", spot: dock.near || null });
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }), fly = createFly(canvas, { place, craft: craftOf(dock.craft || "kestrel"), on: renderer }); fly.size(w, h, dots); fly.begin(); fly.state.targets.length = 0; let told = null; const draws = renderer.render; renderer.render = () => {}; // (Only the last of them is drawn.)
  for (let t = 0; t < (dock.leave ? dock.seconds : 0.1); t += 1 / 30) told = fly.frame(1 / 30, {}, { x: 0, y: 0 }); for (let t = 0; !dock.leave && t < dock.seconds; t += 1 / 30) fly.dockAt("s", 1 / 30); await Promise.all([partsOf("crates"), partsOf("power")]); await new Promise((go) => setTimeout(go, 50)); renderer.render = draws; if (dock.leave) told = fly.frame(0.001, {}, { x: 0, y: 0 }); else fly.dockAt("s", 0.001); console.info(JSON.stringify({ land: told.land?.key, near: told.places[0]?.near })); return canvas.toDataURL("image/jpeg", 0.94);
};
window.shoot = async (one) => {
  await Promise.all(["outpost", "wheel", "twin"].map((size) => modelOf(size).ready));
  await foundReady([one.dock?.craft]);
  if (one.dock) return docking(one);
  const place = await placeToFly({ place: one.place || "earth", bars: barsNow(asFound(one.place || "")), towns: await fetch("earth/towns.json").then((answer) => answer.json()), marks: one.over ? [{ key: "", name: "", lng: one.over[0], lat: one.over[1] }] : [] });
  const ball = place.balls[0], a = (one.over?.[0] ?? -34) * Math.PI / 180, b = (one.over?.[1] ?? 22) * Math.PI / 180, up = V([Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]), east = V([Math.cos(a), 0, -Math.sin(a)]).applyAxisAngle(up, (one.round || 0) * Math.PI / 180), south = east.clone().cross(up), frame = new THREE.Matrix4().makeBasis(east, up, south), turn = new THREE.Quaternion().setFromRotationMatrix(frame), middle = up.clone().multiplyScalar(ball.r + (one.high || 90));
  const there = (at) => V(at).applyQuaternion(turn).add(middle), way = (at) => V(at).applyQuaternion(turn).normalize(); if (one.sun) place.sun = way(one.sun).toArray();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }), fly = createFly(canvas, { place, craft: craftOf("kestrel"), on: renderer }); fly.size(one.w, one.h, one.dots || 1); const scene = fly.ship.group.parent; fly.state.targets.length = 0; fly.ship.group.visible = false;
  const all = [...(one.stations || []).map((it) => [createStation(it.key), it]), ...(one.ships || []).map((it) => [createShip(it.key), it])], { sun, below } = fly.lit, eye = there(one.eye), look = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, there(one.to), way([one.lean || 0, 1, 0])));
  for (const [made, it] of all) { made.group.position.copy(there(it.at)); made.group.quaternion.copy(turn).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(it.turn || [0, 0, 0]).map((v) => (v * Math.PI) / 180), "YXZ"))); scene.add(made.group); made.set({ burn: it.burn ?? 0.6, sun, eye, earth: up.clone().negate(), below, seconds: one.seconds || 0 }); made.shade(renderer); }
  fly.beyond({ at: eye, turn: look, fov: one.fov || 40, left: 1 }); return canvas.toDataURL("image/jpeg", 0.94);
};
window.ready = true;
