/*! Open Historia — what a scene comes to, counted as it is told: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/sceneCounted.test.js
// The scene's half of fix/night-counts (24 December 2026, 04:37), which was never joined. Invented people only.
import test from "node:test";
import assert from "node:assert/strict";
import { PLAY_THE_REST, hisFinishes, newScene, tookPart, withRestPlayed, withSceneBeat } from "./scene.js";
import { tallyOf } from "./sexRecords.js";

const ADA = "Ada Example", BEA = "Bea Example", CAT = "Cat Example";
const sceneOf = (names, beats) => beats.reduce((scene, beat) => withSceneBeat(scene, { text: "…", ...beat }), { ...newScene({ with: names, date: "2016-02-07", place: "His flat" }), id: "s1" });

test("one who only watched is none of the most women at once", () => {
  const scene = sceneOf([ADA, BEA, CAT], [{}, { acts: ["Bed"], came: ["Him"], women: [{ name: ADA }, { name: BEA }, { name: CAT, part: "watching" }] }]);
  assert.deepEqual(tallyOf(scene, { took: scene.with.filter((name) => tookPart(scene, name)) }).women, { count: 2, with: `${ADA} and ${BEA}` });
});

test("the rest of the night, played out, is counted as it is told", () => {
  const { scene, how } = withRestPlayed(sceneOf([ADA, BEA], [{}, { acts: ["Kiss"] }, { acts: ["Bed"], came: [ADA] }]), {});
  assert.deepEqual(scene.beats.at(-1).came, [ADA, "Him", BEA]); assert.match(how, /He finishes once, and so does Bea Example\.$/); assert.equal(hisFinishes(scene), 1);
  // Nothing is made up where nothing was under way, he had just finished, or she had stopped.
  for (const beats of [[{}], [{}, { acts: ["Bed"], came: ["Him"] }], [{}, { acts: ["Bed"] }, { turn: { response: "stops" } }]]) { const was = sceneOf([ADA], beats), now = withRestPlayed(was, {}); assert.deepEqual(now.scene.beats, was.beats); assert.equal(now.how, PLAY_THE_REST); }
});
