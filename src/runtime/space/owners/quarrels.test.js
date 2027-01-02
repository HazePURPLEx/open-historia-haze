import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { fortuneOf } from "../purse.js";
import { settleSpace } from "../program.js";
import { ageOf } from "../age/record.js";
import { bookLands, holderOf, homesOn } from "../age/settled.js";
import { moodOf, withKnown } from "../age/others.js";
import { RIVAL_ROWS } from "./rows.js";
import { closeBook, openBook, withOwners } from "./books.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { backTo, withMoment } from "../../rewind.js";
import { bluffWorks, quarrelOpen, quarrelsOf, sidesOf, withQuarrelAnswer } from "./quarrels.js";

const HIM = "Rowan Vale", DAY = "2040-01-10", found = (names) => names.map((name) => ({ name, on: "2030-01-02" })), TECHS = ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Domes", "Orbital Dock"];
const site = { name: "Kourou", lng: -52.77, lat: 5.24, own: true }, colony = (id, name, land, people, good) => ({ id, name, place: "moon", land, good, site: name, spot: land === "shackleton" ? { lng: 69.9, lat: -80.6 } : { lng: -158.1, lat: 78.4 }, since: "2032-01-01", people, plots: [], next: [], calling: "" });
// (He has the one land with ice, and China the other.)
const game = ({ score = -40, his = 0, theirs = 4, fortune = 5e9, rivals = true } = {}) => {
  const fleet = (id, many) => (many ? [{ id, name: "First Fleet", ships: { cruiser: many }, at: "earth", since: DAY }] : []);
  const him = { person: { home: "United Kingdom", name: HIM, stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune } }, character: { settings: { fortuneStat: "fortune" } }, relations: [{ a: HIM, b: "China", score }], hisSpace: { on: DAY, site, craft: [], bases: [], age: { on: DAY, tree: { found: found(TECHS) }, colonies: [colony("colony-1", "Halley", "shackleton", 900, "ice")], fleets: fleet("fleet-1", his) } } };
  const world = withOwners(him, { refs: ["country:China"], date: DAY, seed: "q", rivals }), open = openBook(world, "country:China");
  return closeBook(world, "country:China", { ...open, hisSpace: { on: DAY, site, craft: [], bases: [], purse: 2e8, age: { on: DAY, tree: { found: found(TECHS) }, colonies: [colony("colony-1-cn", "Yutu", "peary", 1200, "ice")], fleets: fleet("fleet-1-cn", theirs) } } });
};
const run = (world, from, to) => settleSpace(world, HIM, from, to).world, asked = (more) => run(game(more), DAY, "2040-02-01"), press = (world, answer, date = "2040-02-03") => { const done = withQuarrelAnswer(world, HIM, quarrelOpen(world).id, answer, { date }); assert.ok(!done.problem, done.problem); return done.world; };
const china = (world) => ageOf({ hisSpace: world.spaceOwners["country:China"].space });

