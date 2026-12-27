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
import { pointsFrom, armsIt, techArms, techAtWork, techDoes, techCountries, techInWar, techNeeds, techParts, techSaid, techTold, withTechOnStat, worksOf } from "./techAtWork.js";
import { offersComing } from "./investors.js";
import { boostOf, venturesOwners } from "./ventures.js";
import { strengthOf } from "./wars.js";
import { beginBuild, buildTakes, buildTerms } from "./workshopRecords.js";
import { normalizePerson, readPersonLines, settlePersonDrift } from "./person.js";
import { settleRoutines, normalizeSchedule } from "./schedule.js";
import { weighed } from "./votes.js";
import { movementsOf, withMovementIn } from "./movements.js";
import { provinceTable } from "./regions/provinces.js";
import { addGameDays, diffGameDays } from "./gameDates.js";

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

test("he heals and builds faster, by the same records as ever", () => {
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
});

// --- What a review found by measuring each of the fifty-five (24 December) ---------------------------------------------------------------
const STATS = [["charm", "Charm"], ["publicProfile", "Public profile"], ["suspicion", "Suspicion"], ["fitness", "Fitness"], ["intellect", "Intellect"]].map(([key, label]) => ({ key, label, decimals: 0, minimum: 0, maximum: 100 }));
const living = (values, ...found) => { const world = worldWith(...found); return { ...world, person: normalizePerson({ home: "United Kingdom", stats: STATS, values, drift: { suspicion: { toward: 0, perMonth: 2 }, publicProfile: { toward: 0, perMonth: 1.5 } } }) }; };
const lines = (world, line, times) => { for (let at = 0; at < times; at += 1) world = { ...readPersonLines(world, line, { date: "2016-04-01" }).world }; return world; };

test("his soldiers count for more on whichever side they stand, the attacked one too", () => {
  const land = { of: new Map(), at: new Map() }, army = { size: 50, quality: 50, reach: 10, condition: 100, called: 0 };
  const war = (side) => ({ id: "w", sideA: ["Big"], sideB: ["Small"], fight: { on: "2016-03-01", aims: [{ do: "attack", size: "large" }, { do: "hold", size: "large" }], came: [], help: [{ side, from: "2016-03-01", thousands: 40, condition: 100, his: true, force: { kind: "guards", id: "ironside", name: "Ironside", count: 4000, each: 10 } }], taken: [], news: [] } });
  const strength = (side, ...found) => strengthOf({ ...worldWith(...found), forces: { Big: army, Small: army } }, land, war(side), "2016-04-01", { lost: [{ lost: 0, of: 10 }, { lost: 0, of: 10 }], touches: false })[side];
  for (const side of [0, 1]) for (const way of ["go", "stay"]) assert.ok(strength(side, "Energy Weapons")[way] > strength(side)[way], `${way} on side ${side}`);
  assert.deepEqual(strength(1, "Robotics").go, strength(1).go, "guards are no robots");
});

test("a rise of one or two at a time comes to as much more as it says, and no more", () => {
  const all = (values, line, times, ...found) => lines(living(values, ...found), line, times).person.values, tech = techAtWork(worldWith("Lobbying"));
  const plain = all({ publicProfile: 10 }, "[STATS] publicProfile | +2", 20).publicProfile - 10, more = all({ publicProfile: 10 }, "[STATS] publicProfile | +2", 20, "Lobbying").publicProfile - 10;
  assert.equal(plain, 40); assert.ok(Math.abs(more - 40 * tech.social) <= 1, `${more}`);
  const small = all({ publicProfile: 10 }, "[STATS] publicProfile | +1", 60, "Running a Business").publicProfile - 10; assert.equal(small, 60, "what it isn't about");
  const hidden = techAtWork(worldWith("Digital Ghost")).hidden, up = all({ suspicion: 10 }, "[STATS] suspicion | +2", 20, "Digital Ghost").suspicion - 10; assert.ok(Math.abs(up - 40 / hidden) <= 1, `${up}`);
  assert.deepEqual(lines(living({ publicProfile: 10 }), "[STATS] publicProfile | +2", 3).person.owed, undefined, "nothing kept where nothing is found");
  assert.deepEqual(lines(living({ publicProfile: 10 }, "Lobbying"), "[STATS] publicProfile | 50", 1).person.values.publicProfile, 50, "a number set is that number");
});

test("suspicion fades faster by itself, however the days are cut, and nothing else does", () => {
  const fade = (world, step) => { let at = "2016-04-01"; for (let day = 0; day < 180; day += step) { const to = addGameDays(at, step); world = settlePersonDrift(world, { from: at, to }).world; at = to; } return world.person.values; };
  const plain = fade(living({ suspicion: 60, publicProfile: 40 }), 180), ghost = fade(living({ suspicion: 60, publicProfile: 40 }, "Digital Ghost"), 180);
  assert.equal(plain.suspicion, 48); assert.ok(ghost.suspicion < 45); assert.equal(ghost.publicProfile, plain.publicProfile);
  for (const step of [1, 9, 30]) assert.equal(fade(living({ suspicion: 60, publicProfile: 40 }, "Digital Ghost"), step).suspicion, ghost.suspicion);
});

