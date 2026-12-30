// Run: node --test src/Game/AI/failureSaid.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { failureClause, failureSaid, forTheScreen } from "./failureSaid.js";

const failed = (more) => Object.assign(new Error('AI task "datingProfiles" failed: profiles must hold at least one person.'), { aiTask: "datingProfiles", reason: "profiles must hold at least one person.", ...more });

test("an answer that couldn't be used is said plainly, and the log's words are kept", () => {
  const error = forTheScreen(failed({ unusable: true }));
  assert.equal(error.message, "The AI's answer couldn't be used, so nothing was changed. Try again.");
  assert.match(error.technical, /datingProfiles/);
  assert.equal(forTheScreen(error).technical, error.technical);
  assert.equal(failureClause(failed({ unusable: true })), "the AI's answer couldn't be used");
});

test("what the provider said is still said, without the task's name", () => {
  assert.equal(failureSaid(failed({ reason: "Your key was refused." })), "Your key was refused.");
  assert.equal(failureClause(failed({ reason: "Your key was refused." })), "Your key was refused");
  assert.equal(failureClause(Object.assign(new Error("nothing was written: $.stopDate must not be empty."), { canonicalIntegrity: "timeline-transaction" })), "the AI's answer couldn't be used");
});

test("any other error, and a scene's own, is as it was", () => {
  assert.equal(forTheScreen(new Error("The host does this.")).message, "The host does this.");
  const scene = failed({ aiTask: "sceneBeat", unusable: true });
  assert.equal(forTheScreen(scene), scene);
  assert.match(scene.message, /^AI task/);
  // Nothing answered at all: what to do about it is said, on the scene screen too.
  assert.equal(forTheScreen(failed({ aiTask: "sceneBeat", unusable: false, reason: "No API key. Put one in." })).message, "No API key. Put one in.");
  assert.equal(failureClause(null), "the AI returned no usable answer");
});
