/*! Open Historia — tests of one plan put on several days at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/planOnDays.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { withPlanOn } from "./schedule.js";

const GYM = { what: "Gym session", kind: "training", part: "morning", time: "", where: "", with: "", source: "you" };
test("one plan goes on each day picked, once, and a day that has it keeps it", () => {
  const once = withPlanOn(null, GYM, ["2016-01-04", "2016-01-06", "2016-01-06", "nonsense"]);
  assert.deepEqual(once.plans.map((plan) => [plan.date, plan.part, plan.kind]), [["2016-01-04", "morning", "training"], ["2016-01-06", "morning", "training"]]);
  assert.equal(new Set(once.plans.map((plan) => plan.id)).size, 2);
  assert.equal(withPlanOn(once, GYM, ["2016-01-04", "2016-01-08"]).plans.length, 3);
  assert.equal(withPlanOn(once, { ...GYM, part: "evening" }, ["2016-01-04"]).plans.length, 3);
});
test("every week from now makes one routine of it, on those days, and leaves no plan behind", () => {
  const week = withPlanOn(null, GYM, ["2016-01-04", "2016-01-06", "2016-01-08"], { weekly: true, from: "2016-01-02" });
  assert.equal(week.plans.length, 0); assert.equal(week.entries.length, 1);
  assert.deepEqual([week.entries[0].kind, week.entries[0].every, week.entries[0].trains], ["routine", "Mon, Wed, Fri", "training"]);
});