test("one that doesn't like him comes for the land it is after, says why and when, and its ships are its own", () => {
  const world = asked(), one = quarrelOpen(world); assert.equal(one.by, "country:China"); assert.equal(one.how, "comes"); assert.equal(one.land, "shackleton"); assert.equal(one.why, "kind"); assert.equal(one.due, "2040-08-01"); assert.ok(one.leaves < one.due); assert.deepEqual(one.ships, { cruiser: 4 }); assert.ok(one.price > 0);
  assert.match(ageOf(world).told.at(-1).says, /^China wants Shackleton on the Moon\. 4 Cruisers will be there on 1 August 2040, unless you pay £/);
});
test("one that likes him asks, and offers money; and nothing comes of a no", () => {
  const world = asked({ score: 40 }), one = quarrelOpen(world); assert.equal(one.how, "asks");
  const sold = press(world, "sell"); assert.equal(fortuneOf(sold, HIM) - fortuneOf(world, HIM), one.price); assert.equal(holderOf(sold, "moon", "shackleton", "2040-02-03").name, "China"); assert.equal(homesOn(sold, "moon").length, 0); assert.equal(china(sold).colonies.find(({ name }) => name === "Halley").people, ageOf(world).colonies[0].people);
  const kept = press(world, "no"), later = run(kept, "2040-02-03", "2045-02-03"); assert.equal(holderOf(later, "moon", "shackleton", "2045-02-03").kind, "his"); assert.equal(quarrelsOf(later).length, 1);
});
test("paid, it has the money and turns round", () => {
  const world = asked(), { price } = quarrelOpen(world), paid = press(world, "pay"); assert.equal(fortuneOf(world, HIM) - fortuneOf(paid, HIM), price); assert.equal(paid.spaceOwners["country:China"].space.purse - world.spaceOwners["country:China"].space.purse, price);
  const then = run(paid, "2040-02-03", "2040-12-01"); assert.equal(holderOf(then, "moon", "shackleton", "2040-12-01").kind, "his"); assert.equal(quarrelOpen(then), null);
  const poor = asked({ fortune: 10 }); assert.ok(withQuarrelAnswer(poor, HIM, quarrelOpen(poor).id, "pay", { date: "2040-02-03" }).problem);
});
test("a bluff is believed the more, the stronger he is, and can be tried once", () => {
  const weak = asked(), strong = asked({ his: 8 }); assert.ok(bluffWorks(weak, quarrelOpen(weak), "2040-02-03") < bluffWorks(strong, quarrelOpen(strong), "2040-02-03"));
  const ends = [0, 4, 8, 12].map((his) => { const world = asked({ his }); return press(world, "bluff"); }); for (const world of ends) { const one = quarrelsOf(world)[0]; if (one.over) assert.equal(one.end, "believed"); else { assert.ok(one.called); assert.ok(withQuarrelAnswer(world, HIM, one.id, "bluff", { date: "2040-02-04" }).problem); } }
});
test("fought and won he keeps it, and both lose ships till they are mended", () => {
  const world = press(asked({ his: 9 }), "fight"), then = run(world, "2040-02-03", "2040-08-01"), [one] = quarrelsOf(then); assert.equal(one.end, "held"); assert.equal(holderOf(then, "moon", "shackleton", "2040-08-01").kind, "his");
  assert.ok(one.lost.they.cruiser > 0); assert.ok(china(then).fleets.some(({ joining }) => joining?.some(({ ships }) => ships.cruiser)));
});
test("lost, or with nobody there, the land is theirs with all who live in it, and nobody is hurt", () => {
  const before = asked(), people = ageOf(before).colonies[0].people, then = run(before, "2040-02-01", "2040-08-01"), [one] = quarrelsOf(then); assert.equal(one.end, "taken"); assert.equal(holderOf(then, "moon", "shackleton", "2040-08-01").name, "China"); assert.equal(ageOf(then).colonies.length, 0);
  const there = china(then).colonies.find(({ name }) => name === "Halley"); assert.ok(there.people >= people); assert.match(there.id, /-cn$/); assert.equal(new Set(bookLands(then, "moon").map(({ land }) => land)).size, bookLands(then, "moon").length);
  const on = run(then, "2040-08-01", "2042-08-01"); assert.ok(china(on).colonies.find(({ name }) => name === "Halley"));
});
test("in one skip and by the day it ends the same", () => {
  const start = asked({ his: 3 }), one = run(start, "2040-02-01", "2040-09-10"); let days = start; for (let day = "2040-02-01"; day < "2040-09-10"; day = addGameDays(day, 1)) days = run(days, day, addGameDays(day, 1));
  assert.deepEqual(JSON.parse(JSON.stringify(days.spaceShared)), JSON.parse(JSON.stringify(one.spaceShared))); assert.deepEqual(JSON.parse(JSON.stringify(days.spaceOwners)), JSON.parse(JSON.stringify(one.spaceOwners)));
});
test("nobody wants anything of his in a game that wasn't begun with it", () => { assert.equal(quarrelsOf(run(game({ rivals: false }), DAY, "2042-02-01")).length, 0); });

