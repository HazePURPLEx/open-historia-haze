import test from "node:test";
import assert from "node:assert/strict";
import { normalizeBests, withScene } from "./sexRecords.js";
import { withSceneLeft } from "./sceneHer.js";
import { normalizeHousehold } from "./household.js";

const scene = (women, beats, place = "The roof") => ({ with: women, place, started: "2016-03-01", beats });
test("the most of everything in one night, counted from the beats, and the places it happened", () => {
  const one = withScene({}, scene(["Daisy Holt"], [{ acts: ["Doggy"], came: ["Daisy Holt"] }, { acts: ["doggy", "Cowgirl"], came: ["Daisy Holt", "Him"], asked: "Hold back (pace: slow)" }]));
  assert.deepEqual(one.beaten, [], "a first night sets them");
  assert.deepEqual([one.bests.records.hers.count, one.bests.records.his.count, one.bests.records.positions.count, one.bests.records.held.count, one.bests.records.women], [2, 1, 2, 1, undefined]);
  const two = withScene(one.bests, scene(["Daisy Holt", "Ida Lane"], [{ acts: ["Stacked"], came: ["Ida Lane", "Him"] }, { acts: ["Stacked"], came: ["Ida Lane", "Him"] }], "the roof"));
  assert.deepEqual(two.beaten, ["Most times he finished: 2", "Most women at once: 2"]);
  assert.deepEqual(two.bests.places.map(({ place, count, first }) => [place, count, first]), [["The roof", 2, "Daisy Holt"]]);
  assert.equal(two.bests.records.hers.with, "Daisy Holt", "a tie beats nothing");
  assert.deepEqual(normalizeBests(two.bests), two.bests);
  const left = withSceneLeft({ household: normalizeHousehold({}) }, scene(["Daisy Holt"], [{ acts: ["Doggy"], came: ["Him"] }]), [], { happened: true });
  assert.equal(left.household.bests.places[0].place, "The roof");
});
