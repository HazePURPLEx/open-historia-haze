import test from "node:test";
import assert from "node:assert/strict";
import { attachVenture, authoriseProject, availableOf, companySummary, managerPlan, proposeProject, settleCompanyPolicies, startBusiness, startKinds, withPolicy, withPolicyRevoked } from "./companyDesk.js";
import { VENTURE_KINDS, normalizeVentures } from "./ventures.js";
import { enterpriseOf } from "./enterprise.js";
import { fortuneOf } from "./character.js";

const date = "2016-01-06";
const base = () => ({ countryStats: { P1: { customStats: { fortune: 3000000 } } }, character: { businesses: [] }, ventures: { ventures: [] } });
const controlled = () => {
  const world = { countryStats: { P1: { customStats: { fortune: 0 } } }, character: { businesses: [{ id: "biz-a", name: "Aldwych Holdings", account: true, bank: 100000, stake: 100, status: "running" }] }, ventures: { ventures: [] } };
  return withPolicy(world, "P1", "Aldwych Holdings", { mode: "grow", reserve: 25000, committed: [{ id: "lease", sum: 10000 }] });
};

test("every original kind can be started from the one flow, and the robotics manufacturer as before", () => {
  const kinds = startKinds().map((row) => row.key);
  for (const kind of Object.keys(VENTURE_KINDS)) assert.ok(kinds.includes(kind), kind);
  assert.ok(kinds.includes("robotics"));
  for (const kind of Object.keys(VENTURE_KINDS)) {
    const started = startBusiness(base(), "P1", date, { kind, name: `Test ${kind}` });
    assert.equal(normalizeVentures(started.world.ventures).ventures[0].kind, kind);
  }
  const robots = startBusiness(base(), "P1", date, { kind: "robotics", name: "Northgate Robotics", startingCash: 2000000 });
  assert.equal(enterpriseOf(robots.world).firms[0].name, "Northgate Robotics");
});

test("a company start moves only the starting cash he chose; personal starts move nothing", () => {
  const personal = startBusiness(base(), "P1", date, { kind: "cafe", name: "Bean There", startingCash: 50000 });
  assert.equal(fortuneOf(personal.world, "P1"), 3000000);
  const company = startBusiness(base(), "P1", date, { kind: "cafe", name: "Bean There", ownership: "company", newCompany: "Aldwych Holdings", startingCash: 50000, strategy: "delegate", operator: "advisor" });
  assert.equal(fortuneOf(company.world, "P1"), 2950000);
  assert.equal(company.world.character.businesses[0].bank, 50000);
  const venture = normalizeVentures(company.world.ventures).ventures[0];
  assert.equal(venture.owner, "Aldwych Holdings");
  assert.equal(venture.auto, true);
  assert.throws(() => startBusiness(base(), "P1", date, { kind: "cafe", name: "Too Big", ownership: "company", newCompany: "X", startingCash: 9e9 }), /not enough/);
});

test("attaching an existing café keeps everything it is and moves no money", () => {
  const world = { ...controlled(), ventures: { ventures: [{ id: "v-cafe", name: "Bean There", kind: "cafe", stage: "growing", audience: 640, staff: 6, sites: 1, started: "2015-03-01", history: [{ date: "2015-12-01", audience: 600, earned: 4000 }] }] } };
  const before = normalizeVentures(world.ventures).ventures[0];
  const attached = attachVenture(world, "v-cafe", "Aldwych Holdings").world;
  const after = normalizeVentures(attached.ventures).ventures[0];
  assert.deepEqual({ ...after, owner: "" }, { ...before, owner: "" });
  assert.equal(after.owner, "Aldwych Holdings");
  assert.equal(attached.character.businesses[0].bank, 100000);
  assert.equal(fortuneOf(attached, "P1"), 0);
});

