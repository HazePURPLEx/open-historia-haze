/*! Open Historia — the first signs of somebody else, the first visit, and what they think of him: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { choicesOf, withChoice } from "./choices.js";
import { withRule } from "../../rules/builtIn.js";
import { usualOf } from "../../rules/numbers.js";
import { MEETING_DIALS } from "./dials.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { shipWatches, SHIP_CHOICE, signsOf } from "./meetings.js";
import { hasMet, monthsOn, moodOf, otherBy, othersOf, withKnown, withMark } from "./others.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { homeOf } from "./homes.js";
import { STARS, starOf, worldsRound } from "./stars.js";

const DIALS = { ...MEETING_DIALS, apart: usualOf("o-apart"), waited: usualOf("o-waited"), guns: -usualOf("o-guns"), remembered: usualOf("o-remembered") * 12, start: usualOf("o-liss-start") };
const DAY = "2060-01-01", HIM = "Zed Smith", FAR = worldsRound(STARS.find(({ key }) => key !== "sun").key)[0].key;
const colony = (n, place, people) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", base: "", run: "", calling: "", own: true, people, plots: ["farm", "power"].map((what, at) => ({ at, what, since: "2051-01-01", on: "2051-06-01" })), next: [], got: 1 });
const world = (colonies, found = [], more = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: 1e12 / 1000, on: DAY, colonies, tree: { found: found.map((name) => ({ name, on: "2055-01-01" })) }, goods: { sun: { people: 1e7, building: 1e7, energy: 1e7, ships: 1e7 } }, ...more } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const keys = (now) => signsOf(now).map(({ key }) => key), ALL = () => world([colony(1, "mars", 6e4), colony(2, FAR, 900)], [DIALS.signal]);

test("each sign comes with what he has done, and never before", () => {
  assert.deepEqual(keys(run(world([colony(1, "mars", 300)], [DIALS.signal]), DAY, 90)), []);
  assert.deepEqual(keys(run(world([colony(1, "mars", 1500)]), DAY, 700)), ["relic"]);
  assert.deepEqual(keys(run(world([colony(1, "mars", 1500)], [DIALS.signal]), DAY, 700)), ["relic", "signal"]);
  assert.deepEqual(keys(run(world([colony(1, "mars", 6e4)], [DIALS.signal]), DAY, 900)), ["relic", "signal", "ship"]);
  assert.deepEqual(keys(run(ALL(), DAY, 900)), ["relic", "signal", "ship", "visit"]);
});

test("months lie between two of them, and each is told once", () => {
  const now = run(ALL(), DAY, 1500), on = signsOf(now).map((one) => one.on); on.slice(1).forEach((day, n) => assert.ok(day >= monthsOn(on[n], DIALS.apart)));
  assert.equal(ageOf(now).told.filter(({ what }) => what === "sign").length, 3); assert.equal(ageOf(now).told.filter(({ what }) => what === "visit").length, 1);
});

test("a relic at a town on the Moon is found adrift, and nothing says it came out of the ground there", () => {
  const { says } = ageOf(run(world([colony(1, "moon", 1500)]), DAY, 60)).told.find(({ what }) => what === "sign"); assert.match(says, /adrift in space/); assert.doesNotMatch(says, /dug|under|Moon/);
});

test("the white ship: he lets it watch or raises his guns, and the Liss remember which", () => {
  let now = run(world([colony(1, "mars", 6e4)], [DIALS.signal]), DAY, 500), date = ageOf(now).on; assert.ok(shipWatches(now, date)); assert.equal(otherBy(now, "liss").knows, "seen"); assert.equal(moodOf(now, "liss", date), null);
  assert.ok(withChoice(now, HIM, SHIP_CHOICE, "sing", { date, round: 1 }).problem);
  for (const [answer, worth] of [["wait", DIALS.waited], ["guns", DIALS.guns]]) {
    const done = withChoice(now, HIM, SHIP_CHOICE, answer, { date, round: 1 }); assert.ok(!done.problem, done.problem); assert.equal(choicesOf(done.world).open.some(({ kind }) => kind === "ship"), false); assert.equal(shipWatches(done.world, date), answer === "wait");
    const there = run({ ...done.world, hisSpace: { ...done.world.hisSpace, age: { ...done.world.hisSpace.age, colonies: [...ageOf(done.world).colonies, colony(2, FAR, 900)] } } }, date, 400), last = ageOf(there).on; assert.ok(hasMet(there, "liss", last)); assert.equal(moodOf(there, "liss", last).mood, DIALS.start + worth);
    assert.equal(moodOf(there, "liss", addGameDays(monthsOn(date, DIALS.remembered), 1)).mood, DIALS.start); assert.equal(shipWatches(there, last), false);
  }
  // Nothing said till they came: then he let it watch.
  now = run(ALL(), DAY, 900); assert.equal(ageOf(now).signs.ship.did, "wait"); assert.equal(moodOf(now, "liss", ageOf(now).on).mood, DIALS.start + DIALS.waited); assert.equal(choicesOf(now).open.some(({ kind }) => kind === "ship"), false);
});

test("a ship of his that comes to their star meets the Liss there, whatever has come before, and nothing more has to come to him", () => {
  const star = starOf(homeOf("liss")), at = (more, found = []) => world([colony(1, "mars", 1500)], found, { stars: { [star]: { seen: DAY } }, ...more }), now = run(at({}), DAY, 700);
  assert.deepEqual(signsOf(now).map(({ key, on }) => [key, on]).filter(([key]) => key === "visit"), [["visit", "2060-01-02"]]); assert.ok(hasMet(now, "liss", "2060-01-02")); assert.equal(keys(now).includes("signal"), false); assert.equal(ageOf(now).told.filter(({ what }) => what === "visit").length, 1); assert.match(ageOf(now).told.find(({ what }) => what === "visit").says, /ring of docks/);
  assert.deepEqual(run(at({}), DAY, 200, 1).hisSpace, run(at({}), DAY, 200).hisSpace); assert.equal(hasMet(run({ ...at({}), builtInRules: JSON.stringify({ "o-liss-home": "" }) }, DAY, 200), "liss"), false);
});

test("a year in one skip and in 365 is the same", () => { for (const at of [ALL(), world([colony(1, "moon", 990)])]) assert.deepEqual(run(at, DAY, 800, 1).hisSpace, run(at, DAY, 800).hisSpace); });

test("the AI is told nothing of any of it", () => {
  const now = run(ALL(), DAY, 540), date = ageOf(now).on; assert.ok(choicesOf(now).open.some(({ kind }) => kind === "ship"));
  for (const each of [now, run(ALL(), DAY, 900)]) { const day = ageOf(each).on; for (const said of [spaceLine(each, HIM, { from: DAY, date: day }), JSON.stringify(sheetOf(each, HIM, day))]) assert.doesNotMatch(said, /white ship|Liss|signal reached|nobody on the Earth could/i); }
  assert.ok(diffGameDays(DAY, date) > 0);
});

test("the record: what is there is never less, a mark ends on its day, and nothing of a row is lost", () => {
  let now = withKnown(world([colony(1, "mars", 300)]), "liss", "met", "2061-02-01"); now = withKnown(now, "liss", "seen", "2062-01-01"); assert.equal(otherBy(now, "liss").knows, "met"); assert.equal(otherBy(now, "liss").met, "2061-02-01");
  now = withKnown(now, "berrotur", "met", "2061-03-01", "young"); assert.deepEqual(othersOf(now).map(({ id, kind }) => [id, kind]), [["liss", "power"], ["berrotur", "young"]]);
  now = withMark(withMark(withMark(now, "liss", "gift", 10, "2061-03-01", 12), "liss", "gift", 10, "2061-04-01", 12), "liss", "word", -200, "2061-05-01"); assert.deepEqual(moodOf(now, "liss", "2061-04-15").reasons.map(({ kind, worth }) => [kind, worth]), [["start", DIALS.start], ["gift", 20]]);
  assert.equal(moodOf(now, "liss", "2061-06-01").mood, 0); assert.equal(moodOf(now, "nobody", "2061-06-01"), null); assert.equal(moodOf(now, "liss", "2061-04-15", [{ kind: "border", worth: -3 }]).mood, DIALS.start + 17);
  now.hisSpace.age.others.liss = { ...now.hisSpace.age.others.liss, trades: [{ on: "2061-07-01" }] }; assert.equal(otherBy(JSON.parse(JSON.stringify(now)), "liss").trades.length, 1);
});

test("the numbers are his: other ones count, and one deleted takes its thing out of the game", () => {
  const his = (id, text) => ({ ...ALL(), builtInRules: withRule({}, id, text) }), end = (now) => ageOf(now).on;
  assert.deepEqual(keys(run(his("o-relic", ""), DAY, 900)), []); assert.deepEqual(keys(run(his("o-ship", ""), DAY, 900)), ["relic", "signal"]);
  const slow = signsOf(run(his("o-apart", "12"), DAY, 900)); assert.ok(slow[1].on >= monthsOn(slow[0].on, 12));
  const liked = run(his("o-waited", "9"), DAY, 900), forgot = run(his("o-remembered", ""), DAY, 900), cold = run(his("o-liss-start", "30"), DAY, 900);
  assert.equal(moodOf(liked, "liss", end(liked)).mood, DIALS.start + 9); assert.equal(moodOf(forgot, "liss", end(forgot)).mood, DIALS.start); assert.equal(moodOf(cold, "liss", end(cold)).mood, 30 + DIALS.waited);
});
