import test from "node:test";
import assert from "node:assert/strict";
import { aiDirectorsFor, aisAtWork, aisOf, aiTakings, normalizeAi, researchBoostOf } from "./ais.js";
import { researchForecast } from "./capabilities.js";
import { executeAdvisorCommand } from "./advisorCommands.js";
import { settleResearch } from "./science.js";
import { companyBoost, venturesOwners } from "./ventures.js";
import { commitmentsOf, settleCommitments } from "./commitments.js";

const science = {
  settings: { moneyStat: "", fields: [{ name: "Craft", stat: "" }] },
  tree: [{ name: "Computing", field: "Craft", tier: 1 }, { name: "Robotics", field: "Craft", tier: 2, requires: ["Computing"] }],
  discoveries: [{ name: "Computing", field: "Craft", tier: 1, date: "2012-01-01" }],
  research: [{ id: "r1", tech: "Robotics", funding: "standard", progress: 0, started: "2016-01-06" }],
};
const ctx = { player: "P1", date: "2016-01-06", round: 1, chief: true };
const run = (world, text, id) => executeAdvisorCommand(world, text, { ...ctx, id });

test("older AI records read as before: general, every permission, at work", () => {
  const ai = normalizeAi({ id: "ai-1", name: "Atlas", tier: "advanced", job: { kind: "research" } });
  assert.equal(ai.specialty, "general");
  assert.deepEqual(ai.permissions, { research: true, manage: true, trade: true, hire: true, spend: true });
  assert.equal(ai.paused, undefined);
});

test("ordinary research against foresight and a Core AI: what is understood is skipped, the rest goes faster", () => {
  const ordinary = { science, character: {} };
  const boosted = { science, character: { powers: [{ name: "Absolute Mind", effects: "foresight" }], ais: [{ id: "ai-1", name: "Atlas", tier: "core", job: { kind: "research" } }] } };
  assert.deepEqual(researchBoostOf(ordinary.character), { factor: 1, foresight: false, tier: "" });
  assert.equal(researchBoostOf(boosted.character).factor, 8);
  const [forecast] = researchForecast(boosted, "P1", "2016-01-06");
  assert.equal(forecast.skip, 40);
  assert.ok(forecast.boosted.days < forecast.ordinary.days / 10, JSON.stringify(forecast));
  assert.ok(forecast.boosted.date < forecast.ordinary.date);
  // The same month: the ordinary lab is a third of the way, his is done and usable.
  const plain = settleResearch(ordinary, "P1", "2016-01-06", "2016-02-06");
  const his = settleResearch(boosted, "P1", "2016-01-06", "2016-02-06");
  assert.deepEqual(plain.discovered, []);
  assert.equal(his.discovered[0].name, "Robotics");
  assert.ok(his.discovered[0].date < "2016-01-20");
  // Discovered once: the next period finds nothing more to discover.
  assert.deepEqual(settleResearch(his.world, "P1", "2016-02-06", "2016-03-06").discovered, []);
});

test("revoking stops the work: paused AIs do nothing, a revoked permission stops that part only", () => {
  let world = { science, character: { ais: [{ id: "ai-1", name: "Atlas", tier: "advanced", job: { kind: "research" } }, { id: "ai-2", name: "Midas", tier: "advanced", job: { kind: "trading" } }] }, countryStats: { P1: { customStats: { fortune: 0 } } } };
  assert.equal(researchBoostOf(world.character).factor, 2);
  assert.ok(aiTakings(world.character, 30).length === 1);
  world = run(world, "Revoke Midas's trading permission", "f1").world;
  assert.equal(aiTakings(world.character, 30).length, 0);
  assert.equal(researchBoostOf(world.character).factor, 2);
  world = run(world, "Pause Atlas", "p1").world;
  assert.equal(researchBoostOf(world.character).factor, 1);
  assert.equal(aisAtWork(world.character)["ai-1"], 0);
  assert.match(aisOf(world.character)[0].memory.at(-1).text, /Pause Atlas/);
  world = run(world, "Resume Atlas", "p2").world;
  assert.equal(researchBoostOf(world.character).factor, 2);
  // "Revoke Atlas's authority" pauses it, and work handed to it stops.
  world = run(world, "Let Atlas carry on with Robotics", "d1").world;
  const task = commitmentsOf(world, "P1").find((item) => item.assignee?.name === "Atlas");
  assert.equal(task.status, "active");
  const revoked = run(world, "Revoke Atlas's authority", "rv");
  assert.match(revoked.text, /paused.*1 task handed to it stopped/);
  assert.equal(commitmentsOf(revoked.world, "P1").find((item) => item.id === task.id).status, "revoked");
});

