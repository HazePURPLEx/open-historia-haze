/*! Open Historia — his own bars: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/yourStats.test.js
import assert from "node:assert/strict";
import { test } from "node:test";
import { addGameDays } from "./gameDates.js";
import { normalizePerson, withPersonStat } from "./person.js";
import { describeRecordChanges, undoRecordChange, withRecordChange } from "./recordChanges.js";
import { BARS, barDoes, barExtra, barValue, BUILDS, CHOSE, counted, FORM_DAYS, formOf, formWords, hasYourStats, lastMonth, levelOf, levelWords, LIVES, onForm, POWER_CONTROL, SIZES, statsAtWork, TOLD, toNextLevel, withYourStatsBegun, yourStatRows } from "./yourStats.js";

const ALL = [...BARS, ...LIVES, POWER_CONTROL].map((one) => one.key), DAY = "2016-01-04";
const world = (values = {}, more = {}) => withYourStatsBegun({ person: { home: "United Kingdom", stats: yourStatRows(), values: { ...Object.fromEntries(ALL.map((key) => [key, 0])), ...values } }, character: { powers: [{ name: "Shield" }] }, ...more });
const count = (start, rows) => rows.reduce((now, row) => counted(now, { date: DAY, ...row }).world, start);

test("every bar changes something in the game's sums, from the first point to the last, and at 0 none is worse than a game without them", () => {
  const before = statsAtWork({ person: { stats: yourStatRows(), values: {} } }), none = statsAtWork(world());
  assert.equal(before.on, false);
  for (const [what, value] of Object.entries(before)) if (typeof value === "number") assert.equal(none[what], value, what);
  for (const key of ALL) {
    // (Fame's own sums are where they were, and read the bar itself; its extra is here.)
    const seen = [0, 1, 20, 50, 79, 80, 100].map((value) => JSON.stringify(statsAtWork(world({ [key]: value }))));
    assert.equal(new Set(seen).size, key === "publicProfile" ? 2 : key === "reputation" ? 7 : seen.length, key);
  }
});

test("what they come to is the plan's, at nothing and at the top", () => {
  const top = statsAtWork(world(Object.fromEntries(ALL.map((key) => [key, 100])))), low = statsAtWork(world());
  assert.deepEqual([low.men, top.men, top.healing, top.quickFight], [5, 15, 2, true]);
  assert.deepEqual([low.likesBack, top.likesBack, top.movement, top.startsFriendly].map((one) => (typeof one === "number" ? Math.round(one * 100) : one)), [33, 67, 150, true]);
  assert.deepEqual([top.offers, top.press, top.onePowerful, top.alwaysTrends], [2, 15, true, true]);
  assert.deepEqual([statsAtWork(world({ reputation: 40 })).interest, top.interest, top.asking], [0.9, 0.5, 2]);
  assert.deepEqual([top.growth, top.investors, top.opensWithMost, top.staff, top.soldiers, top.freeManager], [1.2, 1.25, true, 1.25, 1.2, true]);
  assert.deepEqual([top.votes, top.sideStarts, top.prices, top.dealers, top.blackMarket, top.gangsOffer], [1.5, 5, 0.7, 1.5, 0.75, true]);
  assert.deepEqual([top.workshop, top.headStart, top.ownForces, top.costs, top.followers, top.powers], [1.4, 0.25, 1.15, 0.9, 1.25, 1.5]);
});

test("Power control is for a man with powers, and nobody else", () => {
  const plain = world({ ringControl: 60 }, { character: { powers: [] } });
  assert.equal(statsAtWork(plain).powers, 1);
  assert.deepEqual(counted(plain, { what: "powerTraining", date: DAY }).moved, []);
  assert.equal(barValue(counted(world(), { what: "powerTraining", date: DAY }).world, "ringControl"), 1.3);
});

test("levels, and the words for them", () => {
  assert.deepEqual([0, 19.99, 20, 40, 60, 80, 100].map(levelOf), [1, 1, 2, 3, 4, 5, 5]);
  assert.deepEqual([12, 27, 44, 61, 88].map(levelWords), ["just starting", "fair", "good", "very good", "one of the best"]);
  assert.deepEqual([38, 19, 88].map(toNextLevel), [2, 1, 0]);
  assert.match(barDoes("fitness", 31), /8 men/); assert.match(barDoes("leadership", 19), /5% more done/); assert.match(barDoes("underworld", 27), /8% less.*14% more/);
  for (const key of ALL) assert.ok(barDoes(key, 50), key);
  // At level 5 the loans are said once: as what it gives besides.
  assert.match(barDoes("reputation", 60), /Loans and mortgages/); assert.doesNotMatch(barDoes("reputation", 100), /Loans/); assert.match(barDoes("reputation", 100), /100% further when you ask/); assert.match(barExtra("reputation"), /half the interest/);
  for (const { key } of BARS) assert.ok(barExtra(key), key);
});

test("something he did builds its bar, and the life it belongs to, with the day and the reason", () => {
  const { world: now, moved } = counted(world({ underworld: 17 }), { what: "borough", date: DAY, why: "Sutton is yours" });
  assert.deepEqual(moved, [{ stat: "underworld", before: 17, after: 21, level: 2 }, { stat: "warlord", before: 0, after: 3 }]);
  assert.deepEqual(now.person.yours.log.map(({ stat, why, by, on }) => [stat, why, by, on]), [["underworld", "Sutton is yours", 4, DAY], ["warlord", "Sutton is yours", 3, DAY]]);
  assert.equal(now.person.yours.last.underworld, DAY); assert.equal(now.person.yours.began.underworld, 17);
  assert.deepEqual(SIZES.map((size) => counted(world(), { what: "dealSigned", size, date: DAY }).moved[0].after), [2, 4, 8]);
  assert.equal(counted(world(), { stat: "charm", by: TOLD.huge, date: DAY, why: "the speech landed" }).moved[0].after, 15);
  assert.equal(counted(world(), { stat: "paragon", by: CHOSE, date: DAY }).moved[0].after, 1);
  assert.equal(barValue(counted(world({ fitness: 99 }), { what: "fightWon", date: DAY }).world, "fitness"), 100, "never past the top");
});

test("half a point isn't lost, though the bar shows whole ones", () => {
  const now = count(world({ fitness: 30 }), Array.from({ length: 9 }, () => ({ what: "training", why: "the gym" })));
  assert.equal(barValue(now, "fitness"), 41.7); assert.equal(now.person.values.fitness, 41);
  assert.deepEqual(now.person.yours.log.map(({ by, times }) => [by, times]), [[11.7, 9]], "one row for one reason");
});

test("one skip of thirty days and thirty of one come to the same", () => {
  const did = (day) => [day % 2 === 0 && { what: "training", why: "the gym" }, day % 7 === 3 && { what: "dateKept", why: "Hana, dinner" }, day === 9 && { what: "borough", why: "Sutton is yours" }, day === 12 && { form: 60 }, day === 29 && { what: "monthPaid", why: "every bill paid" }].filter(Boolean);
  const live = (start, from, to) => { let now = start; for (let day = from; day < to; day += 1) for (const { form, ...row } of did(day)) { const date = addGameDays("2016-01-15", day); now = form ? onForm(now, { by: form, date }) : counted(now, { ...row, date }).world; } return now; };
  const start = world({ fitness: 12, charm: 33 });
  let short = start;
  // (Saved and read again after each.)
  for (let day = 0; day < 30; day += 1) { const lived = live(short, day, day + 1); short = { ...lived, person: normalizePerson(JSON.parse(JSON.stringify(lived.person))) }; }
  assert.deepEqual(short.person, normalizePerson(live(start, 0, 30).person));
});

test("on form he builds up to a quarter faster; it eases off over four weeks, and at its worst does nothing", () => {
  const best = onForm(world(), { by: 100, date: DAY });
  assert.equal(statsAtWork(best, { date: DAY }).building, 1.25);
  assert.equal(barValue(counted(best, { what: "borough", date: DAY }).world, "underworld"), 5);
  assert.deepEqual([0, 7, 14, FORM_DAYS, 90].map((days) => formOf(best, addGameDays(DAY, days))), [100, 75, 50, 0, 0]);
  assert.equal(statsAtWork(best, { date: addGameDays(DAY, 60) }).building, 1);
  assert.deepEqual([80, 40, 0].map(formWords), ["great", "good", "ordinary"]);
});

test("his powers and what he has discovered build them faster still", () => {
  const strong = world({}, { character: { powers: [{ name: "Gemini", effects: "fitness rises ×2" }] } });
  assert.equal(barValue(counted(strong, { what: "training", date: DAY }).world, "fitness"), 2.6);
});

test("a steady go of it takes each from nothing to the top in about six months", () => {
  // (The plan's pace.py, by the figures here. Fame goes by the press's own.)
  const STEADY = {
    fitness: { training: 13 }, intellect: { study: 8.7, course: 1 }, charm: { dateKept: 8.7, met: 2, grownClose: 0.5 }, connections: { metPowerful: 3, favourOwed: 2 }, reputation: { dealKept: 2, monthPaid: 1 },
    business: { dealSigned: 2, businessUp: 1, companyMonth: 1 }, leadership: { leadingMonth: 1, manager: 1, doubled: 0.7 }, politicalInfluence: { votePush: 3, movementDoubled: 1 }, underworld: { borough: 3, dealer: 2 },
    warlord: { chose: 5, borough: 2, somebodyNew: 1.5, fightWon: 1 }, architect: { chose: 5, dealSigned: 2, favourOwed: 1, affair: 0.7, powerReached: 0.5 }, paragon: { chose: 5, votePush: 3, movementDoubled: 0.7, gift: 0.5 }, ringControl: { powerTraining: 13 },
  };
  for (const [key, did] of Object.entries(STEADY)) {
    const month = Object.entries(did).reduce((sum, [what, times]) => sum + times * (what === "chose" ? CHOSE : [BUILDS[what][key]].flat().at(Array.isArray(BUILDS[what][key]) ? 1 : 0)), 0);
    assert.ok(100 / month > 5.8 && 100 / month < 6.5, `${key}: ${(100 / month).toFixed(1)} months`);
  }
  assert.ok(Object.values(BUILDS).every((builds) => Object.keys(builds).every((key) => ALL.includes(key))));
});

test("a game with the old bars is as it was", () => {
  const old = { person: normalizePerson({ home: "United Kingdom", stats: yourStatRows(), values: { fitness: 40 } }) };
  assert.equal(hasYourStats(old), false); assert.equal(Object.hasOwn(old.person, "yours"), false);
  assert.equal(counted(old, { what: "training", date: DAY }).world, old);
  assert.equal(onForm(old, { by: 50, date: DAY }), old);
});

test("his own word still sets one, and an Undo puts back the bar with what built it", () => {
  const start = world({ fitness: 30 }), one = counted(start, { what: "training", date: DAY, why: "the gym" }).world;
  assert.equal(withPersonStat(one, "fitness", 100).world.person.values.fitness, 100);
  const two = counted(one, { what: "training", date: DAY, why: "the gym" }).world;
  assert.deepEqual(describeRecordChanges(one, two).notes, ["Fitness: 31.3 → 32.6"]);
  const kept = withRecordChange(one, two, { source: "Advisor", date: DAY, round: 1 }), back = undoRecordChange(kept, kept.recordChanges.at(-1).id);
  assert.equal(back.undone.length, 1);
  assert.deepEqual(normalizePerson(back.world.person), normalizePerson(one.person));
});

test("this month is one month, whatever he skips by, and how he began moved nothing (B-472)", () => {
  const first = counted(world({ fitness: 30 }), { what: "training", date: "2016-01-31", why: "Gym" }).world, two = counted(first, { what: "training", date: "2016-03-01", why: "Gym" }).world;
  assert.equal(lastMonth(two, "fitness", "2016-03-01").by, 1.3);
  assert.equal(lastMonth(withYourStatsBegun(first), "fitness", "2016-01-31"), null);
  assert.equal(barValue(withYourStatsBegun(first), "fitness"), 31.3);
});

test("a bar that gives nothing yet says what it will give, never 0%", () => {
  for (const key of ALL) for (const value of [0, 1, 5, 20, 60, 100]) assert.doesNotMatch(barDoes(key, value), /\b0%/, `${key} at ${value}`);
  assert.match(barDoes("underworld", 0), /^As it rises/); assert.match(barDoes("underworld", 27), /8% less/);
});
