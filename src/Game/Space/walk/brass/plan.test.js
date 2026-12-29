/*! Open Historia — test that one can walk everywhere in the round city of the Kessari © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { createSolid } from "../solid.js";
import { cityParts, desert } from "./parts.js";
import { ARCHES, at, groundOf, HOUSES, LOW, RIM, ROAD, sand, SQUARE, STALLS, TURN } from "./plan.js";

test("the houses of a ring leave the crossing streets open and don't overlap", () => {
  for (const which of [1, 2]) { const ring = HOUSES.filter((one) => one.ring === which); ring.forEach((one, n) => { const next = ring[(n + 1) % ring.length]; assert.ok(one.a1 > one.a0); assert.ok(n === ring.length - 1 || next.a0 > one.a1); }); }
  assert.ok(STALLS.length > 30);
});
test("nothing stands in the way in the square, round the bazaar, on the terrace, through the crossing streets and down the road", () => {
  const { shapes, lamps } = cityParts(), solid = createSolid(), free = (x, z, r = 0.34) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 0.02; }; for (const one of shapes) solid.add({ position: one.attributes.position.array, stuff: one.attributes.stuff.array, index: one.index.array });
  for (const r of [SQUARE - 1.3, 62, 91, ARCHES + 2]) for (let n = 0; n < 720; n += 1) { const a = (n / 720) * TURN, [x, z] = at(r, a); assert.ok(free(x, z), `round at ${r}, ${Math.round((a / TURN) * 360)} degrees`); }
  for (const a of [0, 1, 2, 3]) for (let r = SQUARE; r < 92; r += 0.5) { const [x, z] = at(r, (a / 4) * TURN), side = at(2.6, (a / 4) * TURN + TURN / 4); assert.ok(free(x + side[0], z + side[1]), `street ${a} at ${r}`); }
  for (let z = 92; z < ROAD.to + 6; z += 0.5) assert.ok(free(1.5, z), `road at ${z}`); assert.ok(lamps.length > 60);
  assert.ok(shapes.reduce((all, one) => all + one.index.count / 3, 0) < 900000);
});
test("the road comes down on the sand, and the sand never lies over the city", () => {
  assert.equal(groundOf(0, RIM), 0); assert.ok(Math.abs(groundOf(0, ROAD.to) - sand(0, ROAD.to)) < 0.6); assert.ok(Math.abs(groundOf(0, ROAD.to) - LOW) < 0.2);
  for (let n = 0; n < 90; n += 1) { const [x, z] = at(RIM + 3, (n / 90) * TURN); assert.ok(sand(x, z) < LOW + 1); } assert.ok(desert().index.count > 1000);
});
