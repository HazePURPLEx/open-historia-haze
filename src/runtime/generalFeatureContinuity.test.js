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

test("Advisor-started research bills only the days it needs, even in a long skip, then remains completed after reload", async () => {
  const { advisorScienceBlock, daysLeft, fileScienceReply, settleResearch, yearlyCostOf } = await import("./science.js");
  const { addGameDays } = await import("./gameDates.js");
  const player = "Alex", from = "2026-01-01";
  const initial = {
    person: {
      stats: [{ key: "fortune", label: "Fortune", kind: "currency" }, { key: "engineering", label: "Engineering", kind: "index", minimum: 0, maximum: 100 }],
      values: { fortune: 10000, engineering: 10 },
    },
    countryStats: { [player]: { customStats: {} } },
    science: {
      settings: { moneyStat: "fortune", costScale: 1, yearlyCost: [36500], baseDays: [10], fields: [{ name: "Engineering", stat: "engineering" }], auto: false, tierFrom: 100, grantedFrom: 6 },
    },
  };
  const filed = fileScienceReply(initial, [
    "Research is scheduled.",
    "[SCIENCE] tech add | name: Efficient motors | field: Engineering | tier: 1",
    "[SCIENCE] research start | tech: Efficient motors | funding: standard",
  ].join("\n"), { date: from, player });
  assert.equal(filed.changed, true);
  assert.equal(filed.reply, "Research is scheduled.");
  assert.equal(filed.world.person.values.fortune, 10000, "starting the research does not collect future costs");
  const project = filed.world.science.research[0];
  assert.equal(project.progress, 0);
  const needed = daysLeft(filed.world.science, project, { world: filed.world, player });
  assert.ok(needed > 0);
  assert.match(advisorScienceBlock(filed.world.science, { world: filed.world, player }), /Researching: Efficient motors 0%/);
  const cost = Math.round(yearlyCostOf(filed.world.science, project) * needed / 365 * 100) / 100;
  const saved = JSON.parse(JSON.stringify(filed.world));
  // Can afford the actual research, but not the entire time jump's expenses.
  saved.person.values.fortune = cost + 25;
  const finishDate = addGameDays(from, needed);
  const lateDate = addGameDays(from, needed + 40);
  const short = settleResearch(saved, player, from, finishDate, { round: 1 });
  const long = settleResearch(saved, player, from, lateDate, { round: 1 });
  assert.equal(short.discovered.length, 1);
  assert.equal(long.discovered.length, 1);
  assert.equal(long.discovered[0].date, finishDate);
  assert.equal(long.spent, cost);
  assert.equal(long.spent, short.spent);
  assert.equal(long.world.person.values.fortune, 25);
  assert.equal(long.world.person.values.engineering, short.world.person.values.engineering);
  assert.ok(long.world.person.values.engineering > 10);
  assert.equal(long.world.science.research.length, 0);
  const { noteResearchPaid, normalizeCharacter } = await import("./character.js");
  // This is the same ledger operation used by the canonical skip after settling research.
  const filedPayment = noteResearchPaid(long.world, long.spent, lateDate, long.days);
  assert.equal(filedPayment.person.values.fortune, 25, "the receipt records a payment, not a second deduction");
  const restored = JSON.parse(JSON.stringify(filedPayment));
  assert.deepEqual(normalizeCharacter(restored.character).ledger.map(entry => entry.amount), [-cost]);
  const context = advisorScienceBlock(restored.science, { world: restored, player });
  assert.match(context, /Discovered: Efficient motors/);
  assert.doesNotMatch(context, /Researching: Efficient motors/);
  const later = settleResearch(restored, player, lateDate, addGameDays(lateDate, 20), { round: 2 });
  assert.equal(later.spent, 0);
  assert.equal(later.discovered.length, 0);
  assert.equal(later.world.person.values.engineering, restored.person.values.engineering);
});