test("£100k with £25k protected and £10k committed: £70k waits, £60k only if authorised, never charged twice", () => {
  const world = controlled();
  assert.equal(availableOf(world, "P1", "Aldwych Holdings"), 65000);
  const big = proposeProject(world, "P1", "Aldwych Holdings", { id: "lab", what: "A new lab", cost: 70000 }, { date });
  assert.equal(big.status, "waits");
  assert.equal(big.world.character.businesses[0].bank, 100000);
  const fits = proposeProject(world, "P1", "Aldwych Holdings", { id: "line", what: "A second line", cost: 60000 }, { date });
  assert.equal(fits.status, "approval");
  assert.equal(fits.world.character.businesses[0].bank, 100000);
  const yes = authoriseProject(fits.world, "P1", "Aldwych Holdings", "line", { date });
  assert.equal(yes.status, "done");
  assert.equal(yes.world.character.businesses[0].bank, 40000);
  // Reloaded and proposed again: not paid twice.
  const reloaded = JSON.parse(JSON.stringify(yes.world));
  const again = proposeProject(reloaded, "P1", "Aldwych Holdings", { id: "line", what: "A second line", cost: 60000 }, { date });
  assert.equal(again.world.character.businesses[0].bank, 40000);
  // Within a delegate policy's ceiling it goes ahead without asking; revoked, it asks again.
  const delegated = withPolicy(world, "P1", "Aldwych Holdings", { mode: "delegate", ceiling: 60000, scope: { expand: true } });
  assert.equal(proposeProject(delegated, "P1", "Aldwych Holdings", { id: "line", cost: 60000 }, { date }).status, "done");
  const revoked = withPolicyRevoked(delegated, "P1", "Aldwych Holdings");
  assert.equal(proposeProject(revoked, "P1", "Aldwych Holdings", { id: "line", cost: 60000 }, { date }).status, "approval");
  // Signed commitments survive revocation.
  assert.equal(availableOf(revoked, "P1", "Aldwych Holdings"), 65000);
});

test("the same demand shock: a cautious and an ambitious CEO, the Advisor and no manager, with identical inputs", () => {
  const state = { customers: 1000, capacity: 1200, staff: 10, wage: 24000, margin: 30, cash: 100000, reserve: 25000, committed: 10000, marketingCost: 3000 };
  const none = managerPlan(state, { kind: "none" }, 0.7);
  const cautious = managerPlan(state, { kind: "ceo", style: "cautious", rating: 5 }, 0.7);
  const ambitious = managerPlan(state, { kind: "ceo", style: "ambitious", rating: 5 }, 0.7);
  const advisor = managerPlan(state, { kind: "advisor", rating: 10 }, 0.7);
  assert.deepEqual(managerPlan(state, { kind: "ceo", style: "cautious", rating: 5 }, 0.7), cautious);
  assert.ok(cautious.spend < none.spend, "cautious spends less");
  assert.ok(ambitious.demand > cautious.demand, "ambitious wins more customers back");
  assert.ok(cautious.staff < ambitious.staff);
  assert.ok(advisor.demand > none.demand);
  // A weaker CEO of the same style does less.
  assert.ok(managerPlan(state, { kind: "ceo", style: "ambitious", rating: 2 }, 0.7).demand < ambitious.demand);
});

test("the front page: profitable but cash-poor, insolvent, short of staff", () => {
  const rich = { ...controlled(), ventures: { ventures: [{ id: "v", name: "Bean There", kind: "cafe", stage: "growing", audience: 600, orders: 1.5, price: 6, unitCost: 2, staff: 6, sites: 1, owner: "Aldwych Holdings", history: [{ date: "2015-11-01", audience: 200, earned: 3000 }, { date: "2015-12-01", audience: 300, earned: 90000 }] }] } };
  // Less free than its last profit is nothing held back: less than a week of its bills is (B-22).
  assert.equal(companySummary(rich, "P1", "Aldwych Holdings").bottleneck, "none");
  const billed = (spent) => ({ ...rich, ventures: { ventures: [{ ...rich.ventures.ventures[0], last: { revenue: spent + 90000, spent, days: 7 } }] } });
  assert.equal(companySummary(billed(20000), "P1", "Aldwych Holdings").bottleneck, "none");
  const poor = companySummary(billed(80000), "P1", "Aldwych Holdings");
  assert.equal(poor.bottleneck, "cash");
  assert.match(poor.reason, /profitable.*less than a week of its bills/);
  assert.equal(companySummary(rich, "P1", "Aldwych Holdings").change, 87000);
  const broke = withPolicy(rich, "P1", "Aldwych Holdings", { committed: [{ id: "lease", sum: 150000 }] });
  assert.equal(companySummary(broke, "P1", "Aldwych Holdings").bottleneck, "insolvency");
  assert.match(companySummary(broke, "P1", "Aldwych Holdings").reason, /Nothing is paid from your own account/);
  const staffed = { ...rich, ventures: { ventures: [{ ...rich.ventures.ventures[0], staff: 1, history: [] }] }, character: { businesses: [{ ...rich.character.businesses[0], bank: 500000 }] } };
  assert.equal(companySummary(staffed, "P1", "Aldwych Holdings").bottleneck, "staff");
});

