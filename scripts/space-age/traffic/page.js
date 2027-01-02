/*! Open Historia — the test page for the ships that travel about a people's home: draws the game's own flight there, picture by picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs opens it.
import * as THREE from "three";
import { platesAhead } from "../../../src/Game/Space/stations/look.js";
import { createFly, craftOf } from "../../../src/Game/Space/fly/scene.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { createWonders } from "../../../src/Game/Space/fly/wonder/index.js";
import { PORTAL, WORLDS } from "../../../src/Game/Space/made/system/stands.js";
import { travelAt } from "../../../src/Game/Space/fly/traffic/peoples.js";
import { frameOf as ringFrame, PIECES, pointOf } from "../../../src/Game/Space/made/planet/ring/plan.js";
import { middleOf } from "../../../src/Game/Space/fly/traffic/plan.js";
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
  await foundReady([craft]); const made = await placeToFly({ place, bars: barsNow(asFound(place)), marks, over: place, home: home.look, settled: "liss" }); await platesAhead(marks); if (made.docks) { const hung = made.docks; made.docks = (how) => { window.docks = hung(how); return window.docks; }; }
  wonders = createWonders({ seen: () => ({ homes: [], fleets: [], building: [], raid: null }), design: () => null, light }); if (!none) goings = made.wonders = wonders.elsewhere(starOf(place), made, /* (At the home of the Liss: the ships of their ring, made/planet/ring/sailing.js.) */ place === WORLDS.portal ? null : travelAt([{ place, owner, calling: "capital", ...traffic }], place));
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); fly = createFly(canvas, { place: made, craft: craftOf(craft), on: renderer }); draws = renderer.render; fly.size(w, h, dots); fly.begin(); fly.state.targets.length = 0; fly.state.waits.length = 0; window.fly = fly; window.marks = marks; window.made = made;
  await window.run(0.2); for (let n = 0; n < 60 && (n < 5 || (place !== WORLDS.portal && goings && !window.travels())); n += 1) { await new Promise((go) => { setTimeout(go, 500); }); await window.run(0.001); } await fly.ready(); return { r: made.balls[0].r, at: made.begin.at };
};
/** So many seconds of flight, none of it drawn; `held`: the keys that are down. */
window.run = async (seconds, held = {}, pointer = { x: 0, y: 0 }, step = 1 / 30) => { renderer.render = idle; for (let t = 0; t < seconds; t += step) { window.told = fly.frame(Math.min(step, seconds - t), held, pointer); window.goes(); fly.state.targets.length = 0; fly.state.waits.length = 0; } renderer.render = draws; };
/** One picture, `dt` seconds on. */
window.snap = (dt = 0.001, held = {}, pointer = { x: 0, y: 0 }) => { renderer.info.autoReset = false; renderer.info.reset(); window.told = fly.frame(dt, held, pointer); fly.state.targets.length = 0; window.goes(); window.cost = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }; return canvas.toDataURL("image/jpeg", 0.95); };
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
window.frameOf = (by) => { if (by === "ship") return { at: window.stood.at.clone(), turn: window.stood.turn.clone() }; const ship = /^ship (\S+) (\d+)$/.exec(by); /* (One of the Liss' ships under way: bow to -z; `ship lance 1` is the second of that name.) */ if (ship) { const { who, poses } = window.docks.all[0], n = who.map((one, k) => (one.look === ship[1] ? k : -1)).filter((k) => k >= 0)[Number(ship[2])], { at, x, y, z } = poses[n]; return { at: at.clone().multiplyScalar(window.made.balls[0].r / 1000), turn: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)) }; } if (by === "gate") { const { group, base } = window.docks.gate; group.updateWorldMatrix(true, false); const at = new THREE.Vector3(), turn = new THREE.Quaternion(); new THREE.Matrix4().multiplyMatrices(group.matrixWorld, base).decompose(at, turn, new THREE.Vector3()); return { at, turn }; } const ring = /^ring (\S+)$/.exec(by); /* (A place on the Liss' ring: x along it, y its axis, z outward, in the flight's lengths; `ring 12` is its twelfth piece.) */ if (ring) { const a = (Number(ring[1]) / PIECES) * Math.PI * 2, f = ringFrame(a), k = window.made.balls[0].r / 1000; return { at: V(pointOf(a)).multiplyScalar(k), turn: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(f.x), V(f.y), V(f.z))) }; } if (by === "door") { const at = V(PORTAL.at).multiplyScalar(window.made.balls[0].r), ahead = V(PORTAL.forward).normalize(), up = at.clone().normalize(), side = ahead.clone().cross(up).normalize(); return { at, turn: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, side.clone().cross(ahead), ahead.clone().negate())) }; } if (by === "begin") { const at = V(window.made.begin.at), up = at.clone().normalize(), ahead = V(window.made.begin.ahead), fore = ahead.addScaledVector(up, -ahead.dot(up)).normalize(); return { at, turn: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(fore.clone().cross(up), up, fore.clone().negate())) }; } const one = window.stationNow(by); return { at: one.at.clone(), turn: one.turn.clone() }; };
/** A picture from an eye that goes along a line in `seconds`, looking along another: `at`, `to`: [from, to] in the frame of `by`. */
window.pan = ({ by, at, to, k, dt }) => { const { state } = fly, frame = window.frameOf(by), of = ([a, b]) => V(a).lerp(V(b), k).applyQuaternion(frame.turn).add(frame.at), eye = of(at), goal = of(to), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, goal, V(ringFrame(0).y))); fly.within = true; fly.ship.group.visible = false; state.at.copy(eye); state.turn.copy(turn); state.way.set(0, 0, 0); fly.look.copy(turn); state.waits.length = 0; return window.snap(dt); };
/** The world on the other side of the great portal, made ready as the game does it (fly/gate/useGate.jsx), and the door lets him through. Gives how long the longest stop was meanwhile. */
window.leadsTo = async (place) => {
  let longest = 0, last = performance.now(), on = true; const tick = () => { const now = performance.now(); longest = Math.max(longest, now - last); last = now; if (on) setTimeout(tick, 0); }; tick();
  const from = performance.now(), home = GREAT_HOMES[place], land = landsOn(place)[0] || { lng: 24, lat: 58 }, marks = [{ key: place, name: "the ground", lng: land.lng, lat: land.lat }, ...(home ? [{ key: "s", name: "Station", size: "wheel", look: "pearl", lng: land.lng + 24, lat: land.lat + 7, dock: true, ships: [] }] : [])];
  const made = await placeToFly({ place, bars: barsNow(asFound(place)), marks, over: place, home: home?.look || "", settled: "liss" }), loaded = performance.now(), hang = made.docks; made.docks = (how) => { made.hung = hang(how); return made.hung; }; longest = 0; let ready = null; void fly.gate.prepare(made).then((is) => { ready = is; }); /* (Pictures go on meanwhile, as in the game.) */ while (ready === null) { await new Promise((go) => { setTimeout(go, 0); }); fly.frame(0.0001, {}, { x: 0, y: 0 }); fly.state.targets.length = 0; } on = false; fly.gate.open = true; window.next = made; return { ready, loads: Math.round(loaded - from), makes: Math.round(performance.now() - loaded), longest: Math.round(longest) };
};
/** Before the great portal here, so far off, on the side one goes in by (`side` -1: the other), bow to the door. */
window.before = (far, side = 1, off = [0, 0]) => { const f = window.frameOf("gate"), { state } = fly; state.at.copy(f.at).add(V([off[0], off[1], far * side]).applyQuaternion(f.turn)); const up = V([0, 1, 0]).applyQuaternion(f.turn), turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(state.at, f.at, up)); state.turn.copy(turn); fly.look.copy(turn); state.way.copy(V([0, 0, -1]).applyQuaternion(turn).multiplyScalar(95)); };
/** Through, as soon as his eyes are at the door. */
window.goes = () => { const told = window.told?.gate; if (!told?.over) return false; const t = performance.now(), went = fly.gate.through(); if (went) { window.made = window.next; window.docks = window.made.hung; console.info(`through in ${Math.round(performance.now() - t)} ms`); } return went; };
window.travels = () => [...(goings?.parts.values() || [])].find((part) => part.plan);
window.stationNow = (by) => { const its = window.travels(); return by === "quay" ? { at: its.plan.quay.at, turn: its.station.turn } : its?.station || middleOf(window.made); }; window.ready = true;
