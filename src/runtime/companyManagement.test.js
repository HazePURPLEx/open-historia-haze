/*! Open Historia — Agent 3 management contract and save checks. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import test from "node:test";
import { authoriseProject, availableOf, companySummary, policyOf, proposeProject, keepCompanyDecision, settleCompanyPolicies, withPolicy, withPolicyRevoked } from "./companyDesk.js";
import { planCompany } from "./companyManagement.js";
import { normalizeVentures, settleVentures, venturesOwners } from "./ventures.js";
import { withRecordChange, undoRecordChange } from "./recordChanges.js";

const player = "P", company = "Arc", from = "2016-01-02", to = "2016-01-09";
const ceo = { kind: "ceo", name: "Lou", style: "ambitious" };
const app = (id, attrs = {}) => ({
  id, name: "Note " + id, kind: "app", owner: company, stage: "growing", started: "2016-01-01",
  // (Each earns enough to pay the people it needs, in cash, so that none of it is in the company's budget.)
  staff: 0, wage: 36500, audience: 5000, marketing: "none", rate: 1.3, cash: true, ...attrs,
});
const base = (ventures, bank = 500000) => ({
  countryStats: { P: { customStats: { fortune: 500 } } },
  character: { businesses: [{ id: "bank", name: company, status: "running", stake: 90, account: true, bank }] },
  ventures: { ventures, settings: { manager: "JAX" } },
});
const policy = (world, change = {}) => withPolicy(world, player, company, { mode: "delegate", manager: ceo, ...change });
const read = world => policyOf(world, player, company);
const week = w => settleCompanyPolicies(w, player, from, to);
const reload = value => JSON.parse(JSON.stringify(value));
const bank = w => w.character.businesses[0].bank;

test("40 to 41 is one CEO target and one payroll, explicit marketing off wins", () => {
  const world = policy(base([app("v1", { staff: 40, audience: 205000, auto: true })], 1000000));
  const run = week(world);
  assert.deepEqual(run.controls.v1, {
    staff: { by: "ceo", target: 41 }, marketing: { by: "player", level: "none", maxSpend: 0 },
  });
  assert.equal(bank(run.world), 1000000);
  assert.equal(world.ventures.ventures[0].staff, 40);
  assert.equal(run.world.ventures.ventures[0].staff, 41);
  const posted = settleVentures(run.world.ventures, from, to, { owners: venturesOwners(world, player),
    lines: ["venture update | name: Note v1 | staff: +1 | marketing: heavy"], controls: run.controls });
  assert.equal(posted.ventures.ventures[0].last.wages, 28700);
  assert.equal(posted.costs.length, 1);
  const saved = reload(run.world), again = week(saved);
  assert.equal(again.world, saved);
  assert.deepEqual(again.controls, run.controls);
  assert.deepEqual(again.notes, []);
  assert.equal(read(saved).review.actions[0].cost, 700);
  assert.equal(read(saved).review.actions[0].who, "Lou");
  assert.equal(read(saved).review.actions[0].date, to);
});

test("no manager grants no new authority, JAX operates only the venture assigned to it", () => {
  const none = policy(base([app("v1"), app("v2", { auto: true })]), { manager: { kind: "none" } });
  const run = week(none);
  assert.equal(run.controls.v1?.staff, undefined);
  assert.deepEqual(run.controls.v2.staff, { by: "jax", target: 1 });
  assert.equal(read(run.world).review.actions.find(r => r.field === "staff").who, "JAX");
  assert.deepEqual(week({}).controls, {});
  assert.deepEqual(week(base([app("v1")])).controls, {});
  assert.deepEqual(settleCompanyPolicies(none, "B", from, to).controls, {});
  assert.equal(settleCompanyPolicies(none, player, to, from).world, none);
});

test("JAX, scoped authority, player holds, expiry and revocation", () => {
  const w = policy(base([app("v1", { auto: true, marketing: undefined })]), { manager: { kind: "advisor", name: "JAX" } });
  const managed = week(w);
  assert.deepEqual(managed.controls.v1.staff, { by: "jax", target: 1 });
  assert.equal(managed.controls.v1.marketing.level, "light");
  assert.equal(managed.controls.v1.marketing.maxSpend, 100);
  for (const state of [
    withPolicyRevoked(w, player, company), policy(w, { scope: { hire: false, market: false } }),
    policy(w, { until: "2016-01-08" }), policy(w, { until: "invalid" }),
  ]) {
    const result = week(state);
    assert.deepEqual(result.controls.v1.staff, { by: "policy", target: 0 });
    assert.deepEqual(result.controls.v1.marketing, { by: "policy", level: "none", maxSpend: 0 });
    assert.equal(read(result.world).review.actions.every(a => a.status === "held"), true);
  }
  const hold = week(keepCompanyDecision(w, player, company, "v1", "staff"));
  assert.deepEqual(hold.controls.v1.staff, { by: "player", target: 0 });
  const revoked = withPolicyRevoked(reload(managed.world), player, company);
  const next = settleCompanyPolicies(revoked, player, to, "2016-01-16");
  assert.equal(next.controls.v1.marketing.maxSpend, 0);
  assert.equal(next.world.ventures.ventures[0].marketing, "none");
  assert.equal(next.controls.v1.staff.target, 1);
});

test("reserve and commitments leave only one hire across two ventures, even with a high valuation", () => {
  const w = policy(base([app("a"), app("b")], 19000), { reserve: 200, committed: [{ id: "lease", sum: 100 }] });
  w.character.businesses[0].valuation = 1e9;
  const result = week(w);
  assert.deepEqual(result.world.ventures.ventures.map(v => v.staff), [1, 0]);
  assert.equal(bank(result.world), 19000);
  assert.equal(result.world.countryStats.P.customStats.fortune, 500);
  const [waiting] = read(result.world).decisions;
  assert.equal(waiting.status, "waits");
  assert.equal(waiting.cost, 700);
  assert.equal(waiting.ventureId, "b");
  assert.equal(result.controls.b.staff.target, 0);
  const again = settleCompanyPolicies(reload(result.world), player, to, "2016-01-16");
  assert.equal(again.controls.b.staff.target, 0, "existing payroll has first call next week");
  assert.equal(read(again.world).decisions.length, 1);
});

test("shared marketing allowance, owner approval and no premature charge", () => {
  const ventures = ["a","b"].map(id => app(id, { audience: 100, marketing: undefined }));
  const w = policy(base(ventures, 5000), { ceiling: 1500 });
  const first = week(w);
  assert.equal(first.controls.a.marketing.maxSpend, 1500);
  assert.equal(first.controls.b.marketing.maxSpend, 0);
  const [proposal] = read(first.world).decisions;
  assert.equal(proposal.status, "approval");
  const yes = authoriseProject(reload(first.world), player, company, proposal.id, { date: to });
  assert.equal(yes.status, "approved");
  assert.equal(bank(yes.world), 5000);
  assert.equal(authoriseProject(yes.world, player, company, proposal.id, { date: to }).world, yes.world);
  const second = settleCompanyPolicies(reload(yes.world), player, to, "2016-01-16");
  assert.equal(second.controls.b.marketing.by, "player");
  assert.equal(second.controls.b.marketing.maxSpend, 1500);
  assert.equal(bank(second.world), 5000);
  assert.equal(read(second.world).decisions.length, 0);
  const stopped = withPolicyRevoked(reload(second.world), player, company);
  const third = settleCompanyPolicies(stopped, player, "2016-01-16", "2016-01-23");
  assert.equal(third.controls.b.marketing.maxSpend, 0);
  assert.equal(third.controls.b.marketing.level, "none");
});

test("a site is reserved across sibling projects and owner approval never posts opening costs", () => {
  const sites = ["a","b"].map(id => app(id, { kind: "cafe", audience: 800, staff: 6, wage: 0, sites: 1, siteRent: 0 }));
  const w = policy(base(sites, 100000), { scope: { expand: true }, ceiling: 100000 });
  const run = week(w);
  assert.deepEqual(run.world.ventures.ventures.map(v => v.opening || 0), [1, 0]);
  assert.equal(bank(run.world), 100000);
  assert.equal(availableOf(run.world, player, company), 40000);
  assert.equal(read(run.world).decisions.at(-1).status, "waits");
  const pending = week(policy(base([sites[0]], 100000), { scope: { expand: true }, ceiling: 1000 }));
  const id = read(pending.world).decisions[0].id;
  const approved = authoriseProject(reload(pending.world), player, company, id, { date: to });
  assert.equal(bank(approved.world), 100000);
  assert.equal(approved.world.ventures.ventures[0].opening, 1);
  assert.equal(authoriseProject(approved.world, player, company, id).world, approved.world);
  const settled = settleVentures(approved.world.ventures, to, "2016-01-16", { owners: venturesOwners(approved.world, player) });
  assert.equal(settled.ventures.ventures[0].last.opened, 60000);
});

test("real undo after reload restores the decision and venture together", () => {
  const w = policy(base([app("v1")]));
  const changed = withRecordChange(w, week(w).world, { id: "review", player, date: to });
  const undone = undoRecordChange(reload(changed), "review");
  assert.equal(undone.blocked || "", "");
  assert.equal(read(undone.world).review, undefined);
  assert.deepEqual(normalizeVentures(undone.world.ventures), normalizeVentures(w.ventures));
  assert.equal(week(undone.world).controls.v1.staff.target, 1);
});

test("one day at £100 and seven at £700 have identical operating rates", () => {
  const history = [
    { date: from, days: 1, operatingResult: 100 },
    { date: to, from, operatingResult: 700 },
  ];
  const report = rows => companySummary(base(rows), player, company, { cashDeltaOf: () => 410 }).period;
  const v = app("v1", { history, earned: 1e8 });
  assert.deepEqual(report([v]), { from, to, days: 7, operatingResult: 700, changePerDay: 0, cashDelta: 410 });
  assert.equal(report([v, app("v2", { history })]).operatingResult, 1400);
  assert.equal(report([v, app("v2", { history: history.slice(0,1) })]).operatingResult, null);
  assert.equal(report([app("a", { history: history.slice(1) })]).changePerDay, null);
  assert.equal(report([app("a", { earned: 1e8, history: [] })]).operatingResult, null);
  assert.equal(report([app("a", { history: [{ date: to, days: 7, earned: 5000 }] })]).operatingResult, null);
  assert.equal(report([app("a", { history: [{ date: to, days: 6, from, operatingResult: 500 }] })]).cashDelta, null);
  assert.equal(companySummary(base([v]), player, company).period.cashDelta, null);
});
test("the shared week uses posted cash and keeps funding out of operating results", async () => {
  const { withMoneyIn, withMoneyOut, fortuneOf } = await import("./character.js");
  const date = "2016-01-03";
  const history = [{ date: to, from, days: 7, operatingResult: 350 - 140, audience: 100 + 12 - 2 }];
  let state = base([app("v1", { audience: 110, paying: 100, rate: 0, history })], 1000);
  state = withMoneyOut(state, player, { amount: 200, date, text: "Owner funding" }).world;
  state = withMoneyIn(state, player, { company, amount: 200, date, text: "Owner funding" }).world;
  state = withMoneyIn(state, player, { company, amount: 350, date: to, text: "Subscriptions" }).world;
  state = withMoneyOut(state, player, { company, amount: 140, date: to, text: "Operating costs" }).world;
  const cashDeltaOf = (world, firm, a, b) => {
    assert.deepEqual([firm, a, b], [company, from, to]);
    return world.character.businesses[0].books.filter(row => row.date > a && row.date <= b)
      .reduce((sum, row) => sum + row.amount, 0);
  };
  const untouched = reload(state);
  for (const w of [state, reload(state)]) {
    const { cash, period } = companySummary(w, player, company, { cashDeltaOf });
    assert.equal(w.ventures.ventures[0].audience, 110);
    assert.deepEqual([period.operatingResult, period.operatingResult / period.days, period.cashDelta], [210, 30, 410]);
    assert.deepEqual([cash, fortuneOf(w, player), w.character.businesses[0].stake], [1410, 300, 90]);
    assert.equal(companySummary(w, player, company, { cashDeltaOf: () => null }).period.cashDelta, null);
    assert.deepEqual(w, untouched);
  }
});

test("an approved direct project posts once to company books and cannot spend the reserve twice", () => {
  const world = policy(base([], 1000), { scope: { expand: true }, ceiling: 600, reserve: 200 });
  const propose = (w, id, cost) => proposeProject(w, player, company, { id, what: id, cost }, { date: to });
  const first = propose(world, "desk", 500.25);
  assert.equal(first.status, "done");
  assert.equal(bank(first.world), 499.75);
  assert.equal(propose(first.world, "screen", 300).status, "waits");
  assert.equal(propose(first.world, "bench", 100).status, "approval");
  const replay = propose(reload(first.world), "desk", 500.25);
  assert.deepEqual(replay.world.character.businesses[0].books.map(x => x.amount), [-500.25]);
  assert.equal(replay.world.countryStats.P.customStats.fortune, 500);
});

test("holding marketing respects the current option and never lets an old decision restore a later edit", () => {
  const w = policy(base([app("v1", { marketing: "light" })]));
  const instructed = keepCompanyDecision(w, player, company, "v1", "marketing");
  instructed.ventures.ventures[0].marketing = "none";
  const run = week(instructed);
  assert.deepEqual(run.controls.v1.marketing, { by: "player", level: "none", maxSpend: 0 });
  assert.deepEqual(read(run.world).instructions, {});
  assert.throws(() => keepCompanyDecision(w, player, "Elsewhere", "v1", "staff"));
});

test("split reviews preserve a stable paid team across reload and reject stale reviews", () => {
  const world = policy(base([app("v1", { staff: 1, audience: 10000 })]));
  const first = week(world);
  const split = settleCompanyPolicies(reload(first.world), player, to, "2016-01-16");
  const whole = settleCompanyPolicies(world, player, from, "2016-01-16");
  assert.deepEqual(split.controls, whole.controls);
  assert.equal(bank(whole.world), bank(split.world));
  assert.equal(read(split.world).review.actions[0].cost, 0);
  const stale = settleCompanyPolicies(split.world, player, "2016-01-01", "2016-01-06");
  assert.deepEqual(read(stale.world), read(split.world));
});

test("an owner approval remains pending when the next review cannot fund it", () => {
  const world = policy(base([app("v1")], 1000), { ceiling: 50 });
  const run = week(world);
  const approval = authoriseProject(run.world, player, company, read(run.world).decisions[0].id, { date: to });
  const short = withPolicy(approval.world, player, company, { reserve: 800 });
  const delayed = settleCompanyPolicies(reload(short), player, to, "2016-01-16");
  assert.equal(read(delayed.world).decisions[0].approved, true);
  assert.equal(delayed.controls.v1.staff.target, 0);
  const funded = withPolicy(delayed.world, player, company, { reserve: 0 });
  const next = settleCompanyPolicies(reload(funded), player, "2016-01-16", "2016-01-23");
  assert.deepEqual(next.controls.v1.staff, { by: "player", target: 1 });
  assert.equal(read(next.world).decisions.length, 0);
});

test("one pinned review expires without cancelling a permanent manual campaign", () => {
  const w = policy(base([app("a", { marketing: undefined }), app("b", { marketing: "light" })]));
  const first = week(w);
  const pinned = keepCompanyDecision(first.world, player, company, "a", "marketing");
  const held = settleCompanyPolicies(reload(pinned), player, to, "2016-01-16");
  assert.equal(held.controls.a.marketing.by, "player");
  assert.equal(held.controls.a.marketing.level, "heavy");
  const stopped = withPolicyRevoked(reload(held.world), player, company);
  const next = settleCompanyPolicies(stopped, player, "2016-01-16", "2016-01-23");
  assert.equal(next.controls.a.marketing.level, "none");
  assert.equal(next.controls.b.marketing.level, "light");
});

test("an authorised opening budgets its team once and respects a staffing hold", () => {
  const cafe = app("c", { kind: "cafe", audience: 800, staff: 6, sites: 1, siteRent: 0 });
  const setup = bank => policy(base([cafe], bank), { scope: { expand: true }, ceiling: 100000 });
  const w = setup(100000);
  const opened = week(w);
  assert.equal(opened.controls.c.staff.target, 12);
  assert.equal(opened.world.ventures.ventures[0].staff, 12);
  assert.equal(read(opened.world).review.actions[0].target, 12);
  const held = week(keepCompanyDecision(w, player, company, "c", "staff"));
  assert.deepEqual(held.controls.c.staff, { by: "player", target: 6 });
  assert.equal(held.world.ventures.ventures[0].opening, 1);
  const short = week(setup(65000));
  assert.equal(short.world.ventures.ventures[0].opening || 0, 0);
  assert.equal(short.controls.c.staff.target, 6);
  assert.equal(read(short.world).decisions.at(-1).status, "waits");
});

test("a legacy site decision survives reload and approval reserves the opening without a debit", () => {
  const cafe = app("c", { kind: "cafe", audience: 800, staff: 6, sites: 1, siteRent: 0 });
  const decision = { id: "c-site-2", what: "Another site for Note c", cost: 60000, status: "approval" };
  const w = policy(base([cafe], 400000), { scope: { expand: true }, ceiling: 1000, decisions: [decision] });
  assert.equal(read(week(w).world).decisions.at(-1).ventureId, "c");
  const approved = authoriseProject(reload(w), player, company, decision.id, { date: from });
  assert.equal(bank(approved.world), 400000);
  assert.equal(approved.world.ventures.ventures[0].opening, 1);
  assert.equal(week(approved.world).controls.c.staff.target, 6);
  assert.equal(week(withPolicy(approved.world, player, company, { ceiling: 10000 })).controls.c.staff.target, 12);
});

test("a manager hires whom the company can go on paying: from what it takes, and from savings that last (B-20)", () => {
  const month = "2016-02-01";
  const rich = app("z", { quality: 95, audience: 260000, subscription: 5, paying: 100, rate: 0.04, cash: false, auto: true });
  const setup = (attrs = {}, bank = 127066, change = {}) => policy(base([{ ...rich, ...attrs }], bank), { manager: { kind: "advisor", name: "JAX", style: "balanced" }, ...change });
  const run = (w) => settleCompanyPolicies(w, player, from, month);
  const staff = (w) => run(w).world.ventures.ventures[0].staff;
  // Arc: £127,066 in the bank and about £1.3m a month coming in. All 52 it needs, though a month of them costs more
  // than the bank holds.
  assert.equal(staff(setup()), 52);
  assert.equal(read(run(setup()).world).decisions.length, 0);
  // Little coming in: never a team one good balance pays for a month. Those hired can be paid for six.
  const poor = { cash: true, marketing: "none" };
  for (const bank of [60000, 200000]) {
    const some = staff(setup(poor, bank));
    assert.ok(some > 0 && some < 52, `${bank}: ${some}`);
    assert.ok(some * 36500 * 180 / 365 <= bank, `${some} for six months out of ${bank}`);
  }
  // Out of takings alone too: as many as they leave room for.
  const modest = staff(setup({ paying: 3 }, 0));
  assert.ok(modest > 0 && modest * 36500 * 30 / 365 <= 260000 * 0.03 * 5 + 260000 * 0.05, String(modest));
  // Protected cash hires nobody, and one paid in cash brings the account nothing.
  assert.equal(staff(setup(poor, 60000, { reserve: 60000 })), 0);
  assert.ok(staff(setup({ cash: true }, 60000)) < 52);
  // One that brings nothing needs nobody, whatever there is in the bank.
  assert.equal(staff(setup({ subscription: 0, paying: 0, rate: 0 }, 200000)), 0);
});

test("the wages of those hired from savings are kept from marketing, and his own approval is his to give (B-20)", () => {
  const month = "2016-02-01";
  const free = app("z", { quality: 95, audience: 260000, marketing: undefined, auto: true });
  const w = policy(base([free], 60000), { manager: { kind: "advisor", name: "JAX", style: "balanced" } });
  const run = settleCompanyPolicies(w, player, from, month);
  const v = run.world.ventures.ventures[0];
  assert.ok(v.staff * 36500 * 180 / 365 + run.controls.z.marketing.maxSpend <= 60000);
  const full = 52, cost = full * 36500 * 30 / 365;
  const approved = withPolicy(base([free], 200000), player, company, { mode: "delegate", manager: { kind: "advisor", name: "JAX", style: "balanced" },
    decisions: [{ id: "d", ventureId: "z", field: "staff", target: full, cost: cost + 1, routine: true, approved: true, status: "approval", what: "52 staff" }] });
  assert.equal(settleCompanyPolicies(approved, player, from, month).world.ventures.ventures[0].staff, full);
});

test("a new site is never paid from takings that have not come in yet (B-20)", () => {
  const cafe = app("c", { kind: "cafe", audience: 800, staff: 6, wage: 0, sites: 1, siteRent: 0, orders: 5, price: 1000 });
  const w = policy(base([cafe], 50000), { scope: { expand: true }, ceiling: 100000 });
  const opened = week(w);
  assert.equal(opened.world.ventures.ventures[0].opening || 0, 0);
  assert.equal(read(opened.world).decisions.at(-1).status, "waits");
});

test("a manager lets go of those it hired before the money runs out, never one he ordered, and hires nobody straight after (B-26)", () => {
  const plan = (bank, venture, { from = "2016-01-01", to = "2016-01-31" } = {}) => planCompany({ policy: { mode: "delegate", ceiling: 0, scope: { hire: true, market: false, expand: false }, decisions: [], instructions: {} }, manager: { kind: "advisor", name: "JAX" },
    ventures: normalizeVentures({ ventures: [{ id: "v", name: "Free", kind: "app", owner: "Co", stage: "growing", audience: 400000, quality: 80, wage: 36500, rate: 1.3, cash: true, ...venture }] }).ventures, owners: venturesOwners({ character: { businesses: [{ id: "c", name: "Co", status: "running", stake: 100, account: true, bank }] } }, "P"), from, to, available: bank, marketingPlan: () => "none" });
  const after = (result) => result.changes.get("v");
  const cut = plan(9000, { staff: 20, managerHired: 16, staffOrder: 4 });
  assert.ok(after(cut).staff < 20 && after(cut).staff >= 4, `${after(cut).staff}`);
  assert.equal(after(cut).managerHired, 16 - (20 - after(cut).staff));
  assert.match(cut.actions.find((row) => row.field === "staff").reason, /the money was running out/);
  assert.equal(after(plan(9000, { staff: 20, managerHired: 20, staffOrder: 20 })), undefined, "all of them his: none go");
  assert.equal(after(plan(9000, { staff: 20 })), undefined, "nor any who were there before it");
  assert.equal(after(plan(5000000, { staff: 20, managerHired: 16 }))?.staff >= 20, true, "with money to last, none go");
  // Money comes in the next month: nobody is hired for two months after.
  const next = { from: "2016-01-31", to: "2016-03-01" };
  assert.equal(after(plan(5000000, { ...after(cut) }, next))?.staff ?? after(cut).staff, after(cut).staff);
  assert.ok(after(plan(5000000, { ...after(cut) }, { from: "2016-04-01", to: "2016-05-01" })).staff > after(cut).staff);
});
