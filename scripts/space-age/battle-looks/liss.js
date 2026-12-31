/*! Open Historia — moments of a battle against the Liss, to look at how their fire is drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Not part of the game: page.js calls it. The ships are held where they are put, and shoot by themselves, by the battle's own rules.
import * as THREE from "three";
import { fleetShipsReady, NAVY } from "../../../src/Game/Space/ships/fleetShips.js";
import { createBattleScene } from "../../../src/Game/Space/fly/battle/scene.js";
import { withBattle } from "../../../src/Game/Space/fly/battle/where.js";
import { placeToFly } from "../../../src/Game/Space/fly/places.js";
import { barsNow } from "../../../src/Game/Space/world/worldLook.js";
import { asFound } from "../../../src/runtime/space/age/green.js";
import { lightOf } from "../../../src/Game/Space/guns/looks.js";
import * as races from "../../../src/runtime/space/age/races.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), LISS = "other:liss";
// `ours`, `theirs`: [[x, y, z], [turn about y, about x]] in lengths from the middle, x to the right and z towards us; `runs`: how many seconds until the picture; `waits`: and then until so many heavy shots of theirs have flown so far; `struck`: until one strikes; `bare`: our shields are down.
const VIEWS = {
  "liss-guns": { ours: [[[-120, 30, -190], [2.2]]], theirs: [[[0, 0, 0], [0.45]]], from: [-13, 10, -17], to: [-1.5, 1.4, -5], lens: 40, runs: 2, waits: [2, 60] },
  "liss-fires": { ours: [[[-90, 10, -260], [2.2]]], theirs: [[[0, 0, 0], [0.35]]], from: [21, 10, 20], to: [-5, 1, -14], lens: 46, runs: 2, waits: [2, 70] },
  "liss-over-the-bow": { ours: [[[30, -6, -230], [2.6]], [[-70, 14, -300], [2.2]]], theirs: [[[0, 0, 0], [0]], [[-52, -8, -40], [-0.15]]], from: [13, 11, 34], to: [2, 1, -60], lens: 46, runs: 2.4, waits: [3, 60] },
  "liss-hits": { ours: [[[0, 0, 0], [0.9]]], theirs: [[[-190, 40, 60], [-1.4]]], from: [-22, 9, 13], to: [0, 0.5, 0], lens: 46, runs: 3.3, bare: true },
  "liss-shield": { ours: [[[0, 0, 0], [0.9]]], theirs: [[[-190, 40, 60], [-1.4]]], from: [-27, 10, 16], to: [0, 0.5, 0], lens: 46, runs: 2, struck: true },
  "liss-fight": { ours: [[[-75, -8, 10], [-1.5]], [[-100, 26, -70], [-1.4]], [[-60, -30, -60], [-1.2]]], theirs: [[[75, 0, 20], [1.4]], [[110, 26, -60], [1.6]], [[60, -24, -40], [1.3]], [[130, -10, 0], [1.5]]], from: [40, 38, 150], to: [6, -2, -20], lens: 44, runs: 5, waits: [5, 40] },
};
export const LISS_VIEWS = Object.keys(VIEWS);
export const lissView = async (canvas, name, w, h) => {
  const view = VIEWS[name], place = withBattle(await placeToFly({ place: "saturn", bars: barsNow(asFound("saturn")), towns: [] })), looks = races.looksOf(LISS); await fleetShipsReady([...Object.values(NAVY), ...Object.values(looks)]);
  const fly = createBattleScene(canvas, { place, seed: 5, craft: null, sides: [{ party: "you", name: "First Fleet", ships: { cruiser: view.ours.length }, looks: { cruiser: NAVY.cruiser }, mends: true, fire: [0.42, 0.7, 1], mark: [0.09, 0.2, 0.46] }, { party: LISS, name: "The Liss", ships: { cruiser: view.theirs.length }, looks, fire: lightOf(LISS), rays: races.shootsLight?.(LISS) ? lightOf(LISS) : null, mark: [0.42, 0.07, 0.03] }] });
  fly.fine(14); fly.size(64, 36, 1); await fly.ready(); const { state, camera } = fly, { frame } = state, side = V().copy(frame.ahead).cross(frame.up).normalize(), q0 = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(side, V().copy(frame.up), V().copy(frame.ahead).negate())), put = (p) => V(...p).applyQuaternion(q0).add(frame.at);
  const posed = [view.ours, view.theirs].flatMap((rows, n) => state.ships.filter((it) => it.side === n).map((one, k) => ({ one, at: put(rows[k][0]), turn: q0.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rows[k][1][1] || 0, rows[k][1][0], 0, "YXZ"))) })));
  const hold = () => { for (const { one, at, turn } of posed) { one.at.copy(at); one.turn.copy(turn); one.way.set(0, 0, 0); one.front?.set(0, 0, -1).applyQuaternion(turn); one.up?.set(0, 1, 0).applyQuaternion(turn); one.comes = -9; if (view.bare && one.side === 0) one.shield = 0; } };
  const eye = put(view.from), to = put(view.to), was = camera.updateMatrixWorld.bind(camera); camera.updateMatrixWorld = (...all) => { hold(); camera.position.copy(eye); camera.up.copy(frame.up); camera.lookAt(to); if (camera.fov !== view.lens) { camera.fov = view.lens; camera.updateProjectionMatrix(); } was(...all); };
  state.seconds = 20; hold(); for (let t = 0; t < view.runs - 1e-6; t += 1 / 30) fly.frame(1 / 30, {}, { x: 0, y: 0 });
  const [many, far] = view.waits || [0, 0], heavy = () => state.shots.filter((it) => it.side === 1 && it.kind === "slug"); let had = heavy();
  for (let n = 0; n < 240 && (many ? heavy().filter((it) => (it.lives - it.left) * it.quick > far).length < many : view.struck && had.every((it) => state.shots.includes(it))); n += 1) { had = heavy(); fly.frame(1 / 30, {}, { x: 0, y: 0 }); } if (view.struck) for (let n = 0; n < 3; n += 1) fly.frame(1 / 30, {}, { x: 0, y: 0 });
  fly.size(w, h, 1); fly.frame(0.0001, {}, { x: 0, y: 0 }); const data = canvas.toDataURL("image/png"), told = state.events.length; void told; fly.dispose(); return data;
};
