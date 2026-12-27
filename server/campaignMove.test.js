/*! Open Historia: a game's records under the id it has here (tests) © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { movedCampaign } from "./campaignMove.js";
import { restorePointProblem } from "../src/runtime/turnCommit.js";

const card = (id) => `${JSON.stringify([id, "first", 1])}${JSON.stringify([id, "second", 1])}`;
const world = (id) => ({
  domesticPolitics: { campaignId: id, countries: [{ polity: "Testland" }] },
  nativeEvents: { campaignId: id, seed: "life:native", resolvedIds: [card(id)], pending: [{ occurrenceId: card(id), campaignId: id }] },
});

test("every record that named the old id names the new one, and nothing else is touched", () => {
  const was = { ...world("life"), diary: ["life", `He said ["life", twice.`], other: { campaignId: "another" }, name: "life" };
  const now = movedCampaign(was, "life", "life-2");
  assert.deepEqual(now, { ...was, ...world("life-2") });
  assert.equal(now.diary, was.diary, "what holds no record is the same object, not a copy");
  assert.deepEqual(was.domesticPolitics.campaignId, "life", "the game it came from is left as it was");
});

test("a game that keeps its id, or whose old id nobody said, is handed back as it is", () => {
  const was = world("life");
  for (const [from, to] of [["life", "life"], ["", "life-2"], [undefined, "life-2"]]) assert.equal(movedCampaign(was, from, to), was);
});

test("Undo takes a restore point that came with its game, and still refuses another game's", () => {
  const point = (campaignId) => ({ id: "snap-6", round: 6, campaignId, state: { game: { round: 6 } } });
  const said = (point) => restorePointProblem([point], { round: 7, campaignId: "life-2" });
  assert.equal(said(point("life")), "The last turn has no restore point.");
  assert.equal(said(movedCampaign(point("life"), "life", "life-2")), "");
  assert.notEqual(said(movedCampaign(point("another"), "life", "life-2")), "");
});