test("a specialist AI runs part of a company at its tier's rating, compared with a person and with no manager", () => {
  const firm = { id: "f", name: "Northgate Robotics", account: true, bank: 1000, stake: 100, directors: [] };
  const character = (ais) => ({ businesses: [firm], ais });
  const none = venturesOwners({ character: character([]) }, "P1").boosts["Northgate Robotics"];
  assert.equal(none, undefined);
  const person = companyBoost([{ name: "Eleanor", role: "CFO", rating: 5, salary: 140000 }]);
  const ai = venturesOwners({ character: character([{ id: "ai-1", name: "Ledger", tier: "core", specialty: "finance", job: { kind: "company", company: "Northgate Robotics" } }]) }, "P1").boosts["Northgate Robotics"];
  assert.ok(ai.costs < person.costs, `${ai.costs} vs ${person.costs}`);
  // A general AI is no director; one not allowed to manage is none either.
  assert.deepEqual(aiDirectorsFor(character([{ id: "ai-1", name: "Ledger", tier: "core", job: { kind: "company", company: "Northgate Robotics" } }]), "Northgate Robotics"), []);
  assert.deepEqual(aiDirectorsFor(character([{ id: "ai-1", name: "Ledger", tier: "core", specialty: "finance", permissions: { manage: false }, job: { kind: "company", company: "Northgate Robotics" } }]), "Northgate Robotics"), []);
  // Put to work by an order.
  const ordered = run({ character: character([{ id: "ai-1", name: "Ledger", tier: "advanced" }]) }, "Assign Ledger to Northgate Robotics as its finance specialist", "a1");
  assert.match(ordered.text, /runs Northgate Robotics as its finance specialist/);
  assert.equal(aiDirectorsFor(ordered.world.character, "Northgate Robotics")[0].rating, 6);
});

test("developing his AI: an existing AI is raised a tier once, at a pace set by the Advisor and his own learning", () => {
  const world = { character: { powers: [{ name: "Absolute Mind", effects: "learning ×2" }], ais: [{ id: "ai-1", name: "Atlas", tier: "advanced", job: { kind: "research" } }] }, circle: { people: [{ name: "JAX", title: "Quantum intelligence" }] }, ventures: { settings: { manager: "JAX" } } };
  const ordered = run(world, "Continue developing my advanced AI", "dev");
  assert.match(ordered.text, /Develop/);
  // Advanced Advisor (×2), learning ×2: Core needs 240 / 4 = 60 days.
  const month = settleCommitments(ordered.world, "2016-01-06", "2016-02-05", { player: "P1" });
  assert.equal(aisOf(month.world.character)[0].tier, "advanced");
  const two = settleCommitments(month.world, "2016-02-05", "2016-03-07", { player: "P1" });
  assert.equal(aisOf(two.world.character)[0].tier, "core");
  assert.match(two.notes.join(" "), /Atlas is now a Core intelligence/);
  const three = settleCommitments(two.world, "2016-03-07", "2016-04-07", { player: "P1" });
  assert.equal(aisOf(three.world.character).length, 1);
  assert.equal(aisOf(three.world.character)[0].tier, "core");
});

test("research carried on finds one thing after another within one long skip, each moved once", () => {
  const tree = [{ name: "A", field: "Craft", tier: 1 }, { name: "B", field: "Craft", tier: 1, requires: ["A"] }, { name: "C", field: "Craft", tier: 1, requires: ["B"] }];
  const base = { character: {}, science: { settings: { moneyStat: "", fields: [{ name: "Craft", stat: "" }], carryOn: true, baseDays: [30, 75, 150, 300, 540, 1300, 1800, 2400, 3100, 4000] }, tree, discoveries: [], research: [{ id: "r", tech: "A", funding: "standard", progress: 0 }] } };
  const year = settleResearch(base, "P1", "2016-01-01", "2016-12-31");
  assert.deepEqual(year.discovered.map((row) => row.name), ["A", "B", "C"]);
  assert.ok(year.discovered[0].date < year.discovered[1].date && year.discovered[1].date < year.discovered[2].date);
  // Without it, one only, as before.
  const plain = settleResearch({ ...base, science: { ...base.science, settings: { ...base.science.settings, carryOn: false } } }, "P1", "2016-01-01", "2016-12-31");
  assert.deepEqual(plain.discovered.map((row) => row.name), ["A"]);
});
