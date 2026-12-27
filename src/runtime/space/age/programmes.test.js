import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { ASK_DIALS } from "./dials.js";
import { fortuneOf } from "../../character.js";
import { gripOf } from "../../grip.js";
import { LATER_YEARS } from "../../laterYears.js";
import { techCountries, techNeeds } from "../../techAtWork.js";
import { waitingFor } from "../../waiting.js";
import { settleSpace } from "../program.js";
import { askTerms, withAskAnswered } from "./asks.js";
import { ageOf } from "./record.js";
import { priceOfStation } from "./sales.js";
import { asksOf, countriesOf, dealsOf, PROGRAMME_COUNTRIES, programmeOf, programmesOn, spaceNeeds, withAnswer, withDealEnded, withGiven, withoutGiven } from "./programmes.js";
import { ROWS } from "./programmeRows.js";
import { othersOn } from "./settled.js";
import { TREE } from "./techs.js";

const HIM = "Rowan Vale", DAY = "2016-01-06", when = { date: DAY, round: 1 };
const json = (value) => JSON.parse(JSON.stringify(value));
const found = (...names) => names.map((name) => ({ name, on: "2016-01-02" }));
const game = (tree = {}, more = {}) => ({ person: { home: "United Kingdom", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e9 } }, character: { settings: { fortuneStat: "fortune" } }, hisSpace: { on: DAY, craft: [], bases: [], jobs: {}, age: { on: DAY, tree } }, ...more });
const ok = ({ world, problem }) => { assert.ok(!problem, problem); return world; };
const run = (world, from, days, cut) => { let at = from, next = world; const end = addGameDays(from, days); while (at < end) { const to = addGameDays(at, Math.min(cut, diffGameDays(at, end))); next = settleSpace(next, HIM, at, to).world; at = to; } return next; };

