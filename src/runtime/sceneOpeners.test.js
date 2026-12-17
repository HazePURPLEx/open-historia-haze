import test from "node:test";
import assert from "node:assert/strict";
import { OPENERS, giftsTonight, openerText } from "./sceneOpeners.js";
import { beatFromAnswer, newScene, withSceneBeat } from "./scene.js";
import { normalizeHousehold } from "./household.js";

test("how it begins is kept with the scene, told at its start and then left alone", () => {
  let scene = newScene({ with: ["Daisy Holt"], date: "2016-03-01", opener: "shower" });
  assert.match(openerText(scene), /steps into the shower/);
  for (let n = 0; n < 2; n += 1) scene = withSceneBeat(scene, beatFromAnswer(scene, { text: "x", choices: [] }));
  assert.equal(scene.opener, "shower");
  assert.equal(openerText(scene), "");
  assert.equal(newScene({ with: ["Daisy Holt"], opener: "nonsense" }).opener, undefined);
  assert.equal(new Set(OPENERS.map((opener) => opener.id)).size, OPENERS.length);
});
test("what he has given her is at hand, the latest first and each once", () => {
  const home = normalizeHousehold({ profiles: [{ name: "Daisy Holt", gifts: [{ item: "Silk robe", date: "2016-01-01" }, { item: "Necklace", date: "2016-02-01" }, { item: "Silk robe", date: "2016-02-02" }] }] });
  assert.deepEqual(giftsTonight(home, "daisy holt").map((gift) => gift.item), ["Silk robe", "Necklace"]);
  assert.match(giftsTonight(home, "Daisy Holt")[0].move, /Silk robe he gave Daisy Holt/);
  assert.deepEqual(giftsTonight(home, "Ida"), []);
});
