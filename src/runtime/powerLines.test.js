// The lines that say how big something was (powerLines.js). Run with: node --test src/runtime/powerLines.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { isPowerLine, readPowerLine } from "./powerLines.js";
import { withoutAsked } from "./advisorProposals.js";

test("a line is read by the names of its parts, with its tag or, in a skip, by its word", () => {
  const want = { kind: "push", vote: "EU referendum", side: "Remain", size: "large", what: "a front page: the case to stay" };
  assert.deepEqual(readPowerLine("[PUSH] vote: EU referendum | side: Remain | size: Large | what: a front page: the case to stay"), want);
  assert.deepEqual(readPowerLine("- **[PUSH]** push | vote: EU referendum | side: Remain | size: large | what: a front page: the case to stay"), want);
  assert.deepEqual(readPowerLine("push | vote: EU referendum | side: Remain | size: large | what: a front page: the case to stay"), want);
  assert.deepEqual(readPowerLine("country | part: Support | way: Down | size: small | why: the rail strikes"), { kind: "country", part: "support", way: "down", size: "small", why: "the rail strikes" });
});

test("a part without its name is the size where it is a size word alone, and else what it was about", () => {
  assert.deepEqual(readPowerLine("push | side: Leave | huge | a leaked tape | action: (a12)"), { kind: "push", side: "Leave", size: "huge", what: "a leaked tape", action: "a12" });
  assert.equal(readPowerLine("push | side: Leave | a huge leak").size, undefined, "a size inside other words is no size");
});

test("a full stop or emphasis round a word doesn't spoil the line, and a secret stays one", () => {
  assert.deepEqual(readPowerLine("[PUSH] vote: **EU referendum** | side: Remain. | size: *Large*. | what: A speech. | secret: Yes."),
    { kind: "push", vote: "EU referendum", side: "Remain", size: "large", what: "A speech.", secret: true });
  assert.equal(readPowerLine("[PUSH] side: Leave | size: small | secret: yes, nobody knows").secret, true);
  assert.equal(readPowerLine("[PUSH] side: Leave | size: small | secret: No.").secret, false);
});

test("nothing else is one of these lines", () => {
  for (const line of ["He pushes for Remain.", "money | amount: 20", "[LEDGER] rival add | name: Ray", "The country | is tired", "", null]) assert.equal(readPowerLine(line), null, String(line));
  assert.equal(isPowerLine("push | side: Leave | size: huge"), false, "in the Advisor's reply only the tag counts");
  assert.equal(readPowerLine("[PUSH] side: Leave | secret: yes").secret, true);
  assert.equal(readPowerLine("[PUSH] side: Leave | secret: no").secret, false);
});

test("what he only asked about moves nothing, as for every other line of the Advisor's", () => {
  const reply = "It could swing it.\n[ONLY ASKED] [PUSH] vote: EU referendum | side: Remain | size: large | what: an advert";
  const held = withoutAsked(reply);
  assert.doesNotMatch(typeof held === "string" ? held : held.reply, /\[PUSH\]/);
});