test("on 1 January 2016 each stands where it really stood", () => {
  const at = (country) => programmeOf({}, country, "2016-01-01");
  for (const country of ["United States", "Russia", "China"]) assert.equal(at(country).step, 3, country);
  for (const country of ["France", "Japan", "India", "Israel", "Iran", "North Korea", "Italy"]) assert.equal(at(country).step, 2, country);
  for (const country of ["Ukraine", "South Korea", "United Kingdom", "Germany", "Canada", "Brazil", "Australia", "Spain", "Saudi Arabia", "Turkey", "Mexico", "Laos"]) assert.equal(at(country).step, 1, country);
  for (const country of ["New Zealand", "Finland", "Ireland", "Chad"]) assert.equal(at(country).step, 0, country);
  assert.match(at("United States").says, /Russian rockets/); assert.equal(at("China").since, "2003-10-15");
});
test("what truly happened after 2016 happens, on the days the news has it", () => {
  assert.equal(programmeOf({}, "New Zealand", "2018-01-21").step, 2); assert.equal(programmeOf({}, "South Korea", "2022-06-20").step, 1); assert.equal(programmeOf({}, "South Korea", "2022-06-21").step, 2); assert.equal(programmeOf({}, "Germany", "2026-12-01").step, 2);
  const news = new Set(LATER_YEARS.map(({ date }) => date));
  for (const [country, on] of [["China", "2019-01-03"], ["United States", "2020-05-30"], ["India", "2023-08-23"]]) { assert.ok(news.has(on), on); assert.ok(ROWS.find(([name]) => name === country).some((row) => row[0] === on), country); }
  for (const [country, ...rows] of ROWS) for (let n = 1; n < rows.length; n += 1) assert.ok(rows[n][0] > rows[n - 1][0] && rows[n][1] >= rows[n - 1][1], country);
});
test("ten years by themselves are small, and none goes past what he has found himself", () => {
  const nothing = {}, much = game({ found: found(...TREE.map((one) => one.name)) });
  for (const country of PROGRAMME_COUNTRIES) assert.equal(programmeOf(nothing, country, "2090-01-01").step, programmeOf(nothing, country, "2026-12-27").step, country);
  assert.equal(programmeOf(much, "United States", "2028-03-30").step, 3); assert.equal(programmeOf(much, "United States", "2028-03-31").step, 4); assert.equal(programmeOf(much, "China", "2030-01-01").step, 4); assert.ok(programmeOf(much, "United States", "2036-12-27").step < 5);
  // (None of them goes a second step in the ten years after what is known.)
  for (const country of PROGRAMME_COUNTRIES) assert.ok(programmeOf(much, country, "2036-12-27").step - programmeOf(much, country, "2026-12-27").step <= 1, country);
  // The rest come as far as satellites by themselves, and nobody past Mars.
  for (const { country, programme, step } of programmesOn(much, "2200-01-01")) assert.ok(step <= (programme ? 6 : 1), country);
  // Rocketry alone takes nobody up.
  assert.equal(programmeOf(game({ found: found("Rocketry") }), "India", "2060-01-01").step, 2);
});
test("one he gives a technology goes a step further within the year, once for each, and keeps it when he stops", () => {
  const start = game({ found: found("Rocketry", "Life Support", "Living off the Land") }), one = ok(withGiven(start, "United Kingdom", "Rocketry", when));
  assert.equal(programmeOf(one, "United Kingdom", DAY).step, 1); assert.equal(programmeOf(one, "United Kingdom", addGameDays(DAY, 364)).step, 2); assert.equal(programmeOf(start, "United Kingdom", addGameDays(DAY, 364)).step, 1);
  const two = ok(withGiven(one, "United Kingdom", "Life Support", when)); assert.equal(programmeOf(two, "United Kingdom", addGameDays(DAY, 599)).step, 2); assert.equal(programmeOf(two, "United Kingdom", addGameDays(DAY, 601)).step, 3);
  assert.equal(programmeOf(ok(withoutGiven(two, "United Kingdom", "Rocketry", { date: "2020-01-01" })), "United Kingdom", "2020-06-01").step, 3);
  assert.equal(programmeOf(ok(withGiven(start, "Chad", "Rocketry", when)), "Chad", "2017-01-01").step, 1); assert.ok(programmesOn(ok(withGiven(start, "Chad", "Rocketry", when)), "2017-01-01").some((row) => row.country === "Chad"));
  assert.ok(withGiven(start, "Chad", "Warp One", when).problem); assert.ok(withGiven(one, "United Kingdom", "Rocketry", when).problem);
  // It is at work there as any technology he shares is, and they need him for it.
  assert.deepEqual(techCountries(one, "2016-02-01"), ["United Kingdom"]); assert.match(techNeeds(one, "United Kingdom", "2016-02-01")[0].what, /Rocketry/); assert.deepEqual(techCountries(ok(withoutGiven(one, "United Kingdom", "Rocketry", { date: "2016-03-01" })), "2016-04-01"), []);
  // Shared from his Science screen counts the same.
  assert.equal(programmeOf({ ...start, science: { shared: [{ country: "Germany", name: "Rocketry", date: DAY }] } }, "Germany", "2017-01-01").step, 2);
});
test("they ask, two at the most wait, and every answer stands", () => {
  // (No finds of his people in these months: those are among the two as well, choices.test.js.)
  const base = { id: "base-1", name: "Halley", place: "moon", since: "2016-01-01", people: 6 }, start = game({ found: found("Rocketry", "Life Support") }); start.hisSpace.bases = [base]; start.hisSpace.age.choices = { dug: DAY }; const later = run(start, DAY, 365, 365), asks = asksOf(later);
  assert.equal(asks.length, 2); assert.notEqual(asks[0].kind, asks[1].kind); assert.equal(waitingFor(later, { date: asks[1].on }).filter((one) => one.id === asks[1].id).length, 1);
  // (Left for months, they still wait, and keep nothing else from him any more.)
  assert.equal(waitingFor(later, { date: addGameDays(asks[1].on, ASK_DIALS.counts) }).filter((one) => one.id.startsWith("ask:")).length, 0); assert.equal(asksOf(run(later, "2017-01-05", 3650, 3650)).length, 2);
  const [one, two] = asks, on = { date: "2017-01-05" }, sold = ok(withAnswer(later, one.id, "sell", on)), gave = ok(withAnswer(sold, two.id, "give", on));
  assert.equal(asksOf(gave).length, 0); assert.equal(dealsOf(gave).length, 2); assert.ok(withAnswer(gave, one.id, "sell", on).problem);
  const month = (world) => { const before = fortuneOf(world, HIM); return fortuneOf(settleSpace(world, HIM, "2017-01-05", "2017-02-04").world, HIM) - before; };
  assert.ok(month(sold) > month(later)); assert.equal(month(gave), month(sold));
  assert.ok(spaceNeeds(gave, two.country, "2017-01-06")[0].worth > 0); assert.equal(spaceNeeds(later, two.country, "2017-01-06").length, 0);
  const grip = (world) => gripOf(world, two.country, { date: "2017-01-06", player: HIM, people: [] }).value; assert.ok(grip(gave) > grip(later));
  assert.equal(dealsOf(ok(withDealEnded(sold, dealsOf(sold)[0].id, { date: "2017-03-01" })), "", "2017-03-01").length, 0);
  // With nothing of his to ask for, nobody asks; and with two things waiting for him already, nobody does either.
  assert.equal(asksOf(run(game({ found: found("Great Telescope") }), DAY, 365, 365)).length, 0);
  assert.equal(asksOf(run({ ...start, web: { brought: ["a", "b"].map((id) => ({ id, name: id, date: "2016-03-01" })) } }, DAY, 80, 80)).length, 0);
  // Said no to: that country doesn't ask for that again for three years.
  const no = ok(withAnswer(later, one.id, "no", on)); assert.ok(!run(no, "2017-01-05", 900, 900).hisSpace.age.countries.asks.some((each) => each.country === one.country && each.kind === one.kind)); assert.equal(countriesOf(no).no.length, 1);
});
test("ten years in one skip, by the month and by the week: the same steps, the same asks, the same money", () => {
  const start = game({ found: found("Rocketry", "Life Support", "Living off the Land"), goal: "Warp One", all: true, funding: "low" }), sold = (() => { const later = run(start, DAY, 200, 200); return ok(withAnswer(later, asksOf(later)[0].id, "sell", { date: addGameDays(DAY, 200) })); })(), from = addGameDays(DAY, 200);
  const [whole, months, weeks] = [3650, 30, 7].map((cut) => run(sold, from, 3650, cut));
  for (const other of [months, weeks]) { assert.deepEqual(other.hisSpace.age, whole.hisSpace.age); assert.equal(fortuneOf(other, HIM), fortuneOf(whole, HIM)); }
  // Germany's own rocket of September 2026 is no news of his; and a country he helps is, on its day.
  assert.ok(!whole.hisSpace.age.told.some((row) => row.id === "Germany")); const helped = run(ok(withGiven(sold, "Chad", "Rocketry", { date: from })), from, 365, 365);
  assert.deepEqual(helped.hisSpace.age.told.filter((row) => row.id === "Chad").map(({ on, says }) => [on, says]), [[addGameDays(from, 300), "Chad has its first satellite"]]);
});
test("a game with nothing of the space age is left as it is", () => { const bare = game(); delete bare.hisSpace.age; assert.equal(settleSpace(bare, HIM, DAY, "2017-01-06").world.hisSpace.age, undefined); assert.deepEqual(waitingFor(bare, { date: DAY }), []); });
test("power and metal are asked for as he can give them, and sold by the page's own sale", () => {
  const rich = game({ found: found("Sun Power") }), start = { ...rich, person: { ...rich.person, values: { fortune: 5e10 } } }, later = run(start, DAY, 100, 100), [one] = asksOf(later), on = { date: addGameDays(DAY, 100) }, broke = { ...later, person: { ...later.person, values: { fortune: 10 } } };
  assert.equal(one.kind, "power"); assert.equal(askTerms(later, one, on.date).cost, priceOfStation(later, on.date));
  assert.ok(withAnswer(later, one.id, "sell", on).problem); assert.ok(withAskAnswered(later, HIM, one.id, "give", on).problem);
  const sold = ok(withAskAnswered(later, HIM, one.id, "sell", on));
  assert.equal(asksOf(sold).length, 0); assert.deepEqual(ageOf(sold).sells.map(({ country, what, many }) => [country, what, many]), [[one.country, "power", 1]]); assert.equal(dealsOf(sold).length, 0);
  assert.equal(fortuneOf(later, HIM) - fortuneOf(sold, HIM), priceOfStation(later, on.date));
  // Who has it doesn't ask for it; with too little money the ask waits; and nobody asks for metal till some comes home.
  assert.ok(!run(sold, on.date, 700, 700).hisSpace.age.countries.asks.some((each) => each.country === one.country && each.kind === "power"));
  assert.ok(withAskAnswered(broke, HIM, one.id, "sell", on).problem); assert.equal(asksOf(ok(withAskAnswered(later, HIM, one.id, "no", on))).length, 0);
  assert.equal(asksOf(run(game({ found: found("Asteroid Mines") }), DAY, 365, 365)).length, 0);
});

