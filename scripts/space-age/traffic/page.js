/*! Open Historia — the test page for the ships that travel about a people's home: draws the game's own flight there, picture by picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it.
import * as THREE from "three";
import { platesAhead } from "../../../src/Game/Space/stations/look.js";
import { createFly, craftOf } from "../../../src/Game/Space/fly/scene.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { createWonders } from "../../../src/Game/Space/fly/wonder/index.js";
import { travelAt } from "../../../src/Game/Space/fly/traffic/peoples.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { GREAT_HOMES } from "../../../src/runtime/space/age/homes.js";
import { landsOn } from "../../../src/runtime/space/age/lands.js";
import { shipOf } from "../../../src/runtime/space/age/races.js";
import { starOf } from "../../../src/runtime/space/age/stars.js";

const V = (a) => new THREE.Vector3(...a), canvas = document.getElementById("c"), LOOKS = { liss: "pearl", hurn: "iron", kessari: "bronze", green: "green", velune: "lantern", naiun: "trench", thrum: "maw", ouranth: "dream", ordin: "sum" };
let fly = null, renderer = null, draws = null, wonders = null, goings = null; const idle = () => {};
/** `place`: a home of homes.js; `none`: without the ships that travel (as it was before); `plain`: without its station. */
window.open_ = async ({ place, w, h, dots = 1, none = false, plain = false, craft = "kestrel", light = false, traffic = null }) => {
  const home = GREAT_HOMES[place], owner = `other:${home.people}`, land = landsOn(place)[0] || { lng: 0, lat: 10 }, ship = shipOf(owner), station = !plain && LOOKS[home.people];
  const marks = [{ key: place, name: "the ground", lng: land.lng, lat: land.lat, ...(station || !ship ? {} : { watch: ship }) }, ...(station ? [{ key: "s", name: "Station", size: "wheel", look: station, lng: land.lng + 24, lat: Math.max(-55, Math.min(55, land.lat + 7)), dock: true, ships: ship ? [ship] : [] }] : [])];
  await foundReady([craft]); const made = await placeToFly({ place, bars: barsNow(asFound(place)), marks, over: place, home: home.look }); await platesAhead(marks);
  wonders = createWonders({ seen: () => ({ homes: [], fleets: [], building: [], raid: null }), design: () => null, light }); if (!none) goings = made.wonders = wonders.elsewhere(starOf(place), made, travelAt([{ place, owner, calling: "capital", ...traffic }], place));
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); fly = createFly(canvas, { place: made, craft: craftOf(craft), on: renderer }); draws = renderer.render; fly.size(w, h, dots); fly.begin(); fly.state.targets.length = 0; fly.state.waits.length = 0; window.fly = fly; window.marks = marks; window.made = made;
  await window.run(0.2); for (let n = 0; n < 60 && (n < 5 || (goings && !window.travels())); n += 1) { await new Promise((go) => { setTimeout(go, 500); }); await window.run(0.001); } await fly.ready(); return { r: made.balls[0].r, at: made.begin.at };
};
/** So many seconds of flight, none of it drawn; `held`: the keys that are down. */
window.run = async (seconds, held = {}, pointer = { x: 0, y: 0 }, step = 1 / 30) => { renderer.render = idle; for (let t = 0; t < seconds; t += step) { fly.frame(Math.min(step, seconds - t), held, pointer); fly.state.targets.length = 0; fly.state.waits.length = 0; } renderer.render = draws; };
/** One picture, `dt` seconds on. */
window.snap = (dt = 0.001, held = {}, pointer = { x: 0, y: 0 }) => { renderer.info.autoReset = false; renderer.info.reset(); fly.frame(dt, held, pointer); fly.state.targets.length = 0; window.cost = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; return canvas.toDataURL("image/jpeg", 0.95); };
/** Puts his eye somewhere, without his ship: `at` and `to` in the frame of `by`: "begin" (x to his right, y up, z behind him, as he comes) or "s" (the station's own). */
window.stand = async ({ by = "begin", at = [0, 0, 0], to = [0, 0, -1], seconds = 0, still = false }) => {
  const { state } = fly, frame = window.frameOf(by); fly.within = true; fly.ship.group.visible = false; const eye = V(at).applyQuaternion(frame.turn).add(frame.at), goal = V(to).applyQuaternion(frame.turn).add(frame.at), up = eye.clone().normalize(), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, goal, up)), hold = () => { state.at.copy(eye); state.turn.copy(turn); state.way.set(0, 0, 0); fly.look.copy(turn); };
  renderer.render = idle; for (let t = 0; t < 40 + seconds * 30; t += 1) { hold(); fly.frame(t < 40 ? 0.0001 + 0 * t : 1 / 30, {}, { x: 0, y: 0 }); state.targets.length = 0; state.waits.length = 0; } for (let n = 0; n < 8 && !still; n += 1) { hold(); fly.frame(0.25, {}, { x: 0, y: 0 }); state.targets.length = 0; } renderer.render = draws; hold();
};
/** As a pilot sees the ship `key` who flies by it `off` metres from its side: from the side the sun is on, a little above, looking a little ahead of its middle. `ahead`: how far along it he is (of its half length), `up`: how high (of its half height), `to`: where he looks. */
window.beside = async ({ key, off = 50, ahead = 0.45, up = 0.35, to = [0, 0, -0.1] }) => {
  const its = window.travels(), one = its.ships.filter((it) => it.ship === key && it.on && it.size > 0.99 && (it.way.shut || it.way.seconds - it.pose.s > 9)).sort((a, b) => b.pose.at.dot(sunNow()) - a.pose.at.dot(sunNow()))[0]; if (!one) throw new Error(`none of ${key} is on its way`);
  const [w, h, l] = one.reach, turn = one.pose.turn.clone(), side = V([1, 0, 0]).applyQuaternion(turn).dot(sunNow()) > 0 ? 1 : -1, eye = V([side * (w + off / 6.4), h * up + 0.6, -l * ahead]), goal = V([0, h * to[1], l * to[2]]);
  // (Twice: it flies on while what is there comes to stand.)
  for (const still of [false, true]) { window.stood = { at: one.pose.at.clone(), turn: one.pose.turn.clone() }; await window.stand({ by: "ship", at: eye.toArray(), to: goal.toArray(), still }); }
};
const sunNow = () => V(window.made.begin.sun).normalize();
window.frameOf = (by) => { if (by === "ship") return { at: window.stood.at.clone(), turn: window.stood.turn.clone() }; return frameAt(by); };
const frameAt = (by) => { if (by === "begin") { const at = V(window.made.begin.at), up = at.clone().normalize(), ahead = V(window.made.begin.ahead), fore = ahead.addScaledVector(up, -ahead.dot(up)).normalize(); return { at, turn: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fore.clone().cross(up), up, fore.clone().negate())) }; } const one = window.stationNow(by); return { at: one.at.clone(), turn: one.turn.clone() }; };
window.travels = () => [...(goings?.parts.values() || [])].find((part) => part.plan);
window.stationNow = (by) => { const its = window.travels(); return by === "quay" ? { at: its.plan.quay.at, turn: its.station.turn } : its.station; }; window.ready = true;
