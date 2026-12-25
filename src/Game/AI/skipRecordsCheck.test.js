// Run the tests: node --test src/Game/AI/skipRecordsCheck.test.js
// HazePURPLEx's save, 2026-12-13: nine months of skips told of his Finals, his summer and his money, and wrote none of
// his record lines. A skip that wrote none has its events about him read again by the records' checker.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("a skip keeps how many of his record lines it wrote", () => {
  assert.match(read("./gameplay.js"), /recordLines: normalizeArray\(result\.characterUpdates\)\.length,/);
});

test("one that wrote none, with days passed, has its events about him checked when it finishes", () => {
  const time = read("../GameUI/time.jsx");
    assert.match(time, /lastTurn\.recordEffectsApplied === "boolean" \? lastTurn\.recordEffectsApplied : lastTurn\.recordLines !== 0/);
    assert.match(time, /!\["jump", "auto"\]\.includes\(lastTurn\.mode\)/);
    assert.match(time, /lastTurn\.fromDate === lastTurn\.toDate/);
    assert.match(time, /void checkSkipForRecords\(\{ events: turnEvents,/);
    assert.match(time, /round: lastTurn\.round, ordered:/);
    assert.equal((time.match(/checkRecordsForCommittedSkip\(result\);/g) || []).length, 3);
});

test("the check reads only the events marked about him, behind the records-check switch, and files as the skip's", () => {
  const main = read("./main.jsx");
  const body = main.slice(main.indexOf("export const checkSkipForRecords"), main.indexOf("const fileGroupReplies"));
  assert.match(body, /filter\(\(event\) => event\?\.playerRelated === true\)/);
  assert.match(body, /if \(!about\.length \|\| !autoRecordCheckOn\(\)\) return;/);
  assert.match(body, /proposeRecordsFromMessage\(\{ text, label: `The time skip's events about him, \$\{from\} to \$\{to\}`, onRequest: countAfterSkip\(\) \}\)/);
  assert.match(body, /fileRecordLines\(\{ lines, journalId, source: "Time skip \(checked\)", mayLaunch: false, fromSkip: true, guard: recordCheckGuard\(campaign, basis\.scope\) \}\)/);
  // It waits out a running turn, as the Advisor's check does.
  assert.match(body, /isSimulationBusy\(\)/);
});

test("both automatic record check paths validate at the queued native mutation", () => {
  const main = read("./main.jsx");
  const filing = read("./householdFiling.js");
  assert.equal((main.match(/guard: recordCheckGuard\(campaign, basis\.scope\)/g) || []).length, 2);
  assert.match(main, /recordCheckMatches\(scope, game, world\)/);
  assert.match(filing, /mutateWorldState\(async \(world\) => \{[\s\S]*?if \(guard && !await guard\(world\)\) return null;/);
});

test("record coverage is based on accepted changes rather than the number of proposed lines", () => {
  const game = read("./gameplay.js");
  assert.match(game, /recordEffectsApplied \|\|= Boolean\(filedHoldings.changed\)/);
  assert.match(game, /simulationHistory: \[\{ \.\.\.latestTurn, recordEffectsApplied \}/);
  assert.match(read("./main.jsx"), /skip-record-check:/);
});
test("canned recovery is opt-in for a manual skip without orders", () => {
  const game = read("./gameplay.js");
  assert.match(game, /cannedTurn = false/);
  assert.match(game, /cannedTurn: cannedTurn === true && mode === "jump" && plannedActionCount === 0/);
  assert.match(game, /if \(mode === "auto" \|\| plannedActions.length\) throw/);
});
