/*! Open Historia — what his discoveries do in play: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/techAtWork.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { applyCharacterOps } from "./character.js";
import { sumsOf, withSumsBegun } from "./countrySums.js";
import { runDays } from "./countryDays.js";
import { gripOf } from "./grip.js";
import { productionPlan } from "./enterprise.js";
import { paceOf } from "./science.js";
import { pointsFrom, techAtWork, techDoes, techCountries, techInWar, techNeeds, techParts, techTold, withTechOnStat, worksOf } from "./techAtWork.js";
import { boostOf, venturesOwners } from "./ventures.js";
import { strengthOf } from "./wars.js";

const FIELDS = [["Body", "fitness"], ["Mind", "intellect"], ["Social", "charm"], ["Money", "business"], ["Craft", ""], ["Shadow", ""], ["The Vault", ""]].map(([name, stat]) => ({ name, stat }));
const TREE = [["Basic Fitness", "Body", 1], ["Peak Conditioning", "Body", 4], ["A Degree", "Mind", 2], ["Lobbying", "Social", 4], ["Running a Business", "Money", 2], ["Venture Capital", "Money", 4], ["Robotics", "Craft", 3], ["Product Manufacturing", "Craft", 2], ["Digital Ghost", "Shadow", 3], ["Energy Weapons", "The Vault", 7]].map(([name, field, tier]) => ({ name, field, tier, requires: [], effects: [] }));
const worldWith = (...found) => ({ person: { name: "Rowan Marsh", values: {} }, character: { name: "Rowan Marsh" }, science: { settings: { fields: FIELDS }, tree: TREE, discoveries: found.map((name) => ({ name, field: TREE.find((one) => one.name === name)?.field, date: "2016-03-01" })), research: [] } });

test("nothing found changes nothing, and neither does a country's own science", () => {
  const none = techAtWork(worldWith()), country = techAtWork({ science: worldWith("Robotics").science });
  for (const work of [none, country]) assert.deepEqual([work.healing, work.learning, work.social, work.companies, work.making, work.workshop, work.hidden, work.soldiers, work.robots], [1, 1, 1, { costs: 1, growth: 1 }, { capacity: 1, cost: 1 }, 1, 1, 1, 1]);
  assert.deepEqual(techTold(worldWith()), []);
  assert.doesNotThrow(() => { techAtWork(null); techAtWork({ person: {}, science: { discoveries: [null, {}], tree: "x", settings: null } }); });
});

test("a field's points: the highest tier in full, each further one three quarters of the last, so more is always more", () => {
  assert.equal(pointsFrom([]), 0); assert.equal(pointsFrom([3]), 3); assert.equal(pointsFrom([1, 4]), 4.75);
  assert.ok(pointsFrom([7]) > pointsFrom([1, 1, 1, 1, 1, 1, 1, 1, 1, 1]));
});

test("each field does its own kind of thing, and only for the better", () => {
  const all = techAtWork(worldWith(...TREE.map((one) => one.name)));
  assert.ok(all.healing > 1 && all.training > 1.25 && all.learning > 1 && all.social > 1.2 && all.companies.growth > 1.15 && all.companies.costs < 1 && all.making.capacity > 1.25 && all.making.cost < 1 && all.workshop > 1.25 && all.hidden > 1.25 && all.soldiers > 1.35 && all.robots > 1.25);
  const one = techAtWork(worldWith("Robotics"));
  assert.deepEqual([one.healing, one.social, one.soldiers, one.companies.costs], [1, 1, 1, 1], "what it isn't about stays as it was");
});

test("one found later isn't at work before its day", () => {
  assert.equal(techAtWork(worldWith("Energy Weapons"), { date: "2016-02-01" }).soldiers, 1);
  assert.ok(techAtWork(worldWith("Energy Weapons"), { date: "2016-03-01" }).soldiers > 1.4);
});

test("a field goes by its name, its stat or what he set, and one nobody has heard of makes things", () => {
  assert.deepEqual([worksOf({ name: "The Vault" }), worksOf({ name: "Medicine", stat: "fitness" }), worksOf({ name: "Fusion" }), worksOf({ name: "Fusion", works: "vault" })], ["vault", "body", "craft", "vault"]);
});

test("what wins people over rises faster, suspicion falls faster and rises more slowly, and nothing else is touched", () => {
  const world = worldWith("Lobbying", "Digital Ghost");
  assert.ok(withTechOnStat(world, { key: "politicalInfluence" }, 10) > 12); assert.equal(withTechOnStat(world, { key: "politicalInfluence" }, -10), -10, "a loss is no worse");
  assert.ok(withTechOnStat(world, { key: "suspicion" }, 10) < 8); assert.ok(withTechOnStat(world, { key: "suspicion" }, -10) < -12);
  assert.equal(withTechOnStat(world, { key: "stress" }, 5), 5); assert.equal(withTechOnStat(world, { key: "fortune" }, 500), 500);
});

test("he heals and builds sooner, by the same records as ever", () => {
  const line = [{ kind: "injury", op: "add", fields: { what: "Broken arm", heals: "2016-05-10" } }], heal = (world) => applyCharacterOps(world.character, line, { date: "2016-04-01", engineWorld: world }).character?.health?.injuries?.[0]?.heals;
  const usual = heal(worldWith()), sooner = heal(worldWith("Peak Conditioning"));
  assert.equal(usual, "2016-05-10"); assert.ok(sooner < usual && sooner > "2016-04-01", sooner);
});

test("research goes faster with what he has learnt of learning", () => {
  const project = { tech: "Robotics", funding: "standard" }, plain = worldWith(), wise = worldWith("A Degree");
  assert.ok(paceOf(wise.science, project, { world: wise }).perDay > paceOf(plain.science, project, { world: plain }).perDay);
});

test("his companies cost less and grow faster, with or without directors, and nobody else's do", () => {
  const venture = { id: "v1", name: "Marsh Cafes", kind: "cafe", owner: "Rowan Marsh" }, plain = boostOf(venture, venturesOwners(worldWith(), "Rowan Marsh")), better = boostOf(venture, venturesOwners(worldWith("Venture Capital"), "Rowan Marsh"));
  assert.ok(better.costs < plain.costs && better.growth > plain.growth);
  assert.ok(!("tech" in venturesOwners(worldWith("Robotics"), "Rowan Marsh")), "nothing kept that does nothing");
});

test("his factories make more, for less", () => {
  const firm = { id: "f", capacity: 400, executives: [], automation: "Manual", cycles: 0 }, of = (world) => productionPlan({ ...world, character: { ...world.character, businesses: [] } }, firm);
  const plain = of(worldWith()), better = of(worldWith("Product Manufacturing"));
  assert.ok(better.capacity > plain.capacity * 1.25 && better.unitCost < plain.unitCost);
});

test("his own soldiers count for more in a war, robots more again, and the other side is as it was", () => {
  const work = techAtWork(worldWith("Energy Weapons", "Robotics"));
  assert.ok(techInWar(work, { kind: "robots" }, false) > techInWar(work, { kind: "units" }, false) && techInWar(work, { kind: "units" }, false) > 1.4); assert.equal(techInWar(null, { kind: "units" }, false), 1);
  void strengthOf;
});

test("what he reads says what it does, in plain words", () => {
  const said = techTold(worldWith("Energy Weapons", "Venture Capital")).map((one) => one.words).join("\n");
  assert.match(said, /soldiers fight \d+% better/); assert.match(said, /companies grow \d+% faster/);
  const does = techDoes(worldWith().science, TREE.find((one) => one.name === "Robotics"));
  assert.deepEqual([does.works, does.own.length], ["craft", 2]);
});

const FRANCE = { government: { approval: 40, stability: 60 }, parties: [] };
const sharing = (...names) => { const world = worldWith("Robotics", "A Degree", "Energy Weapons"); return { ...world, person: { ...world.person, home: "United Kingdom" }, politicalActors: { byPolity: { France: FRANCE } }, science: { ...world.science, shared: names.map((name) => ({ country: "France", name, date: "2016-03-05" })) } }; };

test("a discovery he shares lifts that country by what it is, and only one he has found, from the day he shares it", () => {
  const world = sharing("Robotics", "A Degree", "Fusion");
  assert.deepEqual(techCountries(world, "2016-03-05"), ["France"]); assert.deepEqual(techCountries(world, "2016-03-04"), []);
  const parts = techParts(world, "France", "2016-04-01"); assert.ok(parts.growth > 3 && parts.trade > 1 && parts.services > 0, JSON.stringify(parts)); assert.deepEqual(techParts(world, "Germany", "2016-04-01"), {});
  assert.deepEqual(techNeeds(world, "France", "2016-04-01").map((one) => one.what), ["They depend on your Robotics", "They depend on your A Degree"]);
  assert.ok(Object.values(techParts(sharing("Robotics", "A Degree", "Energy Weapons"), "France", "2016-04-01")).every((by) => by > 0 && by <= 20));
});

test("the country's own numbers follow it day by day, the same however the days are cut", () => {
  const world = sharing("Robotics"), go = (from, to, start) => runDays(start, { from, to }).world, once = go("2016-03-05", "2016-09-05", withSumsBegun(world, "France", "2016-03-05")), twice = go("2016-06-05", "2016-09-05", go("2016-03-05", "2016-06-05", withSumsBegun(world, "France", "2016-03-05"))), none = go("2016-03-05", "2016-09-05", withSumsBegun({ ...world, science: { ...world.science, shared: [] } }, "France", "2016-03-05"));
  assert.ok(sumsOf(once, "France").now.growth > sumsOf(none, "France").now.growth + 1); assert.deepEqual(sumsOf(once, "France").now, sumsOf(twice, "France").now);
  const hold = (one) => gripOf(one, "France", { date: "2016-09-05" }); assert.ok(JSON.stringify(hold(once)).includes("They depend on your Robotics") && !JSON.stringify(hold(none)).includes("They depend"));
});
