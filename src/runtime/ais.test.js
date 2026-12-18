/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { aiRoutines, aisAtWork, aisOf, aisText, aiTakings, withAi, withNewAi, withoutAi } from "./ais.js";
import { routinesOf } from "./ventures.js";

const build = (...lines) => lines.reduce((c, [name, tier, count, job = {}]) => {
  const next = withNewAi(c, { name });
  const id = aisOf(next).at(-1).id;
  return withAi(next, id, { tier, count, job });
}, {});

test("AIs are built, one job a line, and removed", () => {
  let c = build(["Echo", "medium", 1]);
  c = withAi(c, "ai-1", { job: { kind: "research", what: "batteries" } });
  assert.deepEqual(aisOf(c)[0].job, { kind: "research", venture: "", what: "batteries" });
  assert.equal(aisOf(withoutAi(c, "ai-1")).length, 0);
});

test("the chain of command: 1 Advanced runs 5 Medium who run 100 Minor; the rest sit idle", () => {
  const c = build(["Boss", "advanced", 1], ["Leads", "medium", 6], ["Swarm", "minor", 150]);
  assert.deepEqual(aisAtWork(c), { "ai-1": 1, "ai-2": 5, "ai-3": 100 });
  assert.deepEqual(aisAtWork(build(["JAX II", "core", 1], ["Boss", "advanced", 0 || 1], ["Leads", "medium", 30])), { "ai-1": 1, "ai-2": 1, "ai-3": 30 });
  assert.match(aisText(c), /150 × Swarm \(Minor, as able as a decent computer model\), 50 idle/);
});

test("running a venture, or everything, works it four times a week; trading pays at the skip", () => {
  const c = build(["Echo", "advanced", 1, { kind: "everything" }], ["Desk", "advanced", 2, { kind: "trading" }]);
  assert.deepEqual(aiRoutines(c, ["Z-ed", "Z-Gym"]), [{ what: "Z-ed", times: 4 }, { what: "Z-Gym", times: 4 }]);
  assert.deepEqual(routinesOf({ schedule: { entries: [] }, character: c, ventures: { ventures: [{ name: "Z-ed", kind: "app", stage: "launched" }] } }), [{ what: "Z-ed", times: 4 }]);
  assert.deepEqual(aiTakings(c, 14), [{ name: "Desk (trading)", amount: 8000, days: 14 }]);
});

test("an AI running a company works every venture the company owns", () => {
  const c = build(["Echo", "core", 1, { kind: "company", company: "Zandarian Ltd", what: "CEO" }]);
  assert.deepEqual(aiRoutines(c, [], { "Zandarian Ltd": ["Z-ed", "Z-Gym"] }), [{ what: "Z-ed", times: 4 }, { what: "Z-Gym", times: 4 }]);
  assert.match(aisText(c), /runs the company Zandarian Ltd as CEO/);
});
