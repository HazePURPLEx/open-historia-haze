/*! Open Historia — tests of the pools on the world of hot springs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { evens, LIP, poolAt, RIM, sprung } from "./springs.js";

const hill = (x, y, z) => 400 + 60 * Math.sin(x / 300) + 40 * Math.cos(z / 240), along = (n, step = 0.5) => [6e6 + (n % 400) * step, 2e6, 5e6 + Math.floor(n / 400) * step * 3];
test("each pool is level, and its water stays inside its rim", () => {
  let wet = 0, seen = 0; for (let n = 0; n < 40000; n += 1) { const one = poolAt(...along(n), hill); assert.ok(Number.isFinite(one.high)); if (one.water < -1e8) continue; seen += 1; if (one.high < one.water) wet += 1; if (one.off < RIM * 0.5) assert.ok(one.high > one.water, "water stands over its rim"); assert.equal((one.water * 2) % 1, 0); assert.ok(one.high <= one.water + LIP + 60); } assert.ok(wet > 4000 && seen > wet, `${wet} of ${seen}`);
});
test("a place is the same whatever was asked before it", () => {
  const first = { ...poolAt(...along(777), hill) }; for (let n = 0; n < 5000; n += 1) poolAt(...along(n * 7), hill); assert.deepEqual({ ...poolAt(...along(777), hill) }, first);
  const other = (x, y, z) => hill(x, y, z) + 100; assert.notEqual(poolAt(...along(777), other).high, first.high); assert.deepEqual({ ...poolAt(...along(777), hill) }, first);
});
test("from far off no pool is cut into the land, and beside a town there is none", () => {
  assert.equal(evens(1), 0); assert.equal(evens(10), 1); for (let n = 0; n < 3000; n += 1) { const at = along(n * 5); assert.ok(sprung(...at, 10, 50, 0, 1, hill).water < -1e8); const flat = sprung(...at, 1, 50, 0, 0, hill); assert.ok(flat.water < -1e8); assert.equal(flat.high, 50); }
});
