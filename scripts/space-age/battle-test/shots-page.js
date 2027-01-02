/*! Open Historia — the page that photographs a battle in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. shots.mjs opens it. A shot: { name, fight (fights.js), seconds (how long the battle has gone on, worked out without a picture), on: { side, kind, n } (whom he looks at), from: [right, up, back] in lengths of that ship, ship, w, h, seed, use (which of his powers he uses just before: powers.js; `wait`: so many steps of 0.04 s before the picture), breaks (so many seconds ago she whom he looks at blew up), and whatever of the fight is another (theirs, them) }.
import * as THREE from "three";
import { power, stepBattle, there } from "../../../src/Game/Space/fly/battle/battle.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { shipsReady } from "../../../src/Game/Space/made/ships/index.js";
import { fleetShipsReady } from "../../../src/Game/Space/ships/fleetShips.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { FIGHTS, filesOf, madeOf, sidesOf } from "./fights.js";

const canvas = document.getElementById("c"); let renderer = null, place = null, fly = null, had = "";
const STEP = 1 / 30, V = (...a) => new THREE.Vector3(...a);
window.shoot = async ({ fight = "mid", seconds = 20, on = null, from = [1.2, 0.5, 1.4], ship = "kestrel", w = 1280, h = 720, seed = 7, many = 1, use = [], wait = 5, breaks = 0, ...more }) => {
  const its = { ...FIGHTS[fight], ...more };
  if (!renderer) { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }); place = withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })); }
  const key = JSON.stringify([fight, ship, seed, more]); let made = 0;
  if (key !== had || fly.state.seconds > seconds) { fly?.dispose(); await fleetShipsReady(filesOf(its)); await shipsReady(madeOf(its)); const t = performance.now(); fly = createBattleScene(canvas, { place, sides: sidesOf(its), craft: { ...craftOf(ship), powers: ["bubble", "leaps", "slows"] }, calm: true, seed, on: renderer }); had = key; made = Math.round(performance.now() - t); }
  const { state } = fly, { you } = state; fly.size(32, 18, 1); const safe = () => { you.hull = you.k.hull; you.shield = you.full; };
  const t0 = performance.now(); let steps = 0; while (state.seconds < seconds - 1.6 && !state.over) { stepBattle(state, { aim: { from: you.at.clone(), way: V(0, 0, -1).applyQuaternion(you.turn) }, x: 0, y: 0, muzzles: fly.ship.muzzles }, STEP); state.events.length = 0; safe(); steps += 1; } const sums = (performance.now() - t0) / Math.max(1, steps);
  // He is put beside whom he looks at, and looks at it: the camera follows within a second and a half.
  const goal = on && state.ships.filter((one) => one.side === on.side && one.kind === on.kind && there(one))[on.n || 0], stand = () => { safe(); if (!goal) return; const l = goal.k.half[2] * 2, spot = V(from[0] * l, from[1] * l, from[2] * l).applyQuaternion(goal.turn).add(goal.at); you.at.copy(spot); you.way.set(0, 0, 0); you.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(spot, goal.at, V(0, 1, 0).applyQuaternion(goal.turn))); };
  stand(); for (let n = 0; n < 40; n += 1) { fly.frame(0.04, {}, { x: 0, y: 0 }); stand(); }
  if (breaks && goal) { goal.gone = true; state.events.push({ kind: "burst", ship: goal, at: goal.at.clone(), way: goal.way.clone() }); for (let t = 0; t < breaks; t += 0.04) { fly.frame(0.04, {}, { x: 0, y: 0 }); safe(); } }
  const used = use.map((key) => power(state, key)); if (use.length) for (let n = 0; n < wait; n += 1) fly.frame(0.04, {}, { x: 0, y: 0 });
  fly.size(w, h, 1); let ms = 0, page = 0; const gl = renderer.getContext(); renderer.info.autoReset = false; for (let n = 0; n < many; n += 1) { renderer.info.reset(); const t = performance.now(); fly.frame(0.016, {}, { x: 0, y: 0 }); page += performance.now() - t; gl.finish(); ms += performance.now() - t; }
  const { calls, triangles } = renderer.info.render; return { url: canvas.toDataURL("image/jpeg", 0.93), said: { used, made, sums: +sums.toFixed(2), calls, triangles, programs: renderer.info.programs.length, page: +(page / many).toFixed(1), ms: Math.round(ms / many), left: [0, 1].map((n) => state.ships.filter((one) => one.side === n && there(one)).length) } };
};
window.ready = true;
