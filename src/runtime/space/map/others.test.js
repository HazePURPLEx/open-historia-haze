// Everybody else on the map: what is dark stays out, and grouping by a grid finds the fleets that lie close together.
import test from "node:test";
import assert from "node:assert/strict";
import { grouped, rgbOf } from "../../../Game/Space/zoom/othersOn.js";
import { fleetsOfOthers, othersAt, starsOfOthers } from "./others.js";

test("a world with nobody else has no owners, stars or fleets to show", () => {
  const world = { spaceOwners: null };
  assert.deepEqual([...othersAt(world, "moon", "2040-01-01")], []); assert.deepEqual([...starsOfOthers(world, "2040-01-01")], []); assert.deepEqual([...fleetsOfOthers(world, "2040-01-01")], []);
});
test("fleets close together are one group, also across the edge of a square", () => {
  const groups = grouped([{ x: 25, y: 25 }, { x: 27, y: 27 }, { x: 200, y: 25 }]);
  assert.deepEqual(groups.map(({ all }) => all.length), [2, 1]);
});
test("a colour is read as hex and as rgb", () => { assert.equal(rgbOf("#ff8000"), "255,128,0"); assert.equal(rgbOf("rgb(1, 2, 3)"), "1,2,3"); });
