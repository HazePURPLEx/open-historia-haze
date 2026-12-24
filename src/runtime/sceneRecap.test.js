/* Open Historia — neutral presentation regression cases; see LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sceneOpeningText, unavailableSceneRecap, SCENE_RECAP_REQUEST } from "./sceneRecap.js";

test("opening card carries actual participants and setting, without inventing an outcome", () => {
  assert.equal(sceneOpeningText({ with: ["Avery", "Jordan"], place: "Library" }), "Meeting with Avery and Jordan — Library. Continue on the scene screen.");
  assert.equal(sceneOpeningText({ with: ["Avery"] }), "Meeting with Avery. Continue on the scene screen.");
});
test("missing recap describes only the stored meeting and honestly says the recap is unavailable", () => {
  assert.equal(unavailableSceneRecap({ with: ["Avery"], place: "Garden", beats: [{}] }), "The meeting with Avery ended after 1 recorded exchange. Setting: Garden. A written recap was unavailable.");
  assert.match(unavailableSceneRecap({ with: ["Avery"], beats: [] }), /0 recorded exchanges/);
  assert.match(unavailableSceneRecap({ with: ["Avery", "Jordan"], beats: [{}, {}] }), /2 recorded exchanges/);
});
test("recap instructions are restricted to non-graphic summary and preserved structured fields", () => {
  assert.match(SCENE_RECAP_REQUEST, /For the Advisor-facing summary only/);
  assert.match(SCENE_RECAP_REQUEST, /non-graphic/);
  assert.match(SCENE_RECAP_REQUEST, /Do not invent reactions, dialogue, events/);
  assert.match(SCENE_RECAP_REQUEST, /other structured fields retain their existing contracts/);
  const game = readFileSync(new URL("../Game/AI/gameplay.js", import.meta.url), "utf8");
  const end = game.slice(game.indexOf("export const endScene"), game.indexOf("// A person's message the turn wrote"));
  assert.equal((end.match(/runJsonTask\("sceneEnd"/g) || []).length, 1);
  assert.match(end, /userMessage: SCENE_RECAP_REQUEST/);
  assert.match(end, /text: \[unavailableSceneRecap\(played\), said/);
  assert.match(end, /prepareHouseholdFiling\(\[night, report\]/);
  assert.ok(end.indexOf("pendingSceneCompletion: completion") < end.indexOf('runJsonTask("sceneEnd"'), "saved before anything is asked for");
  const beat = game.slice(game.indexOf("export const playSceneBeat"), game.indexOf("const editCurrentScene"));
  assert.doesNotMatch(beat, /SCENE_RECAP_REQUEST|unavailableSceneRecap/);
  const advisor = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(advisor, /text: sceneOpeningText\(scene\)/);
});
