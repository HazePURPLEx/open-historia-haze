/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { aiRoutines, aisOf, aisText, withAi, withNewAi, withoutAi } from "./ais.js";
import { routinesOf } from "./ventures.js";

test("AIs are built, given one job each, and removed", () => {
  let c = withNewAi({ name: "Zandar" }, { name: "Echo", good: "writes and runs code" });
  assert.equal(aisOf(c)[0].name, "Echo");
  c = withAi(c, "ai-1", { on: "Z-ed core PC", job: { kind: "venture", venture: "Z-ed" } });
  assert.deepEqual(aisOf(c)[0].job, { kind: "venture", venture: "Z-ed", what: "" });
  c = withAi(c, "ai-1", { job: { kind: "research", what: "batteries" } });
  assert.deepEqual(aisOf(c)[0].job, { kind: "research", venture: "", what: "batteries" });
  assert.equal(aisOf(withoutAi(c, "ai-1")).length, 0);
  assert.equal(aisOf(withNewAi(c, { name: "  " })).length, 1);
});

test("an AI running a venture works on it four times a week, as routines count", () => {
  const c = withAi(withNewAi({}, { name: "Echo" }), "ai-1", { job: { kind: "venture", venture: "Z-ed" } });
  assert.deepEqual(aiRoutines(c), [{ what: "Z-ed", times: 4 }]);
  assert.deepEqual(routinesOf({ schedule: { entries: [] }, character: c }), [{ what: "Z-ed", times: 4 }]);
});

test("the story is told each AI, what it runs on and its job", () => {
  const c = withAi(withNewAi({}, { name: "Echo", good: "code" }), "ai-1", { on: "Z-ed core PC", job: { kind: "venture", venture: "Z-ed" } });
  assert.match(aisText(c), /Echo, a standard AI \(code\), running on Z-ed core PC, runs Z-ed/);
  assert.match(aisText(withAi(c, "ai-1", { tier: "advanced", agents: 40 })), /Echo, an advanced AI running 40 agents of its own under it/);
  assert.equal(aisText({}), "");
});
