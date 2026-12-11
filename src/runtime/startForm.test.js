/*! Open Historia — a scenario's start form: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/startForm.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeStartForm, startFormMessage, startFormProblems, startFormSent } from "./startForm.js";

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
  assert.match(main, /if \(!character && hasRecordLines\(written\)\) await idleForFiling\(\);\n\s*const reply = character \|\| !mayFileReply\(filingCampaign, written, "Advisor"\)/);
  assert.match(main, /\(\?:HOUSEHOLD\|CHARACTER\|SCIENCE\|SCHEDULE\|CIRCLE\|GOVERNMENT\|HOME\|STATS\?\)/);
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
