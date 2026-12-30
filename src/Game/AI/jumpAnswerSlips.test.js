/*! Open Historia — a skip's answer with a slip in how it is written © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { salvageTaskAnswer } from "./answerImpactOps.js";
import { validateGameplayPayload } from "./gameplaySchemas.js";
import { prepareJumpAnswer } from "./jumpAnswerPipeline.js";

const event = (changes = {}) => ({
  id: "e1", date: "2023-05-04", title: "A vote", description: "The Commons votes.", digest: "vote", impacts: { actionIds: [], politicalActorOps: [] },
  concerns: ["United Kingdom"], life: "country", because: "others", knownBy: [], public: true, ...changes,
});
const read = (changes, top = {}) => {
  const { payload, moved } = prepareJumpAnswer("jumpForward", { events: [event(changes)], stopDate: "2023-06-01", summary: "s", clearActions: true, ...top },
    { fixedJumpWindow: { mode: "jump", originDate: "2023-05-01", targetDate: "2023-06-01" } });
  const kept = salvageTaskAnswer("jumpForward", payload, (one) => validateGameplayPayload("jumpForward", one));
  return { valid: kept.valid, cut: kept.removed.map((one) => one.path), event: kept.value.events[0], answer: kept.value, moved };
};
const whole = (changes, top) => { const result = read(changes, top); assert.equal(result.valid, true); assert.deepEqual(result.cut, []); return result; };

test("a slip in how a part of an event is written no longer costs the part", () => {
  const { event: told } = whole({ life: "Life", because: "Others", knownBy: "Ann Bell", public: "false", tags: "politics", concerns: "United Kingdom", warId: null, places: ["London"] });
  assert.deepEqual([told.life, told.because, told.knownBy, told.public, told.concerns], ["life", "others", ["Ann Bell"], false, ["United Kingdom"]]);
  assert.equal(Object.hasOwn(told, "warId"), false);
});

test("a new government is kept, however its record is written down", () => {
  const patch = { patch: { headOfGovernment: { name: "Ann Bell" } } }, op = { op: "set-government", polityKey: "United Kingdom" };
  for (const politicalActorOps of [[{ ...op, argsJson: patch }], [{ ...op, args: patch }], { ...op, argsJson: JSON.stringify(patch) }, JSON.stringify([{ ...op, argsJson: JSON.stringify(patch) }])]) {
    assert.deepEqual(JSON.parse(whole({ impacts: { actionIds: "a1", politicalActorOps } }).event.impacts.politicalActorOps[0].argsJson), patch);
  }
  assert.equal(whole({ impacts: { officeChanges: ["United Kingdom | one", "France | two"] } }).event.impacts.officeChanges, "United Kingdom | one\nFrance | two");
  assert.equal(whole({ impacts: { polityChanges: [{ operation: "Update", code: "France", reputation: "3" }] } }).event.impacts.polityChanges[0].reputation, 3);
});

test("nothing is made of what can't be read, and an operation is never turned into another", () => {
  assert.deepEqual(read({ impacts: { polityChanges: [{ operation: "modify", code: "France" }] } }).event.impacts.polityChanges, []);
  assert.deepEqual(read({ because: "his actions" }).cut, ["$.events[0].because"]);
  assert.deepEqual(read({ mood: "tense" }).cut, ["$.events[0].mood"], "what nobody asked for is still said to be left out");
});

test("one record line that is no line costs itself alone, and an answer without a word of summary isn't asked for again", () => {
  const { answer, moved } = whole({}, { characterUpdates: ["night | with: Ann Bell", { a: 1 }] });
  assert.deepEqual(answer.characterUpdates, ["night | with: Ann Bell"]);
  assert.equal(moved.some((one) => one.field === "characterUpdates"), true);
  assert.equal(whole({}, { summary: null, clearActions: "true", scienceUpdates: null }).answer.summary, "A vote");
});

test("his records' lines come without what set them off, as text or as a list", () => {
  assert.equal(whole({}, { characterUpdates: "- night | with: Ann Bell\n**away** | date: 2023-05-09 | where: Paris" }).answer.characterUpdates, "night | with: Ann Bell\naway | date: 2023-05-09 | where: Paris");
  assert.deepEqual(whole({}, { characterUpdates: ["| night | with: Ann Bell |"] }).answer.characterUpdates, ["night | with: Ann Bell"]);
});

test("a day written out in words is that day", () => {
  for (const date of ["4 May 2023", "Thursday 4 May 2023", "May 4th, 2023", "2023/05/04", "2023-05-04T09:00:00Z"]) assert.equal(whole({ date }).event.date, "2023-05-04", date);
  for (const date of ["04/05/2023", "in May", "4 May 218 BC"]) assert.equal(read({ date }).event.date, date);
});
