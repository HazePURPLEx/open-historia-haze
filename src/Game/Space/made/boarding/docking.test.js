import assert from "node:assert/strict";
import test from "node:test";
import { Quaternion, Vector3 } from "three";
import { docksAt, hullAway } from "./docking.js";

const ship = (at, half, more = {}) => ({ at: new Vector3(...at), way: new Vector3(1, 0, 0), turn: new Quaternion(), hull: 50, speed: 3, guns: [{ cool: [0, 4] }], k: { half }, ...more });
const two = () => { const you = ship([40, 0, 5], [1, 1, 2]), target = ship([0, 0, 0], [10, 8, 60]); target.turn.setFromAxisAngle(new Vector3(0, 1, 0), 0.3); return { state: { you, flight: { turn: new Quaternion(), way: new Vector3(0, 0, 9) }, ships: [you, target] }, you, target }; };

test("a ship glides to the hull, lies along it, and never ends up inside", () => {
  const { state, you, target } = two(), glide = docksAt(state, target, 2), far = hullAway(you, target); let last = far; assert.ok(far > 20);
  for (let n = 0; n < 20; n += 1) { glide.step(0.1); const now = hullAway(you, target); assert.ok(now <= last + 1e-9); last = now; }
  assert.equal(glide.step(0.1), 1); assert.ok(Math.abs(hullAway(you, target) - 2) < 1e-6); assert.ok(state.flight.turn.angleTo(target.turn) < 1e-6);
});
test("meanwhile neither falls or drifts, and nobody shoots", () => {
  const { state, you, target } = two(), glide = docksAt(state, target); you.hull = 1; target.hull = 2; target.at.x += 5; glide.step(0.1);
  assert.deepEqual([you.hull, target.hull, target.at.x, target.speed, state.flight.way.length()], [50, 50, 0, 0, 0]); assert.deepEqual(state.ships.map((one) => one.guns[0].cool), [[1, 4], [1, 4]]);
});
