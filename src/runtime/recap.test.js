// Run the tests: node --test src/runtime/recap.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { buildRecap, recapFor, recapTitle, withRecap } from "./recap.js";
import { normalizeSchedule, settleSchedule, withPlan } from "./schedule.js";

const person = (values) => ({ stats: [{ key: "intellect", label: "Intellect", kind: "number" }, { key: "charm", label: "Charm", kind: "number" }], values });

const before = {
  person: person({ intellect: 40, charm: 27 }),
  character: { ledger: [{ date: "2016-01-01", text: "Allowance", amount: 100 }] },
  circle: { people: [{ name: "Dr Petrie", group: "people", notes: "Tutor" }, { name: "Tom", group: "friend" }] },
  household: { log: { nights: [{ name: "Mia", date: "2015-12-30" }] } },
  schedule: withPlan(withPlan({
    settings: { home: "Oxford" },
    entries: [{ kind: "work", what: "Lectures", every: "weekdays", builds: "intellect +1" }],
    away: [{ date: "2016-01-05", until: "2016-01-06", where: "Barcelona", why: "holiday" }],
  }, { date: "2016-01-01", part: "evening", what: "Dinner", with: "Tom" }), { date: "2016-01-04", what: "Tutorial", with: "Dr Petrie" }),
};

const afterSkip = () => {
  const settled = settleSchedule(before, "2016-01-01", "2016-01-08", {
    lines: ["plan | date: 2016-01-04 | what: Tutorial | status: missed | outcome: He overslept."],
  });
  return {
    ...settled.world,
    person: person({ intellect: 41, charm: 27 }),
    character: { ledger: [...before.character.ledger, { date: "2016-01-08", text: "Hostel, Barcelona", amount: -120 }, { date: "2016-01-08", text: "Rose Media, 7 days", amount: 300 }] },
    circle: { people: [{ name: "Dr Petrie", group: "people", notes: "Tutor; annoyed he missed it" }, { name: "Tom", group: "friend" }] },
    household: { log: { nights: [...before.household.log.nights, { name: "Mia", date: "2016-01-03" }, { name: "Mia", date: "2016-01-07" }] } },
  };
};

test("a week's recap: where he was, his plans, routines, stats, money, people and nights", () => {
  const recap = buildRecap({ before, after: afterSkip(), from: "2016-01-01", to: "2016-01-08" });
  assert.equal(recap.days, 7);
  assert.deepEqual(recap.places, [{ where: "Oxford", days: 5, away: false }, { where: "Barcelona", days: 2, away: true }]);
  // Today's plan is the period's too; the tutorial the skip answered as missed.
  assert.deepEqual(recap.plans.map((plan) => `${plan.what}: ${plan.status}`), ["Dinner: done", "Tutorial: missed"]);
  assert.equal(recap.plans[1].outcome, "He overslept.");
  assert.deepEqual(recap.stats, [{ stat: "Intellect", from: 40, to: 41, change: 1 }]);
  assert.deepEqual([recap.money.in, recap.money.out], [300, 120]);
  assert.equal(recap.money.lines[0].text, "Rose Media, 7 days");
  // Dr Petrie's record changed; Tom he had dinner with; nobody else.
  assert.deepEqual(recap.people.sort(), ["Dr Petrie", "Tom"]);
  assert.deepEqual(recap.nights, [{ name: "Mia", count: 2 }]);
  // Five weekdays, two of them in Barcelona.
  assert.ok(recap.routines.some((row) => row.what === "Lectures" && row.sessions === 3));
});

test("kept with his schedule, one a period, the newest twelve; nothing when no day passed or nothing happened", () => {
  const recap = buildRecap({ before, after: afterSkip(), from: "2016-01-01", to: "2016-01-08" });
  let schedule = withRecap(before.schedule, recap);
  schedule = withRecap(schedule, recap);
  assert.equal(normalizeSchedule(schedule).recaps.length, 1);
  assert.equal(recapFor(schedule, "2016-01-01", "2016-01-08").days, 7);
  assert.equal(recapFor(schedule, "2016-01-08", "2016-01-15"), null);
  for (let week = 0; week < 14; week += 1) {
    const from = `2016-0${1 + Math.floor(week / 4)}-0${1 + (week % 4)}`;
    schedule = withRecap(schedule, { ...recap, from, to: `2016-0${1 + Math.floor(week / 4)}-1${week % 4}` });
  }
  assert.equal(normalizeSchedule(schedule).recaps.length, 12);
  assert.equal(buildRecap({ before, after: before, from: "2016-01-08", to: "2016-01-08" }), null);
  assert.equal(buildRecap({ before: {}, after: {}, from: "2016-01-01", to: "2016-01-08" }), null);
  // A save without recaps reads as none.
  assert.deepEqual(normalizeSchedule({}).recaps, []);
});

test("its title follows the period's length", () => {
  assert.equal(recapTitle(7), "Your week");
  assert.equal(recapTitle(14), "Your fortnight");
  assert.equal(recapTitle(30), "Your month");
  assert.equal(recapTitle(90), "Your 90 days");
});
