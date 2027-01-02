// The days on which something he has to answer for falls due, and that a skip and running time both stop on them, with one rule for both.
import test from "node:test";
import assert from "node:assert/strict";
import { dueStop, dueToday, DUE } from "./dueStops.js";
import { nextStretch } from "./live/liveDays.js";
import { withRule } from "./rules/builtIn.js";
import { dayThatStops, daysToVote } from "./votes.js";

const DAY = "2016-06-01", HIM = "Robin Hale";
const world = (more = {}) => ({ playerCountry: HIM, deals: { deals: [{ id: "one", with: "Hart & Co", status: "talking", turn: "him", next: { date: "2016-06-09", what: "Your answer on the price" } }, { id: "two", with: "Nobody", status: "talking", turn: "them", next: { date: "2016-06-03", what: "Their answer" } }] }, ...more });
const meets = { schedule: { plans: [{ id: "p1", date: "2016-06-04", part: "evening", what: "Dinner", kind: "social", with: "Ann Lee", status: "planned" }] } };

test("a skip stops on the day a deal asks something of him, and not on one that waits for the others", () => {
  assert.deepEqual([dayThatStops(world(), { from: DAY }).date, dayThatStops(world(), { from: DAY }).name], ["2016-06-09", "Due today with Hart & Co: Your answer on the price"]);
  assert.equal(daysToVote(world(), { from: DAY, days: 30 }).days, 8); assert.equal(daysToVote(world(), { from: DAY, days: 5 }).days, 5, "a shorter one is left alone");
  assert.equal(dueStop(world(), { from: "2016-06-09" }), null, "and goes on from the day itself");
});
test("time that runs stops for somebody he is to meet as well, which a skip asks about itself", () => {
  const both = world(meets); assert.equal(dayThatStops(both, { from: DAY }).date, "2016-06-09");
  const next = nextStretch(both, { from: DAY, player: HIM, month: true }); assert.deepEqual([next.to, next.stops], ["2016-06-04", { date: "2016-06-04", name: "Today you meet Ann Lee: Dinner", vote: false }]);
});
test("the rule taken out, neither stops", () => {
  const free = world({ ...meets, builtInRules: withRule({}, DUE, "") }); assert.equal(dayThatStops(free, { from: DAY }), null); assert.equal(nextStretch(free, { from: DAY, player: HIM, month: true }).stops, null);
});
test("Today has what falls due on the day itself", () => {
  assert.deepEqual(dueToday(world(meets), "2016-06-04").map(({ name, go }) => [name, go]), [["Today you meet Ann Lee: Dinner", { tab: "schedule" }]]); assert.deepEqual(dueToday(world(meets), "2016-06-05"), []); assert.deepEqual(dueToday(null, DAY), []);
});
