/*! Open Historia — the galaxy: regions that fill and spread, doors, great places, and the stars in each © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { placeAt } from "../places.js";
import { settleSpace } from "../program.js";
import { realOddIn, STARS_EACH, starsIn, starsOfSquare } from "./farStars.js";
import { withOrder } from "./fleets.js";
import { sectorPost } from "./governed.js";
import { withGovernor } from "./governors.js";
import { daysToFull, doorPrice, freeRegions, galaxyLearns, galaxySum, GREAT_PLACES, galaxyOpen, PRIZES, reached, regionBrings, regionName, regionOf, REGIONS, REGION_COUNT, regionsOf, shareAt, towardsSaid, withDoor, withRegionName, withTowards } from "./galaxy.js";
import { regionAt } from "./galaxyShape.js";
import { GALAXY_DIALS } from "./dials.js";
import { monthOfAge } from "./money.js";
import { ageOf, withAge } from "./record.js";
import { ODD_STARS } from "./oddStars.js";
import { lightYears, regionOfStar, starNamed, worldsRound } from "./stars.js";
import { closedTo } from "./theirSpace.js";
import { TREE, withGoal } from "./tree.js";

const DAY = "2030-01-01", HIM = "Rowan Marsh", when = { date: DAY, round: 3 }, json = (value) => JSON.parse(JSON.stringify(value));
const world = (found = [], more = {}) => ({ person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e12 } }, character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: [] }, hisSpace: { on: DAY, age: { credits: 9e12 / 1000, tree: { found: ["Rocketry", ...found].map((name) => ({ name, on: "2029-01-01" })) }, ...more } } });
const HOME = { colonies: [{ id: "colony-1", name: "Haven", place: "p:tau-ceti:3", since: "2029-12-01", people: 1000 }] };
// (His people live at five other stars: what his first region takes, deeds.js.)
const NEAR = ["proxima-centauri:2", "vega:1", "sirius:1", "wolf-359:1"].map((key, n) => ({ id: `colony-${n + 11}`, name: `Near ${n + 1}`, place: `p:${key}`, since: "2029-12-02", people: 100 })), FIVE = { colonies: [...HOME.colonies, ...NEAR] };
const run = (from, days, step = days, each = null) => { let at = DAY, next = from; const end = addGameDays(DAY, days); while (at < end) { const to = addGameDays(at, Math.min(step, diffGameDays(at, end))); next = json(settleSpace(next, HIM, at, to).world); at = to; each?.(next, at); } return next; };
const without = (...names) => TREE.map((one) => one.name).filter((name) => !names.includes(name));
const LAST = ["The Far Door", "Seed Ships", "A Thousand Doors"];

test("the stars of a region: twelve in each, no two with one name, and the same as in every game before", () => {
  const all = REGIONS.flatMap(({ n }) => starsIn(n));
  assert.equal(all.length, REGION_COUNT * STARS_EACH); assert.equal(new Set(all.map((one) => one.name)).size, all.length); assert.equal(new Set(all.map((one) => one.key)).size, all.length);
  for (const one of all) assert.equal(regionAt(one.spot.x, one.spot.y)?.n, one.region, one.key);
  // (This may never change: a save knows a world only by its key. What the star itself is seen as may.)
  assert.equal(createHash("sha256").update(all.map((one) => [one.key, one.name, Math.round(one.ly), worldsRound(one.key).filter(({ twinOf }) => !twinOf).map((each) => each.kind).join("")].join()).join("\n")).digest("hex").slice(0, 16), "6f3c4af21db9b046");
  // Each is a place as any other, a third of the way across the galaxy as well.
  const far = starsIn(300)[0], place = worldsRound(far.key).find((one) => one.kind === "green");
  assert.equal(starNamed(far.key), far); assert.equal(placeAt(place.key), place); assert.equal(regionOfStar(far.key), 300); assert.equal(regionOfStar("vega"), regionOfStar("sun"));
  assert.ok(Math.abs(lightYears("sun", far.key) - far.ly) < 1e-6 && Math.abs(lightYears("tau-ceti", far.key) - far.ly) < 12); assert.equal(starNamed("r481-1"), null); assert.equal(starNamed("r3-13"), null);
});

test("the eight real stars like no other stand in their regions, with worlds of their own, and give nothing by themselves", () => {
  const all = realOddIn(); assert.equal(all.length, 8); assert.deepEqual(new Set(all.map(({ look }) => look)), new Set(Object.keys(ODD_STARS).filter((look) => look !== "jewel"))); assert.equal(REGIONS.reduce((sum, { n }) => sum + realOddIn(n).length, 0), 8);
  for (const one of all) { assert.equal(starNamed(one.key), one); assert.equal(regionOfStar(one.key), one.region); assert.ok(worldsRound(one.key).length && one.says && !one.wonder, one.name); }
  // Some made ones are of each kind too, and none of those has a green world.
  const made = REGIONS.flatMap(({ n }) => starsIn(n)).filter(({ look }) => ODD_STARS[look]); assert.deepEqual(new Set(made.map(({ look }) => look)), new Set(Object.keys(ODD_STARS))); assert.ok(made.length < 480 * STARS_EACH * 0.08); /* (The two suns of the Liss are theirs alone.) */ assert.deepEqual(made.filter(({ look }) => look === "jewel").map(({ key }) => key), ["r165-3"]);
  for (const one of [...made, ...starsOfSquare(40, 40), ...starsOfSquare(-41, 12)]) if (ODD_STARS[one.look]) assert.ok(!one.green && !one.pair && one.kind === ODD_STARS[one.look].name, one.key);
});

