/*! Open Historia — what has a name on the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { GREAT_PLACES, REGIONS } from "../../../runtime/space/age/galaxyShape.js";
import { galaxyMarks } from "./galaxyMarks.js";

// (All but the Sun, where the map says "You are here".)
const GREAT = GREAT_PLACES.length - 1;

test("a game with nothing in space has every name to look at, and none of them his", () => {
  for (const world of [null, {}, { hisSpace: { age: {} } }]) {
    const all = galaxyMarks(world); assert.equal(all.length, GREAT + REGIONS.length); assert.equal(new Set(all.map((one) => one.key)).size, all.length);
    assert.ok(all.every((one) => one.name && !one.his && Number.isFinite(one.x) && Number.isFinite(one.y) && one.from < one.to && one.region > 0));
  }
});
test("his regions come right after the great places, the fullest first, and one he has named is seen from anywhere", () => {
  const age = { galaxy: { grown: 9e6, pace: 100 }, regions: { 12: { begun: "2100-01-01", at: 0 }, 40: { begun: "2120-01-01", at: 6e6, name: "New Kent" } } }, all = galaxyMarks({ hisSpace: { age } }), [first, second] = all.slice(GREAT);
  assert.deepEqual([first.key, second.key, first.his, second.his], ["r12", "r40", true, true]); assert.match(first.says, /% full$/); assert.equal(second.name, "New Kent"); assert.ok(second.to > first.to);
  assert.equal(all.filter((one) => one.his && one.key.startsWith("r")).length, 2); assert.equal(all.find((one) => one.key === "r13").his, false);
});
