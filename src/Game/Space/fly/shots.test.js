/*! Open Historia — his shots leave his guns, tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { createGuns } from "../land/guns.js";
import { createBattle, stepBattle } from "./battle/battle.js";
import { createFlight, SHIPS, step } from "./flight.js";
import { muzzleAt, trailOf } from "./shots.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), near = (a, b, off = 1e-6) => assert.ok(a.distanceTo(b) < off, `${a.toArray()} is not ${b.toArray()}`);
// Where the ship's gun is once it is drawn, as its own picture sets it: turned, and leaning.
const drawn = (spot, { at, turn, bank, scale = 1 }) => { const group = new THREE.Group(); group.position.copy(at); group.quaternion.copy(turn).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), bank)); group.scale.setScalar(scale); group.updateMatrixWorld(true); return spot.clone().applyMatrix4(group.matrixWorld); };
const GUNS = [V(0.77, -0.35, -1.02), V(-0.77, -0.35, -1.02)];

test("a gun is where it is drawn, however the ship leans and however large it is", () => {
  const ship = { at: V(5, 6, 7), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 1.1, -0.2)), bank: 0.6, scale: 6.4 }; for (const spot of GUNS) near(muzzleAt(spot, ship), drawn(spot, ship));
});
test("the light behind a shot never reaches back behind its gun, and begins there in its first picture at any number of pictures a second", () => {
  for (const many of [15, 30, 60, 144, 240]) { const dt = 1 / many; for (const [long, quick] of [[11, 820], [14, 640], [60, 2600]]) { assert.equal(trailOf(long, quick, dt, quick * dt), quick * dt); const second = trailOf(long, quick, dt, 2 * quick * dt); assert.ok(second >= quick * dt - 1e-9 && second <= 2 * quick * dt); assert.equal(trailOf(long, quick, dt, 1e4), Math.max(long, quick * dt)); } }
});
test("in space every ship with a gun shoots from it, turning at full speed", () => {
  for (const [key, row] of Object.entries(SHIPS)) {
    const state = createFlight({ ship: key, at: [0, 0, 3000] }); state.targets.length = 0; let shot = null;
    const input = { x: 1, y: 0.2, ahead: true, boost: true, fire: true, aim: { from: V(0, 0, 3000), way: V(0, 0, -1) }, muzzles: GUNS }; for (let n = 0; n < 60; n += 1) { state.events.length = 0; const { side } = state; step(state, input, 1 / 30); shot = state.beam ? { at: state.beam.from } : state.events.find(({ kind }) => kind === "shot") || null; if (shot) near(shot.at, drawn(GUNS[row.shot.kind === "beam" ? 0 : side % 2], state)); }
    assert.ok(Math.abs(state.bank) > 0.3, key);
  }
});
test("in a battle too", () => {
  const frame = { at: [0, 0, 3000], up: [0, 1, 0], ahead: [0, 0, -1] }, state = createBattle({ seed: 1, frame, balls: [{ at: V(), r: 1000, low: 28, km: 6 }], sides: [{ party: "you", name: "", ships: {} }, { party: "other:p", name: "", ships: { raider: 3 } }], you: { side: 0, craft: { key: "kestrel", row: SHIPS.kestrel } } }); let many = 0;
  for (let n = 0; n < 40; n += 1) { state.events.length = 0; const { side } = state.flight; stepBattle(state, { x: 1, y: 0, ahead: true, fire: true, aim: { from: state.you.at.clone(), way: V(0, 0, -1) }, muzzles: GUNS }, 1 / 30); const shot = state.events.find(({ kind, his }) => kind === "shot" && his); if (!shot) continue; many += 1; near(shot.at, drawn(GUNS[side % 2], { ...state.you, bank: state.flight.bank }), 1e-3); }
  assert.ok(many > 5);
});
test("over the ground a shot leaves the gun as the ship is drawn, goes to where the ring points, and its light begins at the gun", () => {
  const lie = { over: ({ y }) => y, stands: () => 0 }, eye = new THREE.PerspectiveCamera(), flat = { y: 0 }; eye.updateMatrixWorld(true);
  for (const dt of [1 / 144, 1 / 60, 1 / 25]) for (const bank of [0, 0.6]) {
    const heard = [], guns = createGuns({ row: SHIPS.orionis, hear: (one) => heard.push({ ...one, at: one.at.clone() }) }), state = { at: V(0, 300, 0), turn: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.4, 0)), way: V(200, 0, -500), bank, scale: 6.4 }, from = V(0, 310, 30), goal = V(500, flat.y, -2000), way = goal.clone().sub(from).normalize();
    guns.step(dt, { state, fire: true, aim: { from, way }, muzzles: GUNS, lie, upAt: () => V(0, 1, 0), eye }); const gun = drawn(GUNS[0], state); near(heard[0].at, gun);
    const { spot, along, how } = guns.scene.children[0].geometry.attributes, rows = [...Array(guns.scene.children[0].geometry.instanceCount).keys()], streak = rows.find((n) => how.getY(n) === 1), flash = rows.find((n) => how.getY(n) === 0), tail = V().fromBufferAttribute(spot, streak), run = V().fromBufferAttribute(along, streak);
    near(tail, gun, 1e-2); near(V().fromBufferAttribute(spot, flash), gun, 1e-2); assert.ok(run.clone().normalize().dot(goal.clone().sub(gun).normalize()) > 0.99999); guns.dispose();
  }
});
test("the Splinter's beam is seen over the ground from its gun to where the ring points", () => {
  const lie = { over: ({ y }) => y, stands: () => 0 }, eye = new THREE.PerspectiveCamera(), state = { at: V(0, 300, 0), turn: new THREE.Quaternion(), way: V(), bank: 0.4, scale: 6.4 }, from = V(0, 310, 30), goal = V(200, 0, -900), way = goal.clone().sub(from).normalize(), spot = V(0, 0, -0.98), guns = createGuns({ row: SHIPS.splinter, hear: () => {} }), beam = guns.scene.children[1], act = (fire) => guns.step(0.1, { state, fire, aim: { from, way }, muzzles: [spot], lie, upAt: () => V(0, 1, 0), eye });
  act(false); assert.equal(beam.visible, false); for (let n = 0; n < 5; n += 1) act(true); assert.equal(beam.visible, true); near(beam.material.uniforms.from.value, drawn(spot, state)); near(beam.material.uniforms.to.value, goal, 1); act(false); assert.equal(beam.visible, false); guns.dispose();
});