test("what he trains every week does more, which is where training is", () => {
  const trained = (...found) => { const world = { ...living({ fitness: 20 }, ...found), schedule: normalizeSchedule({ entries: [{ id: "gym", kind: "routine", what: "Gym", every: "daily", builds: "fitness +6" }] }) }, plans = Array.from({ length: 90 }, (_, at) => ({ date: addGameDays("2016-04-01", at + 1), items: [{ id: "gym" }] })); return settleRoutines(world, plans, {}).world.person.values.fitness - 20; };
  assert.ok(trained("Peak Conditioning") > trained() * 1.25, `${trained()} ${trained("Peak Conditioning")}`);
});

test("an injury heals faster once, however often its day is written back", () => {
  const world = worldWith("Peak Conditioning"); let character = world.character, heals = "2016-05-10";
  for (let at = 0; at < 4; at += 1) { character = applyCharacterOps(character, [{ kind: "injury", op: at ? "update" : "add", fields: { what: "Broken arm", heals } }], { date: "2016-04-01", engineWorld: world }).character; const now = character.health.injuries[0].heals; if (at) assert.equal(now, heals); heals = now; }
});

test("what his own numbers say he knows already is at work too, and one written down twice counts once", () => {
  const wise = { ...living({ intellect: 60 }) }; assert.ok(techAtWork(wise).learning > 1, "nobody can research it again");
  assert.equal(techAtWork(living({ intellect: 10 })).learning, 1);
  const once = worldWith("Robotics"); assert.equal(techAtWork({ ...once, science: { ...once.science, discoveries: [...once.science.discoveries, ...once.science.discoveries] } }).workshop, techAtWork(once).workshop);
  assert.equal(techAtWork({ person: { home: "", stats: [], values: {} }, science: once.science }).workshop, 1, "a country's science is its own sheet's");
});

// --- Ten that did next to nothing of their own --------------------------------------------------------------------------------------------
const TEN = [["Self-Defence", "Body", 2], ["Firearms Training", "Body", 2], ["Strategic Thinking", "Mind", 3], ["A Second Language", "Mind", 1], ["Polyglot", "Mind", 3], ["Style and Grooming", "Social", 1], ["Persuasion", "Social", 2], ["Community Organising", "Social", 1], ["Practical Trade", "Craft", 1], ["Computing", "Craft", 1]].map(([name, field, tier]) => ({ name, field, tier, requires: [], effects: [] }));
const knowing = (...found) => { const world = worldWith(); return { ...world, science: { ...world.science, tree: [...TREE, ...TEN], discoveries: found.map((name) => ({ name, date: "2016-03-01" })) } }; };

test("each of the ten says one plain thing, and it is so", () => {
  for (const tech of TEN) assert.ok(techDoes(knowing().science, tech).own.length, tech.name);
  const guard = { kind: "guards" }, robot = { kind: "robots" }, at = (force, holding, ...found) => techInWar(techAtWork(knowing(...found)), force, holding);
  assert.deepEqual([at(guard, false, "Firearms Training"), at(guard, true, "Firearms Training"), at(robot, false, "Firearms Training")], [1.2, 1, 1]);
  assert.deepEqual([at(guard, true, "Self-Defence"), at(guard, false, "Self-Defence")], [1.2, 1]);
  assert.deepEqual([at(guard, false, "Strategic Thinking"), at({ kind: "units" }, true, "Strategic Thinking")], [1.1, 1.1]);
  const owners = (world) => venturesOwners({ ...world, person: { ...world.person, home: "United Kingdom" } }, "Rowan Marsh"), growth = (venture, ...found) => boostOf({ id: "v", name: "V", owner: "Rowan Marsh", ...venture }, owners(knowing(...found))).growth;
  assert.ok(Math.abs(growth({ kind: "cafe", country: "France" }, "Polyglot") / growth({ kind: "cafe", country: "France" }) - 1.25) < 0.001);
  assert.equal(growth({ kind: "cafe" }, "Polyglot", "A Second Language"), growth({ kind: "cafe" })); assert.equal(growth({ kind: "cafe", country: "United Kingdom" }, "Polyglot"), growth({ kind: "cafe", country: "United Kingdom" }));
  assert.ok(Math.abs(growth({ kind: "app" }, "Computing") / growth({ kind: "app" }) - 1.1) < 0.001); assert.equal(growth({ kind: "cafe" }, "Computing"), growth({ kind: "cafe" }));
  assert.ok(withTechOnStat(knowing("Style and Grooming"), { key: "charm" }, 100) > withTechOnStat(knowing("Style and Grooming"), { key: "reputation" }, 100) * 1.2);
  const push = (...found) => weighed(knowing(...found), [{ size: "large" }])[0].points; assert.ok(Math.abs(push("Persuasion") / push() - 1.15) < 0.01, `${push()} ${push("Persuasion")}`);
});

