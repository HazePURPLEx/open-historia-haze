/*! Open Historia — general Advisor contract regression tests. AGPL-3.0-or-later. */
import test from "node:test";
import assert from "node:assert/strict";
import { parseTypedAdvisorResponse, runTypedAdvisorRequest } from "./advisorRequestModes.js";
import { completeAdvisorActionReply } from "../GameUI/advisorActionCompleteness.js";
import { parseAdvisorReply } from "../GameUI/advisorReply.js";

const action = { title: "Improve library access", text: "Extend opening hours at the local library.", kind: "action" };
const context = { actions: [], game: { country: "France", gameDate: "2026-01-01", round: 2 } };
const envelope = proposal => ({ status: "draft", text: "For your review.", memory: "", proposal });
const fence = payload => "\x60\x60\x60actions\n" + payload + "\n\x60\x60\x60";

test("a single explicitly selected draft with an object instead of a one-element array needs no second provider request", async () => {
  for (const answer of [
    { toolInput: envelope(action) },
    { rawText: "\x60\x60\x60json\n" + JSON.stringify(envelope(action)) + "\n\x60\x60\x60" },
  ]) {
    let calls = 0;
    const input = structuredClone(answer);
    const result = await runTypedAdvisorRequest({ mode: "action", context, ask: async () => { calls++; return answer; } });
    assert.equal(calls, 1);
    assert.equal(result.corrected, false);
    assert.equal(result.status, "draft");
    assert.deepEqual(parseAdvisorReply(result.reply).actionsProposal, [action]);
    assert.deepEqual(answer, input, "normalization does not mutate the provider's result");
    assert.deepEqual(context.actions, []);
  }
  for (const bad of [
    envelope({ title: "Incomplete" }),
    envelope({ ...action, extra: "unknown" }),
    envelope([action, action]),
    { ...envelope(action), status: "declined" },
  ]) assert.throws(() => parseTypedAdvisorResponse({ toolInput: bad }, "action", context));
});

test("an already queued or recently resolved Action supplies the native receipt instead of false new success prose or memory", () => {
  const response = { ...envelope([action]), text: "A new Action has been queued!", memory: "A second Action was queued." };
  for (const status of ["planned", "resolved"]) {
    const ctx = { ...context, actions: [{ ...action, id: "library-action", status, ...(status === "resolved" ? { resolvedRound: 1 } : {}) }] };
    const before = structuredClone(ctx);
    const result = parseTypedAdvisorResponse({ toolInput: response }, "action", ctx);
    assert.equal(result.status, "declined");
    assert.equal(result.memory, "");
    assert.doesNotMatch(result.reply, /new Action has been queued/i);
    assert.match(result.reply, status === "planned" ? /already queued/ : /carried out in a recent skip/);
    assert.equal(parseAdvisorReply(result.reply).actionsProposal, null);
    assert.deepEqual(ctx, before);
  }
});

test("missing-Action recovery accepts exactly one valid review-only fence and rejects invalid or ambiguous repair outputs", async () => {
  const source = "I prepared the proposed library-hours Action.";
  const outputs = [
    fence("[{}]"),
    fence(JSON.stringify([{ title: action.title }])),
    fence(JSON.stringify([{ ...action, text: 42 }])),
    fence(JSON.stringify([{ ...action, kind: "other" }])),
    fence(JSON.stringify([{ ...action, extra: true }])),
    fence(JSON.stringify([{ ...action, title: "x".repeat(241) }])),
    fence(JSON.stringify(Array(25).fill(action))),
    fence('[{"title":"First","title":"Second","text":"Extend opening hours."}]'),
    fence(JSON.stringify([action])) + "\n" + fence(JSON.stringify([action])),
    fence(JSON.stringify([action]) + "\n" + JSON.stringify([action])),
  ];
  for (const output of outputs) {
    const result = await completeAdvisorActionReply({ reply: source, canPropose: true, check: async () => output });
    assert.equal(result.status, "unresolved", output.slice(0, 120));
    assert.equal(result.reply, source);
    assert.match(result.problem, /No Action was queued/);
  }
  const recovered = await completeAdvisorActionReply({ reply: source, canPropose: true, check: async () => fence(JSON.stringify([action])) });
  assert.equal(recovered.status, "recovered");
  assert.deepEqual(parseAdvisorReply(recovered.reply).actionsProposal, [action]);
});

test("an Action fence interrupted immediately after its label is hidden, reported and never recovered as another operation", async () => {
  const source = "For your review.\n\x60\x60\x60actions";
  const streaming = parseAdvisorReply(source, { streaming: true });
  assert.equal(streaming.text, "For your review.");
  assert.equal(streaming.actionBlockProblems.length, 0);
  const final = parseAdvisorReply(source);
  assert.equal(final.text, "For your review.");
  assert.deepEqual(final.actionsProposal, []);
  assert.match(final.actionBlockProblems[0], /cut off/);
  let checks = 0;
  const result = await completeAdvisorActionReply({ reply: source, canPropose: true, check: async () => { checks++; return fence(JSON.stringify([action])); } });
  assert.equal(result.status, "skipped");
  assert.equal(checks, 0);
});

test("a complete Action survives a fused closing fence followed by a cut-off second label", () => {
  const source = "For your review.\n" + fence(JSON.stringify([action])) + "\"\x60\x60\x60actions";
  const final = parseAdvisorReply(source);
  assert.equal(final.text, "For your review.");
  assert.deepEqual(final.actionsProposal, [action]);
  assert.match(final.actionBlockProblems[0], /cut off/);
  const streaming = parseAdvisorReply(source, { streaming: true });
  assert.deepEqual(streaming.actionsProposal, [action]);
  assert.equal(streaming.actionBlockProblems.length, 0);
});
