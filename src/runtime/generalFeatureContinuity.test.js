/*! Open Historia — general feature continuity regression tests. AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { fileVentureReply, advisorVenturesBlock, plansOfPeriod, settleVentures, keepsVentures } from "./ventures.js";
import { fileScheduleReply, settleSchedule } from "./schedule.js";
import { withMoneyIn, withMoneyOut, fortuneOf } from "./character.js";

test("a native venture and work plan survive reload, settle only when due, and feed the next Advisor context", () => {
  const player = "Alex";
  const from = "2026-01-01", to = "2026-01-11";
  const venture = fileVentureReply({ countryStats: { [player]: { customStats: { fortune: 1000 } } } },
    "Started.\n[VENTURE] add | name: Juniper Channel | kind: YouTube | stage: launched | audience: 10000 | quality: 60 | costs: 30", { date: from });
  assert.equal(venture.changed, true);
  assert.equal(keepsVentures(venture.world), true);
  assert.match(advisorVenturesBlock(venture.world.ventures, { player, date: from }), /Juniper Channel/);
  const scheduled = fileScheduleReply(venture.world, [
    "[SCHEDULE] plan add | date: 2026-01-05 | what: Work on Juniper Channel",
    "[SCHEDULE] plan add | date: 2026-01-20 | what: Work on Juniper Channel",
  ].join("\n"), { date: from });
  assert.equal(scheduled.changed, true);
  assert.equal(scheduled.world.schedule.plans.length, 2);
  // Reload the saved world before the time skip.
  let world = JSON.parse(JSON.stringify(scheduled.world));
  assert.equal(fortuneOf(world, player), 1000, "planning is not settlement");
  const period = settleSchedule(world, from, to, { player });
  world = period.world;
  assert.equal(world.schedule.plans.find(plan => plan.date === "2026-01-05").status, "done");
  assert.equal(world.schedule.plans.find(plan => plan.date === "2026-01-20").status, "planned");
  const plans = plansOfPeriod(world, from, to);
  assert.equal(plans.length, 1);
  const settled = settleVentures(world.ventures, from, to, { plans });
  const withoutWork = settleVentures(world.ventures, from, to, { plans: [] });
  assert.ok(settled.ventures.ventures[0].audience > withoutWork.ventures.ventures[0].audience);
  assert.ok(settled.payments.length > 0);
  world = { ...world, ventures: settled.ventures };
  let balance = 1000;
  for (const entry of settled.payments) {
    const result = withMoneyIn(world, player, { amount: entry.amount, text: entry.name, date: to });
    world = result.world;
    balance += result.paid;
  }
  for (const entry of settled.costs) {
    const result = withMoneyOut(world, player, { amount: entry.amount, text: entry.name, date: to });
    world = result.world;
    balance -= result.paid;
  }
  const restored = JSON.parse(JSON.stringify(world));
  assert.ok(Math.abs(fortuneOf(restored, player) - balance) < 0.01);
  assert.match(advisorVenturesBlock(restored.ventures, { player, date: to }), /NEW from the time skip just past/);
  assert.equal(plansOfPeriod(restored, to, "2026-01-21").length, 1, "the finished day is not counted in the next period");
});