test("it begins where his first colony round another star is once he has five, and fills slowly, then fast, then to the end", () => {
  assert.equal(galaxyOpen(world()), false); assert.equal(galaxyOpen(world([], { colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: DAY, people: 60 }] })), false); assert.equal(galaxyOpen(world([], HOME)), true); assert.equal(galaxyOpen(world(["The Far Door"])), true); assert.equal(galaxyOpen(null), false);
  const next = run(world(["Warp Two"], FIVE), 3); assert.deepEqual(regionsOf(next).map(({ n, begun, by }) => [n, begun, by]), [[regionOfStar("sun"), addGameDays(DAY, 1), "ark"]]);
  assert.match(ageOf(next).told.at(-1).says, /the first of 480/);
  // With four of them nothing begins, however long he waits and whatever he pays; and with the number deleted on the Rules & AI page the first is enough.
  const four = world(["Warp Two"], { colonies: FIVE.colonies.slice(0, 4) }); assert.equal(regionsOf(run(four, 400)).length, 0); assert.match(withDoor(four, HIM, regionOfStar("sun"), when).problem, /people at 5 other stars first. You have 4 so far/); assert.equal(regionsOf(run({ ...world(["Warp Two"], HOME), builtInRules: { "c-region": "" } }, 3)).length, 1);
  assert.equal(shareAt(0), 0); assert.equal(shareAt(12), 1); assert.ok(Math.abs(shareAt(9) - 0.525) < 0.01); assert.ok(Math.abs(shareAt(9 - Math.log(9)) - 0.105) < 0.002);
  // A second colony, in a region of its own, begins nothing by itself: he opens that region from there (below).
  const two = run(world(["Warp Two"], { colonies: [...FIVE.colonies, { id: "colony-2", name: "Far Haven", place: worldsRound(starsIn(200)[4].key)[0].key, since: "2029-06-01", people: 1000 }] }), 400); assert.deepEqual(regionsOf(two).map(({ n }) => n), [200], "the first of them");
});

test("how long one takes to fill, and to send people on: once, and not before Seed Ships", () => {
  const years = (names, more = FIVE) => daysToFull(run(world(names, more), 3), regionOfStar("sun")) / 365.25, all = TREE.map((one) => one.name), near = (a, b) => assert.ok(Math.abs(a - b) < b * 0.01 + 0.1, `${a.toFixed(1)} years, and not ${b}`);
  near(years(["Warp One"]), 1000); near(years(["Warp Two"]), 400); near(years(["Warp Three"]), 200); near(years(without("Seed Ships", "A Thousand Doors")), 120); near(years(all), 60);
  const eagle = GREAT_PLACES.find((one) => one.key === "eagle"), there = { [regionAt(eagle.x, eagle.y).n]: { begun: "2029-01-01", at: 0 } }; near(years(all, { ...HOME, regions: { [regionOfStar("sun")]: { begun: "2029-01-01", at: 0 }, ...there } }), 48);
  const after = (names, y) => galaxySum(run(world(names, FIVE), Math.round(y * 365.25))).begun;
  assert.equal(after(without("Seed Ships", "A Thousand Doors"), 200), 1); assert.deepEqual([30, 40, 75, 110].map((y) => after(all, y)), [1, 2, 3, 4], "one more in about 34 years, and so on from there");
});

