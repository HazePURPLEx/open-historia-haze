/*! Open Historia — what pirates leave behind, staged, to look at how it is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: make.mjs builds this page and takes its pictures.
import * as THREE from "three";
import { fleetShipsReady, NAVY } from "../../../src/Game/Space/ships/fleetShips.js";
import { clearMarks, markFlying, markLoot } from "../../../src/Game/Space/fly/battle/marks.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { craftOf } from "../../../src/Game/Space/fly/scene.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), canvas = document.getElementById("space"), over = document.createElement("canvas"), pen = over.getContext("2d");
let fly = null, eye = null, told = null, takes = () => null; const taken = [];
const GEAR = { kind: "gear", item: "rail", grade: "rare" }, PLATE = { kind: "gear", item: "plate", grade: "fabled" }, MED = { kind: "goods", key: "medicine", many: 4 }, MONEY = { kind: "money", credits: 2400 }, SCRAP = { kind: "goods", key: "scrap", many: 2 }, ORE = { kind: "goods", key: "ore-titanium", many: 3 }, PARTS = { kind: "goods", key: "parts", many: 3 };
const LEFT = { warship: [[GEAR, MED], [PLATE, MONEY]], raider: [[SCRAP], [ORE], [], [PARTS]] };
const frame = (dt = 1 / 30, held = {}, pointer = { x: 0, y: 0 }) => { told = fly.frame(dt, held, pointer); }, run = (seconds, step = 1 / 30) => { for (let t = 0; t < seconds - 1e-6; t += step) frame(step); };
const axes = () => { const { frame: f } = fly.state, side = V().copy(f.ahead).cross(f.up).normalize(); return (x, y, z) => f.at.clone().addScaledVector(side, x).addScaledVector(f.up, y).addScaledVector(f.ahead, -z); };
const still = () => { for (const one of fly.state.ships) { if (one.you) continue; one.comes = -9; for (const gun of one.guns || []) gun.cool = gun.cool.map(() => 1e9); one.way.set(0, 0, 0); } };
const kill = (one, at) => { one.at.copy(at); one.gone = true; fly.state.events.push({ kind: "burst", ship: one, at: at.clone(), way: V() }); };
const alone = (things, from, lens = 26) => { fly.begin(null); const put = axes(); for (const one of fly.state.ships) one.gone = true; fly.state.seconds = 20; things.forEach(([thing, at, turn]) => { fly.drift.drop([thing], { at: put(...at), wide: 0 }); const row = fly.drift.rows.at(-1); row.at.copy(put(...at)); row.way.set(0, 0, 0); row.spin = 0; row.age = 9; row.seed = 0.02; row.turn.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().copy(put(1, 0, 0)).sub(put(0, 0, 0)), V().copy(fly.state.frame.up), V().copy(fly.state.frame.ahead).negate())).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn))); }); eye = { at: put(...from), to: put(0, 0, 0), up: V().copy(fly.state.frame.up), lens }; frame(0.0001); };
const LOOKS = {
  close: () => alone([[MED, [-2.1, 0.75, 0], [0.2, 0.7, 0]], [MONEY, [1.9, 0.8, 0], [0.25, -0.5, 0]], [GEAR, [-1.9, -1, 0], [0.25, 1.0, 0]], [PLATE, [1.9, -1, 0], [0.15, 0.7, 0]]], [0, 0.4, 11], 30),
  // After a fight: he looks at a broken warship and its raiders, and what drifts between them.
  after: () => { eye = null; fly.begin(); const put = axes(), { state } = fly; still(); state.seconds = 20; const big = state.ships.filter(({ kind }) => kind === "warship"), small = state.ships.filter(({ kind }) => kind === "raider"); state.you.at.copy(put(0, 4, 60)); state.you.way.set(0, 0, 0);
    frame(); kill(big[0], put(-22, 2, -32)); kill(big[1], put(46, 14, -120)); small.forEach((one, n) => kill(one, put([14, -10, 30, 6][n % 4], [5, -6, -3, 12][n % 4], [2, 12, -30, -20][n % 4]))); for (let n = 0; n < 95; n += 1) { state.you.at.copy(put(0, 4, 60)); state.you.way.set(0, 0, 0); frame(1 / 15); } },
  pull: () => { LOOKS.after(); const { state } = fly, [first] = [...fly.drift.rows].sort((a, b) => a.at.distanceTo(state.you.at) - b.at.distanceTo(state.you.at)), way = first.at.clone().sub(state.you.at).normalize(); state.you.at.copy(first.at).addScaledVector(way, -13); state.you.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), way, state.frame.up)); state.flight.turn.copy(state.you.turn); state.you.way.set(0, 0, 0); run(0.35); },
};
window.stand = {
  moments: Object.keys(LOOKS), taken,
  begin: async (w, h) => {
    const place = withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })); await fleetShipsReady(Object.values(NAVY)); const many = {};
    fly = createBattleScene(canvas, { place, seed: 5, craft: craftOf("kestrel"), sides: [{ party: "you", name: "", ships: {}, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: "other:pirates", name: "Pirates", ships: { warship: 2, raider: 8 }, lead: "warship", fire: [1, 0.36, 0.1], mark: [0.42, 0.07, 0.03] }],
      loot: { of: (kind) => { const all = LEFT[kind]; many[kind] = (many[kind] || 0) + 1; return all ? all[(many[kind] - 1) % all.length] : []; }, take: (thing) => { taken.push(thing); return takes(thing); } } }); fly.fine(12);
    const { camera } = fly, was = camera.updateMatrixWorld.bind(camera); camera.updateMatrixWorld = (...all) => { if (eye) { camera.position.copy(eye.at); camera.up.copy(eye.up); camera.lookAt(eye.to); if (camera.fov !== eye.lens) { camera.fov = eye.lens; camera.updateProjectionMatrix(); } } was(...all); };
    fly.size(w, h, 1); const t = performance.now(); await fly.ready(); return Math.round(performance.now() - t);
  },
  show: async (name, w, h) => { fly.size(64, 36, 1); LOOKS[name](); fly.size(w, h, 1); const { sums } = window; if (sums) { sums.calls = 0; sums.corners = 0; } frame(0.0001); over.width = w; over.height = h; pen.drawImage(canvas, 0, 0); return { ...sums }; },
  picture: () => { const own = document.createElement("canvas"); own.width = over.width; own.height = over.height; clearMarks(own.getContext("2d"), over.width, over.height, 15); if (!eye) { markFlying(own.getContext("2d"), told, { pointer: { x: 0, y: 0 }, w: over.width, h: over.height }); markLoot(own.getContext("2d"), told, { w: over.width, h: over.height, pointer: { x: 0, y: 0 }, won: true }); } pen.drawImage(own, 0, 0); return over.toDataURL("image/png"); },
};
