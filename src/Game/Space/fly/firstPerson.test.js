/*! Open Historia — tests for looking out from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { boltSeen, createEyes, firstPerson } from "./firstPerson.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), near = (a, b) => a.distanceTo(b) < 1e-6;
const turned = () => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 2), seen = () => ({ eye: V(0, 5, 20), turn: new THREE.Quaternion() });
test("his eyes come from behind the ship to its bridge, and go back again", () => {
  const eyes = createEyes(), how = { ship: { bridge: V(0, 1, -2) }, at: V(10, 0, 0), way: turned() }; firstPerson.on = false; let is = seen(); eyes.step(1, { ...is, ...how }); assert.ok(near(is.eye, V(0, 5, 20)));
  firstPerson.on = true; is = seen(); const half = eyes.step(0.2, { ...is, ...how }); assert.ok(half > 0 && half < 1); is = seen(); eyes.step(1, { ...is, ...how }); assert.ok(near(is.eye, V(8, 1, 0)), JSON.stringify(is.eye)); assert.ok(near(V(0, 0, -1).applyQuaternion(is.turn), V(-1, 0, 0)));
  is = seen(); eyes.step(1, { ...is, ...how, scale: 3 }); assert.ok(near(is.eye, V(4, 3, 0))); is = seen(); eyes.step(1, { ...is, ...how, can: false }); assert.ok(near(is.eye, V(0, 5, 20))); firstPerson.on = false;
});
test("the next ship begins with what he chose, and with Reduce motion nothing glides", () => {
  firstPerson.on = true; assert.equal(createEyes().far, 1); firstPerson.on = false; const eyes = createEyes({ calm: true }), how = { ship: { bridge: V() }, at: V(), way: turned() }; firstPerson.on = true; assert.equal(eyes.step(0.001, { ...seen(), ...how }), 1); firstPerson.on = false; assert.equal(eyes.step(0.001, { ...seen(), ...how }), 0);
});
test("on a ship that names no place his eyes are above its hull, and stay there once found", () => {
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2, 1, 10), new THREE.MeshBasicMaterial()); hull.layers.enable(1); const group = new THREE.Group(); group.add(hull); group.position.set(3, 4, 5); group.quaternion.copy(turned()); const ship = { group, long: 10 };
  firstPerson.on = true; createEyes().step(1, { ...seen(), ship, at: V(), way: turned() }); firstPerson.on = false; assert.ok(ship.bridge.y > 0.5 && ship.bridge.y < 1.5, String(ship.bridge.y)); assert.ok(ship.bridge.z < 0);
});
test("his own quick shots are drawn larger from the bridge, and as ever from behind", () => {
  assert.deepEqual(boltSeen(0), { wide: 0.13, long: 11, head: 0.42 }); const near_ = boltSeen(1); assert.ok(near_.wide > 0.3 && near_.long > 18 && near_.head > 0.9);
});
