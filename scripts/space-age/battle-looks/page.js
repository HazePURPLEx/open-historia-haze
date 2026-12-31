/*! Open Historia — moments of a battle, staged, to look at how they are drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: make.mjs builds this page and takes its pictures. Each moment puts ships where it wants them, tells the battle what happens, and lets the seconds run.
import * as THREE from "three";
import * as fleet from "../../../src/Game/Space/ships/fleetShips.js";
import * as models from "../../../src/Game/Space/fly/battle/models.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { weaponNow } from "../../../src/runtime/space/age/gear.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { other, OTHERS } from "./others.js";
import { LISS_VIEWS, lissView } from "./liss.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";

const { fleetShipsReady, NAVY, PIRATES = {} } = fleet;
let kept = 1; const again = (seed) => { kept = seed; }; Math.random = () => { kept = (kept * 48271) % 2147483647; return kept / 2147483647; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), canvas = document.getElementById("space");
let fly = null, home = null, eye = null, posed = [];
const hold = () => { for (const { one, at, turn } of posed) { if (one.gone) continue; one.at.copy(at); one.turn.copy(turn); one.way.set(0, 0, 0); one.front?.set(0, 0, -1).applyQuaternion(turn); one.comes = -9; for (const gun of one.guns || []) gun.cool = gun.cool.map(() => 1e9); } };
// `ships`: { name: [side, kind, [x, y, z], [turn about y, about x]] }, in lengths from the middle of the battle; `from`, `to`: where it is seen from.
const pose = ({ ships, from, to, lens = 38 }) => {
  again(77); fly.begin(null); const { state } = fly, frame = state.frame, side = V().copy(frame.ahead).cross(frame.up).normalize(), base = new THREE.Matrix4().makeBasis(side, V().copy(frame.up), V().copy(frame.ahead).negate()), q0 = new THREE.Quaternion().setFromRotationMatrix(base), put = (p) => V(...p).applyQuaternion(q0).add(frame.at), named = {}; home = put; posed = [];
  const free = [...state.ships]; for (const [name, [n, kind, at, [y = 0, x = 0] = []]] of Object.entries(ships)) { const one = free.splice(free.findIndex((it) => it.side === n && it.kind === kind), 1)[0]; named[name] = one; posed.push({ one, at: put(at), turn: q0.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, 0, "YXZ"))) }); }
  for (const one of free) one.gone = true; state.seconds = 20; eye = { at: put(from), to: put(to), up: V().copy(frame.up), lens }; hold(); return named;
};
const run = (seconds, step = 1 / 30) => { for (let t = 0; t < seconds - 1e-6; t += step) fly.frame(Math.min(step, seconds - t), {}, { x: 0, y: 0 }); };
const on = (one, p) => V(...p).applyQuaternion(one.turn).add(one.at), tell = (kind, more) => fly.state.events.push({ kind, ...more });
const fire = (one, kind, goal, gone = 0) => { for (const { g } of one.guns) if (g.kind === kind) for (const gun of g.at) { const at = on(one, [gun[0], gun[1] + 0.35 * (gun[3] || 0), gun[2]]), way = goal.clone().sub(at).normalize(); at.addScaledVector(way, 2.6); tell("shot", { what: kind, at, way, big: true, ship: one }); fly.state.shots.push({ kind, by: one.id, side: one.side, at: at.clone().addScaledVector(way, gone), from: at.clone(), way: way.clone().multiplyScalar(g.quick), harm: 0, left: 9, lives: 9, wide: 0, after: 0 }); } };
const MOMENTS = {
  shot: () => { const { a } = pose({ ships: { a: [0, "cruiser", [0, 0, 0], [0.5]] }, from: [-17, 5, -22], to: [-3, 0.5, -9] }); run(0.1); fire(a, "slug", home([-70, 16, -190])); run(0.045, 0.015); },
  shield: () => { const { a } = pose({ ships: { a: [0, "cruiser", [0, 0, 0], [0.9]] }, lens: 27, from: [-27, 7, 4], to: [0, 1, 1.5] }); run(0.1); for (const [p, wait] of [[[-3.1, 1.6, -5], 0.16], [[-3, 0.4, 5], 0.1], [[-2.6, 1.9, -1], 0.08]]) { tell("hit", { ship: a, at: on(a, p), what: "slug", much: 22, shield: true }); run(wait); } },
  burns: () => { const { a } = pose({ ships: { a: [0, "cruiser", [0, 0, 0], [0.9]] }, from: [-20, 6, 5], to: [0, 0, 1] }); a.shield = 0; run(0.1); for (const p of [[-3, 0.5, -5], [-3.2, 0.2, 1], [-3, 1, 5], [-1.4, 2.2, -4], [-3, -0.4, -2], [-1, 3, 5]]) { a.hull -= a.k.hull * 0.055; tell("hit", { ship: a, at: on(a, p), what: "slug", much: 22, shield: false }); run(0.35); } run(0.9); tell("hit", { ship: a, at: on(a, [-3, 0.4, -1]), what: "slug", much: 22, shield: false }); run(0.08, 0.02); },
  pirate: () => { const { a } = pose({ ships: { a: [1, "warship", [0, 0, 0], [0.9]] }, from: [-19, 6, 6], to: [0, 0, 0.5] }); a.shield = 0; run(0.1); for (const p of [[-3, 0.5, -5], [-3.2, 0.2, 1], [-3, 1, 5], [-1.4, 2.2, -3], [-3, -0.4, -2]]) { a.hull -= a.k.hull * 0.11; tell("hit", { ship: a, at: on(a, p), what: "slug", much: 22, shield: false }); run(0.35); } run(2.2, 0.1); },
  blast: () => { const { a } = pose({ ships: { a: [1, "warship", [0, 0, 0], [0.9]], b: [0, "fighter", [-22, 4, 10], [2.5]] }, from: [-46, 16, 52], to: [0, 0, 0] }); run(0.1); a.gone = true; tell("burst", { ship: a, at: a.at.clone(), way: V() }); run(0.55); },
  // (The blasts of the weapons fitted to his ship: a mine beside a raider, the heavy torpedo at a warship.)
  mine: () => { pose({ ships: { a: [1, "raider", [0, 0, 0], [0.8]] }, from: [-34, 10, 40], to: [0, 0, 0] }); run(0.1); tell("arms", { what: "mined", at: home([4, 1, -3]), wide: 16 }); run(0.4); },
  torpedo: () => { const { a } = pose({ ships: { a: [1, "warship", [0, 0, 0], [0.9]] }, from: [-60, 22, 70], to: [0, 0, 0] }); run(0.1); a.gone = true; tell("arms", { what: "wrecked", at: a.at.clone(), wide: 40 }); tell("burst", { ship: a, at: a.at.clone(), way: V() }); run(0.6); },
  late: () => { MOMENTS.blast(); run(0.95); },
  wreck: () => { const { a } = pose({ ships: { a: [1, "warship", [0, 0, 0], [1.1]] }, lens: 37, from: [-25, 8, 11], to: [4.5, -2.5, -4] }); run(0.1); a.gone = true; tell("burst", { ship: a, at: a.at.clone(), way: V() }); run(5, 0.1); },
  small: () => { const { a } = pose({ ships: { a: [1, "raider", [0, 0, 0], [0.8]] }, from: [-9, 3, 12], to: [0, 0, 0] }); run(0.1); a.gone = true; tell("burst", { ship: a, at: a.at.clone(), way: V() }); run(0.22, 0.02); },
  missile: () => { const { a } = pose({ ships: { a: [1, "warship", [6, -2, 26], [0.2]] }, lens: 30, from: [-9, 3, 9], to: [2.5, -0.5, 2] }); const way = home([-30, 4, -60]).sub(home([0, 0, 0])).normalize(); for (const k of [0, 1, 2]) fly.state.shots.push({ kind: "missile", quick: 16, to: V(), by: a.id, side: 1, at: home([9 - k * 3.2, -2 + k * 1.3, 10 + k * 4]), way: way.clone().multiplyScalar(14), harm: 0, left: 9, lives: 9, wide: 0, after: 0 }); run(0.5); },
  engines: () => { pose({ ships: { a: [0, "cruiser", [0, 0, 0], [0.35]], b: [0, "fighter", [-7, 3, 6], [0.3]] }, from: [-14, 6, 34], to: [0, 0, 8] }); run(1.2, 0.1); },
};
// A whole fight, fought by itself: what a picture of it costs, and whether anything goes wrong.
const fight = async (seconds, w, h) => {
  const place = fly.place_, ships = [{ cruiser: 4, fighter: 12 }, { flagship: 1, warship: 2, gunboat: 4, raider: 20 }]; eye = null; posed = []; again(11); const one = createBattleScene(document.body.appendChild(document.createElement("canvas")), { place, seed: 9, craft: null, sides: [{ party: "you", name: "First Fleet", ships: ships[0], looks: { cruiser: NAVY.cruiser, fighter: NAVY.fighter }, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: "other:band", name: "Pirates", ships: ships[1], lead: "flagship", fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] }] });
  one.size(w, h, 1); await one.ready(); const { sums } = window, made = sums.programs, costs = [], slow = []; for (let t = 0; t < seconds; t += 1 / 20) { sums.calls = 0; sums.corners = 0; const from = performance.now(); one.frame(1 / 20, {}, { x: 0, y: 0 }); slow.push(performance.now() - from); costs.push([sums.calls, sums.corners / 3]); } const top = (n) => Math.round(Math.max(...costs.map((it) => it[n]))), mean = (n) => Math.round(costs.reduce((all, it) => all + it[n], 0) / costs.length); slow.sort((a, b) => a - b);
  const told = { calls: [mean(0), top(0)], triangles: [mean(1), top(1)], milliseconds: [slow[Math.floor(slow.length / 2)], slow[Math.floor(slow.length * 0.99)]].map((v) => Math.round(v * 10) / 10), programsMadeInTheFight: sums.programs - made, gone: one.state.ships.filter((it) => it.gone).length }; one.dispose(); return told;
};
window.stand = { fight, others: [...OTHERS, ...LISS_VIEWS], other: (name, w, h, guards) => (LISS_VIEWS.includes(name) ? lissView : other)(document.body.appendChild(document.createElement("canvas")), name, w, h, guards),
  moments: Object.keys(MOMENTS),
  begin: async (w, h) => {
    const place = withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })); await fleetShipsReady([...Object.values(NAVY), ...Object.values(PIRATES)]); await models.calmReady(Object.values(PIRATES));
    fly = createBattleScene(canvas, { place, seed: 5, craft: { ...craftOf("kestrel"), weapons: ["mines", "torpedo"].map((item) => weaponNow({ item, grade: "common" })) }, sides: [{ party: "you", name: "First Fleet", ships: { cruiser: 1, fighter: 1 }, looks: { cruiser: NAVY.cruiser, fighter: NAVY.fighter }, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: "other:band", name: "Pirates", ships: { warship: 1, raider: 1 }, lead: "warship", fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] }] }); fly.fine(14); fly.place_ = place;
    const { camera } = fly, was = camera.updateMatrixWorld.bind(camera); camera.updateMatrixWorld = (...all) => { if (eye) { hold(); camera.position.copy(eye.at); camera.up.copy(eye.up); camera.lookAt(eye.to); if (camera.fov !== eye.lens) { camera.fov = eye.lens; camera.updateProjectionMatrix(); } } was(...all); };
    fly.size(w, h, 1); const t = performance.now(); await fly.ready(); return Math.round(performance.now() - t);
  },
  show: (name, w, h) => { fly.size(64, 36, 1); const big = fly.frame; let last = null; fly.frame = (...all) => { last = all; return big(...all); }; MOMENTS[name](); fly.frame = big; fly.size(w, h, 1); fly.frame(0.0001, {}, { x: 0, y: 0 }); const sums = window.sums; if (sums) { sums.calls = 0; sums.corners = 0; } fly.frame(0.0001, {}, { x: 0, y: 0 }); return { ...sums, last: last?.[0] }; },
  picture: () => canvas.toDataURL("image/png"),
};
