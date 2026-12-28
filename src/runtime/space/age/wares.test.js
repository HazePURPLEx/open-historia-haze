/*! Open Historia — tests of the rare goods © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { barsOf, greenOn } from "./green.js";
import { ageOf } from "./record.js";
import { ageTechs, daysLeft, knows, withResearch } from "./tree.js";
import { HOLES } from "./holes.js";
import { crystalsFor, hasOf, holesNear, withCrystals, withCrystalWorks, seedsFor, seedWorlds, waresPart, withSown } from "./wares.js";

const ME = "Zed Smith", DAY = "2060-01-15", when = { date: DAY, round: 3 };
const plots = (...what) => what.map((one, at) => ({ at, what: one, on: "2040-01-01" }));
const TECHS = ["Orbital Dock", "Domes", "Air Makers", "Sky Mirrors", "Ice Steering", "First Green", "Cool Skies", "Lift Engine", "Fusion Engine"];
const world = (more = {}, bars = [100, 100, 100, 96]) => ({
  person: { name: ME, home: "United Kingdom", stats: [], values: {} }, character: { businesses: [] },
  hisSpace: { on: DAY, age: { on: DAY, tree: { found: TECHS.map((name) => ({ name, on: "2040-01-01" })) }, worlds: { mars: { bars, first: { rain: "2045-01-01", green: "2050-01-01" } }, venus: { bars: [100, 40, 20, 0] } },
    colonies: [{ id: "colony-1", name: "Ares", place: "mars", spot: 0, since: "2040-01-01", people: 90000, plots: plots("homes", "farm", "power", "mine", "water") }, { id: "colony-2", name: "Hesper", place: "venus", spot: 0, since: "2040-01-01", people: 90000, plots: plots("air", "air", "power", "power", "water") }] } }, ...more,
});
const play = (start, cuts) => { let now = start, at = DAY; for (const days of cuts) { const to = addGameDays(at, days); now = JSON.parse(JSON.stringify(settleSpace(now, ME, at, to).world)); at = to; } return now; };

test("a world he has made green gives seeds each month, a second Earth more, and one found green or left by his people none", () => {
  assert.deepEqual(seedWorlds(world(), DAY), [{ place: "mars", loads: 3 }]);
  assert.deepEqual(seedWorlds(world({}, [70, 80, 70, 60]), DAY), [{ place: "mars", loads: 1 }]);
  const found = world(); delete found.hisSpace.age.worlds.mars.first; assert.deepEqual(seedWorlds(found, DAY), []);
  assert.equal(hasOf(play(world(), [17]), "seeds"), 3); assert.equal(hasOf(play(world(), [16]), "seeds"), 0);
});
test("one long skip and the same days cut up leave the same seeds, and the same worlds", () => {
  const long = play(world(), [400]); assert.ok(hasOf(long, "seeds") >= 13);
  for (const cuts of [[17, 383], [1, 99, 300], Array(400).fill(1)]) assert.deepEqual(ageOf(play(world(), cuts)), ageOf(long));
});
test("a load does its days of work at once, what is not needed is kept, and none are sown where nothing is at work", () => {
  const start = world(); start.hisSpace.age.wares = { seeds: 12 };
  const was = greenOn(start, "venus", DAY), done = withSown(start, "venus", 2, when); assert.equal(done.problem, undefined); assert.equal(hasOf(done.world, "seeds"), 10);
  const n = was.pace.findIndex((one) => one > 0); assert.ok(n >= 0); assert.ok(Math.abs(barsOf(done.world, "venus")[n] - was.bars[n] - (was.pace[n] * 60) / 365.25) < 0.001);
  assert.deepEqual(waresPart.moved(ageOf(start), ageOf(done.world)), ["Living seeds: 2 loads used"]);
  assert.match(withSown(start, "venus", 13, when).problem, /haven't that many/); assert.match(withSown(start, "moon", 1, when).problem, /Nothing is at work/);
  const rich = { ...start, hisSpace: { ...start.hisSpace, age: { ...start.hisSpace.age, wares: { seeds: 1e6 } } } }, wants = seedsFor(rich, "venus", DAY), all = withSown(rich, "venus", 1e6, when);
  assert.equal(hasOf(all.world, "seeds"), 1e6 - wants); assert.equal(seedsFor(all.world, "venus", DAY), 0);
});
test("every number of it is the scenario's", () => {
  const start = world({ builtInRules: JSON.stringify({ "g-seeds-earth": "7", "g-seeds-days": "" }) });
  assert.equal(hasOf(play(start, [17]), "seeds"), 7); assert.equal(seedsFor(start, "venus", DAY), 0);
});
const hole = HOLES.find((one) => !one.great && one.region), great = HOLES[0];
const near = (regions = [hole.region]) => { const one = world(); one.character = { businesses: [], fortune: 1e12 }; one.hisSpace.age.regions = Object.fromEntries(regions.map((n) => [n, { begun: "2050-01-01", at: 0 }])); return one; };
test("crystal works stand only at a black hole his people are near, grow a load a month, five at the great one, and cut-up skips leave the same", () => {
  assert.match(withCrystalWorks(world(), ME, hole.key, when).problem, /region of the galaxy first/);
  const built = withCrystalWorks(near(), ME, hole.key, when); assert.equal(built.problem, undefined); assert.match(withCrystalWorks(built.world, ME, hole.key, when).problem, /already/);
  assert.deepEqual(waresPart.moved(ageOf(near()), ageOf(built.world)), [`Crystal works built at ${hole.name}`]);
  assert.equal(hasOf(play(built.world, [17]), "crystals"), 1); assert.deepEqual(ageOf(play(built.world, [17, 183, 200])), ageOf(play(built.world, [400])));
  assert.equal(hasOf(play(withCrystalWorks(near([great.region]), ME, great.key, when).world, [17]), "crystals"), 5);
  assert.equal(holesNear(near()).length, HOLES.filter(({ region }) => region === hole.region).length);
});
test("a load does its days of research at once, the last of them brings the find, and none are used where nothing is under way", () => {
  const start = near(); start.hisSpace.age.wares = { crystals: 1e6 };
  const NEXT = ageTechs(start).find((one) => one.status === "open" && !one.nobody && one.level > 2).name;
  assert.match(withCrystals(start, ME, 1, when).problem, /Nothing is under way/);
  const busy = withResearch(start, NEXT, when).world, wants = crystalsFor(busy, ME, DAY); assert.ok(wants > 1);
  const one = withCrystals(busy, ME, 1, when).world; assert.equal(hasOf(one, "crystals"), 1e6 - 1);
  const later = daysLeft(busy, ME, NEXT, DAY) - daysLeft(one, ME, NEXT, DAY); assert.ok(Math.abs(later - 10) <= 1, later);
  const all = withCrystals(busy, ME, 1e6, when); assert.equal(hasOf(all.world, "crystals"), 1e6 - wants); assert.ok(knows(all.world, NEXT, DAY)); assert.equal(all.happened[0].what, "found");
});
test("a frozen world and one without its heart give no seeds", () => {
  for (const row of [{ shade: true }, { hollow: DAY }]) { const now = world(); Object.assign(now.hisSpace.age.worlds.mars, row); assert.deepEqual(seedWorlds(now, DAY), []); }
});
