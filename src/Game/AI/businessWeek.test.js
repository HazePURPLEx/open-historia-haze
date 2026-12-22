// The fixed integration week. Product acquisition and salary/tax formulas
// have their own suites. Here we supply the agreed operating amounts.
import test from "node:test";
import assert from "node:assert/strict";
import { executeAdvisorCommand } from "../../runtime/advisorCommands.js";
import { fortuneOf, withMoneyIn, withMoneyOut } from "../../runtime/character.js";
import { normalizeWorldState } from "../../runtime/gameState.js";
import { ownershipOf, resolveBusinessOffer } from "../../runtime/businessOffers.js";
import { companyCashDelta } from "../../runtime/businessAccounts.js";
import { companySummary } from "../../runtime/companyDesk.js";
import { walkAway } from "../../runtime/deals.js";
import { buildRecap } from "../../runtime/recap.js";

const reopen = w => normalizeWorldState(JSON.parse(JSON.stringify(w)));
const player = "P", from = "2016-01-01", to = "2016-01-08", company = "Nova Ltd";
const app = { id: "wave", name: "Wave", stage: "growing", owner: company, kind: "app",
  audience: 100, subscription: 5, paying: 100, rate: 0 };
const offer = { id: "o", kind: "slice", who: "Investor", what: company, money: 1000, percent: 10,
  status: "offered", until: "2016-01-30" };

for (const screen of ["Deals", "Investors"]) test(`fixed week reconciles after refusal from ${screen}`, () => {
  const start = reopen({
    countryStats: { P: { customStats: { fortune: 500 } } },
    character: { businesses: [{ id: "co", name: company, bank: 1000, account: true, stake: 90, status: "running" }] },
    ventures: { ventures: [app] }, deals: { offers: [offer], gifts: [{ company, who: "Pat", percent: 10, date: from }],
      deals: [{ id: "d", offerId: offer.id, with: offer.who, status: "talking" }] },
  });
  const ctx = { id: "fund", player, chief: true, date: "2016-01-02", round: 1 };
  const fund = w => executeAdvisorCommand(w, "Please fund Nova Ltd with £200", ctx);
  const funded = reopen(fund(start).world);
  assert.equal(funded.character.businesses[0].bank, 1200);
  assert.equal(fund(funded).world, funded);
  const entry = { company, date: to, taxable: true };
  const sales = withMoneyIn(funded, player, { ...entry, text: "Subscriptions", amount: 350 });
  const costs = withMoneyOut(sales.world, player, { ...entry, text: "Running costs", amount: 140 });
  const result = sales.paid - costs.paid;
  const close = { ...app, audience: app.audience + 12 - 2, earned: result,
    last: { days: 7, revenue: sales.paid, spent: costs.paid },
    history: [{ from, date: to, days: 7, operatingResult: result, earned: result, audience: 110 }] };
  const trading = { ...costs.world, ventures: { ventures: [close] } };
  const decide = world => screen === "Deals"
    ? { ...world, deals: walkAway(world.deals, "d", {date: to}) }
    : resolveBusinessOffer(world, {offerId: offer.id, decision: "refuse", player, date: to}).world;
  const declined = decide(trading);
  const end = reopen(declined);
  const firm = end.character.businesses[0];
  assert.equal(fortuneOf(end, player), 300);
  assert.equal(firm.bank, 1410);
  assert.equal(firm.stake, 90);
  assert.deepEqual(firm.books.map(row => row.amount), [200, 350, -140]);
  assert.equal(end.deals.offers[0].status, "refused");
  assert.equal(end.deals.deals[0].status, "declined");
  assert.equal(ownershipOf(end, company).holders.find(h => h.who === "Pat").percent, 10);
  assert.deepEqual(reopen(decide(end)), end);
  assert.deepEqual(companySummary(end, player, company, {cashDeltaOf: companyCashDelta}).period,
    {from, to, days:7, operatingResult:210, changePerDay:null, cashDelta:410});
  const recap = buildRecap({ before: start, after: end, from, to });
  const { ventures, companies, waiting } = recap.business;
  assert.equal(ventures[0].users, 110);
  assert.equal(ventures[0].change, 10);
  assert.equal(ventures[0].earned, 210);
  assert.equal(ventures[0].earned / recap.days, 30);
  assert.equal(companies[0].bankChange, 410);
  assert.deepEqual(waiting, []);
});
