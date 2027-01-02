/*! Open Historia — balls of fire where something blows up, tested © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { blown } from "./fireballs.js";

const AT = new THREE.Vector3(1, 2, 3);

test("the same second gives the same fire, however often it is asked for", () => {
  assert.deepEqual(blown(AT, 0.8, 0.5, { seed: 4 }), blown(AT, 0.8, 0.5, { seed: 4 })); assert.notDeepEqual(blown(AT, 0.8, 0.5, { seed: 4 }), blown(AT, 0.8, 0.5, { seed: 5 })); assert.deepEqual(AT.toArray(), [1, 2, 3]);
});

test("nothing burns before it or after it, and all of it stays as near as it was said to come", () => {
  assert.equal(blown(AT, -0.1, 0.5).length, 0); assert.equal(blown(AT, 2.7, 0.5, { lives: 2.2 }).length, 0);
  for (const since of [0.1, 0.5, 1, 2]) for (const one of blown(AT, since, 0.5, { balls: 12 })) { assert.ok(one.age > 0 && one.age < 1); assert.ok(one.at.distanceTo(AT) + one.size <= 0.5 * 1.3); }
});
