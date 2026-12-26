/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { aiRoutines, aisAtWork, aisOf, aisText, aiTakings, withAi, withNewAi, withoutAi } from "./ais.js";
import { normalizeCharacter } from "./character.js";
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
  assert.deepEqual(aiRoutines(c, ["Z-ed", "Z-Gym"]).map((one) => [one.what, one.times, one.cap]), [["Z-ed", 4, 3], ["Z-Gym", 4, 3]]);
  assert.deepEqual(routinesOf({ schedule: { entries: [] }, character: c, ventures: { ventures: [{ name: "Z-ed", kind: "app", stage: "launched" }] } }).map((one) => one.what), ["Z-ed"]);
  assert.deepEqual(aiTakings(c, 14), [{ name: "Desk (trading)", amount: 8000, days: 14 }]);
});

test("an AI running a company works every venture the company owns", () => {
  const c = build(["Echo", "core", 1, { kind: "company", company: "Zandarian Ltd", what: "CEO" }]);
  assert.deepEqual(aiRoutines(c, [], { "Zandarian Ltd": ["Z-ed", "Z-Gym"] }).map((one) => [one.what, one.cap, one.lift, one.top]), [["Z-ed", 5, 5, 100], ["Z-Gym", 5, 5, 100]]);
  assert.match(aisText(c), /runs the company Zandarian Ltd as CEO/);
});

test("a Core on a venture grows it five times as fast, lifts its quality to 100 and covers its staff", async () => {
  const { settleVentures } = await import("./ventures.js");
  const record = { ventures: [{ id: "v", name: "Z-ed", kind: "app", stage: "launched", audience: 1000, quality: 80, momentum: "steady", staff: 0 }] };
  const run = (routines) => settleVentures(record, "2016-01-01", "2016-01-29", { routines }).ventures.ventures[0];
  const none = run([]);
  const core = run(aiRoutines(build(["JAX II", "core", 1, { kind: "venture", venture: "Z-ed" }]), ["Z-ed"]));
  assert.ok(core.audience - 1000 > (none.audience - 1000) * 2);
  assert.equal(core.quality, 100);
});

test("JAX builds and changes them with [AI] lines, taken out of his reply", async () => {
  const { fileAiReply } = await import("./ais.js");
  const done = fileAiReply({ character: {} }, "On it.\n[AI] add | name: Lead | tier: medium | count: 5 | job: venture | on: Z-ed\n[AI] add | name: Swarm | tier: minor | count: 100 | job: venture | on: Z-ed | role: support");
  assert.equal(done.reply, "On it.");
  assert.deepEqual(aisOf(done.world.character).map((ai) => [ai.name, ai.tier, ai.count, ai.job.venture, ai.job.what]), [["Lead", "medium", 5, "Z-ed", ""], ["Swarm", "minor", 100, "Z-ed", "support"]]);
  const later = fileAiReply(done.world, "[AI] update | name: swarm | count: 50\n[AI] remove | name: Lead");
  assert.deepEqual(aisOf(later.world.character).map((ai) => [ai.name, ai.count]), [["Swarm", 50]]);
});

test("a venture an AI runs lets its staff go and pays no wages", async () => {
  const { settleVentures } = await import("./ventures.js");
  const record = { ventures: [{ id: "v", name: "Z-ed", kind: "app", stage: "growing", audience: 1406, quality: 100, momentum: "rising", staff: 10, wage: 34000, subscription: 10, owner: "Zandarian Ltd" }] };
  const done = settleVentures(record, "2016-01-26", "2016-02-02", { routines: aiRoutines(build(["Z-Core", "core", 1, { kind: "venture", venture: "Z-ed" }]), ["Z-ed"]) });
  assert.equal(done.ventures.ventures[0].staff, 0);
  assert.equal(done.ventures.ventures[0].last.wages, 0);
  assert.ok(done.notes.some((note) => /Z-ed: run by AI, its 10 staff let go/.test(note)));
});

test("an app of 90 quality or more gets its launch crowd once, at the next skip", async () => {
  const { settleVentures, launchCrowd } = await import("./ventures.js");
  assert.equal(launchCrowd({ kind: "app", quality: 80 }), 0);
  assert.ok(launchCrowd({ kind: "app", quality: 100 }) > 500000);
  const record = { ventures: [{ id: "v", name: "Z-ed", kind: "app", stage: "growing", audience: 1406, quality: 100, momentum: "rising", subscription: 10, owner: "Zandarian Ltd" }] };
  const once = settleVentures(record, "2016-01-26", "2016-02-02", {}).ventures;
  const big = once.ventures[0].audience;
  assert.ok(big > 500000, String(big));
  assert.equal(once.ventures[0].crowd, true);
  const twice = settleVentures(once, "2016-02-02", "2016-02-09", {}).ventures.ventures[0].audience;
  assert.ok(twice < big * 1.5, `${big} -> ${twice}`);
});

test("an AI's id is never given twice, so a new one doesn't take over what was left to one he removed", () => {
  const two = withNewAi(withNewAi({}, { name: "Echo" }), { name: "Wren" }), saved = normalizeCharacter(JSON.parse(JSON.stringify(withoutAi(two, "ai-2"))));
  assert.deepEqual(aisOf(withNewAi(saved, { name: "Nova" })).map((ai) => [ai.id, ai.name]), [["ai-1", "Echo"], ["ai-3", "Nova"]]);
  // (A save from before the count was kept goes by those he has, and one he removes from it is counted too.)
  const old = { ais: [{ id: "ai-4", name: "Old" }] };
  assert.deepEqual(aisOf(withNewAi(old, { name: "Nova" })).map((ai) => ai.id), ["ai-4", "ai-5"]);
  assert.deepEqual(aisOf(withNewAi(normalizeCharacter(withoutAi(old, "ai-4")), { name: "Nova" })).map((ai) => ai.id), ["ai-5"]);
});
