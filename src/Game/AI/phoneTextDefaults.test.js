import test from "node:test";
import assert from "node:assert/strict";
import { validateGameplayPayload } from "./gameplaySchemas.js";

// The owner's log, 2026-12-21: GLM left out one empty field each time and every text was thrown away.
test("a phone text missing a field that is only ever empty still passes, filled with its empty value", () => {
  const answer = {
    endsCall: false, feeling: "same", from: "Harriet Penrose", heat: 0,
    more: ["bet some of it's CGI honestly, phones die but car alarms everywhere??", "did u actually watch it live"],
    photo: "", planAction: "none", planDate: "", planTime: "", planWhere: "", records: [],
    role: "friend from Imperial days", style: "Chatty, quick lowercase lines",
    text: "ok that bridge thing last night. u see the lightning bloke???",
  };
  assert.equal(validateGameplayPayload("phoneText", answer).valid, true);
  assert.equal(answer.planWhat, "");
  assert.equal(answer.feelingWhy, "");
  assert.equal(answer.memory, "");
  assert.equal(answer.text, "ok that bridge thing last night. u see the lightning bloke???");
});

test("only from and text stay required, and nothing it sent is changed", () => {
  assert.equal(validateGameplayPayload("phoneText", { from: "Mum" }).valid, false);
  const answer = { from: "Mum", text: "call me", feeling: "warmer", feelingWhy: "he remembered", planAction: "made", planWhat: "lunch" };
  assert.equal(validateGameplayPayload("phoneText", answer).valid, true);
  assert.equal(answer.feeling, "warmer");
  assert.equal(answer.planWhat, "lunch");
  assert.equal(answer.role, "");
});

test("a wrong value is still refused", () => {
  assert.equal(validateGameplayPayload("phoneText", { from: "Mum", text: "hi", feeling: "furious" }).valid, false);
});