test("a country with people on the Moon has a base in a region there, its own, never one he was in first, and always the same", () => {
  const now = game({ found: ["Rocketry", "Life Support", "Living off the Land"].flatMap((name) => found(name)) }), late = "2060-01-01", names = programmesOn(now, late).filter((one) => one.step >= 5).map((one) => one.country).sort();
  assert.ok(names.length > 1); const bases = othersOn(now, "moon", late);
  assert.deepEqual(bases.map((one) => one.owner).sort(), names); assert.equal(new Set(bases.map((one) => one.land)).size, Math.min(bases.length, 4), "a quarter of the Moon at the most"); assert.deepEqual(othersOn(now, "moon", late), bases); assert.deepEqual(othersOn(now, "moon", DAY), []);
  const [first] = [...bases].sort((a, b) => a.from.localeCompare(b.from)), his = { ...now, hisSpace: { ...now.hisSpace, bases: [{ id: "b1", name: "Mine", place: "moon", land: first.land, people: 6, since: "2017-01-01" }] } };
  assert.ok(othersOn(his, "moon", late).every((one) => one.land !== first.land)); assert.equal(othersOn(his, "moon", late).length, bases.length);
  const told = { ...now, markers: [{ id: "m1", name: "Moon Village", kind: "moon base", ownerCode: first.owner, surface: { lng: 5, lat: -66 } }] }; assert.equal(othersOn(told, "moon", late).filter((one) => one.owner === first.owner).length, 1);
});

test("what he never answers is asked no more after a year", () => {
  const now = game({ found: found("Rocketry", "Life Support") }); now.hisSpace.bases = [{ id: "base-1", name: "Halley", place: "moon", since: "2016-01-01", people: 6 }]; now.hisSpace.age.choices = { dug: DAY }; const later = run(now, DAY, 1500, 1500), end = addGameDays(DAY, 1500);
  assert.ok(asksOf(later).length); assert.ok(asksOf(later).every((one) => diffGameDays(one.on, end) < 366 + 92)); assert.deepEqual(json(asksOf(run(now, DAY, 1500, 45))), json(asksOf(later)));
});
