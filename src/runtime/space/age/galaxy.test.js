/*! Open Historia — the galaxy: regions that fill and spread, doors, great places, and the stars in each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { placeAt } from "../places.js";
import { settleSpace } from "../program.js";
import { STARS_EACH, starsIn } from "./farStars.js";
import { withOrder } from "./fleets.js";
import { daysToFull, galaxyLearns, galaxySum, GREAT_PLACES, galaxyOpen, PRIZES, reached, regionBrings, regionName, regionOf, REGIONS, REGION_COUNT, regionsOf, shareAt, towardsSaid, withDoor, withRegionName, withRegionRun, withTowards } from "./galaxy.js";
import { regionAt } from "./galaxyShape.js";
import { monthOfAge } from "./money.js";
import { ageOf, withAge } from "./record.js";
import { lightYears, regionOfStar, starNamed, worldsRound } from "./stars.js";
import { TREE, withGoal } from "./tree.js";

const DAY = "2030-01-01", HIM = "Rowan Marsh", when = { date: DAY, round: 3 }, json = (value) => JSON.parse(JSON.stringify(value));
const world = (found = [], more = {}) => ({ person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e12 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] }, hisSpace: { on: DAY, age: { tree: { found: ["Rocketry", ...found].map((name) => ({ name, on: "2029-01-01" })) }, ...more } } });
const HOME = { colonies: [{ id: "colony-1", name: "Haven", place: "p:tau-ceti:3", since: "2029-12-01", people: 1000 }] };
const run = (from, days, step = days, each = null) => { let at = DAY, next = from; const end = addGameDays(DAY, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, to).world); at = to; each?.(next, at); } return next; };
const without = (...names) => TREE.map((one) => one.name).filter((name) => !names.includes(name));
const LAST = ["The Far Door", "Seed Ships", "A Thousand Doors"];

test("the stars of a region: twelve in each, no two with one name, and the same as in every game before", () => {
  const all = REGIONS.flatMap(({ n }) => starsIn(n));
  assert.equal(all.length, REGION_COUNT * STARS_EACH); assert.equal(new Set(all.map((one) => one.name)).size, all.length); assert.equal(new Set(all.map((one) => one.key)).size, all.length);
  for (const one of all) assert.equal(regionAt(one.spot.x, one.spot.y)?.n, one.region, one.key);
  // (This may never change: a save knows a world only by its key.)
  assert.equal(createHash("sha256").update(all.map((one) => [one.key, one.name, one.kind, Math.round(one.ly), worldsRound(one.key).map((each) => each.kind).join("")].join()).join("\n")).digest("hex").slice(0, 16), "440655c76714d19a");
  // Each is a place as any other, a third of the way across the galaxy as well.
  const far = starsIn(300)[0], place = worldsRound(far.key).find((one) => one.kind === "green");
  assert.equal(starNamed(far.key), far); assert.equal(placeAt(place.key), place); assert.equal(regionOfStar(far.key), 300); assert.equal(regionOfStar("vega"), regionOfStar("sun"));
  assert.ok(Math.abs(lightYears("sun", far.key) - far.ly) < 1e-6 && Math.abs(lightYears("tau-ceti", far.key) - far.ly) < 12); assert.equal(starNamed("r481-1"), null); assert.equal(starNamed("r3-13"), null);
});

test("it begins with his first colony round another star, and fills slowly, then fast, then to the end", () => {
  assert.equal(galaxyOpen(world()), false); assert.equal(galaxyOpen(world([], { colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: DAY, people: 60 }] })), false); assert.equal(galaxyOpen(world([], HOME)), true); assert.equal(galaxyOpen(world(["The Far Door"])), true); assert.equal(galaxyOpen(null), false);
  const next = run(world(["Warp Two"], HOME), 3); assert.deepEqual(regionsOf(next).map(({ n, begun, by }) => [n, begun, by]), [[regionOfStar("sun"), addGameDays(DAY, 1), "ark"]]);
  assert.match(ageOf(next).told.at(-1).says, /the first of 480/);
  assert.equal(shareAt(0), 0); assert.equal(shareAt(12), 1); assert.ok(Math.abs(shareAt(9) - 0.525) < 0.01); assert.ok(Math.abs(shareAt(9 - Math.log(9)) - 0.105) < 0.002);
  // Warp Two: forty years to fill one, as the plan has it.
  assert.ok(Math.abs(daysToFull(next, regionOfStar("sun")) / 365.25 - 40) < 0.1);
});

test("how long the whole of it takes, as the plan has it", () => {
  const years = (found, his = 0) => {
    let next = world(found, HOME), at = DAY, all = 0; const most = 60;
    for (let year = 0; year < most * 12; year += 1) {
      const to = addGameDays(at, 30); next = settleSpace(next, HIM, at, to).world; at = to;
      for (let n = 0; n < his; n += 1) { const one = REGIONS.find((each) => !ageOf(next).regions[each.n]); if (one) next = withDoor(next, HIM, one.n, { date: at, round: 3 }).world; }
      const { begun, full } = galaxySum(next), y = diffGameDays(DAY, at) / 365.25; if (begun === REGION_COUNT && !all) all = y; if (full === REGION_COUNT) return [all, y];
    }
    return [all, Infinity];
  };
  const near = ([a, b], [x, y], name) => assert.ok(Math.abs(a - x) <= Math.max(0.35, x * 0.2) && Math.abs(b - y) <= Math.max(0.5, y * 0.2), `${name}: ${a.toFixed(2)} and ${b.toFixed(2)} years, and not ${x} and ${y}`);
  near(years(TREE.map((one) => one.name)), [1.25, 3], "A Thousand Doors, by itself");
  near(years(without("A Thousand Doors"), 1), [3, 5], "The Far Door and Seed Ships, and 12 a year");
  near(years(without("A Thousand Doors", "Seed Ships"), 1), [10, 16], "The Far Door, and 12 a year");
});

test("a year in one skip is 365 days, with everything found on the way, and a door and a word from him", () => {
  let start = world(without("A Thousand Doors", "Seed Ships"), { ...HOME, tree: { found: without("A Thousand Doors", "Seed Ships").map((name) => ({ name, on: "2029-01-01" })), funding: "crash" } }); start = withGoal(start, "A Thousand Doors", when).world;
  start = withDoor(start, HIM, 200, when).world; start = withTowards(start, "centre", when).world;
  const one = run(start, 1500), many = run(start, 1500, 1), some = run(start, 1500, 37);
  assert.deepEqual(many.hisSpace, one.hisSpace); assert.deepEqual(some.hisSpace, one.hisSpace); assert.ok(Object.keys(ageOf(one).regions).length > 20, `${Object.keys(ageOf(one).regions).length} regions`); assert.ok(ageOf(one).tree.found.some((row) => row.name === "Seed Ships" && row.on > DAY), ageOf(one).tree.found.filter((row) => row.on > DAY).map((row) => `${row.name} ${row.on}`).join());
  assert.ok(Math.abs(many.person.values.fortune - one.person.values.fortune) < 2, "the same money");
});

test("he points the way, or stops it, and it goes on from there", () => {
  const all = TREE.map((one) => one.name), mean = (next, to) => { const rows = regionsOf(next).filter((one) => one.n !== regionOfStar("sun")).map(({ n }) => REGIONS[n - 1]); return rows.reduce((sum, one) => sum + Math.hypot(one.x - to.x, one.y - to.y), 0) / rows.length; };
  const base = world(all, HOME), place = (key) => GREAT_PLACES.find((one) => one.key === key), free = run(base, 260), centre = run(withTowards(base, "centre", when).world, 260), carina = run(withTowards(base, "carina", when).world, 260);
  assert.ok(mean(centre, place("centre")) < mean(free, place("centre")) - 3000); assert.ok(mean(carina, place("carina")) < mean(free, place("carina")));
  assert.equal(galaxySum(run(withTowards(base, "stop", when).world, 260)).begun, 1);
  const stopped = run(withTowards(base, "stop", when).world, 260), again = { ...stopped }; assert.equal(galaxySum(settleSpace(withTowards(again, "", { date: addGameDays(DAY, 260) }).world, HIM, addGameDays(DAY, 260), addGameDays(DAY, 262)).world).begun, 7);
  assert.match(withTowards(base, "somewhere", when).problem, /Choose/); assert.equal(towardsSaid("centre"), "the centre"); assert.equal(towardsSaid("r12"), REGIONS[11].name); assert.equal(towardsSaid(""), "everywhere");
});

test("a door, an Ark, a great place, somebody to run it, and what it brings", () => {
  const crab = regionAt(GREAT_PLACES.find((one) => one.key === "crab").x, GREAT_PLACES.find((one) => one.key === "crab").y).n;
  assert.match(withDoor(world(without(...LAST)), HIM, crab, when).problem, /The Far Door/);
  const base = world(TREE.map((one) => one.name)), open = withDoor(base, HIM, crab, when).world; assert.equal(regionOf(open, crab).by, "door"); assert.equal(open.person.values.fortune, 9e12 - 2e10);
  assert.match(withDoor(open, HIM, crab, when).problem, /there already/); assert.equal(reached(open, "crab", DAY), DAY); assert.equal(galaxyLearns(open, DAY), 1.25); assert.ok(ageOf(open).told.some((row) => row.what === "great" && row.says.includes("Crab"))); assert.equal(Object.keys(PRIZES).length, 5);
  // An Ark to a world in a region far away founds a colony, and the region begins that day.
  const star = starsIn(250)[4], place = worldsRound(star.key)[0].key, sent = withOrder(world(TREE.map((one) => one.name), { fleets: [{ id: "fleet-1", name: "New Hope", colour: "gold", ships: { ark: 1 }, at: "earth" }] }), HIM, "fleet-1", { do: "carry", from: "earth", to: place }, when);
  assert.equal(sent.problem, undefined); const there = run(sent.world, 5); assert.equal(regionOf(there, 250).by, "ark"); assert.equal(regionOf(there, 250).begun, addGameDays(DAY, 1)); assert.equal(ageOf(there).colonies[0].place, place);
  const ran = withRegionRun(open, crab, "robots", when).world; assert.equal(regionOf(ran, crab).run, "robots"); assert.match(withRegionRun(open, 5, "robots", when).problem, /can't/); assert.match(withRegionRun(open, crab, "nobody-i-know", when).problem, /can't/);
  const named = withRegionName(open, crab, "  New  Kent ", when).world; assert.equal(regionOf(named, crab).name, "New Kent"); assert.equal(regionName(named, crab), "New Kent"); assert.equal(regionName(withRegionName(named, crab, "", when).world, crab), REGIONS[crab - 1].name); assert.match(withRegionName(open, 5, "X", when).problem, /aren't there/);
  const later = run(open, 900), brings = monthOfAge(later, addGameDays(DAY, 900)).find((row) => row.key === "galaxy").amount, more = monthOfAge(run(ran, 900), addGameDays(DAY, 900)).find((row) => row.key === "galaxy").amount; assert.ok(brings > 1e9 && more > brings, `${brings}`);
});

test("a game with none of it has none of it, and a full galaxy is small in a save", () => {
  const none = run(world(["Warp Two"]), 400); assert.equal(none.hisSpace.age.regions, undefined); assert.equal(none.hisSpace.age.galaxy, undefined);
  const full = run(world(TREE.map((one) => one.name), HOME), 1300, 1300);
  // All of it brings less than every country spends (some £28tn a year), a region its part of it, and each more brings more.
  const some = (many, run_by) => { const { regions } = ageOf(full), now = withAge(full, () => ({ regions: Object.fromEntries(Object.entries(regions).slice(0, many).map(([n, row]) => [n, { ...row, run: run_by }])) })); return regionsOf(now).reduce((sum, one) => sum + regionBrings(now, one), 0); };
  assert.ok(some(480, "robots") * 12 > 4e12 && some(480, "robots") * 12 < 1.4e13, `${some(480, "robots") * 12}`); assert.ok(some(480, "") < some(480, "robots") && some(479, "") < some(480, "") && some(240, "") > some(480, "") / 2);
  assert.ok(Math.abs(some(480, "") - galaxySum(full).brings) < 480); assert.equal(galaxySum(full).full, REGION_COUNT); assert.ok(JSON.stringify(full.hisSpace.age.regions).length < 40000); assert.ok(ageOf(full).told.some((row) => row.what === "full" && row.says.includes("whole galaxy is yours")));
  // As it fills he is told of so many full, each on a day of its own, however the days are gone through.
  const fulls = (one) => ageOf(one).told.filter((row) => row.what === "full" && /regions are full/.test(row.says)).map((row) => `${row.on} ${row.id}`), told = fulls(full); assert.deepEqual(told.map((row) => row.split(" ")[1]).sort((a, b) => a - b), ["10", "50", "240"], "100 and 240 on one day here, and the greater is told");
  assert.deepEqual(fulls(run(world(TREE.map((one) => one.name), HOME), 1300, 23)).sort(), told.sort());
});
