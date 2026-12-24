import assert from "node:assert/strict"; import { test } from "node:test";
import { PICTURES_AT, PICTURE_OF, pictureFor } from "./smallScenes.js"; import { SMALL } from "../SceneMaker/js/small/index.js";
const practices = [{ name: "Missionary" }, { name: "Spooning" }, { name: "Something of his own" }, { name: "Inside her", finish: true }];
test("every picture named here is made", () => { const made = new Set(SMALL.map((scene) => scene.key)); for (const key of [...Object.values(PICTURE_OF), ...Object.values(PICTURES_AT).flat()]) assert.ok(made.has(key), key); });
test("a position's own picture, and it stays while he does other things", () => {
  assert.equal(pictureFor({ step: "together", asked: ["Missionary"], practices, beats: 3 }), "above-him");
  assert.equal(pictureFor({ step: "together", asked: ["Missionary", "Spooning", "Hold back"], practices, beats: 4 }), "behind");
  assert.equal(pictureFor({ step: "mood", asked: ["Put some music on"], practices, beats: 1 }), "sofa");
});
test("only the exact name counts, and one of his own always gets the same picture", () => {
  assert.equal(pictureFor({ step: "close", asked: ["I ask her about missionary work"], practices, beats: 1 }), "first-kiss");
  const one = pictureFor({ step: "together", asked: ["Something of his own"], practices, beats: 2 }); assert.equal(pictureFor({ step: "together", asked: ["Something of his own"], practices, beats: 9 }), one);
});
test("the end of the night has its own", () => { assert.ok(PICTURES_AT.after.includes(pictureFor({ step: "after", asked: ["Missionary"], practices, beats: 7 }))); assert.ok(pictureFor()); });