test("a delegated company's manager hires and markets within its money, once a period", () => {
  let world = { ...controlled(), ventures: { ventures: [{ id: "v", name: "Bean There", kind: "cafe", stage: "growing", audience: 300, staff: 2, sites: 1, owner: "Aldwych Holdings" }] } };
  world.character = { businesses: [{ ...world.character.businesses[0], bank: 400000 }] };
  world = withPolicy(world, "P1", "Aldwych Holdings", { mode: "delegate", manager: { kind: "ceo", name: "Eleanor Whitcombe", style: "ambitious", rating: 5 } });
  const run = settleCompanyPolicies(world, "P1", "2016-01-06", "2016-02-06");
  const venture = normalizeVentures(run.world.ventures).ventures[0];
  assert.equal(venture.staff, 6);
  assert.equal(venture.marketing, "heavy");
  assert.match(run.notes[0], /Eleanor Whitcombe, ambitious/);
  assert.equal(settleCompanyPolicies(run.world, "P1", "2016-01-06", "2016-02-06").world, run.world);
});

test("the chief sets a company's policy and approves a waiting decision in plain words", async () => {
  const { executeAdvisorCommand } = await import("./advisorCommands.js");
  const ctx = { player: "P1", date, round: 1, chief: true };
  const set = executeAdvisorCommand(controlled(), "Set Aldwych Holdings to delegate with £25k protected and a £50k ceiling", { ...ctx, id: "pol" });
  assert.match(set.text, /runs on delegate: £25,000 protected, up to £50,000 per review/);
  const waiting = proposeProject(set.world, "P1", "Aldwych Holdings", { id: "line", what: "A second production line", cost: 60000 }, { date });
  assert.equal(waiting.status, "approval");
  const approved = executeAdvisorCommand(waiting.world, "Approve the second production line", { ...ctx, id: "ok" });
  assert.match(approved.text, /goes ahead: £60,000 paid from Aldwych Holdings on your approval/);
  assert.equal(approved.world.character.businesses[0].bank, 40000);
  assert.equal(executeAdvisorCommand(approved.world, "Approve the second production line", { ...ctx, id: "ok2" }).world, approved.world);
});

test("changing a reserve does not reinstate restricted powers and a manual hold covers one review", async () => {
  const {executeAdvisorCommand} = await import("./advisorCommands.js");
  const {keepEditedCompanyDecisions,policyOf} = await import("./companyDesk.js");
  const company = "Aldwych Holdings";
  const scope = {hire:true, market:false, expand:false};
  const before = withPolicy(controlled(), "P1", company, {mode:"delegate", scope});
  const {world} = executeAdvisorCommand(before,"Set Aldwych Holdings to delegate with £30k protected and a £50k ceiling",
    {player:"P1", date, round:1, chief:true, id:"edit-reserve"});
  assert.equal(policyOf(world,"P1",company).reserve,30000);
  assert.deepEqual(policyOf(world,"P1",company).scope,scope);
  const app = {id:"v", owner:company, name:"Studio", kind:"app", audience:50000, stage:"launched", staff:3};
  const at = staff => ({...world,ventures:{ventures:[{...app,staff}]}});
  const edited = keepEditedCompanyDecisions(at(3),at(4),"P1");
  const first = settleCompanyPolicies(edited,"P1","2016-01-06","2016-01-13");
  assert.deepEqual(first.controls.v.staff,{by:"player",target:4});
  assert.equal(policyOf(first.world,"P1",company).instructions?.v?.staff,undefined);
});