test("a trade makes the parts cheaper and the days are said as they are", () => {
  const { workshop, parts } = techAtWork(knowing("Practical Trade")), before = beginBuild([], { name: "Rover", size: "machine" }, "2016-04-01"), after = beginBuild([], { name: "Rover", size: "machine", workshop, parts }, "2016-04-01");
  assert.equal(before.cost, 4000); assert.equal(after.cost, 3400); assert.equal(buildTerms("machine", { workshop, parts }).cost, after.cost);
  assert.deepEqual([buildTakes("machine", {}), buildTakes("machine", { workshop: 2 }), buildTakes("robot", { workshop: 2 }), buildTakes("gadget", { workshop: 2 })], ["a week", "4 days", "a day", "an evening"]);
  const line = [{ kind: "build", op: "add", fields: { name: "Rover", size: "machine", does: "Digs" } }], paid = (world) => applyCharacterOps(world.character, line, { date: "2016-04-01", engineWorld: world });
  assert.equal(paid(knowing()).delta - paid(knowing("Practical Trade")).delta, -600);
  assert.ok(diffGameDays("2016-04-01", beginBuild([], { name: "Rover", size: "machine", workshop: 9 }, "2016-04-01").build.ready) >= 1);
});

test("his movement grows faster with somebody who knows how to organise one", () => {
  const GB = "United Kingdom", lands = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from]))), after = (...found) => {
    const world = withMovementIn({ ...knowing(...found), regionOwnershipOverrides: lands, person: { home: GB, at: GB, stats: STATS, values: { publicProfile: 20 } }, politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], government: { approval: 38, stability: 79 } } } } }, { name: "New Dawn", creed: "Work for everyone", place: "Leeds" }, { date: "2016-05-05" }).world;
    return Object.values(movementsOf(runDays(world, { from: "2016-05-05", to: "2016-11-05", beats: [] }).world)[0].backers.by).reduce((sum, n) => sum + n, 0);
  };
  const plain = after(), organised = after("Community Organising"); assert.ok(organised > plain * 1.1, `${plain} ${organised}`);
});

