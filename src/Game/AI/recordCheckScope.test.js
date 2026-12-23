import test from "node:test";
import assert from "node:assert/strict";
import { recordCheckScope, recordCheckMatches, timeOnlyWentOn } from "./recordCheckScope.js";
const game = { country: "City", round: 3, gameDate: "2032-01-03" };
const world = { simulationHistory: [{ round: 3, fromDate: "2032-01-02", toDate: "2032-01-03", mode: "jump", eventIds: ["e3"] }] };
test("a check remains eligible after an unrelated world edit or a JSON reload", () => {
  const scope = recordCheckScope(game, world);
  assert.equal(recordCheckMatches(scope, JSON.parse(JSON.stringify(game)), { ...world, unrelated: true }), true);
});
test("a check cannot file after advancing, undoing, changing actor or replacing the latest turn", () => {
  const scope = recordCheckScope(game, world);
  for (const changed of [{ round: 4 }, { round: 2 }, { gameDate: "2032-01-04" }, { country: "Other" }]) {
    assert.equal(recordCheckMatches(scope, { ...game, ...changed }, world), false);
  }
  assert.equal(recordCheckMatches(scope, game, { simulationHistory: [{ ...world.simulationHistory[0], eventIds: ["replacement"] }] }), false);
  assert.equal(recordCheckMatches(scope, game, {}), false);
});

test("time that only went on is told from an undo, a turn done again and another man", () => {
  const scope = recordCheckScope(game, world), later = { ...game, round: 4, gameDate: "2032-02-03" };
  const next = { round: 4, fromDate: "2032-01-03", toDate: "2032-02-03", mode: "jump", eventIds: ["e4"] };
  const on = { simulationHistory: [next, ...world.simulationHistory] };
  assert.equal(timeOnlyWentOn(scope, later, on), true);
  assert.equal(timeOnlyWentOn(scope, { ...later, round: 5 }, { simulationHistory: [{ ...next, round: 5 }, ...on.simulationHistory] }), true, "or two turns");
  assert.equal(timeOnlyWentOn(scope, game, world), false, "nothing went on");
  assert.equal(timeOnlyWentOn(scope, later, { simulationHistory: [next] }), false, "the turn he asked in was taken back");
  assert.equal(timeOnlyWentOn(scope, later, { ...on, recordChanges: [{ id: "x", undone: true, undoneAt: "now" }] }), false);
  assert.equal(timeOnlyWentOn(scope, { ...later, country: "Other" }, on), false);
  assert.equal(timeOnlyWentOn(recordCheckScope({ ...game, round: 1 }, {}), { ...game, round: 2 }, { simulationHistory: [{ round: 2, fromDate: "2032-01-03" }] }), true, "asked before the first skip of all");
});
