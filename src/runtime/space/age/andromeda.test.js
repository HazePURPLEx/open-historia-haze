/*! Open Historia — the galaxy beyond ours: its shape, its long door, and its own days © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { placeAt } from "../places.js";
import { settleSpace } from "../program.js";
import { ANDROMEDA_ARMS } from "./andromeda.js";
import { ANDROMEDA_DIALS, GALAXY_DIALS } from "./dials.js";
import { STARS_EACH, starsIn } from "./farStars.js";
import { withOrder } from "./fleets.js";
import { ALL_REGIONS, ANDROMEDA, betweenGalaxies, GALAXIES, galaxyOfRegion, MILKY, regionNamed } from "./galaxies.js";
import { daysToFull, doorPrice, GALAXY, galaxyLearns, galaxyOpen, galaxySum, greatIn, longDoorOn, PRIZES, reached, regionBrings, regionName, regionOf, REGIONS, regionsOf, towardsSaid, withDoor, withLongDoor, withRegionName, withRegionRun, withTowards } from "./galaxy.js";
import { besideRegion, KPC } from "./galaxyShape.js";
import { sheetOf } from "./galaxyAdvisor.js";
import { giftOf } from "./gifts.js";
import { monthOfAge } from "./money.js";
import { ageOf, withAge } from "./record.js";
import { roadOn } from "./roads.js";
import { spaceLine } from "./spaceLine.js";
import { lightYears, regionOfStar, starNamed, worldsRound } from "./stars.js";
import { TREE } from "./tree.js";

const DAY = "2130-01-01", HIM = "Rowan Marsh", when = { date: DAY, round: 3 }, json = (value) => JSON.parse(JSON.stringify(value)), NAMES = TREE.map((one) => one.name), LANDING = ANDROMEDA.regionAt(ANDROMEDA.home.x, ANDROMEDA.home.y).n;
const world = (found = NAMES, more = {}) => ({ person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e13 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] }, hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) }, regions: { 7: { begun: "2100-01-01", at: 0, sent: 1 } }, galaxy: { grown: 5e6, pace: 548, wait: 6802775, to: 1, brings: 1e9 }, ...more } } });
const run = (from, days, step = days, start = DAY) => { let at = start, next = from; const end = addGameDays(start, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, to).world); at = to; } return next; };
const open = (more = {}, there = {}) => world(NAMES, { andromeda: { since: "2100-01-01", on: "2125-01-01", regions: { [LANDING]: { begun: "2125-01-01", at: 0, by: "long" }, ...there }, galaxy: { grown: 5e5, pace: 274, wait: 6802775, to: 1, brings: 0 } }, ...more });

test("a map of its own: 960 regions with names of their own, twelve stars in each, and no key or name that ours has", () => {
  assert.deepEqual(GALAXIES.map(({ index, regions, count }, n) => [index === n, regions.length === count]), [[true, true], [true, true]]); assert.equal(ANDROMEDA.count, 2 * MILKY.count);
  assert.equal(new Set(ALL_REGIONS.map(({ n }) => n)).size, 1440); assert.equal(new Set(ALL_REGIONS.map(({ name }) => name)).size, 1440); for (const one of ANDROMEDA.regions) { assert.equal(regionNamed(one.n), one); assert.equal(galaxyOfRegion(one.n), ANDROMEDA); assert.equal(ANDROMEDA.regionAt(one.x, one.y), one); assert.ok(Math.hypot(one.x, one.y) < ANDROMEDA.edge + 2000); }
  assert.deepEqual([regionNamed(0), regionNamed(481), regionNamed(1000), regionNamed(1961), regionNamed(3001), regionNamed("x")], [null, null, null, null, null, null]); assert.equal(regionNamed(LANDING).name, "The Landing"); assert.equal(besideRegion(regionNamed(LANDING), ANDROMEDA.regionAt).length, 6);
  const stars = ANDROMEDA.regions.flatMap(({ n }) => starsIn(n)), names = new Set(REGIONS.flatMap(({ n }) => starsIn(n)).map((one) => one.name)); assert.equal(stars.length, 960 * STARS_EACH); assert.equal(new Set(stars.map((one) => one.name)).size, stars.length); assert.ok(stars.every((one) => !names.has(one.name)));
  // (As with ours: a save knows a world by its key alone.)
  assert.equal(createHash("sha256").update(stars.map((one) => [one.key, one.name, one.kind, worldsRound(one.key).map((each) => each.kind).join("")].join()).join("\n")).digest("hex").slice(0, 16), "f0797c0ab36cb454");
  const far = stars[500], place = worldsRound(far.key)[0].key; assert.equal(starNamed(far.key), far); assert.ok(placeAt(place)); assert.equal(regionOfStar(far.key), far.region); assert.equal(lightYears("sun", far.key), 2.5e6); assert.equal(lightYears(starsIn(3)[0].key, far.key), 2.5e6); assert.ok(lightYears(stars[0].key, stars[1].key) < 6000); assert.equal(betweenGalaxies(MILKY, MILKY), 0);
});

test("its arms and its great places are where they are known to be", () => {
  const out = ({ key }) => { const one = ANDROMEDA.places.find((each) => each.key === key); return Math.hypot(one.x, one.y) / KPC; }; assert.equal(out({ key: "heart" }), 0); assert.ok(Math.abs(out({ key: "cloud" }) - 8.9) < 0.3); assert.ok(Math.abs(out({ key: "m32" }) - 5.3) < 0.2);
  assert.equal(ANDROMEDA_ARMS.find((one) => one.key === "fire").r, 10); for (const one of ANDROMEDA.places) assert.ok(ANDROMEDA.regionAt(one.x, one.y)); assert.equal(new Set(ANDROMEDA.places.filter(({ key }) => PRIZES[key]).map((one) => ANDROMEDA.regionAt(one.x, one.y).n)).size, 4);
  const { at } = ANDROMEDA.starsOf(4000), r = Array.from({ length: 4000 }, (_, n) => Math.hypot(at[n * 3], at[n * 3 + 1]) / KPC); assert.ok(r.filter((one) => one > 9 && one < 11).length > r.filter((one) => one > 6.7 && one < 8.7).length, "the ring is its brightest part"); assert.ok(r.filter((one) => one < 25).length > 3800);
});

test("the long door: after A Thousand Doors, paid on the day, open when its years are over; and no ship gets there before", () => {
  const { opens, years } = ANDROMEDA_DIALS, there = worldsRound(starsIn(LANDING)[0].key)[0].key, base = world();
  assert.match(withLongDoor(world(NAMES.filter((name) => name !== "A Thousand Doors")), HIM, ANDROMEDA, when).problem, /A Thousand Doors first/); assert.ok(withLongDoor(base, HIM, MILKY, when).problem); assert.ok(withLongDoor(withAge({ ...base, person: { ...base.person, values: { fortune: 5 } } }, () => ({})), HIM, ANDROMEDA, when).problem);
  assert.match(withDoor(base, HIM, LANDING, when).problem, /long door to Andromeda/); assert.equal(roadOn(base, "earth", there, DAY), null); assert.ok(roadOn(base, "earth", worldsRound(starsIn(300)[0].key)[0].key, DAY));
  const made = withLongDoor(base, HIM, ANDROMEDA, when), begun = made.world; assert.equal(begun.person.values.fortune, 9e13 - opens); assert.equal(made.on, addGameDays(DAY, Math.round(years * 365.25))); assert.equal(longDoorOn(begun, ANDROMEDA), made.on); assert.match(withLongDoor(begun, HIM, ANDROMEDA, when).problem, /being built/); assert.deepEqual(GALAXY.moved(ageOf(base), ageOf(begun)), ["A long door begun, to Andromeda"]);
  const days = diffGameDays(DAY, made.on), before = run(begun, days - 1), after = run(begun, days + 40); assert.equal(regionsOf(before, ANDROMEDA).length, 0); assert.equal(roadOn(before, "earth", there, addGameDays(made.on, -1)), null);
  assert.deepEqual(regionsOf(after, ANDROMEDA).map(({ n, begun: on, by }) => [n, on, by]), [[LANDING, made.on, "long"]]); assert.ok(ageOf(after).told.some((row) => row.what === "far-opens" && row.on === made.on)); assert.match(withLongDoor(after, HIM, ANDROMEDA, when).problem, /open/); assert.equal(roadOn(after, "earth", there, addGameDays(made.on, 40)).arrives, addGameDays(made.on, 40));
  // An Ark goes there as anywhere else, and a region is opened from its colony; ours has nothing to do with it.
  const star = starsIn(1300)[2], place = worldsRound(star.key)[0].key, date = addGameDays(made.on, 40), sent = withOrder(withAge(after, () => ({ fleets: [{ id: "fleet-1", name: "New Hope", colour: "gold", ships: { ark: 1 }, at: "earth" }] })), HIM, "fleet-1", { do: "carry", from: "earth", to: place }, { date, round: 4 }); assert.equal(sent.problem, undefined);
  const lives = run(sent.world, 4, 4, date), then = addGameDays(date, 4); assert.equal(ageOf(lives).colonies[0].place, place); assert.equal(doorPrice(lives, 1300, then) * 2, doorPrice(lives, 1301, then)); assert.equal(regionOf(withDoor(lives, HIM, 1300, { date: then, round: 4 }).world, 1300).by, "ark");
});

test("it is harder: dearer doors, slower to fill; and its great places say what they do", () => {
  const base = open(), of = (key) => ANDROMEDA.regionAt(ANDROMEDA.places.find((one) => one.key === key).x, ANDROMEDA.places.find((one) => one.key === key).y).n, at = (key, more = {}) => open(more, { [of(key)]: { begun: "2125-01-01", at: 0 } }), near = (a, b) => assert.ok(Math.abs(a / b - 1) < 0.02, `${a} and ${b}`), full = (one, n) => daysToFull(run(one, 1), n) / giftOf(one, "filling") ** -1;
  near(doorPrice(base, 1500, DAY) * giftOf(base, "doors"), ANDROMEDA_DIALS.door * 4 * GALAXY_DIALS.thousandDoors); assert.ok(doorPrice(base, 1500, DAY) > 9 * doorPrice(base, 200, DAY)); near(doorPrice(at("m32"), 1500, DAY) * giftOf(at("m32"), "doors"), ANDROMEDA_DIALS.door * 9 * GALAXY_DIALS.thousandDoors * ANDROMEDA_DIALS.m32); near(doorPrice(at("m32"), 200, DAY) * giftOf(at("m32"), "doors"), doorPrice(base, 200, DAY) * giftOf(base, "doors"));
  const new_ = (one) => withDoor(one, HIM, 1500, when).world; near(full(new_(base), 1500), 2 * full(withDoor(base, HIM, 200, when).world, 200)); near(full(new_(at("cloud")), 1500) * 1.25, full(new_(base), 1500));
  near(galaxyLearns(at("m110"), DAY) / giftOf(at("m110"), "research"), 1.25 * galaxyLearns(base, DAY) / giftOf(base, "research")); assert.equal(reached(at("heart"), "heart", DAY), "2125-01-01"); assert.equal(greatIn(of("cloud"))[0].key, "cloud");
  const rich = (key) => { const some = at(key); return run(withAge(some, () => ({ andromeda: { ...ageOf(some).andromeda, galaxy: { ...ageOf(some).andromeda.galaxy, grown: 13e6 } } })), 40); }, brings = (one) => monthOfAge(one, addGameDays(DAY, 40)).find((row) => row.key === "andromeda").amount; near(brings(rich("heart")), 2 * brings(rich("m32"))); assert.ok(regionBrings(rich("m32"), regionOf(rich("m32"), LANDING)) > 1e9); assert.equal(monthOfAge(rich("heart"), addGameDays(DAY, 40)).find((row) => row.key === "andromeda").name, "Andromeda");
  for (const [key, says] of [["heart", /Andromeda brings you is doubled/], ["cloud", /of Andromeda fills a quarter faster/], ["m32", /in Andromeda costs you a quarter less/], ["m110", /a quarter faster/]]) assert.match(PRIZES[key], says); assert.deepEqual([ANDROMEDA_DIALS.heart, ANDROMEDA_DIALS.cloud, ANDROMEDA_DIALS.m32, ANDROMEDA_DIALS.m110], [2, 1.25, 0.75, 1.25], "turn one of these, and mend what it says of itself");
});

test("one skip is every day of it, across the day it opens; and what he does there is kept there", () => {
  let start = withLongDoor(world(), HIM, ANDROMEDA, when).world; start = withAge(start, (age) => ({ andromeda: { ...age.andromeda, on: addGameDays(DAY, 200) } }));
  const [one, many, some] = [1200, 1, 47].map((step) => run(start, 1200, step)); assert.deepEqual(many.hisSpace, one.hisSpace); assert.deepEqual(some.hisSpace, one.hisSpace); assert.ok(Math.abs(many.person.values.fortune - one.person.values.fortune) < 2); assert.equal(galaxySum(one, ANDROMEDA).begun, 1);
  const base = open(), named = withRegionName(base, LANDING, "First Light", when).world; assert.equal(regionName(named, LANDING), "First Light"); assert.equal(regionOf(withRegionRun(named, LANDING, "robots", when).world, LANDING).run, "robots"); assert.match(withRegionRun(base, 1002, "robots", when).problem, /can't/);
  const aimed = withTowards(base, "heart", when, ANDROMEDA).world; assert.equal(ageOf(aimed).andromeda.towards, "heart"); assert.equal(ageOf(aimed).towards, ""); assert.equal(towardsSaid("heart", ANDROMEDA), "the Double Heart"); assert.equal(towardsSaid("cloud", ANDROMEDA), "NGC 206"); assert.match(withTowards(base, "heart", when).problem, /Choose/); assert.match(withTowards(base, "r1005", when).problem, /Choose/); assert.equal("towards" in ageOf(withTowards(aimed, "", when, ANDROMEDA).world).andromeda, false); assert.deepEqual(ageOf(base).regions, ageOf(aimed).regions);
  // It spreads there and nowhere else, and the way he said.
  const ready = (one) => withAge(one, (age) => ({ regions: {}, galaxy: {}, andromeda: { ...age.andromeda, galaxy: { ...age.andromeda.galaxy, grown: 6.8e6 } } })), went = run(ready(aimed), 60), second = regionsOf(went, ANDROMEDA).find(({ n }) => n !== LANDING); assert.ok(second && Math.hypot(regionNamed(second.n).x, regionNamed(second.n).y) < Math.hypot(ANDROMEDA.home.x, ANDROMEDA.home.y)); assert.equal(regionsOf(went).length, 0);
});

test("small in a save, nothing in a game without it, and not a word of it to the AI", () => {
  const all = open({}, Object.fromEntries(ANDROMEDA.regions.map(({ n }) => [n, { begun: "2125-01-01", at: n * 700, sent: 1 }]))), full = run(all, 3000); assert.ok(JSON.stringify(ageOf(full).andromeda).length < 62000, `${JSON.stringify(ageOf(full).andromeda).length}`); assert.equal(galaxySum(full, ANDROMEDA).begun, 960);
  const none = run(world(), 400); assert.equal(none.hisSpace.age.andromeda, undefined); assert.equal(galaxyOpen(none), true);
  const day = addGameDays(DAY, 300), told = [run(open(), 300), run(world(), 300)].map((one) => withAge(one, () => ({ on: day }))), line = (one) => spaceLine(one, HIM, { date: day, from: DAY }); assert.equal(line(told[0]), line(told[1]));  assert.ok(!/Andromeda|Landing/.test(sheetOf(told[0], HIM, day)));
  const opened = run(withAge(withLongDoor(world(), HIM, ANDROMEDA, when).world, (age) => ({ andromeda: { ...age.andromeda, on: addGameDays(DAY, 20) } })), 300); assert.ok(ageOf(opened).told.some((row) => row.what === "far-opens")); assert.ok(!/Andromeda|long door/.test(line(opened) + sheetOf(opened, HIM, addGameDays(DAY, 21))));
});
