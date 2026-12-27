import assert from "node:assert/strict";
import test from "node:test";
import { trialIn } from "./trial.js";

test("only the address opens a trial", () => {
  assert.equal(trialIn("?spaceTrial=galaxy"), "galaxy");
  assert.equal(trialIn("?updateNotice=x"), "");
  assert.equal(trialIn(), "");
});
