/*! Open Historia — how far behind his ship he looks from, tested © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { createBehind, fallsBack } from "./behind.js";

const V = (x, y = 0, z = 0) => new THREE.Vector3(x, y, z), over = (r, high, more = {}) => fallsBack({ balls: [{ at: V(0), r }], at: V(r * (1 + high)), ...more });

test("the larger the world before him, the smaller his ship is", () => {
  const moon = over(273, 0.85), earth = over(1000, 0.85), jupiter = over(10970, 0.85), sun = over(109200, 0.85);
  assert.ok(moon < earth && earth < jupiter && jupiter < sun); assert.ok(moon >= 1.5 && sun < 10, `${moon} ${sun}`);
});
test("it comes nearer as the world is left behind, and never jumps on the way", () => {
  let was = over(109200, 0.3); for (let high = 0.35; high < 60; high *= 1.05) { const is = over(109200, high); assert.ok(is <= was + 1e-9 && was - is < 0.6, `${high}: ${was} to ${is}`); was = is; }
  assert.equal(was, 1.5);
});
test("beside a station it is as near as it always was", () => {
  assert.equal(over(1000, 0.1, { beside: 50 }), 1); assert.ok(over(1000, 0.1, { beside: 1000 }) > 2);
});
test("it goes there slowly, and sees the ship from the same way whatever the distance", () => {
  const one = createBehind(), near = one.from(5); for (let n = 0; n < 6; n += 1) assert.ok(one.step(9, 1 / 60) < 1.9); for (let n = 0; n < 600; n += 1) one.step(9, 1 / 60);
  assert.ok(Math.abs(one.far - 9) < 0.01); assert.ok(one.from(5).normalize().distanceTo(near.normalize()) < 1e-9);
});
