import assert from "node:assert/strict"; import { test } from "node:test";
import { PAST_THE_ROOM, PICTURES_AT, PICTURE_OF, pictureFor, wideView } from "./smallScenes.js"; import { SMALL } from "../SceneMaker/js/small/index.js";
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
test("across the top, those the covers would hide are seen from a place of their own, and only there; past the room is a wall, not black", () => {
  const of = (key) => SMALL.find((scene) => scene.key === key);
  for (const key of ["above-him", "above-her", "facing", "tight", "fingers", "wall", "behind"]) { const { view } = of(key), wide = wideView(key, view, 3.4); assert.notDeepEqual(wide, view, key); assert.ok(wide[1] < view[1], key); assert.deepEqual(wideView(key, view, 1), view, key); }
  assert.ok(wideView("above-him", of("above-him").view, 3.4)[2] > 0 && wideView("above-her", of("above-her").view, 3.4)[2] < 0); assert.match(PAST_THE_ROOM, /^#[0-9a-f]{6}$/); assert.notEqual(PAST_THE_ROOM, "#000000");
  assert.equal(of("her-kisses").covers.arms, true);
});
test("standing, both heads are in the wide picture, whoever is the taller, and nothing else is moved by it", () => {
  const { view } = SMALL.find((scene) => scene.key === "hug"), half = Math.tan(Math.PI / 12);
  for (const heads of [[1.6, 1.52], [1.82, 1.42], [1.49, 1.55]]) { const [on, far] = wideView("hug", view, 6, heads); assert.ok(on[1] + far * half >= Math.max(...heads) + .25); assert.ok(on[1] - far * half <= Math.min(...heads) - .1); assert.ok(far >= wideView("hug", view, 6)[1]); }
  assert.deepEqual(wideView("sofa", view, 6, [1.8, 1.4]), wideView("sofa", view, 6)); assert.deepEqual(wideView("hug", view, 6, [NaN, 1.4]), wideView("hug", view, 6));
});
test("a night that ended before the bed doesn't end on one", () => {
  for (const reached of ["mood", "close"]) { const key = pictureFor({ step: "end", reached, beats: 2 }); assert.equal(SMALL.find((scene) => scene.key === key).place, "living", key); }
  assert.ok(PICTURES_AT.end.includes(pictureFor({ step: "end", reached: "after", beats: 7 }))); assert.ok(PICTURES_AT.end.includes(pictureFor({ step: "end", beats: 7 })));
});
