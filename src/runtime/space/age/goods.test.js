/*! Open Historia — tests for the goods of space, credits, and both in his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/goods.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { creditsOf, creditsSaid, withCreditsIn, withCreditsOut } from "./credits.js";
import { goodBy, GOODS } from "./goods.js";
import { holdOf, holdRoom, withLoaded } from "./hold.js";
import { goodName } from "./jobs.js";
import { LINES } from "./lines.js";

const DAY = "2040-01-10", world = { hisSpace: { on: DAY, age: { on: DAY, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" } } } };
test("each good says all there is to it, and none has the key of what everybody lives by", () => {
  for (const [id, one] of Object.entries(GOODS)) { assert.equal(one.id, id); assert.ok(one.name && one.from && one.use && one.price > 0 && one.weight === 1, id); assert.ok(["mined", "made", "found"].includes(one.kind), id); assert.ok(one.wants.length, id); assert.ok(!LINES.some(({ key }) => key === id), id); }
  assert.equal(goodBy("toString"), null);
});
test("any of them goes into his ship by its id, and is called by its name there", () => {
  const got = withLoaded(world, { key: "ore-iron", many: 12, from: "ceres" }); assert.equal(got.problem, undefined); assert.equal(holdOf(got.world)[0].many, 12); assert.equal(holdRoom(got.world), 8); assert.match(withLoaded(got.world, { key: "scrap", many: 9 }).problem, /room for 8/);
  assert.equal(goodName(got.world, "ore-iron", DAY), "iron ore");
});
test("credits are none at first, come in, and never go below nothing", () => {
  assert.equal(creditsOf(world), 0); assert.equal(creditsOf({}), 0); const has = withCreditsIn(world, 1250.4); assert.equal(creditsOf(has), 1250); assert.equal(creditsSaid(1250), "1,250 cr");
  assert.equal(creditsOf(withCreditsOut(has, 250).world), 1000); assert.match(withCreditsOut(has, 1251).problem, /1,251 cr, and you have 1,250 cr/); assert.equal(withCreditsOut(has, 1251).world, has);
});
