/*! Open Historia — his own moves on the scene screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/sceneMoves.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { madeFor, moveFor, movesFrom, othersFor, saidFor, shownWith, showsThem } from "./sceneMoves.js";

const pose = { time: 1, hold: 0, him: {}, her: {}, links: [] };
const kept = [{ id: "s1", name: "Evening", what: JSON.stringify({ v: 1, name: "Evening", place: "living", people: { him: { shape: { height: 1.9 } }, her: {} }, moves: [
  { name: "Slow dance", words: ["dance", "dance with her"], what: "They dance close by the window, hardly moving.", poses: [pose] }, { name: "Stop", words: ["stop", "slow down", "wait"], what: "", poses: [pose] }] }) }, { id: "bad", what: "{" }, null];
const moves = movesFrom(kept);

test("every move he has kept is there, and a broken one is passed over", () => {
  assert.deepEqual(moves.map((move) => [move.id, move.name]), [["s1:0", "Slow dance"], ["s1:1", "Stop"]]); assert.deepEqual(movesFrom(null), []);
});
test("one answers to its words typed exactly, never to part of a sentence", () => {
  for (const typed of ["dance", "  Dance ", "DANCE WITH HER."]) assert.equal(moveFor(typed, moves)?.name, "Slow dance");
  for (const typed of ["I ask her to dance", "dancing", "", null]) assert.equal(moveFor(typed, moves), null);
});
test("the screen's own words come first, whatever he has made", () => {
  for (const typed of ["Stop", "slow down", "Pause"]) assert.equal(moveFor(typed, moves), null);
  assert.equal(moveFor("wait", moves)?.name, "Stop");
});
test("the story is told its name and his line, and no more than that", () => {
  assert.equal(saidFor(moves[0]), "Slow dance: They dance close by the window, hardly moving."); assert.equal(saidFor(moves[1]), "Stop"); assert.ok(saidFor({ name: "x", what: "y".repeat(900) }).length <= 240);
});
test("the two of them are shown while the night is talked, danced and held, and afterwards", () => {
  assert.deepEqual(["mood", "close", "together", "peak", "after"].map(showsThem), [true, true, false, false, true]);
});
test("somebody he made for one of his people is who is shown, by the exact name", () => {
  const people = [{ what: JSON.stringify({ who: "her", npc: "Maya Osei", shape: { height: 1.6 }, look: { hair: "bob" } }) }];
  assert.equal(madeFor(people, "maya  osei", "her").look.hair, "bob"); assert.equal(madeFor(people, "Maya", "her"), null); assert.equal(madeFor(people, "Maya Osei", "him"), null); assert.equal(madeFor(people, "", "her"), null);
  const shown = shownWith(moves[0], { her: madeFor(people, "Maya Osei", "her") }); assert.equal(shown.people.her.look.hair, "bob"); assert.equal(shown.people.him.shape.height, 1.9); assert.equal(shown.place, "living");
});
test("every other woman of the scene is shown too, each with a look of her own", () => {
  const people = [{ what: JSON.stringify({ who: "her", npc: "Maya Osei", look: { hair: "bob" } }) }], others = othersFor(people, ["Ana", "Maya Osei", "Li"]); assert.equal(others.length, 3); assert.equal(others[1].look.hair, "bob"); assert.notDeepEqual(others[0].look, others[2].look);
  assert.equal(shownWith(moves[0], { others }).others.length, 3); assert.deepEqual(shownWith(moves[0]).others, []); assert.deepEqual(othersFor(null, null), []);
});
