/*! Open Historia — measures what a battle in space costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game. measure.mjs opens it. The dice are the same every time and so is the time of each picture, so two versions of the game fight the same battle, shot for shot, and can be compared.
import { fleetShipsReady, NAVY } from "../../../src/Game/Space/ships/fleetShips.js";
import { there } from "../../../src/Game/Space/fly/battle/battle.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { foundReady } from "../../../src/Game/Space/fly/found.js";
import { convoyReady, craftOfFleet, looksOfFleet } from "../../../src/Game/Space/fly/convoy.js";
import { createTraffic } from "../../../src/Game/Space/fly/wonder/traffic.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf, createFly } from "../../../src/Game/Space/fly/scene.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { lightOf } from "../../../src/Game/Space/guns/looks.js";
import * as races from "../../../src/runtime/space/age/races.js";
import { asFound } from "../../../src/runtime/space/age/green.js";

// The large one is as large as the game ever draws: age/battles.js drawnSides.
const SIZES = {
  small: [{ cruiser: 1, fighter: 3 }, { warship: 1, raider: 7 }, "warship"],
  mid: [{ cruiser: 4, fighter: 12 }, { flagship: 1, warship: 2, gunboat: 4, raider: 20 }, "flagship"],
  big: [{ cruiser: 12, fighter: 70 }, { flagship: 1, warship: 9, gunboat: 14, raider: 93 }, "flagship"],
  // (Against the Liss, as many large ships as the game ever draws.)
  liss: [{ cruiser: 14, fighter: 56 }, { cruiser: 14 }, "", "other:liss"],
};
const sidesOf = ([ours, theirs, lead, who = ""]) => [{ party: "you", name: "First Fleet", ships: ours, looks: { flagship: NAVY.flagship, cruiser: NAVY.cruiser, fighter: NAVY.fighter }, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: who || "other:band", name: "Pirates", ships: theirs, lead, fire: lightOf(who) || [1, 0.36, 0.1], looks: races.looksOf(who), rays: races.shootsLight?.(who) ? lightOf(who) : null, mark: [0.42, 0.07, 0.03] }];
// Dice that always fall the same.
let s = 1; const roll = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// --- What is asked of the graphics card
const count = { calls: 0, tris: 0, shadeCalls: 0, shadeTris: 0, links: 0, bytes: 0, uniforms: 0 }, P = WebGL2RenderingContext.prototype; let drawing = true, off = false;
const wrap = (name, tris) => { const was = P[name]; P[name] = function (...a) { const n = tris(a); if (off) { count.shadeCalls += 1; count.shadeTris += n; } else { count.calls += 1; count.tris += n; } if (drawing) was.apply(this, a); }; };
const by = (mode, n) => (mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0);
wrap("drawElements", ([mode, n]) => by(mode, n)); wrap("drawArrays", ([mode, , n]) => by(mode, n)); wrap("drawElementsInstanced", ([mode, n, , , many]) => by(mode, n) * many); wrap("drawArraysInstanced", ([mode, , n, many]) => by(mode, n) * many);
{ const was = P.bindFramebuffer; P.bindFramebuffer = function (to, one) { off = Boolean(one); was.call(this, to, one); }; } { const was = P.linkProgram; P.linkProgram = function (one) { count.links += 1; was.call(this, one); }; }
{ const was = P.bufferSubData; P.bufferSubData = function (...a) { count.bytes += a[4] ? a[4] * (a[2].BYTES_PER_ELEMENT || 1) : a[2]?.byteLength || 0; was.apply(this, a); }; } { const was = P.bufferData; P.bufferData = function (...a) { count.bytes += typeof a[1] === "number" ? 0 : a[1]?.byteLength || 0; was.apply(this, a); }; }
for (const name of Object.getOwnPropertyNames(P).filter((one) => /^uniform/.test(one) && typeof Object.getOwnPropertyDescriptor(P, one).value === "function")) { const was = P[name]; P[name] = function (...a) { count.uniforms += 1; return was.apply(this, a); }; }

let fly = null, place = null, frames = 0;
const input = () => { const t = frames / 60; return [{ ahead: true, boost: t % 9 < 2, fire: t % 3 > 1 }, { x: 0.35 * Math.sin(t * 0.7), y: 0.22 * Math.sin(t * 0.43) }]; };
const bits = new DataView(new ArrayBuffer(8));
// The battle in one number: where every ship and every shot is, and how each does.
const hash = (alone = false) => { let h = 2166136261; const add = (v) => { bits.setFloat64(0, v); h = Math.imul(h ^ bits.getInt32(0), 16777619); h = Math.imul(h ^ bits.getInt32(4), 16777619); }; for (const one of fly.state.ships) for (const v of [one.at.x, one.at.y, one.at.z, one.turn.x, one.turn.y, one.turn.z, one.turn.w, one.hull, one.shield, one.gone ? 1 : 0]) add(v); for (const one of fly.state.shots) for (const v of [one.at.x, one.at.y, one.at.z, one.left]) add(v); if (!alone) add(roll.s = s); return (h >>> 0).toString(16); };
// His fleet lying round him as he flies at a world: as wonder/index.js has it, twelve ships, half before and half behind where he begins.
let others = null, eyes = null; const shipsRound = () => { const its = looksOfFleet(["flagship", "cruiser", "freighter", "scout"], null), rows = [], camera = eyes, V = camera.position.constructor, middle = camera.position.clone(), keys = ["flagship", ...Array(7).fill("cruiser"), "freighter", "freighter", "scout", "scout"]; keys.forEach((key, n) => { const a = (n / keys.length) * Math.PI * 2, front = new V(Math.sin(a), 0, Math.cos(a)); rows.push({ look: its.look[key], at: middle.clone().addScaledVector(front, 120 + 40 * (n % 4)), front: new V(front.z, 0, -front.x), up: new V(0, 1, 0), burn: 0.25, mark: its.mark }); }); const traffic = createTraffic(() => rows, { looks: Object.keys(its.how), made: its.how }), sun = new V(1, 0.3, 0.2).normalize(), sparks = { show: () => {} }; fly.ship.group.parent.add(traffic.group); return () => traffic.set({ camera, sun, seconds: frames / 60, sparks }); };
window.S = {
  count,
  start: async (size, ship = "kestrel", w = 1280, h = 720, dots = 1) => { Math.random = roll; s = 1; fly?.dispose(); drawing = true; frames = 0; await Promise.all([fleetShipsReady([...Object.values(NAVY), ...Object.values(races.looksOf(SIZES[size]?.[3] || ""))]), foundReady([ship])]); place ||= withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })); s = 5; const old = document.querySelector("canvas"), fresh = old.cloneNode(false); old.replaceWith(fresh); fly = createBattleScene(fresh, { place, sides: sidesOf(SIZES[size]), craft: craftOf(ship), seed: 11 }); fly.size(w, h, dots); s = 7; const before = performance.now(); await fly.ready(); s = 9; count.links = 0; return Math.round(performance.now() - before); },
  // Plain flight at a world, to be measured by `cruise`.
  flight: async (what, w = 1280, h = 720, dots = 1) => { const [key, more = ""] = what.split("+"); others = null; await convoyReady(); Math.random = roll; s = 1; fly?.dispose(); drawing = true; frames = 0; await foundReady(["kestrel"]); const there_ = await placeToFly({ place: key, bars: barsNow(asFound(key)), towns: [] }), old = document.querySelector("canvas"), fresh = old.cloneNode(false); old.replaceWith(fresh); s = 5; fly = createFly(fresh, { place: there_, craft: more === "fleet" ? craftOfFleet({ ships: { flagship: 1, cruiser: 12, scout: 6, freighter: 4 }, kind: "cruiser" }) : craftOf("kestrel") }); fly.size(w, h, dots); { const { renderer } = fly, was = renderer.render; renderer.render = (scene, camera) => { if (camera.isPerspectiveCamera) eyes = camera; was.call(renderer, scene, camera); }; } fly.begin(); fly.frame(1 / 60, {}, { x: 0, y: 0 }); if (more === "ships") others = shipsRound(); s = 7; for (let n = 0; n < 3; n += 1) fly.frame(1 / 60, {}, { x: 0, y: 0 }); count.links = 0; },
  cruise: (many, drawn = false) => { drawing = drawn; for (const key of Object.keys(count)) if (key !== "links") count[key] = 0; const times = []; for (let n = 0; n < many; n += 1) { const [held, pointer] = input(), before = performance.now(); others?.(); fly.frame(1 / 60, held, pointer); times.push(performance.now() - before); frames += 1; } times.sort((a, b) => a - b); const per = (v) => Math.round(v / many); return { frame: frames, ms: +(times.reduce((a, b) => a + b, 0) / many).toFixed(2), worst: +times.at(-1).toFixed(1), calls: per(count.calls), tris: per(count.tris), shadeCalls: per(count.shadeCalls), shadeTris: per(count.shadeTris), bytes: per(count.bytes), links: count.links, at: fly.state.at.toArray().map((v) => +v.toFixed(3)).join() }; },
  // Lets `many` pictures go by. `drawn`: whether the graphics card has to do them too. His own ship can't be brought down (`safe`), so that the battle goes on.
  go: (many, drawn = false, safe = true, still = false) => { drawing = drawn; for (const key of Object.keys(count)) if (key !== "links") count[key] = 0; const times = []; let most = 0; for (let n = 0; n < many; n += 1) { if (safe && fly.state.you) fly.state.you.hull = fly.state.you.k.hull; const [held, pointer] = input(), before = performance.now(); fly.frame(1 / 60, held, pointer, still); times.push(performance.now() - before); frames += 1; most = Math.max(most, fly.state.shots.length); } times.sort((a, b) => a - b); const per = (v) => Math.round(v / many); return { frame: frames, ms: +(times.reduce((a, b) => a + b, 0) / many).toFixed(2), mid: +times[many >> 1].toFixed(2), worst: +times.at(-1).toFixed(1), calls: per(count.calls), tris: per(count.tris), shadeCalls: per(count.shadeCalls), shadeTris: per(count.shadeTris), bytes: per(count.bytes), uniforms: per(count.uniforms), links: count.links, ships: fly.state.ships.filter(there).length, shots: most, hash: hash(), battle: hash(true) }; },
  shot: () => { drawing = true; others?.(); fly.frame(0, {}, { x: 0, y: 0 }); return document.querySelector("canvas").toDataURL("image/png"); },
  picture: () => { drawing = true; const [held, pointer] = input(); fly.frame(0, held, pointer, false); return document.querySelector("canvas").toDataURL("image/png"); },
  // From now on the picture looks from his ship at the middle of his own fleet, or ahead again.
  back: (on) => { const { camera, state } = fly, was = Object.getPrototypeOf(camera).updateProjectionMatrix, V = camera.position.constructor; if (!on) { delete camera.updateProjectionMatrix; return; } camera.updateProjectionMatrix = function () { const own = state.ships.filter((it) => it.side === 0 && !it.you && it.k.big && there(it)), to = own.reduce((sum, it) => sum.addScaledVector(it.at, 1 / own.length), new V()); this.up.copy(state.frame.up); this.position.copy(state.you.at).addScaledVector(state.frame.up, 3); this.lookAt(to); was.call(this); }; },
  // Looks at a ship of one kind from so far off, a little from the front and above, and gives the picture and how long the ship is on it, in points.
  look: (kind, far, side = 0.8) => { const { camera, state } = fly, one = state.ships.find((it) => it.kind === kind && there(it)), was = camera.updateProjectionMatrix, V = camera.position.constructor; drawing = true; camera.updateProjectionMatrix = function () { this.up.copy(one.up); this.position.copy(new V(side, 0.35, -0.5).normalize().multiplyScalar(far).applyQuaternion(one.turn).add(one.at)); this.lookAt(one.at); was.call(this); }; fly.frame(0, {}, { x: 0, y: 0 }); delete camera.updateProjectionMatrix; return { long: Math.round((one.k.half[2] * 2 * fly.camera.projectionMatrix.elements[5] * 360) / far), url: document.querySelector("canvas").toDataURL("image/png") }; },
  get fly() { return fly; },
};
document.title = "ready";
