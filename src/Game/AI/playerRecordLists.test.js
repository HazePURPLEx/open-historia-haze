import test from "node:test";
import assert from "node:assert/strict";
import { validateGameplayPayload } from "./gameplaySchemas.js";
import { prepareJumpAnswer } from "./jumpAnswerPipeline.js";
import { salvageTaskAnswer } from "./answerImpactOps.js";
import { mergeSegmentPayloads } from "./jumpSegments.js";
import { readLawUpdates } from "../../runtime/laws.js";

const answer = (extra) => ({
  events: [{ date: "2016-01-02", title: "The Charter", description: "The Republic passes its charter.", impacts: {} }],
  stopDate: "2016-01-08",
  summary: "A week.",
  ...extra,
});

// The review of 2026-12-07: a model that wrote these as a list of lines had the whole field cut out, and nothing filed.
test("the laws, the Character sheet and the science may come as a list of lines, and are kept", () => {
  const listed = answer({
    lawUpdates: ["pass~New Republica~Charter Act~Government~A charter.~It is the charter.", { op: "repeal", country: "New Republica", title: "Old Act" }],
    characterUpdates: ["[CHARACTER] item add | name: Sword | category: Weapons"],
    scienceUpdates: ["rival add | country: Celestial Republic | name: Fusion Ignition | field: Physics"],
  });
  for (const taskKey of ["jumpForward", "autoJumpForward"]) {
    const { payload } = prepareJumpAnswer(taskKey, listed);
    assert.deepEqual(validateGameplayPayload(taskKey, payload), { valid: true, error: "" });
    const salvaged = salvageTaskAnswer(taskKey, payload, (candidate) => validateGameplayPayload(taskKey, candidate));
    assert.deepEqual(salvaged.removed, []);
    assert.equal(salvaged.value.lawUpdates.length, 2);
  }
  // As text they are as before; a list of anything else is still refused.
  assert.equal(validateGameplayPayload("jumpForward", answer({ lawUpdates: "pass~New Republica~Charter Act" })).valid, true);
  assert.equal(validateGameplayPayload("jumpForward", answer({ scienceUpdates: [{ name: "x" }] })).valid, false);
  assert.equal(validateGameplayPayload("jumpForward", answer({ characterUpdates: [3] })).valid, false);
});

test("a law written as a list is filed for the player's country", () => {
  const merged = mergeSegmentPayloads([answer({ lawUpdates: ["pass~New Republica~Charter Act~Government~A charter.~It is the charter."] })]);
  const filed = readLawUpdates(merged.lawUpdates, { countries: ["New Republica"], date: "2016-01-08", round: 4 });
  assert.equal(filed.changed, 1);
  assert.equal(filed.laws[0].title, "Charter Act");
});
