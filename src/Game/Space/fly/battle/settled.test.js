/*! Open Historia: tests for a battle that nobody flies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { settle } from "./settled.js";

const side = (party, ships) => ({ party, name: party, ships, lead: "warship" });
test("any two parties can fight, and the same seed gives the same battle", () => {
  const sides = [side("country:China", { warship: 2, raider: 6 }), side("other:1", { warship: 2, raider: 6 })], one = settle({}, sides, "a"); assert.deepEqual(one, settle({}, sides, "a"));
  assert.ok(["country:China", "other:1"].includes(one.won)); for (const [n, its] of one.sides.entries()) { assert.equal(its.party, sides[n].party); for (const [kind, many] of Object.entries(its.downed)) assert.ok(many + (its.ran?.[kind] || 0) <= its.ships[kind]); }
});
test("the far stronger of them wins, whichever comes first", () => {
  const strong = side("other:1", { warship: 5, raider: 12 }), weak = side("country:China", { warship: 1, raider: 3 });
  for (const seed of ["a", "b", "c"]) { assert.equal(settle({}, [strong, weak], seed).won, "other:1"); assert.equal(settle({}, [weak, strong], seed).won, "other:1"); }
});
test("neither of two equal fleets wins more often for being named first", () => {
  let first = 0; for (let n = 0; n < 60; n += 1) if (settle({}, [side("other:1", { warship: 3, raider: 9 }), side("other:2", { warship: 3, raider: 9 })], `s${n}`).won === "other:1") first += 1; assert.ok(first > 18 && first < 42, `${first}`);
});
