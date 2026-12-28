/*! Open Historia — the young peoples, how they climb and what he does with them: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { usualOf } from "../../rules/numbers.js";
import { YOUNG_DIALS as DIALS } from "./dials.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { regionOfStar } from "./stars.js";
import { monthOfAge } from "./money.js";
import { othersOf } from "./others.js";
import { beginsAs, climbOf, peoples, peoplesOf, pointsAt, settled, stateOn, stepOf, youngId } from "./peoples.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { heldFrom, thinksOf, withDeal, youngMet, youngOn, YOUNG_DEALS } from "./young.js";

const DAY = "2060-01-01", HIM = "Zed Smith", FIRST = peoples()[0], ID = youngId(FIRST), SUN_REGION = regionOfStar("sun"), begun = { begun: "2058-01-01", at: 0 };
const world = (more = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, regions: { [SUN_REGION]: begun, 12: begun }, ...more } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const does = (from, id, deal, date) => { const done = withDeal(from, id, deal, { date, round: 1 }); assert.ok(!done.problem, done.problem); return done.world; };

test("thirty peoples, each on a world of its own, never two alike, and none where a great power lives", () => {
  for (let game = 0; game < 20; game += 1) {
    const all = peoplesOf(game); assert.equal(all.length, 30); assert.equal(new Set(all.map(({ world: at }) => at)).size, 30); assert.equal(new Set(all.map(({ name }) => name)).size, 30);
    assert.equal(all[0].begins, 1); assert.ok(all.slice(1).every(({ region }) => !DIALS.without.includes(region)));
    for (const one of all) for (const other of all) if (one !== other) assert.ok(["body", "way", "prizes", "fears", "gift"].filter((key) => one[key] === other[key]).length <= 3, `${one.name} ${other.name}`);
    const lives = all.map(({ life }) => life.join("|")); assert.equal(new Set(lives).size, lives.length); for (const text of lives) assert.doesNotMatch(text, /\byears? old\b|\d/);
  }
});

test("a hundred years at once and day by day come to the same, and nobody falls back a step", () => {
  for (const people of peoples().slice(0, 12)) for (const deal of ["alone", "help"]) {
    const from = { ...beginsAs(people), deal }, end = "2116-01-01", told = [], days = []; const once = settled(people, from, end, (row) => told.push(row));
    let cut = from; for (let day = addGameDays(from.day, 1); day <= end; day = addGameDays(day, 1)) { const had = stepOf(cut.points); cut = settled(people, cut, day, (row) => days.push(row)); assert.ok(stepOf(cut.points) >= had); }
    assert.deepEqual(cut, once); assert.deepEqual(days, told); assert.deepEqual(stateOn(people, from, end), once);
  }
});

test("helping without a rest ends in a war, and nobody is helped who has reached the stars", () => {
  for (const people of peoples()) { const wars = [], end = settled(people, { ...beginsAs(people), deal: "help" }, "2100-01-01", ({ what }) => what === "war" && wars.push(what)); assert.ok(wars.length || stepOf(end.points) === 4, people.name); assert.equal(end.deal, "alone"); }
  assert.equal(stepOf(pointsAt(4)), 4);
});

test("the first is met with the second region, another once he comes to its region, and nobody before", () => {
  assert.deepEqual(othersOf(run(world({ regions: { [SUN_REGION]: begun } }), DAY, 60)), []);
  const now = run(world(), DAY, 60); assert.deepEqual(youngMet(now, ageOf(now).on).map(({ id }) => id), [ID]); assert.equal(ageOf(now).told.filter(({ what }) => what === "young").length, 1);
  const other = peoples()[4], there = run(world({ regions: { [SUN_REGION]: begun, [other.region]: begun } }), DAY, 60); assert.deepEqual(youngMet(there, ageOf(there).on).map(({ people }) => people.n).sort(), [1, 5]);
});

test("trade brings money, watching brings research, help brings them on, and each stands on the month's money", () => {
  const now = run(world({ tree: { going: [{ name: "Laser Beacons", on: DAY, days: 0 }] } }), DAY, 30), date = ageOf(now).on, step = youngOn(now, ID, date).step, month = (of) => monthOfAge(of, date).find(({ key }) => key === ID)?.amount || 0;
  assert.equal(month(now), 0); assert.equal(month(does(now, ID, "trade", date)), usualOf(`o-young-earn${step}`) * 1e6); assert.equal(month(does(now, ID, "watch", date)), -usualOf("o-young-watch") * 1e6); assert.equal(month(does(now, ID, "help", date)), -usualOf("o-young-cost") * 1e6);
  const way = (deal) => { const end = run(does(now, ID, deal, date), date, 1000); const one = youngOn(end, ID, ageOf(end).on); return { ...one, far: stateOn(FIRST, ageOf(end).others[ID].did, ageOf(end).on).points }; }; assert.ok(way("help").far > way("trade").far && way("trade").far > way("alone").far); assert.equal(way("help").unrest, 2 * usualOf("o-young-unrest"));
  assert.ok(withDeal(world(), ID, "trade", { date: DAY, round: 1 }).problem); assert.ok(withDeal(now, ID, "sing", { date, round: 1 }).problem); assert.ok(heldFrom({ step: 0, deal: "alone", shut: "" }, "trade")); assert.ok(heldFrom({ step: 1, deal: "alone", shut: "2070-01-01" }, "help")); assert.equal(heldFrom({ step: 4, deal: "alone", shut: "" }, "trade"), "");
});

test("what they think of him is where they began and every reason beside it", () => {
  const now = run(world(), DAY, 30), date = ageOf(now).on; assert.equal(thinksOf(world(), ID, DAY), null);
  for (const deal of YOUNG_DEALS) { const { mood, reasons } = thinksOf(does(now, ID, deal, date), ID, date); assert.equal(mood, reasons.reduce((sum, { worth }) => sum + worth, 0)); assert.ok(reasons.every(({ says }) => says)); }
});

test("a war over his help is told, ends what he does with them, shuts their door and is remembered", () => {
  const now = run(world(), DAY, 30), end = run(does(now, ID, "help", ageOf(now).on), ageOf(now).on, 365 * 26), date = ageOf(end).on, one = youngOn(end, ID, date); assert.ok(ageOf(end).told.some(({ what, says }) => what === "young" && says.includes("at war")));
  assert.equal(one.deal, "alone"); assert.ok(one.shut > date); assert.ok(withDeal(end, ID, "help", { date, round: 1 }).problem); assert.ok(thinksOf(end, ID, date).reasons.some(({ worth }) => worth === -usualOf("o-young-hates-war"))); assert.equal(youngOn(run(end, date, 365 * 5), ID, addGameDays(date, 365 * 5)).shut, "");
});

test("a year in one skip and in 365 is the same, whatever he does with them", () => {
  for (const deal of YOUNG_DEALS) { const now = run(world({ tree: { going: [{ name: "Laser Beacons", on: DAY, days: 0 }] } }), DAY, 30), date = ageOf(now).on, start = does(now, ID, deal, date); assert.deepEqual(run(start, date, 700, 1).hisSpace, run(start, date, 700).hisSpace); }
});

test("his own numbers: how fast they climb, when they fight, and a world he has destroyed", () => {
  const rules = (his) => ({ ...world(), builtInRules: JSON.stringify(his) }), at = (now) => { const date = ageOf(now).on; return stateOn(FIRST, ageOf(now).others[ID].did, date, climbOf(now)); }, later = (his) => { const now = run(rules(his), DAY, 30); return run(does(now, ID, "help", ageOf(now).on), ageOf(now).on, 365 * 10); };
  assert.ok(at(later({ "o-young-help": "6" })).points > at(later({})).points); assert.equal(at(later({ "o-young-war": "12" })).deal, "alone"); assert.equal(at(later({ "o-young-war": "" })).deal, "help"); assert.deepEqual(othersOf(run(rules({ "o-young-first": "" }), DAY, 60)), []);
  const met = run(world(), DAY, 30), date = ageOf(met).on, gone = { ...met, hisSpace: { ...met.hisSpace, age: { ...met.hisSpace.age, gone: { [FIRST.world]: date } } } }; assert.deepEqual(youngMet(gone, date), []); assert.ok(withDeal(gone, ID, "trade", { date, round: 1 }).problem); assert.deepEqual(youngMet(run(gone, date, 800), "2062-04-01"), []);
});

test("how many there are, and the year they begin in, are the scenario's", () => {
  const met = (his) => ageOf(run({ ...world(), builtInRules: JSON.stringify(his) }, DAY, 60)).others[ID]; assert.ok(met({})); assert.equal(met({ "o-young-many": "0" }), undefined);
  const at = (year, date) => stateOn(FIRST, null, date, climbOf({ builtInRules: JSON.stringify({ "o-young-year": String(year) }) })).points; assert.equal(at(2300, "2300-01-01"), FIRST.from); assert.equal(at(1950, "1940-01-01"), FIRST.from); assert.ok(at(1950, "2016-01-01") > FIRST.from);
});

test("the AI is told nothing of any of it", () => {
  const now = run(does(run(world(), DAY, 30), ID, "trade", "2060-01-31"), "2060-01-31", 500), date = ageOf(now).on;
  for (const said of [spaceLine(now, HIM, { from: DAY, date }), JSON.stringify(sheetOf(now, HIM, date))]) for (const word of [FIRST.name, FIRST.home, "Somebody lives"]) assert.ok(!said.includes(word), word);
});

test("every young people has a picture for its card", () => {
  for (const { name, body } of peoples()) assert.ok(existsSync(new URL(`../../../../public/space-age/young-${body}.webp`, import.meta.url)), `${name}: young-${body}.webp`);
});
