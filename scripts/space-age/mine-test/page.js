/*! Open Historia — the test page for mining from the ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shoot.mjs asks it for single pictures: `window.mine.start(place)`, then `rock(good, r)` sets one before the ship, `run(seconds, held)` lets time go by and `picture()` gives what is seen.
import * as THREE from "three";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { rockAt } from "../../../src/Game/Space/fly/flight.js";
import { createMine } from "../../../src/Game/Space/fly/mine/mine.js";
import { piecesIn } from "../../../src/runtime/space/age/ores.js";
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";

let canvas = document.getElementById("space"); const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); let fly = null, mine = null, had = 0, room = 80;
const pointer = { x: 0, y: 0 };
window.mine = {
  THREE, get fly() { return fly; }, get mine() { return mine; }, pointer, get had() { return had; }, set room(n) { room = n; },
  start: async (place, ship = "kestrel", seed = 7) => {
    await foundReady([ship]); if (fly) { fly.dispose(); const next = canvas.cloneNode(); canvas.replaceWith(next); canvas = next; } fly = createFly(canvas, { place: await placeToFly({ place, bars: barsNow(asFound(place)), marks: [] }), craft: craftOf(ship) }); fly.size(window.innerWidth, window.innerHeight, 1); had = 0;
    mine = createMine({ place: () => place, room: () => room - had, took: () => { had += 1; }, dice: sameDice(seed) }); fly.mine = mine; fly.begin(); const t = performance.now(); fly.frame(0.001, {}, pointer); while (!fly.veinedReady && performance.now() - t < 60000) await new Promise((go) => { setTimeout(go, 50); }); return Math.round(performance.now() - t);
  },
  // (`side`, `up`, `far`: where, from the ship, in the way it looks.)
  rock: (good, r, { side = 0, up = 0, far = 60, tone = 0.4, shape = 0, turn = 0, only = false } = {}) => { const { state } = fly; if (only) state.targets.length = 0; const at = V(side, up, -far).applyQuaternion(state.turn).add(state.at), one = rockAt(state, at, r, V()); Object.assign(one, { tone, shape, age: 9, spin: 0.02, ore: good ? { good, left: piecesIn(good, (r - 3) / 13), all: piecesIn(good, (r - 3) / 13), done: 0, hot: V(), heat: 0 } : null }); one.turn.setFromEuler(new THREE.Euler(turn, turn * 1.7, turn * 0.6)); state.targets.push(one); return one.id; },
  // (The Sun from a side, so that what stands before the ship is lit.)
  turn: (yaw, pitch = 0) => { const { state } = fly; state.turn.multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), yaw)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), pitch)); fly.look.copy(state.turn); },
  sunSide: () => V().copy(fly.lit.sun).applyQuaternion(fly.state.turn.clone().invert()).toArray(),
  run: (seconds, held = {}) => { let told = null; for (let t = 0; t < seconds; t += 1 / 30) told = fly.frame(1 / 30, held, pointer); return { had, pieces: mine.pieces.length, on: told?.mined ? { x: told.mined.x, y: told.mined.y, ore: told.mined.rock.ore && { good: told.mined.rock.ore.good, left: told.mined.rock.ore.left } } : null }; },
  picture: () => { fly.frame(0.0001, window.mine.held || {}, pointer); return canvas.toDataURL("image/jpeg", 0.94); },
};
