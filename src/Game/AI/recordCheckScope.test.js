import test from "node:test";
import assert from "node:assert/strict";
import { recordCheckScope, recordCheckMatches } from "./recordCheckScope.js";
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
