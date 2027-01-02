/*! Open Historia — what nobody planned, up there: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { choicesOf, choiceSaid, withChoice } from "./choices.js";
import { SURPRISE_DIALS as DIALS } from "./dials.js";
import { flowsAt, storeAt } from "./economy.js";
import { fleetsOf, withOrder } from "./fleets.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { colonyBy } from "./standing.js";
import { richBrings, stormSaid } from "./surprises.js";
import { bigFirst } from "./whatHappened.js";

const DAY = "2060-01-01", HIM = "Zed Smith";
const plots = (...what) => what.map((one, at) => ({ at, what: one, since: "2029-01-01", on: "2029-06-01" }));
const colony = (n, place, people, ...what) => ({ id: `colony-${n}`, name: `Home ${n}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", base: "", run: "", calling: "", own: true, people, plots: plots(...what), next: [], got: 1 });
const world = ({ money = 1e13, ...age } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { credits: money / 1000, on: DAY, colonies: [colony(1, "moon", 6e4, "mine", "mine", "farm", "power"), colony(2, "mars", 2000, "farm", "farm", "homes")], goods: { sun: { people: 1e5 } }, tree: { found: ["Orbital Dock", "Torch"].map((name) => ({ name, on: "2050-01-01" })) }, ...age } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };
const freighter = { id: "fleet-1", name: "Fleet 1", ships: { freighter: 2 }, at: "earth", order: { do: "trade", from: "earth", to: "colony-1" } };
const KINDS = ["storm", "crop", "rich"], YEARS = 365 * 12;

test("about one a year at the most, never two at once, and never the same twice running", () => {
  // (Month by month, with nothing else left waiting for his answer.)
  let now = world({ fleets: [freighter] }), at = DAY; while (at < addGameDays(DAY, YEARS)) { now = run(now, at, 30); at = addGameDays(at, 30); delete now.hisSpace.age.choices; delete now.hisSpace.age.countries; }
  const rows = ageOf(now).told, began = rows.filter(({ what, says, id }) => (what === "storm" || (what === "crop" && says.startsWith("The leaves")) || (what === "choice" && id.startsWith("rich:")))).map(({ on, what }) => ({ on, what }));
  assert.ok(began.length >= 5 && began.length <= 12, `${began.length}`); assert.deepEqual([...new Set(began.map(({ what }) => what))].sort(), ["choice", "crop", "storm"]);
  began.slice(1).forEach((one, n) => { assert.ok(diffGameDays(began[n].on, one.on) >= 28 * DIALS.apart); assert.notEqual(one.what, began[n].what); });
  // Nothing in the first two years of his first colony, nor without one.
  const young = world({ fleets: [freighter] }); young.hisSpace.age.colonies = [{ ...colony(1, "moon", 6e4, "farm"), since: DAY }]; assert.ok(!ageOf(run(young, DAY, 28 * DIALS.first)).surprise);
});

test("a storm keeps ships in port for its month, and what is on its way goes on", () => {
  const surprise = { kind: "storm", at: "sun", on: "2060-03-01", until: "2060-04-01", last: "2060-02-01", was: "storm" }, now = run(world({ fleets: [freighter] }), DAY, 40), storm = { ...now, hisSpace: { ...now.hisSpace, age: { ...now.hisSpace.age, surprise } } };
  assert.match(stormSaid(storm, "sun", "2060-02-10"), /in March\.$/); assert.match(stormSaid(storm, "sun", "2060-03-10"), /until 1 April/); assert.equal(stormSaid(storm, "sun", "2060-04-01"), "");
  let at = addGameDays(DAY, 40), day = storm, left = []; while (at < "2060-05-01") { day = run(day, at, 1); at = addGameDays(at, 1); const { leg } = fleetsOf(day)[0]; if (leg && leg.left === at) left.push(at); }
  assert.ok(left.some((one) => one < "2060-03-01") && left.some((one) => one >= "2060-04-01"), left.join()); assert.ok(!left.some((one) => one >= "2060-03-01" && one < "2060-04-01"), left.join());
  // The same in one skip, and what he sends himself goes the day he says.
  assert.deepEqual(run(storm, addGameDays(DAY, 40), 80).hisSpace, run(storm, addGameDays(DAY, 40), 80, 1).hisSpace);
  const sent = withOrder(run(storm, addGameDays(DAY, 40), 30), HIM, "fleet-1", { do: "go", from: "earth", to: "moon" }, { date: "2060-03-11", round: 1 }); assert.ok(!sent.problem, sent.problem); assert.ok(run(sent.world, "2060-03-11", 5));
});

test("a harvest that fails takes some of the store, and half a year of food is always left", () => {
  const surprise = { kind: "crop", at: "colony-2", on: "2060-02-01", until: "2060-03-01", last: DAY, was: "crop" }, need = flowsAt(world(), "sun", DAY).people.need, food = (now) => storeAt(now, "sun", "2060-02-02").people;
  const plain = food(run(world(), DAY, 32)), lost = food(run(world({ surprise }), DAY, 32)); assert.ok(Math.abs(plain - lost - need * DIALS.crop) < need * 0.1, `${plain} ${lost}`);
  const little = run(world({ surprise, goods: { sun: { people: need * 7 } } }), DAY, 32); assert.ok(food(little) >= need * DIALS.keeps - 1); assert.equal(colonyBy(little, "colony-2").people >= 2000, true);
});

test("a rich find is his to give: to the one, to the other or to both, and it always brings him its money", () => {
  const one = { id: "rich:2060-02-01", kind: "rich", on: "2060-02-01", about: "colony-2", name: "Home 2", other: { id: "colony-1", name: "Home 1" }, find: "platinum" }, now = run(world({ choices: { open: [one] } }), DAY, 32), { date } = { date: ageOf(now).on }, when = { date, round: 1 }, { money } = richBrings(now, one);
  assert.equal(choicesOf(now).open.filter(({ kind }) => kind === "rich").length, 1); assert.match(choiceSaid(one), /^People of Home 1 found something precious at Home 2/); assert.ok(money > 0);
  const people = (all) => ["colony-2", "colony-1"].map((id) => colonyBy(all, id).people), was = people(now), after = (answer) => { const done = withChoice(now, HIM, one.id, answer, when); assert.ok(!done.problem, done.problem); assert.ok(spaceHolds(done.world, HIM) > spaceHolds(now, HIM)); assert.ok(!choicesOf(done.world).open.some(({ id }) => id === one.id)); return people(done.world).map((many, n) => many - was[n]); };
  const a = after("colony-2"), b = after("colony-1"), both = after("share"); assert.ok(a[0] > 0 && a[1] === 0 && b[0] === 0 && b[1] > 0 && both[0] > 0 && both[1] > 0 && both[0] < a[0]);
  assert.ok(withChoice(now, HIM, one.id, "nobody", when).problem);
});

test("a long skip and a day at a time come to the same, whatever comes about", () => {
  const at = world({ fleets: [freighter] }), whole = run(at, DAY, 1500), daily = run(at, DAY, 1500, 1); assert.ok(ageOf(whole).surprise.last); assert.deepEqual(daily.hisSpace, whole.hisSpace); assert.equal(spaceHolds(daily, HIM), spaceHolds(whole, HIM));
});

test("the AI is told none of it", () => {
  const now = run(world({ fleets: [freighter] }), DAY, YEARS), { on } = ageOf(now), rows = bigFirst(now, { from: DAY, to: on }).filter(({ what }) => KINDS.includes(what)); assert.ok(rows.length); const line = spaceLine(now, HIM, { from: DAY, date: on }); for (const { says } of rows) assert.ok(!line.includes(says.split(/[:.]/)[0]));
});

test("a find two colonies argue over waits for nothing once one of them is gone", () => {
  const one = { id: "rich:2060-02-01", kind: "rich", on: "2060-02-01", about: "colony-2", name: "Home 2", other: { id: "colony-1", name: "Home 1" }, find: "platinum" };
  assert.equal(choicesOf(world({ choices: { open: [one] } })).open.length, 1);
  assert.equal(choicesOf(world({ choices: { open: [{ ...one, other: { id: "colony-gone", name: "Gone" } }] } })).open.length, 0);
  assert.equal(choicesOf(world({ choices: { open: [{ ...one, about: "colony-gone" }] } })).open.length, 0);
});
