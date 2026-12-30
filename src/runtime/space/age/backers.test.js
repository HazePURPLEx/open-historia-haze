import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { backersAmong, backingOf, BACKS_AT, sayIn, withBacker, withoutBacker } from "./backers.js";
import { backedPeople, backedPrice, backedPull, backsOf, normalizeBacks, wouldAdd } from "./backing.js";
import { priceOfDistrict } from "./colony.js";
import { BACKER_DIALS as DIALS } from "./dials.js";
import { countriesOf, withGiven } from "./programmes.js";
import { ageOf } from "./record.js";
import { nextUp } from "./nextUp.js";

const HIM = "Rowan Vale", DAY = "2020-01-06", when = { date: DAY, round: 1 };
const colony = (people = 900) => ({ id: "colony-1", name: "Halley", place: "moon", site: "", spot: { lng: 0, lat: 0 }, since: "2019-01-01", base: "", calling: "", people, plots: ["homes", "homes", "homes", "power", "farm", "mine"].map((what, at) => ({ at, what, since: "2019-01-01", on: "2019-02-01" })) });
// (Where he leads the government his grip is all of it; where somebody else does, he has none.)
const actors = (his) => ({ byPolity: Object.fromEntries(["Brazil", "France", "Japan"].map((land) => { const name = his.includes(land) ? HIM : `Somebody of ${land}`; return [land, { government: { headOfGovernment: name, headOfState: name, approval: 50, stability: 80 }, leader: { name, title: "President" }, parties: [] }]; })) });
const game = (his = ["Brazil", "France"], home = colony()) => ({ person: { home: "United Kingdom", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 5e10 } }, character: { settings: { fortuneStat: "fortune" } }, politicalActors: actors(his), science: { discoveries: [] }, hisSpace: { on: DAY, craft: [], bases: [], age: { credits: 5e10 / 1000, on: DAY, tree: { found: ["Rocketry", "Life Support", "Living off the Land", "Domes"].map((name) => ({ name, on: "2019-01-01" })) }, colonies: [home] } } });
const ok = ({ world, problem }) => { assert.ok(!problem, problem); return world; };
const run = (world, from, days, cut) => { let at = from, next = world; const end = addGameDays(from, days); while (at < end) { const to = addGameDays(at, Math.min(cut, diffGameDays(at, end))); next = settleSpace(next, HIM, at, to).world; at = to; } return next; };
const people = (world) => ageOf(world).colonies[0].people, asked = (world, land, sends) => ok(withBacker(world, HIM, land, sends, when));

test("only where his grip is enough, and it says what it takes where it isn't", () => {
  const world = game(); assert.equal(sayIn(world, "Brazil", { date: DAY, player: HIM }), 100); assert.ok(sayIn(world, "Japan", { date: DAY, player: HIM }) < BACKS_AT);
  assert.match(withBacker(world, HIM, "Japan", "people", when).problem, new RegExp(`${BACKS_AT}`)); assert.ok(withBacker(world, HIM, "Brazil", "gold", when).problem);
  const backed = asked(world, "Brazil", "people"); assert.deepEqual(backsOf(backed), [{ country: "Brazil", sends: "people", since: DAY }]);
  assert.deepEqual(backsOf(asked(backed, "brazil", "works")), [{ country: "Brazil", sends: "works", since: DAY }]); assert.equal(backingOf(backed, "Brazil", { date: DAY, player: HIM }).back.sends, "people");
  assert.deepEqual(backersAmong(backed, { date: DAY, player: HIM }, ["Brazil", "France", "Japan"]).map(({ country, may }) => [country, may]), [["Brazil", true], ["France", true]]);
  assert.deepEqual(ageOf(ok(withoutBacker(backed, "Brazil"))).countries ?? null, null);
});
test("people fill his colonies quicker, factories make what he builds cheaper, and each more adds a little less", () => {
  const plain = game(), one = asked(plain, "Brazil", "people"), two = asked(one, "France", "people"), works = asked(plain, "Brazil", "works");
  assert.equal(backedPeople(plain, DAY), 0); assert.equal(backedPrice(plain, DAY), 1); assert.equal(backedPull(plain, DAY), 1);
  assert.equal(backedPeople(one, DAY), DIALS.people); assert.equal(backedPeople(two, DAY), DIALS.people + wouldAdd(one, "people", DAY)); assert.ok(wouldAdd(one, "people", DAY) < wouldAdd(plain, "people", DAY));
  const year = (world) => people(run(world, DAY, 366, 366)); assert.ok(year(one) > year(plain)); assert.ok(year(two) > year(one));
  const price = (world) => priceOfDistrict(world, colony(60000), "homes", DAY); assert.ok(price(works) < price(plain)); assert.equal(price(one), price(plain));
});
test("his say lost, it stops the next day and he keeps what came; won back, it begins again", () => {
  const backed = asked(game(), "Brazil", "people"), lost = { ...backed, politicalActors: actors(["France"]) }, later = settleSpace(lost, HIM, DAY, "2020-03-01");
  assert.equal(backsOf(later.world)[0].off, "2020-01-07"); assert.equal(backedPeople(later.world, "2020-02-01"), 0); assert.ok(people(later.world) >= people(lost)); assert.ok(ageOf(later.world).told.some((row) => /lost your say/.test(row.says)));
  const back = settleSpace({ ...later.world, politicalActors: actors(["Brazil"]) }, HIM, "2020-03-01", "2020-04-01").world; assert.equal(backsOf(back)[0].off, undefined); assert.equal(backedPeople(back, "2020-04-01"), DIALS.people);
});
test("a year in one skip, by the month and by the day come to the same, with a say lost as well", () => {
  const start = asked(asked(game(), "Brazil", "people"), "France", "works"), lost = { ...start, politicalActors: actors(["France"]) };
  for (const world of [start, lost]) { const [whole, months, days] = [366, 30, 1].map((cut) => ageOf(run(world, DAY, 366, cut))); assert.deepEqual(months, whole); assert.deepEqual(days, whole); }
});
test("kept beside what is between them, and nothing else is", () => {
  const world = ok(withGiven(asked(game(), "Brazil", "people"), "Chad", "Rocketry", when)); assert.equal(countriesOf(world).backs.length, 1); assert.equal(countriesOf(world).given.length, 1);
  assert.deepEqual(normalizeBacks([{ country: "X" }, null, { country: "Y", sends: "people", since: "soon" }, { country: "Z", sends: "works", since: DAY, off: "never", more: 1 }]), [{ country: "Z", sends: "works", since: DAY }]);
});
test("what he needs next says who would", () => {
  const of = (world) => nextUp(world, HIM, DAY, 20).find((row) => row.key === "backer"); assert.match(of(game()).words, /would back you/); assert.equal(of(game()).go.page, "countries");
  // (Far from it nothing is said among what he needs next: the political map says it.)
  assert.equal(of(game([])), undefined); assert.equal(of(asked(game(["Brazil"]), "Brazil", "people")), undefined);
});