test("what he reads says what it does, in plain words", () => {
  const said = techTold(worldWith("Energy Weapons", "Venture Capital")).map((one) => one.words).join("\n");
  assert.match(said, /All your soldiers fight \d+% better/); assert.match(said, /Your companies grow \d+% faster/); assert.doesNotMatch(said, /\b(?:he|his|him)\b/i, "it speaks to him");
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

test("a discovery of money's shared with a country gives it work once, and not again each day", () => {
  const world = { ...sharing("Running a Business"), science: { ...worldWith("Running a Business").science, shared: [{ name: "Running a Business", country: "France", date: "2016-03-01" }] } }, begun = withSumsBegun(world, "France", "2016-03-05"), jobs = sumsOf(begun, "France").yours.jobs;
  assert.ok(jobs > 0); assert.equal(sumsOf(runDays(begun, { from: "2016-03-05", to: "2016-09-05" }).world, "France").yours.jobs, jobs);
});

test("the fourteen that did least each do the one thing they say", () => {
  const of = (name, field = "Body", tier = 2) => { const world = worldWith(); world.science = { ...world.science, tree: [...world.science.tree, { name, field, tier }], discoveries: [{ name, field, tier, date: "2016-01-01" }] }; return world; };
  const plain = techAtWork(worldWith()), said = (world, name) => techDoes(world.science, world.science.tree.find((one) => one.name === name)).own.join();
  for (const [name, stat, words] of [["Community Coaching", "leadership", /leadership rises 25% faster/], ["Screen Performance", "publicProfile", /Public profile rises 25% faster/], ["Patient Advocacy", "reputation", /reputation rises 25% faster/], ["Investigative Reporting", "connections", /connections rise 25% faster/], ["Ring Precision", "ringControl", /control of the ring rises 25% faster/]]) {
    const world = of(name, "Craft"); assert.equal(withTechOnStat(world, { key: stat }, 10), 12.5, name); assert.equal(withTechOnStat(world, { key: stat }, -10), -10); assert.match(said(world, name), words); assert.ok(techTold(world).some((line) => /25% faster/.test(line.words)), name);
  }
  for (const [name, get, by, words] of [["Basic Fitness", (w) => w.training, 1.18, /training does 15% more/], ["Basic Tradecraft", (w) => w.hidden, 1.1, /suspicion falls 10% faster/], ["Driving Mastery", (w) => w.hidden, 1.15, /suspicion falls 15% faster/], ["Advanced Combat", (w) => w.lasting, 0.8, /wear down 20% more slowly/], ["Pilot's Licence", (w) => w.pace, 1.15, /advance 15% faster/], ["Expert Author", (w) => w.kinds.books, 1.5, /books find readers 50% faster/], ["Professional Qualification", (w) => w.kinds.clients, 1.25, /work for clients grow 25% faster/], ["Music Production", (w) => w.kinds.music, 1.25, /music finds listeners 25% faster/], ["Investing", (w) => w.offers, 1.15, /investors offer 15% more/]]) {
    const world = of(name, "Body", 1); assert.equal(get(techAtWork(world)), by, name); assert.equal(get(plain), 1); assert.match(said(world, name), words);
  }
  const growth = (world, kind) => { const venture = { name: "Q", kind, owner: "Rowan Marsh", staff: 2, quality: 60, audience: 100, subscription: 100, stage: "growing" }; return boostOf(venture, venturesOwners({ ...world, ventures: { ventures: [venture] } }, "Rowan Marsh")).growth; };
  assert.ok(growth(of("Expert Author"), "book") > growth(worldWith(), "book") * 1.45); assert.equal(growth(of("Expert Author"), "music"), growth(worldWith(), "music")); assert.ok(growth(of("Professional Qualification"), "consultancy") > growth(worldWith(), "consultancy") * 1.2);
  const offer = (world) => offersComing({ ...world, character: { ...world.character, businesses: [{ name: "Marsh Ltd", value: 800000, stake: 100, status: "active" }] }, investors: { seeking: ["Marsh Ltd"] } }, "2016-01-01", "2016-12-01", {}).find((one) => one.kind === "slice")?.money;
  assert.ok(offer(worldWith()) > 0 && offer(of("Investing")) > offer(worldWith()) * 1.1);
});

test("arms he shares with a country make its army better, but never against his own", () => {
  const shared = (...names) => { const world = worldWith(...names); world.science.shared = names.map((name) => ({ name, country: "Small", date: "2016-03-01" })); return world; };
  assert.deepEqual([techArms(shared("Energy Weapons"), "Small", "2016-04-01"), techArms(shared("Energy Weapons"), "Big", "2016-04-01"), techArms(shared("Energy Weapons"), "Small", "2016-02-01"), techArms(shared("Robotics"), "Small", "2016-04-01")], [14, 0, 0, 0]);
  assert.ok(armsIt(worldWith().science, { name: "Energy Weapons", field: "The Vault", tier: 7 }) && !armsIt(worldWith().science, { name: "Robotics", field: "Craft", tier: 3 }));
  const land = { of: new Map(), at: new Map() }, army = { size: 50, quality: 50, reach: 10, condition: 100, called: 0 };
  const stays = (world, help) => strengthOf({ ...world, forces: { Big: army, Small: army } }, land, { id: "w", sideA: ["Big"], sideB: ["Small"], fight: { on: "2016-03-01", aims: [{ do: "attack", size: "large" }, { do: "hold", size: "large" }], came: [], help } }, "2016-04-01", { lost: [{ lost: 0, of: 10 }, { lost: 0, of: 10 }], touches: false })[1].stay;
  assert.ok(stays(shared("Energy Weapons"), []) > stays(worldWith("Energy Weapons"), []) * 1.5);
  const his = [{ side: 0, from: "2016-03-01", thousands: 40, condition: 100, his: true, force: { kind: "guards", id: "ironside", name: "Ironside", count: 4000, each: 10 } }];
  assert.equal(stays(shared("Energy Weapons"), his), stays(worldWith("Energy Weapons"), his));
});

test("where a power of his heals him already, the screen says so", () => {
  const world = worldWith("Peak Conditioning"); assert.match(techTold(world)[0].words, /^You heal 16% faster$/);
  world.character = { ...world.character, powers: [{ name: "Regeneration", effects: "healing ×20" }] };
  assert.equal(techTold(world)[0].words, "You heal 16% faster, on top of your power, which already heals you 20 times faster");
});

test("a technology says what it does itself first, then what all of its field does (B-555)", () => {
  const { science } = worldWith(), found = (name) => techSaid(science, { name, field: "Craft" });
  assert.match(found("Music Production").says, /^Your music finds listeners 25% faster\. Like all of Craft: the Workshop builds faster/);
  assert.equal(found("Music Production").short, "Your music finds listeners 25% faster.");
  assert.equal(found("Something of his own").says, "The Workshop builds faster, your factories make more for less, and your robots fight better.");
});
