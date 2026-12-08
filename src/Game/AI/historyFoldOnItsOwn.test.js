/*! Open Historia — the history fold asked on its own after a time skip © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fork: a fold carried by the skip grew every skip it waited and pushed the answer past the model's output limit (a
// log of 2026-12-08: 15,000 to 53,000 characters on the skip's request, an answer cut off and asked again). It is
// asked after the skip instead, in a background request of its own.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("./gameplay.js", import.meta.url), "utf8");
const body = (name) => {
  const start = source.search(new RegExp(`(?:const|function) ${name}\\b`));
  assert.ok(start >= 0, `${name} exists`);
  const next = source.slice(start + 1).search(/\n(?:export )?(?:const|async function|function) [A-Za-z]/);
  return source.slice(start, next < 0 ? undefined : start + 1 + next);
};

test("a skip leaves a due fold to the request after it, where one can be made", () => {
  const prepare = body("prepareFoldedSkip");
  assert.match(prepare, /if \(history && historyFoldsOnItsOwn\(\)\) \{[\s\S]*?history = null;/);
  const allowed = body("historyFoldsOnItsOwn");
  assert.match(allowed, /\|\| inSharedGame\(\) \|\|/, "never for a shared game's guest");
  assert.match(allowed, /day\.noLimit \|\| day\.left > 0/, "any request the day still allows");
  assert.doesNotMatch(allowed, /backgroundAiAllowance/, "not stopped by the 30 background requests a day");
});

test("the fold after the skip is one ordinary request, written like a carried fold", () => {
  const fold = body("foldHistoryAfterSkip");
  assert.match(fold, /await waitForSimulationIdle\(\{ signal \}\);/);
  assert.match(fold, /planHistoryConsolidation\(bundle\)/, "planned on the world the skip wrote");
  assert.match(fold, /runJsonTask\("eventConsolidator", \{/);
  assert.doesNotMatch(fold, /BACKGROUND_REQUEST/);
  assert.match(fold, /judgeSkipHistoryAnswer\(payload,/, "judged as a carried fold's answer is");
  assert.match(fold, /deferredConsolidationStillDue\(pass,/, "never folds the same events twice");
  assert.match(fold, /applySkipHistoryFold\(\{ \.\.\.bundle, world: latestWorld \}, \{\s*due: true,/);
  assert.equal((source.match(/runJsonTask\("eventConsolidator"/g) || []).length, 1, "the only consolidator request");
});

test("it is started after every written skip, never awaited", () => {
  const after = body("afterJumpWritten");
  assert.match(after, /void foldHistoryAfterSkip\(\)\.catch\(/);
});
