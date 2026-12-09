/*! Open Historia — the reasoning toggle's off, sent where an endpoint documents it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Fork: with "Model reasoning" off nothing was sent, and a model that thinks by default (DeepSeek V4) thought anyway
// (a player's logs, 2026-12-08). Known endpoints are now sent their own off switch; others nothing, as before.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { reasoningOffFor, refusesReasoningOff } from "./transportDiagnostics.js";

test("each endpoint that documents an off switch is sent its own, only with the toggle off", () => {
  assert.deepEqual(reasoningOffFor({ endpoint: "https://api.deepseek.com", enabled: false }), { thinking: { type: "disabled" } });
  assert.deepEqual(reasoningOffFor({ endpoint: "https://openrouter.ai/api/v1", enabled: false }), { reasoning: { effort: "none" } });
  assert.deepEqual(reasoningOffFor({ endpoint: "https://ollama.com/v1", enabled: false }), { reasoning_effort: "none" });
  assert.deepEqual(reasoningOffFor({ endpoint: "https://api.deepseek.com", enabled: true }), {}, "the toggle on: nothing turned off");
});

test("nothing for any other endpoint, for one whose custom parameters say how it reasons, or once refused", () => {
  assert.deepEqual(reasoningOffFor({ endpoint: "https://api.commandcode.ai/provider/v1", enabled: false }), {});
  assert.deepEqual(reasoningOffFor({ endpoint: "http://localhost:11434/v1", enabled: false }), {});
  assert.deepEqual(reasoningOffFor({ endpoint: "https://api.deepseek.com", enabled: false, customParams: { reasoning_effort: "low" } }), {});
  assert.deepEqual(reasoningOffFor({ endpoint: "https://api.deepseek.com", enabled: false, refused: true }), {});
  assert.deepEqual(reasoningOffFor({ endpoint: "not a url", enabled: false }), {});
});

test("a refusal naming the switch is told apart from any other", () => {
  const sent = { reasoning: { effort: "none" } };
  assert.equal(refusesReasoningOff(sent, { param: "reasoning.effort" }), true);
  assert.equal(refusesReasoningOff(sent, { message: "Reasoning is mandatory for this endpoint and cannot be disabled; remove reasoning" }), true);
  assert.equal(refusesReasoningOff(sent, { param: "temperature", message: "temperature out of range" }), false);
  assert.equal(refusesReasoningOff({}, { param: "reasoning" }), false);
});

test("the request carries it, before the entry's own custom parameters, and a refusal drops it for that model", () => {
  const main = fs.readFileSync(new URL("./main.jsx", import.meta.url), "utf8");
  assert.match(main, /\.\.\.factReasoningOff,\n\s*\.\.\.reasoningOff,\n\s*\.\.\.requestCustomParams,/);
  assert.match(main, /refusesReasoningOff\(reasoningOff, \{ param: errorParamOf\(payload\), message: errorMessage \}\)\) \{\n\s*reasoningOffRefusals\.add\(reasoningOffKey\);/);
});