test("a door costs more for each region he holds, and less by what he has found and reached", () => {
  const all = TREE.map((one) => one.name), perseus = GREAT_PLACES.find((one) => one.key === "perseus"), held = (many, extra = {}) => ({ regions: { ...Object.fromEntries(REGIONS.filter((one) => one.n !== regionAt(perseus.x, perseus.y).n).slice(0, many).map(({ n }) => [n, { begun: DAY, at: 0 }])), ...extra } }), price = (names, more) => doorPrice(world(names, more), 480, DAY);
  assert.deepEqual([0, 1, 2, 9].map((many) => price(without("A Thousand Doors"), held(many))), [5e10, 2e11, 4.5e11, 5e12]);
  assert.equal(price(all, held(9)), 2.5e12); assert.equal(price(without("A Thousand Doors"), held(8, { [regionAt(perseus.x, perseus.y).n]: { begun: DAY, at: 0 } })), 3.75e12);
  const place = worldsRound(starsIn(200)[4].key)[0].key, his = (names, more = {}) => world(names, { ...held(1), colonies: [{ id: "colony-1", name: "Far Haven", place, since: "2029-12-01", people: 1000 }], ...more });
  // From a colony of his there: half of it, and no Far Door needed; and it is that colony's people who fill it.
  assert.equal(doorPrice(his(["Warp Two"]), 200, DAY), 1e11); assert.equal(doorPrice(his(["Warp Two"]), 249, DAY), 2e11); const open = withDoor(his(["Warp Two"]), HIM, 200, when).world; assert.equal(regionOf(open, 200).by, "ark"); assert.equal(Math.round(ageOf(open).credits * 1000), 9e12 - 1e11); assert.match(withDoor(his(["Warp Two"]), HIM, 249, when).problem, /The Far Door first, or a colony there/);
  // What each technology and great place says is what the numbers do.
  const says = (name) => TREE.find((one) => one.name === name).gives; assert.match(says("Seed Ships"), /fills twice as fast, and sends people on to one more/); assert.match(says("A Thousand Doors"), /costs you half/); assert.match(PRIZES.perseus, /a quarter less/); assert.match(PRIZES.eagle, /a quarter faster/); assert.match(PRIZES.carina, /a quarter faster/); assert.match(PRIZES.crab, /a quarter faster/); assert.match(PRIZES.centre, /doubled/);
  const { seedShips, sends, sendsWithSeeds, thousandDoors, perseus: third, eagle, carina, crab, centre } = GALAXY_DIALS; assert.deepEqual([seedShips, sends, sendsWithSeeds, thousandDoors, third, eagle, carina, crab, centre], [2, 0, 1, 0.5, 0.75, 1.25, 1.25, 1.25, 2], "turn one of these, and mend what it says of itself");
});

test("a galaxy begun by the old numbers stays as it is, and goes on by the new", () => {
  const all = TREE.map((one) => one.name), regions = Object.fromEntries(REGIONS.slice(0, 300).map(({ n }) => [n, { begun: "2028-01-01", at: 0, ...(n < 100 ? { sent: 7 } : {}) }])), was = world(all, { regions, galaxy: { grown: 8e6, pace: 16427, wait: 1.5e6, to: 7, brings: 5e10 } }), next = run(was, 1);
  assert.equal(galaxySum(was).begun, 300); assert.ok(galaxySum(next).share >= galaxySum(was).share); assert.ok(ageOf(next).galaxy.pace < 700 && ageOf(next).galaxy.to === 1); const later = run(was, 3), theirs = closedTo(later, addGameDays(DAY, 3)); assert.equal(galaxySum(later).begun, 480 - Object.keys(theirs).length, "those that never sent on do so, once, into all that is free"); assert.ok(Object.keys(theirs).length > 5); assert.equal(freeRegions(later, addGameDays(DAY, 3)), 0); assert.ok(ageOf(later).told.some(({ says }) => says === "There are people of yours in every region of the galaxy that no other people holds")); assert.equal(regionOf(run(was, 3), 50).sent, 7);
  const full = world(all, { regions: Object.fromEntries(REGIONS.map(({ n }) => [n, { begun: "2028-01-01", at: 0, sent: 7 }])), galaxy: { grown: 13e6, pace: 16427, wait: 1.5e6, to: 7, brings: 2e11 } }); assert.equal(galaxySum(run(full, 400)).full, REGION_COUNT);
});

