/*! Open Historia — life on other worlds, and what he finds of it: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { usualOf } from "../../rules/numbers.js";
import { starsIn } from "./farStars.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { REGION_COUNT } from "./galaxyShape.js";
import { lifeOf } from "./life.js";
import { bookOf, knownOn, livingOn, withLifeName } from "./lifeFound.js";
import { NOVA } from "./novaWorld.js";
import { ageOf } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { starOf, STARS, worldsRound } from "./stars.js";

const some = [...STARS]; for (let n = 1; n <= REGION_COUNT; n += 4) some.push(...starsIn(n).slice(0, 3));
const worlds = some.flatMap(({ key }) => worldsRound(key)), living = worlds.map((world) => lifeOf(world)).filter(({ level }) => level);

test("the same world has the same life every time", () => { for (const world of worlds.slice(0, 400)) assert.deepEqual(lifeOf(world), lifeOf({ ...world })); });
test("everything has a name of its own on its world, and eats something that is there", () => {
  for (const { kinds } of living) {
    assert.equal(new Set(kinds.map(({ name }) => name)).size, kinds.length);
    for (const one of kinds) if (!one.rooted) { const food = kinds.find(({ id }) => id === one.food); assert.ok(food && food.id < one.id, one.name); assert.equal(food.rooted, ["grazer", "sifter"].includes(one.role)); }
  }
});
test("no two worlds with animals are alike, and nothing is told with a gap in it", () => {
  const all = living.filter(({ level }) => level > 1).map(({ kinds }) => kinds.map(({ says }) => says).join("\n")); assert.equal(new Set(all).size, all.length);
  for (const text of living.flatMap(({ kinds }) => kinds.map(({ says }) => says))) assert.doesNotMatch(text, /undefined|NaN|\{|null/);
});
test("how often a trip finds something", () => {
  const share = (level) => some.filter(({ key }) => worldsRound(key).some((world) => lifeOf(world).level >= level)).length / some.length;
  assert.ok(share(1) > 0.7 && share(1) < 0.9, String(share(1))); assert.ok(share(2) > 0.4 && share(2) < 0.7, String(share(2)));
});

const ORBIT = usualOf("o-life-orbit"), MONTHS = usualOf("o-life-months"), DAY = "2060-01-01", HIM = "Zed Smith", FAR = worldsRound("tau-ceti").map(({ key }) => key).find((key) => livingOn(key).kinds.length > 5) || STARS.flatMap(({ key }) => worldsRound(key)).map(({ key }) => key).find((key) => livingOn(key).kinds.length > 5), STAR = starOf(FAR), OPEN = livingOn(FAR).wild;
const colony = (place, people = 900) => ({ id: "colony-1", name: "Home", place, site: "", spot: { lng: 0, lat: 0 }, since: DAY, base: "", run: "", calling: "", own: true, people, plots: ["farm", "power"].map((what, at) => ({ at, what, since: DAY, on: DAY })), next: [], got: 1 });
const world = (more = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e12 } }, character: { settings: { fortuneStat: "fortune" } },
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, site: { name: "Unst", lng: 0, lat: 60, own: true }, bases: [], age: { on: DAY, colonies: [], goods: { [STAR]: { people: 1e7, building: 1e7, energy: 1e7, ships: 1e7 } }, ...more } },
});
const run = (from, start, days, step = days) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, HIM, at, to).world)); at = to; } return next; };

test("nobody knows anything of a star no ship has been to; from orbit the largest are seen, and none under ice", () => {
  assert.deepEqual(knownOn(world(), FAR, DAY), { seen: false, all: 0, known: [], more: 0 }); assert.deepEqual(bookOf(world(), DAY), []);
  const there = world({ stars: { [STAR]: { seen: DAY } } }), now = knownOn(there, FAR, DAY); assert.ok(now.seen); assert.equal(now.known.length, OPEN + ORBIT); assert.equal(now.known.length + now.more, now.all);
  const { kinds } = livingOn(FAR), longest = (rows) => Math.max(...rows.map(({ long }) => long)); assert.ok(OPEN > 0 && kinds.slice(0, OPEN).every(({ wild }) => wild)); assert.equal(now.known[0].long, longest(kinds.slice(0, OPEN))); assert.equal(now.known[OPEN].long, longest(kinds.slice(OPEN)));
  const icy = STARS.flatMap(({ key }) => worldsRound(key)).find(({ key }) => livingOn(key).dark && livingOn(key).kinds.length), under = knownOn(world({ stars: { [icy.star]: { seen: DAY } } }), icy.key, DAY); assert.equal(under.known.length, 0); assert.equal(under.more, under.all);
  assert.equal(knownOn({ ...there, builtInRules: JSON.stringify({ "o-life-orbit": "4" }) }, FAR, DAY).known.length, OPEN + 4);
  assert.deepEqual(livingOn(NOVA).kinds, []);
});

test("those who live there find another every few months, till they know them all, and it helps his research", () => {
  const all = livingOn(FAR).kinds.length, start = world({ colonies: [colony(FAR)], tree: { going: [{ name: "Laser Beacons", on: DAY, days: 0 }] } });
  const year = run(start, DAY, 366); assert.equal(knownOn(year, FAR, "2061-01-01").known.length, Math.min(all, OPEN + ORBIT + 12 / MONTHS));
  const end = run(year, "2061-01-01", 365 * 8), known = knownOn(end, FAR, ageOf(end).on); assert.equal(known.known.length, all); assert.equal(known.more, 0); assert.equal(new Set(known.known.map(({ id }) => id)).size, all);
  assert.equal(ageOf(end).told.filter(({ what, id }) => what === "alive" && id.includes("/")).length, livingOn(FAR).kinds.slice(OPEN + ORBIT).filter(({ use }) => use).length);
});

test("a name of his stands in the book, and an empty one gives the first one back", () => {
  const there = world({ stars: { [STAR]: { seen: DAY } } }), kind = livingOn(FAR).kinds[0], hidden = livingOn(FAR).kinds.at(-1), when = { date: DAY, round: 1 };
  assert.ok(withLifeName(there, FAR, hidden.id, "Bob", when).problem);
  const done = withLifeName(there, FAR, kind.id, "Grey Bob", when).world, now = knownOn(done, FAR, DAY).known[0]; assert.equal(now.name, "Grey Bob"); assert.equal(now.was, kind.name);
  assert.equal(knownOn(withLifeName(done, FAR, kind.id, "", when).world, FAR, DAY).known[0].name, kind.name);
});

test("a year in one skip and in 365 is the same, and the AI is told nothing", () => {
  const start = world({ colonies: [colony(FAR)] }), once = run(start, DAY, 800); assert.deepEqual(run(start, DAY, 800, 1).hisSpace, once.hisSpace); const day = ageOf(once).on, names = livingOn(FAR).kinds.map(({ name }) => name);
  for (const said of [spaceLine(once, HIM, { from: DAY, date: day }), JSON.stringify(sheetOf(once, HIM, day))]) { assert.doesNotMatch(said, /first life|something of use/i); for (const name of names) assert.ok(!said.includes(name)); }
});
