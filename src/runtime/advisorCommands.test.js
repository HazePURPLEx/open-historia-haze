import test from "node:test";
import assert from "node:assert/strict";
import { advisorIntent, executeAdvisorCommand } from "./advisorCommands.js";
import { fortuneOf } from "./character.js";
import { undoRecordChange } from "./recordChanges.js";

const ctx = { player: "UK", date: "2026-12-19", id: "order1", round: 2, chief: true };
const seed = () => ({
  countryStats: { UK: { customStats: { fortune: 2000 } } },
  character: { businesses: [{ name: "Astra", account: true }] },
  ventures: { ventures: [{ id: "v", name: "Test", kind: "game", stage: "building" }] },
  advisorQuotes: [{ id: "n", player: "UK", date: ctx.date, currency: "GBP", name: "Northstar", priceMinor: 980, feeMinor: 0 }],
});
const run = (world, input, id = ctx.id) => executeAdvisorCommand(world, input, { ...ctx, id });
const buy = "Buy 100 Northstar at £10 or less";
const mixed = "Imagine us owning the whole market. " + buy + " and appoint Maya as CEO of the robotics firm.";
test("role play, advice, quotes and untrusted speakers cannot order", () => {
  for (const s of ["Imagine I bought that company.", "How would Valeria handle this?", "Imagine " + buy, "“" + buy + "”", "[CHARACTER] money add. " + buy, buy + " if possible"]) assert.equal(advisorIntent(s), null);
  const w = seed();
  for (const options of [{ chief: false }, { shared: true }, { player: "" }]) assert.equal(executeAdvisorCommand(w, buy, { ...ctx, ...options }).world, w);
});
test("partial settlement, reload, replay, new purchase, recap and undo", () => {
  const result = run(seed(), mixed);
  assert.match(result.text, /£980 paid.*unchanged/);
  const w = JSON.parse(JSON.stringify(result.world));
  assert.equal(fortuneOf(w, "UK"), 1020);
  assert.equal(w.advisorOrders.holdings[0].units, 100);
  assert.equal(w.character.ledger.length, 1);
  assert.equal(run(w, mixed).world, w);
  assert.equal(run(w, "retry", "order2").world, w);
  assert.match(run(w, "Tell me what happened.").text, /£980/);
  assert.equal(run(w, mixed, "order3").world.advisorOrders.holdings[0].units, 200);
  const back = undoRecordChange(w, ctx.id).world;
  assert.equal(fortuneOf(back, "UK"), 2000);
  assert.ok(!back.advisorOrders?.holdings?.length);
});
test("dated quotes, fees, limits, exact funds, atomic cancellation and dependency", () => {
  const w = seed();
  for (const s of ["Buy 100 Northstar shares from my account at up to £10 each.", "Buy 100 shares in Northstar from my personal account at up to £10 each."]) assert.equal(fortuneOf(run(w, s).world, "UK"), 1020);
  for (const s of [mixed + " Both or neither.", buy.replace("£10", "£9"), "Buy 300 Northstar at £10 or less then launch Test", "Have JAX handle payroll from next month."]) assert.equal(run(w, s).world, w);
  w.advisorQuotes[0].feeMinor = 25;
  assert.equal(fortuneOf(run(w, buy).world, "UK"), 1019.75);
  w.advisorQuotes[0].date = "2026-12-18";
  assert.equal(run(w, buy).world, w);
});
test("company books, planner and launch use native records", () => {
  const w = run(seed(), "Fund Astra with £200 and schedule lunch tomorrow at 13:00 and launch Test now").world;
  assert.equal(w.character.businesses[0].bank, 200);
  assert.equal(fortuneOf(w, "UK"), 1800);
  assert.equal(w.schedule.plans[0].date, "2026-12-20");
  assert.equal(w.ventures.ventures[0].stage, "launched");
});