test("a year in one skip is 365 days, with Seed Ships found on the way, and a door and a word from him", () => {
  const found = without("A Thousand Doors", "Seed Ships"), here = regionOfStar("sun");
  let start = world(found, { ...HOME, regions: { [here]: { begun: "2020-01-01", at: 0 } }, galaxy: { grown: 6.7e6, pace: 0, wait: 0, to: 0, brings: 0 }, tree: { found: found.map((name) => ({ name, on: "2029-01-01" })), going: [{ name: "Seed Ships", since: "2029-01-01", done: 99.99 }], funding: "crash" } }); start = withGoal(start, "A Thousand Doors", when).world;
  start = withDoor(start, HIM, 200, when).world; start = withTowards(start, "centre", when).world;
  const one = run(start, 1500), many = run(start, 1500, 1), some = run(start, 1500, 37);
  assert.deepEqual(many.hisSpace, one.hisSpace); assert.deepEqual(some.hisSpace, one.hisSpace); assert.deepEqual([galaxySum(one).begun, regionOf(one, here).sent, regionOf(one, 200).sent], [3, 1, 0]); assert.ok(ageOf(one).tree.found.some((row) => row.name === "Seed Ships" && row.on > DAY), ageOf(one).tree.found.filter((row) => row.on > DAY).map((row) => `${row.name} ${row.on}`).join());
  assert.ok(Math.abs(Math.round(ageOf(many).credits * 1000) - Math.round(ageOf(one).credits * 1000)) < 2, "the same money");
});

test("he points the way, or stops it, and it goes on from there", () => {
  const all = TREE.map((one) => one.name), here = regionOfStar("sun"), mean = (next, to) => { const rows = regionsOf(next).filter((one) => one.n !== here).map(({ n }) => REGIONS[n - 1]); return rows.reduce((sum, one) => sum + Math.hypot(one.x - to.x, one.y - to.y), 0) / rows.length; };
  // Forty regions round the Sun, about to send people on.
  const near = Object.fromEntries([...REGIONS].sort((a, b) => a.fromSun - b.fromSun).slice(0, 40).map(({ n }) => [n, { begun: "2020-01-01", at: 0 }])), base = world(all, { regions: near, galaxy: { grown: 6.8e6, pace: 1, wait: 0, to: 0, brings: 0 } }), place = (key) => GREAT_PLACES.find((one) => one.key === key), free = run(base, 260), centre = run(withTowards(base, "centre", when).world, 260), carina = run(withTowards(base, "carina", when).world, 260);
  for (const one of [free, centre, carina]) assert.equal(galaxySum(one).begun, 80);
  assert.ok(mean(centre, place("centre")) < mean(free, place("centre")) - 1000); assert.ok(mean(carina, place("carina")) < mean(free, place("carina")));
  const stopped = run(withTowards(base, "stop", when).world, 260); assert.equal(galaxySum(stopped).begun, 40);
  assert.equal(galaxySum(settleSpace(withTowards(stopped, "", { date: addGameDays(DAY, 260) }).world, HIM, addGameDays(DAY, 260), addGameDays(DAY, 262)).world).begun, 80);
  assert.match(withTowards(base, "somewhere", when).problem, /Choose/); assert.equal(towardsSaid("centre"), "the centre"); assert.equal(towardsSaid("r12"), REGIONS[11].name); assert.equal(towardsSaid(""), "everywhere");
});

