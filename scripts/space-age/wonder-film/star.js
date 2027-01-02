/*! Open Historia — the test page for what lives at other stars: the game's own flight there, picture by picture © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. star.mjs opens it.
import * as THREE from "three";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { HOME } from "../../../src/Game/Space/fly/wonder/afar.js";
import { createSystem } from "../../../src/Game/Space/fly/system/picture.js";
import { createWonders, livesAt } from "../../../src/Game/Space/fly/wonder/index.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { GREAT_HOMES } from "../../../src/runtime/space/age/homes.js";
import { landsOn } from "../../../src/runtime/space/age/lands.js";
import { starOf } from "../../../src/runtime/space/age/stars.js";

const canvas = document.getElementById("c"), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), idle = () => {}; let fly = null, renderer = null, draws = null, goings = null, clock = 0;
/** `place`: a world of another star, or "jupiter"; `craft`: his ship; `light`: the lighter picture. */
window.open_ = async ({ place, w, h, dots = 1, craft = "kestrel", light = false }) => {
  const wonders = createWonders({ seen: () => ({ homes: {}, fleets: {}, building: {}, raid: false }), light }), land = landsOn(place)[0] || { lng: 0, lat: 10 }, marks = [{ key: place, name: "the ground", lng: land.lng, lat: land.lat }]; await foundReady([craft]); let made = null;
  if (place === "jupiter") { made = createSystem({ date: "2045-12-14", part: 0.5, engine: "torch", towns: async () => [], own: wonders.own, heavens: wonders.heavens }); await made.first; await made.system.ready("jupiter"); goings = made.wonders = wonders.round(made.system.drive); }
  else { made = await placeToFly({ place, bars: barsNow(asFound(place)), marks, over: place, home: GREAT_HOMES[place]?.look || "" }); goings = made.wonders = wonders.elsewhere(starOf(place), made); }
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); fly = createFly(canvas, { place: made, craft: craftOf(craft), on: renderer }); draws = renderer.render; fly.size(w, h, dots); fly.begin(); window.fly = fly; window.goings = goings;
  // (Whatever lives there is waited for, so that a film begins as it does.)
  await fly.ready(); if (made.system) low(made); window.run(0.05); if (made.system) for (let n = 0; n < 60; n += 1) { await new Promise((go) => { setTimeout(go, 100); }); window.run(0.0001); } for (let n = 0; n < 400 && livesAt(starOf(place), place) && !goings.group.children.length; n += 1) { await new Promise((go) => { setTimeout(go, 100); }); window.run(0.0001); } clock = 0; return { lives: livesAt(starOf(place), place), r: made.balls[0].r, at: made.begin?.at };
};
let goal = null; /** From now on he steers towards that by himself (window.face), or no more: null. */ window.steer = (at) => { goal = at; };
// Low over Jupiter, where its night begins (as page.js `by` puts him somewhere).
const low = ({ system: { drive } }) => { const { state } = fly, ball = drive.balls.find(({ one }) => one.key === "jupiter"), from = state.at.clone().sub(ball.at).normalize(); drive.stop(); drive.quick = 0; state.way.set(0, 0, 0); for (let n = 0; n < 9; n += 1) { if (drive.anchor !== ball) state.at.copy(ball.at).addScaledVector(from.lengthSq() ? from : V(0, 1), ball.r * 1.2 + 300); empty(); fly.frame(0.001, {}, { x: 0, y: 0 }); }
  const sun = drive.sun.clone(), north = V(0, 1), across = north.clone().cross(sun).normalize(), at = across.clone().multiplyScalar(0.96).addScaledVector(sun, 0.1).addScaledVector(north, -0.22).normalize(), ahead = sun.clone().addScaledVector(at, -sun.dot(at)).normalize().addScaledVector(at, -0.12).normalize(); state.at.copy(at).multiplyScalar(ball.r + 620); const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), ahead, at)); state.turn.copy(q); fly.look.copy(q); state.way.set(0, 0, 0); };
const empty = () => { if (goal) window.face(goal); fly.state.targets.length = 0; fly.state.waits.length = 0; };
/** So many seconds of flight that aren't drawn; `held`: the keys that are down. */
window.run = (seconds, held = {}, pointer = { x: 0, y: 0 }, step = 1 / 24) => { renderer.render = idle; for (let t = 0; t < seconds; t += step) { const dt = Math.min(step, seconds - t); empty(); fly.frame(dt, held, pointer); clock += dt; } renderer.render = draws; };
/** One picture, `dt` seconds on. */
window.snap = (dt = 0.0001, held = {}, pointer = { x: 0, y: 0 }) => { empty(); clock += dt; fly.frame(dt, held, pointer); return canvas.toDataURL("image/jpeg", 0.93); };
/** Turns him: `ahead` and `up` in the frame he came in (x to his right, y up, -z ahead). `goes`: whether he stops. */
let first = null; window.look = (ahead, stop = true) => { const { state } = fly; first ||= state.turn.clone(); const to = V(...ahead).normalize(), up = Math.abs(to.y) > 0.95 ? V(0, 0, 1) : V(0, 1), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), to, up)).premultiply(first); state.turn.copy(q); fly.look.copy(q); if (stop) state.way.set(0, 0, 0); };
/** Turns him towards a spot of that place, `at`, or towards the maw's own ("maw"). */
window.face = (at) => { const { state } = fly, to = (at === "maw" ? V(...HOME.way).normalize().multiplyScalar(HOME.far) : V(...at)).sub(state.at).normalize(), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), to, state.at.clone().normalize())); state.turn.copy(q); fly.look.copy(q); };
window.now = () => clock; window.ready = true;
