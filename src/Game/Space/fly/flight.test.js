import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { changeShip, createFlight, EARTH, groundAt, LOWEST, metAt, nearest, SHIPS, step } from "./flight.js";

const still = { x: 0, y: 0 }, dt = 1 / 60, frontOf = (state) => new THREE.Vector3(0, 0, -1).applyQuaternion(state.turn);
const aimAt = (state, goal) => ({ from: state.at.clone(), way: (goal ? goal.at.clone().sub(state.at) : frontOf(state)).normalize() });
const fly = (state, input, seconds, goal) => { for (let n = 0; n < seconds / dt; n += 1) step(state, { ...still, ...input, aim: aimAt(state, goal?.()), muzzles: [new THREE.Vector3(0, 0, -1)] }, dt); return state; };

test("it goes ahead while that is held, faster with the boost, and stops when let go", () => {
  for (const [key, ship] of Object.entries(SHIPS)) {
    const state = createFlight({ ship: key }); state.targets = []; fly(state, { ahead: true }, 5); assert.ok(Math.abs(state.way.length() - ship.speed) < 2, key); assert.ok(state.way.clone().normalize().dot(frontOf(state)) > 0.999);
    fly(state, { ahead: true, boost: true }, 5); assert.ok(Math.abs(state.way.length() - ship.boost) < 4, key); fly(state, {}, 6); assert.ok(state.way.length() < 0.1, key);
  }
});
test("the pointer turns it: right to the right, up upwards", () => {
  const right = createFlight(), side = new THREE.Vector3(1, 0, 0).applyQuaternion(right.turn), up = right.at.clone().normalize(); fly(right, { x: 1 }, 0.5); assert.ok(frontOf(right).dot(side) > 0.2);
  const above = createFlight(); fly(above, { y: 1 }, 0.5); assert.ok(frontOf(above).dot(up) > 0.2);
});
test("it never goes into the Earth, and the Earth comes back below it", () => {
  const state = createFlight(); state.targets = []; fly(state, { y: -1 }, 1.2); for (let n = 0; n < 40; n += 1) { fly(state, { ahead: true, boost: true }, 0.5); assert.ok(state.at.length() >= LOWEST - 1e-6); }
  const over = createFlight(); over.targets = []; over.turn.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 2)); fly(over, {}, 8); assert.ok(new THREE.Vector3(0, 1, 0).applyQuaternion(over.turn).dot(over.at.clone().normalize()) > 0.99);
});
test("every ship can break a rock, and new ones come", () => {
  for (const key of Object.keys(SHIPS)) for (const kind of ["rock"]) {
    const state = createFlight({ ship: key }), goal = state.targets.filter((one) => one.kind === kind).sort((a, b) => a.at.distanceTo(state.at) - b.at.distanceTo(state.at))[0]; state.targets = [goal];
    fly(state, { fire: true }, 14, () => state.targets.find((one) => one.kind === kind)); assert.ok(state.hits[kind] >= 1, `${key} and a ${kind}`); assert.ok(state.events.some((one) => one.kind === "burst"));
    fly(state, {}, 5); assert.ok(state.targets.some((one) => one.kind === kind), "a new one");
  }
});
test("nothing is shot through the Earth, and nothing is left behind", () => {
  assert.equal(metAt(new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1), null); assert.equal(metAt(new THREE.Vector3(0, 0, 5), new THREE.Vector3(0, 0, -1), new THREE.Vector3(), 1), 4);
  const state = createFlight(); state.targets = [{ ...state.targets[0], at: new THREE.Vector3(0, 0, -EARTH - 200), holds: 5 }]; fly(state, { fire: true }, 1, () => ({ at: new THREE.Vector3() })); assert.equal(state.hits.rock, 0);
  const far = createFlight(); fly(far, { ahead: true, boost: true }, 25); assert.ok(far.targets.every((one) => one.at.distanceTo(far.at) < 1250)); assert.ok(far.targets.length >= 26 && far.targets.every((one) => one.kind === "rock"));
});
test("another ship takes its place where it is", () => { const state = createFlight(), at = state.at.clone(); fly(state, { fire: true }, 0.3); changeShip(state, "anvil"); assert.equal(state.ship, "anvil"); assert.equal(state.shots.length, 0); assert.ok(state.at.distanceTo(at) < 1); });
test("round another world he keeps over its ground, and over the one beside it", () => {
  const V = (...at) => new THREE.Vector3(...at), balls = [{ at: V(), r: 300, low: 12, km: 8 }, { at: V(0, 0, -3000), r: 1200, low: 90, km: 40 }], state = createFlight({ at: [0, 0, -420], ahead: [0, 0, -1], balls }); state.targets = [];
  assert.equal(nearest(state, V(0, 0, 360)).high, 60); assert.equal(nearest(state, V(0, 0, -1700)).ball, balls[1]);
  fly(state, { ahead: true, boost: true }, 12); assert.ok(nearest(state, state.at).ball === balls[1] && nearest(state, state.at).high >= 90 - 1e-6); assert.ok(state.low); assert.equal(groundAt(state, V(0, 0, 400), V(0, 0, -1)), 100);
});
test("near a world he is slow along its ground too, and goes on round it", () => {
  const state = createFlight({ at: [0, 0, EARTH + 40] }); state.targets = []; fly(state, { ahead: true, boost: true }, 6); assert.ok(state.way.length() < SHIPS.kestrel.boost * 0.2, `${state.way.length()}`); fly(state, { ahead: true, boost: true }, 30); assert.ok(state.at.length() < EARTH + 90, `${state.at.length() - EARTH}`); assert.ok(state.at.angleTo(new THREE.Vector3(0, 0, 1)) > 0.5);
  const up = createFlight({ at: [0, 0, EARTH + 40], ahead: [0.1, 0, 1] }); up.targets = []; fly(up, { ahead: true }, 5); assert.ok(up.way.length() > SHIPS.kestrel.speed * 0.95);
});

test("a world that bursts lets go of him slowly: held forward or not, he doesn't shoot into the fire", () => {
  const go = (freed, held) => { const ball = { at: new THREE.Vector3(), r: 15, whole: 383, low: 5, km: 6.371, freed }, state = createFlight({ balls: [ball], at: [0, 0, 470], ahead: [0, 0, -1], level: [0, 1, 0] }); for (let n = 0; n < 60; n += 1) step(state, { x: 0, y: 0, ahead: held, aim: { from: state.at, way: new THREE.Vector3(0, 0, -1) }, muzzles: [new THREE.Vector3()] }, 1 / 30); return 470 - state.at.z; };
  assert.equal(go(0, false), 0); assert.ok(go(0, true) < 90, String(go(0, true))); assert.ok(go(1, true) > go(0, true) * 1.8);
});