test("a door, an Ark, a great place, somebody to run it, and what it brings", () => {
  const crab = regionAt(GREAT_PLACES.find((one) => one.key === "crab").x, GREAT_PLACES.find((one) => one.key === "crab").y).n;
  assert.match(withDoor(world(without(...LAST)), HIM, crab, when).problem, /The Far Door/);
  const base = world(TREE.map((one) => one.name)), open = withDoor(base, HIM, crab, when).world; assert.equal(regionOf(open, crab).by, "door"); assert.equal(Math.round(ageOf(open).credits * 1000), 9e12 - 2.5e10, "half, with A Thousand Doors");
  assert.match(withDoor(open, HIM, crab, when).problem, /there already/); assert.equal(reached(open, "crab", DAY), DAY); assert.equal(galaxyLearns(open, DAY), 1.25); assert.ok(ageOf(open).told.some((row) => row.what === "great" && row.says.includes("Crab"))); assert.equal(Object.keys(PRIZES).length, 5);
  // An Ark to a world in a region far away founds a colony, and the region begins that day.
  const star = starsIn(200)[4], place = worldsRound(star.key)[0].key, sent = withOrder({ ...world(TREE.map((one) => one.name), { fleets: [{ id: "fleet-1", name: "New Hope", colour: "gold", ships: { ark: 1 }, at: "earth" }] }), builtInRules: { "c-region": "1" } }, HIM, "fleet-1", { do: "carry", from: "earth", to: place }, when);
  assert.equal(sent.problem, undefined); const there = run(sent.world, 5); assert.equal(regionOf(there, 200).by, "ark"); assert.equal(regionOf(there, 200).begun, addGameDays(DAY, 1)); assert.equal(ageOf(there).colonies[0].place, place);
  const ran = withGovernor(open, sectorPost(crab), "robots", when).world; assert.equal(regionOf(ran, crab).run, "robots"); assert.match(withGovernor(open, sectorPost(5), "robots", when).problem, /Nobody/); assert.match(withGovernor(open, sectorPost(crab), "nobody-i-know", when).problem, /can't/);
  const named = withRegionName(open, crab, "  New  Kent ", when).world; assert.equal(regionOf(named, crab).name, "New Kent"); assert.equal(regionName(named, crab), "New Kent"); assert.equal(regionName(withRegionName(named, crab, "", when).world, crab), REGIONS[crab - 1].name); assert.match(withRegionName(open, 5, "X", when).problem, /aren't there/);
  const later = run(open, 15000), brings = monthOfAge(later, addGameDays(DAY, 15000)).find((row) => row.key === "galaxy").amount, more = monthOfAge(run(ran, 15000), addGameDays(DAY, 15000)).find((row) => row.key === "galaxy").amount; assert.ok(brings > 1e9 && more > brings, `${brings}`);
});

test("a game with none of it has none of it, and a full galaxy is small in a save", () => {
  const none = run(world(["Warp Two"]), 400); assert.equal(none.hisSpace.age.regions, undefined); assert.equal(none.hisSpace.age.galaxy, undefined);
  // Four hundred and eighty regions, each begun a little after the one before.
  const all = world(TREE.map((one) => one.name), { ...HOME, regions: Object.fromEntries(REGIONS.map(({ n }) => [n, { begun: "2020-01-01", at: n * 4000, sent: 1 }])), galaxy: { grown: 1.19e7, pace: 0, wait: 0, to: 0, brings: 0 } }), full = run(all, 4200);
  // All of it brings less than every country spends (some £28tn a year), a region its part of it, and each more brings more.
  const some = (many, run_by) => { const { regions } = ageOf(full), now = withAge(full, () => ({ regions: Object.fromEntries(Object.entries(regions).slice(0, many).map(([n, row]) => [n, row])), posts: run_by ? Object.fromEntries(REGIONS.map(({ n }) => [sectorPost(n), { run: run_by, since: "2020-01-01" }])) : {} })); return regionsOf(now).reduce((sum, one) => sum + regionBrings(now, one), 0); };
  assert.ok(some(480, "robots") * 12 > 4e12 && some(480, "robots") * 12 < 1.4e13, `${some(480, "robots") * 12}`); assert.ok(some(480, "") < some(480, "robots") && some(479, "") < some(480, "") && some(240, "") > some(480, "") / 2);
  assert.ok(Math.abs(some(480, "") - galaxySum(full).brings) < 480); assert.equal(galaxySum(full).full, REGION_COUNT); assert.ok(JSON.stringify(full.hisSpace.age.regions).length < 40000); assert.ok(ageOf(full).told.some((row) => row.what === "full" && row.says.includes("whole galaxy is yours")));
  // As it fills he is told of so many full, each on a day of its own, however the days are gone through.
  const fulls = (one) => ageOf(one).told.filter((row) => row.what === "full" && /regions are full/.test(row.says)).map((row) => `${row.on} ${row.id}`), told = fulls(full); assert.deepEqual(told.map((row) => row.split(" ")[1]).sort((a, b) => a - b), ["10", "50", "100", "240"]);
  assert.deepEqual(fulls(run(all, 4200, 23)).sort(), told.sort());
});
