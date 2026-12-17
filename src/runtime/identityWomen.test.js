import test from "node:test";
import assert from "node:assert/strict";
import { knownAsText, knownToHerAs, toldHer, withNightAs } from "./identityWomen.js";
import { normalizeCharacter } from "./character.js";
import { withSceneLeft } from "./sceneHer.js";
import { normalizeHousehold } from "./household.js";

const sheet = (extra = {}) => normalizeCharacter({ identities: [{ id: "i1", name: "Daniel Crane", cover: "a sports agent from Leeds", look: "Glasses, navy suit", ...extra }], wearing: "i1" });

test("a night as one of his identities is that man's, and she goes on knowing him as him until she is told", () => {
  const scene = { with: ["Daisy Holt"], started: "2016-03-01", beats: [] };
  const left = withSceneLeft({ character: sheet(), household: normalizeHousehold({}) }, scene, [], { happened: true });
  const again = normalizeCharacter(withNightAs(left.character, ["daisy holt"], "2016-03-08"));
  assert.deepEqual(again.identities[0].women, [{ name: "daisy holt", date: "2016-03-01", nights: 2 }]);
  const himself = normalizeCharacter({ ...left.character, wearing: "" });
  assert.equal(knownToHerAs(himself, "Daisy Holt").name, "Daniel Crane");
  assert.match(knownAsText(himself, "Daisy Holt"), /knows him only as Daniel Crane \(a sports agent from Leeds\).*no idea there is another/);
  assert.equal(knownAsText(himself, "Ida Lane"), "");
  const told = normalizeCharacter({ ...himself, identities: [{ ...himself.identities[0], knownBy: "JAX, Daisy Holt" }] });
  assert.ok(toldHer(told.identities[0], "Daisy Holt") && !toldHer(told.identities[0], "Daisy"));
  assert.equal(knownAsText(told, "Daisy Holt"), "");
  assert.match(knownAsText(sheet(), "Ida Lane", { known: true }), /She has known him as himself/);
  assert.equal(withNightAs(himself, ["Ida Lane"], "2016-03-01"), himself, "as himself, nobody else's night");
});
