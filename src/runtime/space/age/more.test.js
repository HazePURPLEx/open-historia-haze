/*! Open Historia — more research, on Earth and in space, and the steps after it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { withRecordChange, undoRecordChange } from "../../recordChanges.js";
import { scienceSheetText } from "../../science.js";
import { contractParts, neededFor, worksBetter } from "../../stateContracts.js";
import { techAtWork } from "../../techAtWork.js";
import { settleSpace, allSpaceAYear } from "../program.js";
import { RESEARCH } from "./dials.js";
import { gainOf, lessBy, moreBy } from "./gains.js";
import { knows, normalizeTree, stepsBy } from "./knows.js";
import { givenInSpace, programmeOf, withGiven } from "./programmes.js";
import { ageOf, withAge } from "./record.js";
import { spaceLine } from "./spaceLine.js";
import { costsOf, daysOf, EARTH_LINES, FIRST, leastOf, LINES, stepName, techNamed, techsOf, TREE } from "./techs.js";
import { GAINS, gainSaid, MORE, NAMED_PLACES } from "./techsMore.js";
import { ageTechs, costOf, dayOf, stepOf, treeOf, withAllLines, withFound, withFunding, wayTo, withGoal, withResearch, withRest, withWay } from "./tree.js";

const HIM = "Zed Smith", DAY = "2017-07-15", when = { date: DAY, round: 19 };
const game = ({ fortune = 1e12, hisSpace, character = {} } = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "Fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { Fortune: fortune } }, character: { settings: { fortuneStat: "Fortune" }, ...character },
  science: { settings: { fields: [{ name: "Craft", stat: "" }], costScale: 0.001, grantedFrom: 6 }, tree: [], discoveries: [], labs: [] }, ...(hisSpace ? { hisSpace } : {}),
});
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const found = (names, world = game()) => ok(withFound(world, names, "2017-01-01"));
const run = (world, days, step = days) => { let next = world; for (let at = 0; at < days; at += step) next = settleSpace(next, HIM, addGameDays(DAY, at), addGameDays(DAY, Math.min(days, at + step))).world; return next; };
const going = (world) => treeOf(world).going.filter((one) => !one.rests).map((one) => one.name), line = (name) => techsOf(name).map((one) => one.name);

test("the names hold together: each its own, each does something the game asks for, and what it needs comes first", () => {
  assert.equal(TREE.length, new Set(TREE.map((one) => one.name.toLowerCase())).size); assert.equal(MORE.filter((one) => one.side === "earth").length, 30); assert.equal(MORE.filter((one) => one.side === "space").length, 20);
  assert.deepEqual(Object.keys(RESEARCH.does).sort(), MORE.map((one) => one.name).sort()); assert.deepEqual(Object.keys(RESEARCH.steps).sort(), [...LINES].sort());
  for (const one of MORE) {
    for (const need of one.needs) { const first = techNamed(need); assert.ok(first && first.level <= one.level, `${one.name} needs ${need}`); if (one.side === "earth") assert.equal(first.side, "earth", `${one.name}: nothing on Earth waits for space`); }
    for (const [key, by] of Object.entries(one.does)) { assert.ok(GAINS[key], key); assert.ok(by > 0 && by <= 0.5); }
    if (one.place) assert.ok(NAMED_PLACES[one.place]); if (!one.ageing) assert.ok(Object.keys(one.does).length, one.name);
  }
  assert.deepEqual(FIRST.filter((one) => one.side !== "space" || one.place), []);
  // The table in the docs is the one the numbers make.
  const table = fs.readFileSync(new URL("../../../../docs/integration/space-age/next/research.md", import.meta.url), "utf8"); for (const one of MORE) assert.ok(table.includes(`| ${one.level} | ${one.name} |`) && table.includes(one.gives), one.name);
});

test("Earth's lines are for anybody, with nothing in space, at Earth's days and prices, and leave space's alone", () => {
  const start = ok(withResearch(game(), "Gene Reading", when)); assert.deepEqual(start.hisSpace.bases, []); assert.equal(start.hisSpace.site, null); assert.deepEqual(going(start), ["Gene Reading"]);
  assert.equal(dayOf(game(), HIM, "Gene Reading", when), addGameDays(DAY, Math.ceil(RESEARCH.earthDays[0] * RESEARCH.takes.Medicine))); assert.equal(costsOf(techNamed("Gene Reading")), RESEARCH.earthCosts[0]);
  const every = ok(withAllLines(game(), true, when, "earth")); assert.deepEqual(going(every).map((name) => techNamed(name).side), EARTH_LINES.map(() => "earth")); assert.ok(!treeOf(every).all);
  assert.ok(!going(ok(withAllLines(game(), true, when))).some((name) => techNamed(name).side === "earth"), "a game that keeps every line busy already pays for none of these");
  // The way to one goes through other lines of Earth, and never through space.
  const after = ok(withGoal(game(), "Machines That Mend Themselves", when)); assert.deepEqual(new Set(going(after)), new Set(["Helping Hands", "Strong Glass"]));
  const later = run(after, 365 * 80); assert.ok(knows(later, "Machines That Mend Themselves")); assert.ok(!FIRST.some((one) => knows(later, one.name)));
});

test("each moves the sum it names, from the day it is found and by no more than it says", () => {
  const was = techAtWork(game()), now = techAtWork(found(["Gene Reading", "Quick Mending", "Better Batteries", "Star in a Bottle", "Thinking Machines", "Robot Builders", "Light Steel", "Soft Armour", "The Dead Star"]));
  assert.deepEqual([now.healing, now.recovery, now.companies.costs, now.learning, now.workshop, now.parts, now.making.capacity], [1.1, 1.2, 0.96, 1.04, 1.15, 0.95, 1.05]); assert.deepEqual([now.holding, now.soldiers, now.guardsHold], [1.1, 1.05, 1.1]); assert.equal(was.healing, 1);
  assert.equal(techAtWork(found(["Gene Reading"]), { date: "2016-12-31" }).healing, 1, "not before the day");
  const deals = [{ id: "d", status: "accepted", signed: "2017-01-01", state: { country: "Kenya", does: "food", size: "large" } }], fed = found(["Better Seeds"]), more = worksBetter(fed, DAY);
  assert.deepEqual(more, { food: 0.25 }); assert.deepEqual([neededFor(deals, "Kenya", DAY), neededFor(deals, "Kenya", DAY, more)], [[], []].map(() => []));
  const record = { deals }; assert.equal(neededFor(record, "Kenya", DAY, more)[0].worth, 10); assert.equal(neededFor(record, "Kenya", DAY)[0].worth, 8); assert.equal(contractParts(record, "Kenya", DAY, more).services, 10);
  assert.deepEqual([moreBy(found(["Shared Money", "Free Harbours"]), "trade"), lessBy(found(["Titan's Seas"]), "shipKeep")], [1.1, 0.95]);
  for (const key of ["sunPower", "needed", "trade", "shipKeep", "come", "colonyMoney", "colonyKeep", "aloft", "green", "galaxy", "tree", "rent"]) assert.ok(TREE.some((one) => one.does?.[key]) && gainOf(found(MORE.map((one) => one.name)), key) > 0, key);
});

test("the rent his homes bring goes up by it, by the day", () => {
  const home = { possessions: [{ id: "h", name: "Flat", category: "Properties", quantity: 1, value: 5e5, let: 36500, tenant: "Ann" }] }, world = found(["Power Roofs", "Green Deserts"], game({ fortune: 1000, character: home })), paid = run(world, 365);
  assert.equal(Math.round(paid.person.values.Fortune - 1000), 4745); assert.equal(run(game({ fortune: 1000, character: home }), 365).person.values.Fortune, 1000);
});

test("a place has to have somebody of his, or a laboratory, before what is there can be looked into", () => {
  const ready = found(wayTo(game(), "The Salt of Ceres").map((one) => one.name)), no = withResearch(ready, "Titan's Seas", when); assert.match(no.problem, /has to be at Titan first/);
  assert.equal(ageTechs(ready).find((one) => one.name === "Titan's Seas").nobody, true);
  const base = (since, more = {}) => ({ id: "t", name: "Titan Base", place: "saturn", since, left: DAY, people: 6, adds: [], ...more }), there = (one) => ({ ...ready, hisSpace: { ...ready.hisSpace, on: DAY, bases: [one] } });
  assert.deepEqual(going(ok(withResearch(there(base(DAY)), "Titan's Seas", when))), ["Titan's Seas"]); assert.deepEqual(going(ok(withResearch(there(base(DAY, { people: 0, adds: [{ what: "lab", count: 1, left: DAY, on: DAY }] })), "Titan's Seas", when))), ["Titan's Seas"]);
  // Gone after now, it begins the day they land; and the same in one skip as day by day.
  const waits = ok(withGoal(there(base("2017-09-20")), "Titan's Seas", when)); assert.deepEqual(going(waits), []);
  const one = run(waits, 200), many = run(waits, 200, 1); assert.deepEqual(treeOf(one), treeOf(many)); assert.equal(treeOf(one).going[0].since, "2017-09-20");
  // Once begun it goes on, whoever leaves.
  const left = { ...one, hisSpace: { ...one.hisSpace, bases: [base(DAY, { closed: addGameDays(DAY, 100) })] } }; assert.ok(treeOf(run(left, 300)).going.length || knows(run(left, 300), "Titan's Seas"));
});

test("a line with nothing left goes on in steps for ever, each a little longer, kept as a count", () => {
  const done = found(line("Medicine").concat(line("Machines"), line("Materials"))), step = stepOf(done, "Medicine"); assert.equal(step.name, "Medicine, step 1"); assert.equal(stepOf(game(), "Medicine"), null);
  assert.match(withResearch(game(), "Medicine, step 1", when).problem, /everything else/); assert.match(withResearch(done, "Medicine, step 2", when).problem, /everything else/); assert.ok(withFound(done, ["Medicine, step 1"], DAY).world);
  const { days, least, more } = RESEARCH.step, by = RESEARCH.takes.Medicine, one = (n, of = "Medicine") => techNamed(stepName(of, n));
  for (const n of [1, 2, 11, 500]) { const longer = 1 + more * (n - 1); for (const [is, want] of [[daysOf(one(n)), days * by * longer], [leastOf(one(n)), least * by * longer], [costsOf(one(n)), RESEARCH.late.least.earth], [costsOf(one(n, "Ships")), RESEARCH.late.least.space]]) assert.ok(Math.abs(is / want - 1) < 1e-9); }
  const start = ok(withResearch(done, "Medicine, step 1", when)); let world = run(start, 365 * 150); const n = stepsBy(world, "Medicine"); assert.ok(n >= 2, n); assert.deepEqual(going(world), [stepName("Medicine", n + 1)]); assert.equal(treeOf(world).found.length, treeOf(done).found.length);
  assert.ok(knows(world, "Medicine, step 1")); assert.ok(!knows(world, stepName("Medicine", n + 1))); assert.equal(stepsBy(world, "Medicine", addGameDays(treeOf(world).steps.Medicine.on, -1)), n - 1);
  // Put aside it stays aside, whatever else is found, and nothing done of it is lost.
  world = withRest(world, stepName("Medicine", n + 1)).world; const kept = treeOf(world).going[0].done; world = ok(withFound(world, ["Better Seeds"], addGameDays(DAY, 365 * 150))); assert.deepEqual([going(world), treeOf(world).going[0].done], [[], kept]);
});

test("late research costs by what space brings him in, settled the day it is begun, and all of it never more than a third", () => {
  const { from, half, full, least, space, earth } = RESEARCH.late, sum = LINES.reduce((all, one) => all + (EARTH_LINES.includes(one) ? earth : space), 0); assert.ok(sum * full <= 1 / 3 + 1e-9 && sum >= 0.25, sum);
  // So many billions a month from the galaxy; and every line at its first step.
  const every = found(TREE.map((one) => one.name)), rich = (many, world = every) => withAge(world, () => ({ regions: { 1: { begun: "2000-01-01", at: 0 } }, galaxy: { grown: 0, pace: 0, wait: 0, to: 0, brings: many * 1e9 } })), brings = (world) => allSpaceAYear(world, DAY).in;
  const all = (world, funding = "standard") => { const on = ok(withFunding(ok(withAllLines(ok(withAllLines(world, true, when, "earth")), true, when)), funding)); assert.equal(going(on).length, LINES.length); return going(on).reduce((cost, name) => cost + costOf(on, name) * 12, 0); };
  let last = 0; for (const many of [40, 80, 160, 320]) { const world = rich(many), part = all(world) / brings(world); assert.ok(brings(world) > half && part > last && all(world, "crash") / brings(world) <= 1 / 3, `${many}: ${part}`); last = part; } assert.ok(last > 0.25, last);
  // Whoever has little still has one line going, and nothing with a level costs less than that says.
  assert.equal(costOf(every, "Engines, step 1", "standard") * 12, least.space); assert.equal(costOf(every, "Medicine, step 1", "standard") * 12, least.earth); assert.ok(least.space <= costsOf(TREE.find((one) => one.level === from)));
  for (const one of TREE.filter((each) => each.side === "earth" || each.level < from)) assert.equal(costOf(rich(320, game()), one.name, "standard") * 12, costsOf(one), one.name);
  // Begun, it costs what it did that day, whatever he has since; put aside and taken up again as well. The next goes by what he has then.
  const one = ok(withResearch(rich(40), "Engines, step 1", when)), cost = costOf(one, "Engines, step 1"), more = rich(160, one); assert.equal(costOf(rich(40), "Engines, step 1"), cost); assert.equal(costOf(more, "Engines, step 1"), cost);
  const again = ok(withResearch(withRest(more, "Engines, step 1").world, "Engines, step 1", when)); assert.equal(costOf(again, "Engines, step 1"), cost); assert.deepEqual(normalizeTree(JSON.parse(JSON.stringify(treeOf(again)))), treeOf(again));
  assert.ok(costOf(ok(withFound(again, ["Engines, step 1"], DAY)), "Engines, step 2") > 2 * cost);
  // And the same in one skip as day by day, with steps found and begun on the way.
  const start = ok(withFunding(ok(withAllLines(ok(withAllLines(rich(40), true, when, "earth")), true, when)), "crash")), near = withAge(start, (age) => ({ tree: { ...age.tree, going: age.tree.going.map((row, at) => ({ ...row, done: 90 + at / 2 })) } }));
  const whole = run(near, 300), days = run(near, 300, 1); assert.deepEqual(ageOf(days), ageOf(whole)); assert.equal(days.person.values.Fortune, whole.person.values.Fortune); assert.ok(treeOf(whole).going.some((row) => row.costs !== treeOf(near).going.find((was) => was.name === row.name)?.costs));
});

test("a step brings one of two things, as he chooses or each in turn, always as much as the last, and counts from its day", () => {
  // Every line has two that the game asks for, each more of something and never less, and no line has the two of another.
  const all = Object.values(RESEARCH.steps); for (const ways of all) { assert.equal(Object.keys(ways).length, 2); for (const [key, by] of Object.entries(ways)) assert.ok(GAINS[key] && !/ less\b/.test(gainSaid(key, by)) && by > 0 && by <= 0.05, key); }
  assert.equal(new Set(all.map((ways) => Object.keys(ways).sort().join())).size, all.length);
  const { healing, training } = RESEARCH.steps.Medicine, base = found(line("Medicine").concat(line("Machines"), line("Materials"))), had = { healing: gainOf(base, "healing"), training: gainOf(base, "training") }, more = (world, key, date) => Math.round((gainOf(world, key, date) - had[key]) * 1e6) / 1e6;
  const next = (world, days) => ok(withFound(world, [stepOf(world, "Medicine").name], addGameDays(DAY, days)));
  let world = next(next(next(base, 10), 20), 30); assert.deepEqual([more(world, "healing"), more(world, "training")], [2 * healing, training], "in turn");
  assert.deepEqual([more(world, "healing", addGameDays(DAY, 29)), more(world, "healing", addGameDays(DAY, 30)), more(world, "training", addGameDays(DAY, 29))], [healing, 2 * healing, training]);
  world = ok(withWay(world, "Medicine", "healing")); assert.equal(stepOf(world, "Medicine").way, "healing"); world = next(next(world, 40), 50); assert.deepEqual([more(world, "healing"), more(world, "training")], [4 * healing, training]);
  assert.deepEqual(stepOf(world, "Medicine").ways.map(({ key, has }) => [key, Math.round(has * 100)]), [["healing", 16], ["training", 4]]); world = ok(withWay(world, "Medicine", "")); assert.equal(stepOf(world, "Medicine").way, "training"); assert.equal(treeOf(world).ways, undefined);
  assert.ok(withWay(world, "Medicine", "rent").problem); assert.ok(withWay(world, "Nothing", "rent").problem); assert.deepEqual(normalizeTree(JSON.parse(JSON.stringify(treeOf(world)))), treeOf(world));
  // A count that says nothing of what they brought still has all of them.
  const plain = normalizeTree({ steps: { Medicine: { n: 5, on: DAY } } }).steps.Medicine; assert.deepEqual(plain.did, { healing: 3, training: 2 });
  assert.match(withFound(base, ["Medicine, step 1"], DAY).happened[0].says, /^Medicine, step 1 is done\. You heal 4% faster$/);
});

test("a year in one skip and in 365 comes to the same, to the penny, with all of it under way", () => {
  const start = ok(withAllLines(ok(withAllLines(found([...line("Medicine"), ...line("Living together"), "Better Seeds", "Life Support"], game({ fortune: 3e12, character: { possessions: [{ id: "h", name: "Flat", category: "Properties", quantity: 1, value: 5e5, let: 36500 }] } })), true, when, "earth")), true, when));
  const near = ok(withFunding({ ...start, hisSpace: { ...start.hisSpace, age: { ...ageOf(start), tree: { ...ageOf(start).tree, going: treeOf(start).going.map((one, at) => ({ ...one, done: 90 + at })) } } } }, "crash"));
  const whole = run(near, 365), days = run(near, 365, 1), weeks = run(near, 365, 7); assert.ok(treeOf(whole).found.length + stepsBy(whole, "Medicine") > treeOf(near).found.length);
  for (const other of [days, weeks]) { assert.deepEqual(ageOf(other), ageOf(whole)); assert.equal(other.person.values.Fortune, whole.person.values.Fortune); }
});

test("a hundred years of it leave a small record, and a game with none of it none at all", () => {
  let world = ok(withAllLines(ok(withAllLines(found(TREE.map((one) => one.name)), true, when, "earth")), true, when)); const size = (one) => JSON.stringify({ steps: one.hisSpace.age.tree.steps || {}, going: one.hisSpace.age.tree.going }).length;
  world = run(world, 36525); assert.ok(size(world) < 2500, size(world)); assert.equal(treeOf(world).found.length, TREE.length); assert.equal(treeOf(world).going.length, LINES.length);
  const old = game({ hisSpace: { on: DAY, age: { on: DAY, tree: { found: [{ name: "Rocketry", on: DAY }] } } } }); assert.deepEqual(Object.keys(normalizeTree(old.hisSpace.age.tree)), ["found", "going", "goal", "funding"]); assert.deepEqual(Object.keys(run(old, 30).hisSpace.age.tree), ["found"]);
  assert.deepEqual(normalizeTree({ steps: { Medicine: { n: "x" }, Nonsense: { n: 2, on: DAY }, Energy: { n: 2.7, on: DAY } }, going: [{ name: "Energy, step 9", since: DAY }, { name: "Energy, step 3", since: DAY }] }).steps, { Energy: { n: 2, on: DAY, did: { sunPower: 1, power: 1 }, last: "sunPower" } });
});

test("Undo puts all of it back, to the byte", () => {
  const was = found(line("Medicine")), now = withRecordChange(was, ok(withResearch(was, "Medicine, step 1", when)), { source: "You (Space)", date: DAY, round: 19, player: HIM });
  assert.ok(going(now).length); const back = undoRecordChange(now, now.recordChanges?.at?.(-1)?.id || now.recordChanges?.entries?.at(-1)?.id);
  assert.equal(JSON.stringify((back.world || back).hisSpace), JSON.stringify(was.hisSpace));
});

test("a country given one lives better by it and needs him, and is no further in space for one of Earth's", () => {
  const world = found(["Better Seeds", "Robot Builders"]), given = ok(withGiven(world, "Kenya", "Better Seeds", when)); assert.deepEqual(givenInSpace(given, DAY).map((one) => [one.name, one.works]), [["Better Seeds", "body"]]);
  const year = addGameDays(DAY, 400); assert.equal(programmeOf(given, "Kenya", year).step, programmeOf(world, "Kenya", year).step); assert.match(withGiven(found([...line("Medicine"), "Medicine, step 1"]), "Kenya", "Medicine, step 1", when).problem, /can't be given/);
});

test("none of it is told to the AI", () => {
  const plain = game({ hisSpace: { on: DAY, site: { name: "K", lng: 0, lat: 0, own: true }, bases: [{ id: "m", name: "Mars Base", place: "mars", since: DAY, left: DAY, people: 6, adds: [] }] } }), full = ok(withGoal(ok(withAllLines(found([...line("Medicine"), "Town Charters", "Better Seeds"], plain), true, when, "earth")), "One Law", when));
  assert.equal(scienceSheetText(full.science, { secrets: true, world: full, player: HIM }), scienceSheetText(plain.science, { secrets: true, world: plain, player: HIM }));
  const told = spaceLine(full, HIM, { date: DAY }); for (const one of MORE) assert.ok(!String(JSON.stringify(told)).includes(one.name), one.name);
});
