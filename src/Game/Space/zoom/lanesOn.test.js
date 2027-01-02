// The lanes on the map: which of them he sees, and where a line begins and ends.
import assert from "node:assert/strict";
import test from "node:test";
import { allKnown, sightOf, sightOfRegion } from "../../../runtime/space/map/sight.js";
import { FIRST_MAP } from "../../../runtime/space/map/lanes.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";
import { lanesKnown, lineOf, sameStars } from "./lanesOn.js";

const near = new Set(FIRST_MAP), day = "2040-01-01";
test("a new game has whole lanes only between stars he knows, each once, and the others only begin", () => {
  const stars = allKnown({}, day), rows = lanesKnown(stars, near), whole = rows.filter((one) => one[3]);
  assert.ok(whole.length > 20); assert.ok(whole.every(([a, b]) => stars.has(a) && stars.has(b))); assert.equal(new Set(whole.map(([a, b]) => [a, b].sort().join(" "))).size, whole.length);
  const begun = rows.filter((one) => !one[3]); assert.ok(begun.length > 0); assert.ok(begun.every(([a, b]) => stars.has(a) && !stars.has(b) && sightOf({}, b, day) === "dark"));
});
test("a line keeps clear of both stars, a beginning is short, and there is none between stars that touch", () => {
  assert.deepEqual(lineOf({ x: 0, y: 0 }, { x: 100, y: 0 }, true), [11, 0, 89, 0]); assert.deepEqual(lineOf({ x: 0, y: 0 }, { x: 900, y: 0 }, false), [11, 0, 57, 0]); assert.equal(lineOf({ x: 0, y: 0 }, { x: 20, y: 0 }, true), null);
});
test("the same stars are the same lanes", () => { assert.ok(sameStars(new Set(["a", "b"]), new Set(["b", "a"]))); assert.ok(!sameStars(new Set(["a"]), new Set(["b"]))); assert.ok(!sameStars(null, new Set())); });
test("the stars of a region of his are known from the day it began, and the odd suns and black holes with their region", () => {
  const n = 86, world = { hisSpace: { on: day, age: { regions: { [n]: { begun: "2034-04-01", at: 0 } } } } }, star = starsIn(n)[3].key;
  assert.equal(sightOf(world, star, "2034-03-31"), "dark"); assert.equal(sightOf(world, star, day), "known"); assert.equal(sightOfRegion(world, n, day), "been"); assert.equal(sightOfRegion({}, n, day), "dark");
  assert.equal(sightOf({}, "luhman-16", day), "known"); assert.equal(sightOf({}, "hole:1", day), "known"); assert.equal(sightOf({}, "wr-104", day), "dark"); assert.equal(sightOf({}, "hole:0", day), "dark");
});
