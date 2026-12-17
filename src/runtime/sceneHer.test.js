import test from "node:test";
import assert from "node:assert/strict";
import { withSceneLeft } from "./sceneHer.js";
import { normalizeHousehold } from "./household.js";

test("her word on his size is kept only after a night that went that far", () => {
  const scene = { with: ["Daisy Holt"], started: "2016-01-01", beats: [] };
  const size = (happened) => withSceneLeft({ household: normalizeHousehold({}) }, scene, [{ name: "Daisy Holt", size: "loves" }], { happened }).household.profiles?.[0]?.size || "";
  assert.equal(size(false), "");
  assert.equal(size(true), "loves");
});
