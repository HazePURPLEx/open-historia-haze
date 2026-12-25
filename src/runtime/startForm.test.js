/*! Open Historia — a scenario's start form: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/startForm.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { formIssues, normalizeStartForm, startFormMessage, startFormProblems, startFormSent } from "./startForm.js";

const FORM = normalizeStartForm({
  title: "A new life",
  fields: [
    { id: "born", label: "Date of birth", kind: "date", latest: "1998-01-01" },
    { id: "place", label: "City and country" },
    { id: "ring", label: "The ring", kind: "choice", options: [{ value: "B1", label: "B1. Dormant" }, { value: "B2", label: "B2. Half-wake" }] },
    { id: "else", label: "Anything else", required: false },
    { label: "" },
    { label: "No options", kind: "choice", options: [] },
  ],
});

test("a form keeps its fields, drops the empty ones, and none without fields is no form", () => {
  assert.deepEqual(FORM.fields.map((field) => field.id), ["born", "place", "ring", "else"]);
  assert.equal(FORM.heading, "[NEW LIFE]");
  assert.equal(normalizeStartForm({ fields: [] }), null);
  assert.equal(normalizeStartForm(null), null);
});

test("answers are checked: required, a latest date, a choice among its options", () => {
  assert.deepEqual(startFormProblems(FORM, {}), { born: "Required", place: "Required", ring: "Required" });
  assert.equal(startFormProblems(FORM, { born: "2001-05-01", place: "Leeds", ring: "B1" }).born, "On or before 01/01/1998");
  assert.equal(startFormProblems(FORM, { born: "1994-03-05", place: "Leeds", ring: "B9" }).ring, "Choose one");
  assert.deepEqual(startFormProblems(FORM, { born: "1998-01-01", place: "Leeds", ring: "B2" }), {});
});

test("the message opens with the heading, a line per answer, and marks the form as sent", () => {
  const text = startFormMessage(FORM, { born: "1994-03-05", place: "Leeds, UK", ring: "B2" });
  assert.equal(text, "[NEW LIFE]\nDate of birth: 05/03/1994\nCity and country: Leeds, UK\nThe ring: B2. Half-wake");
  assert.equal(startFormSent(FORM, [{ role: "advisor", text }]), false);
  assert.equal(startFormSent(FORM, [{ role: "user", text }]), true);
});

test("the world keeps a scenario's form, and the Advisor's panel shows it until it is sent", () => {
  for (const file of ["../../server/libraryStore.js", "./web/storeConstants.js"]) assert.match(readFileSync(new URL(file, import.meta.url), "utf8"), /"startForm",/);
  const panel = readFileSync(new URL("../Game/GameUI/advisor.jsx", import.meta.url), "utf8");
  assert.match(panel, /!startFormSent\(startForm, messages\)/);
  assert.match(panel, /fileRecordLines\(\{ lines \}\)[\s\S]*runTurn\(`\$\{text\}\$\{startFormFiledNote\(filed\)\}`, \{ requestMode: "chat" \}\)/);
});

test("the Advisor's record lines wait for a running turn or pre-game history before they are filed", () => {
  const main = readFileSync(new URL("../Game/AI/main.jsx", import.meta.url), "utf8");
  const ordinary = main.slice(main.indexOf("const fileOrdinary = async (written) => {"), main.indexOf('return written;', main.indexOf("const fileOrdinary = async (written) => {")));
  assert.match(ordinary, /if \(records\) await idleForFiling\(\);\n\s*assertConversation\(\);[\s\S]*if \(!mayFileReply\(filingCampaign, written, "Advisor"\)\) $/);
  assert.match(main, /\(\?:HOUSEHOLD\|CHARACTER\|LEDGER\|SCIENCE\|SCHEDULE\|CIRCLE\|VENTURES\?\|DEALS\?\|DECISIONS\?\|PRESS\|INVESTORS\?\|GOVERNMENT\|HOME\|STATS\?\|YOU/);
});

test("a form's own record lines are filled from the answers and filed by the game", async () => {
  const { normalizeStartForm, startFormLines, startFormFiledNote } = await import("./startForm.js");
  const form = normalizeStartForm({ fields: [
    { id: "city", label: "City", lines: ["[HOME] {city} | where he starts"] },
    { id: "money", label: "Money", kind: "choice", options: [
      { value: "M2", label: "Comfortable", lines: ["[STATS] fortune | 250000 | starting money", "[CHARACTER] item add | name: Flat | category: Properties | location: {city} | value: 0 | upkeep: 12000", "not a record line"] },
      { value: "M5", label: "My own amount", lines: ["[STATS] fortune | {amount} | starting money"] },
    ] },
    { id: "amount", label: "Amount", required: false },
  ] });
  assert.deepEqual(startFormLines(form, { city: "Leeds", money: "M2" }), [
    "[HOME] Leeds | where he starts",
    "[STATS] fortune | 250000 | starting money",
    "[CHARACTER] item add | name: Flat | category: Properties | location: Leeds | value: 0 | upkeep: 12000",
  ]);
  // A line whose answer is empty is left out.
  assert.deepEqual(startFormLines(form, { city: "Leeds", money: "M5" }), ["[HOME] Leeds | where he starts"]);
  assert.deepEqual(startFormLines(form, { city: "Leeds", money: "M5", amount: "3m" }).slice(1), ["[STATS] fortune | 3m | starting money"]);
  assert.match(startFormFiledNote(["[HOME] Leeds"]), /Already filed by the game/);
  assert.equal(startFormFiledNote([]), "");
});

// "i want the player to be able to edit the whole form before the game to be able to preset stuff" (HazePURPLEx,
// 2026-12-12): his stats preset first, and what a draft needs before it can be kept.
test("a form's preset stats are filed first, and a draft's problems are said plainly", async () => {
  const { normalizeStartForm, startFormLines, formIssues, fieldIdOf } = await import("./startForm.js");
  const form = normalizeStartForm({
    fields: [{ id: "money", label: "Money", kind: "choice", options: [{ value: "M1", label: "Modest", lines: ["[STATS] fortune | 5000 | starting money"] }] }],
    presets: [{ stat: "fortune", value: "250000" }, { stat: "fitness", value: "60" }, { stat: "charm", value: "" }, { stat: "bad", value: "1 | 2" }],
  });
  assert.deepEqual(form.presets, [{ stat: "fortune", value: "250000" }, { stat: "fitness", value: "60" }, { stat: "bad", value: "1 / 2" }]);
  assert.deepEqual(startFormLines(form, { money: "M1" }).slice(0, 3), [
    "[STATS] fortune | 250000 | set before the start",
    "[STATS] fitness | 60 | set before the start",
    "[STATS] bad | 1 / 2 | set before the start",
  ]);
  assert.equal(startFormLines(form, { money: "M1" }).at(-1), "[STATS] fortune | 5000 | starting money", "the money answer's after: Fortune is set once, by the preset");
  assert.equal(fieldIdOf("His home city!"), "his-home-city");
  assert.deepEqual(formIssues({ fields: [] }), ["The form needs at least one question."]);
  assert.deepEqual(formIssues({ fields: [
    { label: "", kind: "text" },
    { id: "a", label: "Money", kind: "choice", options: [{ value: "x", label: "One", lines: ["fortune 5"] }, { value: "x", label: "Two" }] },
    { id: "a", label: "Pick", kind: "choice", options: [] },
  ] }), [
    "Question 1 has no wording.",
    "An option of \"Money\" has a record line that does not start with a tag such as [STATS].",
    "\"Money\" has two options with the same id (x).",
    "\"Pick\" has the same id as \"Money\" (a).",
    "\"Pick\" is a choice with no options.",
  ]);
});

test("a form presets every stat of his but the ones his Household counts", async () => {
  const { presetStatsOf } = await import("./startForm.js");
  const world = {
    household: { settings: { bridesStat: "wives", childrenStat: "children", partnersStat: "partners" } },
    person: { stats: [{ key: "fortune", label: "Fortune" }, { key: "partners", label: "Partners" }, { key: "Wives", label: "Wives" }, { key: "children" }, { key: "fitness", label: "Fitness" }] },
  };
  assert.deepEqual(presetStatsOf(world).map((stat) => stat.key), ["fortune", "fitness"]);
  assert.deepEqual(presetStatsOf({}), []);
});

// "I want the name to be based on what the player choses pregame" (HazePURPLEx, 2026-12-13).
test("the form takes the name chosen on the start screen: {player}, {firstname} and {surname}", async () => {
  const { normalizeStartForm, startFormLines, startFormMessage, withPlayerName } = await import("./startForm.js");
  const form = normalizeStartForm({
    intro: "His start is set: {player}, at Balliol.",
    fields: [{ id: "start", label: "His start", kind: "choice", required: true, options: [{ value: "oxford", label: "{player}, 18", lines: ["[CIRCLE] add | name: Martin {surname} | title: His father", "[CHARACTER] item add | name: {firstname}'s bike | category: Vehicles"] }] }, { id: "life", label: "Anything else" }],
  });
  const named = withPlayerName(form, "Alex Carter");
  assert.equal(named.intro, "His start is set: Alex Carter, at Balliol.");
  assert.equal(named.fields[0].options[0].label, "Alex Carter, 18");
  assert.deepEqual(startFormLines(named, { start: "oxford" }), ["[CIRCLE] add | name: Martin Carter | title: His father", "[CHARACTER] item add | name: Alex's bike | category: Vehicles"]);
  assert.match(startFormMessage(named, { start: "oxford" }), /His start: Alex Carter, 18/);
  // One word is both; no name yet leaves the form as it is; answers in braces still work.
  assert.equal(withPlayerName(form, "Zed").fields[0].options[0].lines[0], "[CIRCLE] add | name: Martin Zed | title: His father");
  assert.equal(withPlayerName(form, ""), form);
});

test("an option keeps up to 24 record lines, and the check says so past that", () => {
  const lines = Array.from({ length: 13 }, (_, at) => `[HOUSEHOLD] chronicle add | date: 2016-01-${String(at + 1).padStart(2, "0")} | text: Day ${at + 1}`);
  const form = { fields: [{ id: "start", label: "His start", kind: "choice", options: [{ value: "a", label: "A", lines }] }] };
  assert.equal(normalizeStartForm(form).fields[0].options[0].lines.length, 13);
  assert.deepEqual(formIssues(form), []);
  const long = { fields: [{ id: "start", label: "His start", kind: "choice", options: [{ value: "a", label: "A", lines: [...lines, ...lines] }] }] };
  assert.ok(formIssues(long).some((issue) => /more than 24 record lines/.test(issue)));
});

test("the sent form reads as his answers: what the game filed from it is for the Advisor alone", async () => {
  const { startFormFiledNote, withoutFiledNote } = await import("./startForm.js");
  const said = "[NEW LIFE]\nHow strong are you?: Full power";
  assert.equal(withoutFiledNote(said + startFormFiledNote(["[STATS] fortune | 2940"])), "How strong are you?: Full power", "nor the tag it begins with");
  assert.equal(withoutFiledNote(said + startFormFiledNote([])), said);
  assert.equal(withoutFiledNote("Morning JAX"), "Morning JAX");
});
