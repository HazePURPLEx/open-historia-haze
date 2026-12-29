/*! Open Historia — a time skip's records of the player: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/skipRecords.test.js
//
// gameplay.js is read as text (it does not load under bare node); jumpSegments.js is run.
// What the review of 2026-12-10 found in how a skip files the player's records, and what stands now.

import { askAgain } from "./askAgain.js";
import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

import { mergeSegmentPayloads } from "./jumpSegments.js";

const gameplay = readFileSync(new URL("./gameplay.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const between = (from, to) => {
  const start = gameplay.indexOf(from);
  assert.ok(start >= 0, `${from} is in gameplay.js`);
  const end = gameplay.indexOf(to, start + from.length);
  assert.ok(end > start, `${to} follows ${from}`);
  return gameplay.slice(start, end);
};

test("a retry of the player's failed events files none of the first answer's record lines again", () => {
  const amend = between("if (context.amend) {\n        // Added to the period", "const nextLedgerWorld = advanceLedgerWorld(");
  assert.match(amend, /for \(const key of \["characterUpdates", "scienceUpdates", "lawUpdates"\]\) payload\[key\] = \[\];/);
  // Nor is it asked for them, or told who is at work.
  assert.match(gameplay, /\.\.\.\(context\.amend \? \{ amendRetry: true, playerRecords: \{ character: false, science: false \} \} : \{\}\)/);
  const live = between("const buildJumpLiveState = async", "const PLAYER_GROUP_TASKS");
  assert.match(live, /if \(amendRetry\) blocks\.push\("\[The Player's Records\]/);
  assert.match(live, /if \(keepsCharacter\(world\) && !amendRetry\)/);
  assert.match(live, /if \(\(keepsCircle\(world\) \|\| keepsCharacter\(world\) \|\| personalScreensOn\(\)\) && !amendRetry\)/);
  assert.match(live, /if \(!amendRetry\) \{\n[^}]*const state = skipGovernmentBlock/);
  assert.match(live, /if \(keepsSchedule\(world\) && !amendRetry\)/);
});

test("the merge tells whether every segment answered the record lines at all; an emptied retry still has", () => {
  assert.equal(mergeSegmentPayloads([{ events: [], characterUpdates: "circle update | name: A" }]).recordsAnswered, true);
  assert.equal(mergeSegmentPayloads([{ events: [], characterUpdates: "" }]).recordsAnswered, true);
  assert.equal(mergeSegmentPayloads([{ events: [], characterUpdates: [] }]).recordsAnswered, true);
  assert.equal(mergeSegmentPayloads([{ events: [] }]).recordsAnswered, false, "cut before the field");
  assert.equal(mergeSegmentPayloads([{ events: [], characterUpdates: "x" }, { events: [] }]).recordsAnswered, false);
  assert.equal(mergeSegmentPayloads([]).recordsAnswered, false);
  assert.match(gameplay, /recordsAnswered: merged\.recordsAnswered,/);
});

test("records are settled against the events that happened, quiet marked only from a skip's own answer, over days counted as days", () => {
  const settle = between("const recordEvents = [...freshEvents, ...timelineHiddenEvents];", "// The player's science (runtime/science.js)");
  assert.doesNotMatch(settle, /generatedEvents/);
  assert.match(settle, /settleCircleWork\(worldWithImpacts\.circle, \{ before: circleBefore, lines: recordLines, events: recordEvents,[^\n]*institutionsNamedIn\(worldWithImpacts\.government, recordEvents,/);
  assert.match(settle, /settleGovernment\(worldWithImpacts, \{ lines: recordLines, events: recordEvents,/);
  assert.match(settle, /settleSchedule\(worldWithImpacts,[\s\S]*events: recordEvents,/);
  // Not the strings' order (wrong before AD 1).
  assert.doesNotMatch(settle, /normalizeString\(nextGame\.gameDate\) > normalizeString\(baseGame\.gameDate\)/);
  assert.match(settle, /const advanced = \(diffGameDays\(normalizeString\(baseGame\.gameDate\), normalizeString\(nextGame\.gameDate\)\) \?\? 0\) > 0;/);
  assert.match(settle, /const marksQuiet = advanced && \["jump", "auto"\]\.includes\(result\.mode\)\n\s*&& normalizeString\(result\.generation\?\.source\) !== "fallback" && result\.recordsAnswered === true;/);
  assert.match(settle, /if \(marksQuiet\) \{\n\s*const work = settleCircleWork/);
  // The government's quiet put back as filing alone left it, and its lines filed even when no day passed.
  assert.match(settle, /if \(!marksQuiet && worldWithImpacts\.government !== governmentBefore\)/);
  // (Never for a person who leads no country: runtime/government.js governmentHand.)
  assert.match(settle, /\} else if \(!personalGovernment && recordLines\.length\) \{[\s\S]*applyGovernmentOps\(worldWithImpacts\.government, readGovernmentLines\(recordLines\.join\("\\n"\), \{ tagged: false \}\)/);
});

test("a segment is told its own start and the skip's end; the player's records by his own name", () => {
  assert.match(gameplay, /periodFrom: state\.segmentOrigin,\n[^\n]*\n\s*skipTargetDate: targetDate,/);
  const live = between("const buildJumpLiveState = async", "const PLAYER_GROUP_TASKS");
  assert.match(live, /const from = normalizeString\(variables\?\.periodFrom\) \|\| normalizeString\(variables\?\.date\)/);
  assert.match(live, /skipCharacterBlock\(world\.character, \{ [^}]*player: leaderName,/);
  assert.match(live, /characterUpdatesRule\(leaderName\)/);
  assert.match(gameplay, /characterUpdatesRule\(leaderOf\(world, playerName\) \|\| playerName\)/);
  assert.doesNotMatch(gameplay, /characterUpdatesRule\(playerName\)/);
});

test("the household's letter goes only to a keeper the world has; the history names what wrote it; a shortened answer keeps its record lines", () => {
  assert.match(gameplay, /const keeper = keeperNamed \? Object\.keys\(worldWithImpacts\?\.polityOverrides \?\? \{\}\)\.find\(/);
  assert.match(gameplay, /const recordSource = result\.mode === "interactive" \? "Scene" : reveal === "shown" \? "Intervene" : "Time skip";/);
  assert.match(gameplay, /cutShort, skip: JUMP_TASK_KEYS\.has\(taskKey\)/);
  assert.match(askAgain({ why: "E.", cutShort: true, skip: true }).text, /every required field still given, and every record line \(characterUpdates, scienceUpdates, lawUpdates\) the period needs, and the answer finished\./);
});
