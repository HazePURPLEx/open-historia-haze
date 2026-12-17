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
  assert.match(time, /if \(lastTurn && lastTurn\.recordLines === 0 && lastTurn\.mode !== "interactive" && lastTurn\.fromDate && lastTurn\.fromDate !== lastTurn\.toDate\) \{\n\s+void checkSkipForRecords\(\{ events: turnEvents,/);
});

test("the check reads only the events marked about him, behind the records-check switch, and files as the skip's", () => {
  const main = read("./main.jsx");
  const body = main.slice(main.indexOf("export const checkSkipForRecords"), main.indexOf("const fileGroupReplies"));
  assert.match(body, /filter\(\(event\) => event\?\.playerRelated === true\)/);
  assert.match(body, /if \(!about\.length \|\| !autoRecordCheckOn\(\)\) return;/);
  assert.match(body, /proposeRecordsFromMessage\(\{ text, label: `The time skip's events about him, \$\{from\} to \$\{to\}` \}\)/);
  assert.match(body, /fileRecordLines\(\{ lines, source: "Time skip \(checked\)", mayLaunch: false, fromSkip: true \}\)/);
  // It waits out a running turn, as the Advisor's check does.
  assert.match(body, /isSimulationBusy\(\)/);
});
