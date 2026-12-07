import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FOLDED_SKIP_SCHEMA_BUDGET, fitSkipRiders } from "./foldedSkip.js";
import { prepareJumpAnswer } from "./jumpAnswerPipeline.js";
import { validateGameplayPayload } from "./gameplaySchemas.js";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");

// HazePURPLEx's logs and saves, 2026-12-07: a scenario whose stat sheet made the skip's function 43,032 characters had
// the Projects board and the history fold left out of every skip, under a ceiling only Gemini has, on a list with no
// Gemini. 24 saves up to round 69: no history, and no project a skip opened.
test("the board and the history fold go with every skip that cannot reach Gemini, whatever the function weighs", () => {
  const sizeOf = (riders) => 40000 + (riders.board ? 2000 : 0) + (riders.history ? 1500 : 0);
  const wanted = { board: true, agentReports: false, history: true };
  const gemini = fitSkipRiders({ wanted, historyDue: true, boardShown: true, sizeOf, ceiling: FOLDED_SKIP_SCHEMA_BUDGET });
  assert.deepEqual(gemini.leftOut.sort(), ["board", "history"], "under Gemini's ceiling both go");
  const other = fitSkipRiders({ wanted, historyDue: true, boardShown: true, sizeOf, ceiling: Infinity });
  assert.deepEqual(other.leftOut, []);
  assert.deepEqual(other.riders, { board: true, agentReports: false, history: true });

  const main = read("./main.jsx");
  assert.match(main, /export const taskMayReachGemini = \(taskKey\) => \{/);
  assert.match(main, /entries\.some\(\(entry\) => entry\?\.provider === "gemini"\)/);
  const gameplay = read("./gameplay.js");
  assert.match(gameplay, /gemini: null,\n {2}who: "",\n\};/);
  assert.match(gameplay, /const foldedSkipCeiling = geminiCeiling \|\| foldedSkipCeilings\.has\(spending\.who\) \? foldedSkipCeilingFor\(spending\.who\) : Infinity;/);
});

test("an event's concerns and places written inside its impacts are moved onto it", () => {
  const answer = { stopDate: "2016-01-15", summary: "A week.", events: [
    { date: "2016-01-09", title: "The Books Opened", description: "D", concerns: ["New Republica"],
      impacts: { concerns: ["Gran Latina", "New Republica"], places: ["city: Los Angeles, country: New Republica"] } },
  ] };
  const { payload, moved } = prepareJumpAnswer("jumpForward", answer);
  assert.deepEqual(payload.events[0].concerns, ["New Republica", "Gran Latina"]);
  assert.deepEqual(payload.events[0].places, ["city: Los Angeles, country: New Republica"]);
  assert.equal("concerns" in payload.events[0].impacts, false);
  assert.equal("places" in payload.events[0].impacts, false);
  assert.deepEqual(moved.filter((entry) => entry.field.startsWith("impacts.")).map((entry) => entry.to), ["concerns", "places"]);
  assert.deepEqual(validateGameplayPayload("jumpForward", payload), { valid: true, error: "" });
});

test("a place written as the game keeps a found one is read by its kind and name", () => {
  const answer = { stopDate: "2016-03-15", summary: "A week.", events: [
    { date: "2016-03-09", title: "The Citadel", description: "D", impacts: {},
      places: [{ kind: "structure", name: "Republic Defence Citadel", lng: -118.19461, lat: 34.56831 }, { kind: "city", name: "New Sao Paulo", country: "Gran Latina", lng: -96.9, lat: 29.9 }, "region: Dallas"] },
  ] };
  const { payload } = prepareJumpAnswer("jumpForward", answer);
  assert.deepEqual(payload.events[0].places, ["structure: Republic Defence Citadel", "city: New Sao Paulo, country: Gran Latina", "region: Dallas"]);
  assert.deepEqual(validateGameplayPayload("jumpForward", payload), { valid: true, error: "" });
});