// --- A house of the Hurn names its price -----------------------------------------------------------------------------------------------------------------------------------
const FAR = "p:tau-ceti:1";
const among = ({ his = 0, fortune = 9e9, place = FAR } = {}) => { const { spaceShared: _s, spaceOwners: _o, ...him } = game({ his, fortune }); const age = him.hisSpace.age; return withKnown(withOwners({ ...him, hisSpace: { ...him.hisSpace, age: { ...age, fleets: age.fleets.map((one) => ({ ...one, at: place })), colonies: [{ ...age.colonies[0], id: "colony-9", name: "Far Hill", land: undefined, place }] } } }, { refs: ["country:China"], date: DAY, seed: "q", rivals: true }), "hurn", "met", DAY); };
const priced = (more) => run(among(more), DAY, "2040-02-01");
test("a house names its price a year ahead, only to whoever has a colony among the stars", () => {
  const world = priced(), one = quarrelOpen(world); assert.equal(one.how, "tribute"); assert.equal(one.due, "2041-02-01"); assert.ok(one.price >= 1e9); assert.ok(one.ships.cruiser >= 1); assert.match(ageOf(world).told.at(-1).says, /^House \w+ of the Hurn names a price/);
  assert.equal(quarrelsOf(run(among({ place: "mars" }), DAY, "2040-02-01")).filter(({ how }) => how === "tribute").length, 0);
});
test("paid, that house leaves him alone; not paid, it takes the price twice over, and no world", () => {
  const world = priced(), { price, house } = quarrelOpen(world), paid = press(world, "pay"); assert.equal(fortuneOf(world, HIM) - fortuneOf(paid, HIM), price); assert.ok(quarrelsOf(run(paid, "2040-02-03", "2046-02-01")).slice(1).every((one) => one.house !== house));
  const then = run(world, "2040-02-01", "2041-02-01"), [one] = quarrelsOf(then); assert.equal(one.end, "robbed"); assert.equal(one.took, 2 * price); assert.equal(ageOf(then).colonies.length, 1);
});
test("beaten, they think the better of him", () => {
  const start = priced({ his: 90 }), then = run(start, "2040-02-01", "2041-02-01"), [one] = quarrelsOf(then); assert.equal(one.end, "held"); assert.ok(one.lost.they.cruiser > 0); assert.ok(moodOf(then, "hurn", "2041-02-02").mood > moodOf(start, "hurn", "2040-02-02").mood);
});
test("every rival has an aim and a temper of its own, and no two have the same", () => { assert.equal(new Set(RIVAL_ROWS.map(({ aim }) => aim)).size, RIVAL_ROWS.length); assert.equal(new Set(RIVAL_ROWS.map(({ ref }) => ref)).size, RIVAL_ROWS.length); for (const one of RIVAL_ROWS) assert.ok(one.temper); });
test("taken back over the month of the fight, all of it is as it was: by one Undo and by a step back", () => {
  const before = press(asked(), "fight"), day = "2040-07-20", played = run(before, "2040-02-03", day), start = { ...played, character: { ...played.character, powers: [{ id: "p", name: "Back", act: "back" }] } }, kept = withMoment(start, { id: "m", text: "now", date: day }), after = run(kept, day, "2040-08-20"), same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a ?? null)), JSON.parse(JSON.stringify(b ?? null)));
  assert.equal(quarrelsOf(after)[0].end, "taken");
  const noted = withRecordChange(start, run(start, day, "2040-08-20"), { id: "c", source: "Test", player: HIM, date: day, round: 1 }), undone = undoRecordChange(noted, "c"), back = undone.world || undone, step = backTo(after, "m"), stepped = step?.world || step;
  for (const world of [back, stepped]) for (const key of ["hisSpace", "spaceOwners", "spaceShared"]) same(world[key], start[key]); same(back.person.values, start.person.values);
});
test("his last order says what he answered, and an undo takes it back", () => {
  const noted = (answer) => { const world = asked(), done = withQuarrelAnswer(world, HIM, quarrelOpen(world).id, answer, { date: "2040-02-03" }); return withRecordChange(world, done.world, { source: "You (Space)", date: "2040-02-03", player: HIM, says: done.says }).recordChanges.at(-1).notes; };
  assert.deepEqual(noted("fight"), ["You meet them on 1 August 2040"]); assert.match(noted("pay")[0], /^You paid £.+ China turned its ships round$/); assert.ok(!noted("pay").includes("What you have in space changed")); assert.match(noted("pay").join(), /Fortune/);
});
test("a country's \"the\" is small inside a sentence", () => {
  const world = asked(), one = quarrelOpen(world), us = { ...world, spaceOwners: { ...world.spaceOwners, "country:United States": world.spaceOwners["country:China"] }, spaceShared: { ...world.spaceShared, quarrels: [{ ...one, by: "country:United States" }] } };
  assert.match(withQuarrelAnswer(us, HIM, one.id, "pay", { date: "2040-02-03" }).says, /, and the United States turned its ships round$/);
});

// --- His powers -------------------------------------------------------------------------------------------------------------------------------------------------------------
const able = (world, space, more = {}) => ({ ...world, character: { ...world.character, powers: [{ name: "Gift", space, ...more }] } });
test("with a power that brings luck a bluff is always believed, unless it is off or its rule is deleted", () => {
  const world = asked(), lucky = able(world, "luck"), one = quarrelOpen(world), day = "2040-02-03"; assert.equal(bluffWorks(lucky, one, day), 100); assert.equal(quarrelsOf(press(lucky, "bluff"))[0].end, "believed"); const house = able(priced(), "luck"); assert.equal(quarrelsOf(press(house, "bluff"))[0].end, "believed");
  for (const other of [able(world, "luck", { settings: "Off, On", setting: "Off" }), able(world, "lead"), { ...lucky, builtInRules: { "h-bluff": "" } }]) assert.equal(bluffWorks(other, one, day), bluffWorks(world, one, day));
});
test("with a power that makes peoples like him he wins them over: they turn round and offer to buy, and a house leaves him alone", () => {
  const world = able(asked(), "liked"), { price, id } = quarrelOpen(world), won = press(world, "win"), one = quarrelOpen(won); assert.equal(one.how, "asks"); assert.equal(one.price, price); assert.equal(one.ships, undefined); assert.match(ageOf(won).told.at(-1).says, /^You won China over\. Their ships turn round/);
  assert.equal(fortuneOf(press(won, "sell"), HIM) - fortuneOf(won, HIM), price); const later = run(won, "2040-02-03", "2040-12-01"); assert.equal(quarrelsOf(later)[0].end, "kept"); assert.equal(holderOf(later, "moon", "shackleton", "2040-12-01").kind, "his");
  const house = able(priced(), "liked"), left = press(house, "win"); assert.equal(quarrelsOf(left)[0].end, "won"); assert.equal(fortuneOf(left, HIM), fortuneOf(house, HIM));
  for (const other of [asked(), { ...world, builtInRules: { "h-wins": "" } }]) assert.ok(withQuarrelAnswer(other, HIM, id, "win", { date: "2040-02-03" }).problem);
  const decided = press(press(world, "fight"), "win"); assert.equal(quarrelOpen(decided).answer, undefined);
});
