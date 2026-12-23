/*! Open Historia — fighters he designs: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/units.test.js
// (docs/integration/units/plan.md, step 1.) On wars.test.js's small made-up map: Small lies between Big and Friend, he lives in Far.
import test from "node:test";
import assert from "node:assert/strict";
import { fortuneOf, settleCharacterPeriod, yearlyMoney } from "./character.js";
import { runDays } from "./countryDays.js";
import { addGameDays } from "./gameDates.js";
import { hisRecordsBlock } from "./hisActionLines.js";
import { armyGrammar, fileArmyReply, forcesOf, marchOdds, whoGoes, withWarOrder } from "./hisPart.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";
import { warFilm } from "./regions/film.js";
import { CAN, comingOf, GOOD, keepAYear, keepFor, normalizeUnits, readyOf, readyOn, UNIT_KINDS, unitSays, unitTerms } from "./units.js";
import { designOf, settleUnits, unitsGrammar, unitsSaid, withUnitsGone, withUnitsMade } from "./unitsMade.js";
import { landOf } from "./warLand.js";
import { normalizeWarOrders } from "./warOrders.js";
import { normalizeWarRecords } from "./warRecord.js";
import { heldByHim } from "./wars.js";
import { skipWarsBlock, splitArmyLines, warsForAdvisor } from "./warsTold.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const rows = [];
for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
rows.push(square("far", 40, 0, "Far"));
const cities = [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true }));
const land = landOf({ features: rows }, [...cities, { name: "Port", lng: 5.5, lat: 0.5, population: 900000 }]);
const START = "2016-01-15", ME = "Zed Smith";
const army = (size, quality = 50, reach = 10) => ({ size, quality, reach, condition: 100, called: 0 });
const actor = (name) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: `${name}'s leader`, approval: 50, stability: 60 }, leader: { name: `${name}'s leader` } });
const world = ({ fortune = 1e9, units = [], ...more } = {}) => ({
  person: { name: ME, home: "Far", stats: [{ key: "fortune", label: "Fortune", kind: "money" }], values: { fortune } }, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name)])) },
  forces: { Big: army(100), Small: army(20), Friend: army(300, 70, 50), Far: army(500, 80, 90) }, character: { builds: [], identities: [], businesses: [] }, ventures: { ventures: [] }, circle: { people: [] }, wars: [], ...(units.length ? { hisUnits: units } : {}), ...more,
});
const PLAIN = { attack: 2, defence: 2, speed: 2, tough: 2, cities: 2, hidden: 2 };
const unit = (name, good = {}, can = [], count = 40000, more = {}) => ({ name, kind: "clone", good: { ...PLAIN, ...good }, can, made: [{ count, ready: "2016-01-01" }], ...more });
const TITANS = { name: "Titans", what: "Volunteers changed in my lab.", kind: "enhanced", badge: "enhanced", way: "changed", good: { attack: 5, defence: 3, speed: 4, tough: 5, cities: 4, hidden: 2 }, can: ["heal", "night"] };
const saved = (w) => { const next = JSON.parse(JSON.stringify(w)); next.wars = normalizeWarRecords(next.wars); next.warOrders = normalizeWarOrders(next.warOrders); if (!next.warOrders.length) delete next.warOrders; if (next.hisUnits) next.hisUnits = normalizeUnits(next.hisUnits); return next; };
const play = (from, cuts, date = START) => cuts.reduce(({ now, at }, days) => { const to = addGameDays(at, days); return { now: saved(runDays(now, { from: at, to, land, given: {} }).world), at: to }; }, { now: from, at: date }).now;
const sent = (one, w = {}) => withWarOrder(world({ units: [one], ...w }), { do: "march", country: "Small", name: "all", as: "The Vanguard" }, { date: START, player: ME }).world;
const own = (w) => w.wars.find((war) => war.own), took = (w) => own(w).fight.news.filter((one) => one.did === "took");

test("the unit of the picture he was shown: what it is worth, what it costs, and the day it is ready", () => {
  const terms = unitTerms(TITANS, 4000);
  assert.deepEqual([terms.each, terms.each * 4000, terms.price, terms.keep, readyOn(TITANS, START)], [9, 36000, 84000000, 2100000, "2016-03-14"]);
  // An ordinary soldier is worth one; and nothing said of him changes that.
  assert.equal(unitTerms({ ...UNIT_KINDS.human, can: [] }).each, 1);
  assert.deepEqual(unitSays({ good: PLAIN, can: [] }), []);
  // Each strength past an ordinary soldier's, and each thing they can do, is told in a sentence of its own.
  for (const key of Object.keys(GOOD)) assert.ok(unitSays({ good: { ...PLAIN, [key]: 5 }, can: [] }).length >= 1, key);
  for (const key of Object.keys(CAN)) assert.ok(unitSays({ good: PLAIN, can: [key] }).length >= 1, key);
});

test("made by a press or his Advisor, they are paid for once, ready on their day, and undone whole", () => {
  const before = world(), done = withUnitsMade(before, ME, TITANS, "4,000", { date: START });
  assert.equal(done.note, "4,000 Titans being made, for £84,000,000");
  assert.equal(fortuneOf(done.world, ME), 916000000);
  assert.deepEqual([readyOf(done.world.hisUnits[0], "2016-03-13"), comingOf(done.world.hisUnits[0], START), readyOf(done.world.hisUnits[0], "2016-03-14")], [0, [{ count: 4000, ready: "2016-03-14" }], 4000]);
  assert.equal(forcesOf(done.world, { date: START }).length, 0, "nobody to send yet");
  const kept = withRecordChange(before, done.world, { id: "m1", source: "You (Wars)", date: START, player: ME });
  assert.ok(kept.recordChanges.at(-1).sections.includes("hisUnits"));
  const back = undoRecordChange(kept, "m1", { player: ME }).world;
  assert.deepEqual([normalizeUnits(back.hisUnits), fortuneOf(back, ME)], [[], 1e9]);
  // More of the same are the same, whatever else is said; and what he can't pay for isn't made.
  const more = withUnitsMade(done.world, ME, { name: "titans", good: { attack: 1 } }, 1000, { date: "2016-02-01" });
  assert.deepEqual([more.world.hisUnits.length, more.unit.made.length, more.unit.good.attack, more.cost], [1, 2, 5, 21000000]);
  const poor = withUnitsMade(world({ fortune: 5000 }), ME, TITANS, 4000, { date: START });
  assert.equal(poor.problem, "4,000 Titans cost £84,000,000, and you have £5,000. Nothing was made.");
});

test("his Advisor makes some by a line, and an Action gives him them that day, whatever he can pay", () => {
  const said = fileArmyReply(world(), "Done.\n[ARMY] do: make | name: Echo Legion | what: Copies of my best man | type: clone | count: 20,000 | good: attack 4, speed 5, toughness 1 | can: dig, night", { date: START, player: ME });
  const [echo] = said.world.hisUnits;
  assert.equal(said.reply, "Done.");
  assert.deepEqual([echo.kind, echo.badge, echo.way, echo.good, echo.can], ["clone", "clone", "grown", { ...UNIT_KINDS.clone.good, attack: 4, speed: 5, tough: 1 }, ["night", "dig"]]);
  const events = [{ date: "2016-01-20", impacts: { actionIds: ["a-1"] } }], lines = ["army | do: make | name: Echo Legion | type: clone | count: 20000 | good: attack 5 | action: a-1", "army | do: march | country: Small | name: Echo Legion | as: The Legion | action: a-1"];
  const skip = splitArmyLines(world({ fortune: 10 }), lines, { events, orders: ["a-1"], from: START, to: "2016-02-15", land });
  assert.deepEqual([skip.refused, skip.units.length, skip.ops.map((op) => [op.do, op.force.count, op.date])], [[], 1, [["march", 20000, "2016-01-20"]]]);
  const after = settleUnits(world({ fortune: 10 }), ME, skip.units).world;
  assert.deepEqual([readyOf(after.hisUnits[0], "2016-01-20"), fortuneOf(after, ME)], [20000, 10], "his at once, and nothing he hasn't got is taken");
  // Without an Action of his the story makes him none.
  assert.equal(splitArmyLines(world(), [lines[0].replace("a-1", "a-9")], { events, orders: ["a-1"], from: START, to: "2016-02-15", land }).units.length, 0);
});

test("what they cost to keep goes out with his regular costs, from the day they are ready", () => {
  const made = withUnitsMade(world(), ME, TITANS, 4000, { date: START }).world;
  assert.deepEqual(keepFor(made.hisUnits, START, "2016-03-14"), []);
  const [kept] = keepFor(made.hisUnits, "2016-03-01", "2016-04-13");
  assert.deepEqual([kept.name, kept.days, Math.round(kept.amount)], ["Titans", 30, Math.round((2100000 * 12 * 30) / 365)]);
  const settled = settleCharacterPeriod(made, ME, "2016-03-01", "2016-04-13");
  assert.equal(Math.round(fortuneOf(made, ME) - fortuneOf(settled.world, ME)), Math.round(kept.amount));
  assert.match(settled.world.character.ledger.at(-1).text, /Titans: keeping them, 30 days/);
  assert.equal(yearlyMoney(made.character, ME, { units: keepAYear(made.hisUnits, "2016-04-01") }).out, 25200000);
  // One who can't pay it keeps them all the same, and what little he has.
  const broke = settleCharacterPeriod({ ...made, person: { ...made.person, values: { fortune: 100 } } }, ME, "2016-03-01", "2016-04-13").world;
  assert.deepEqual([readyOf(broke.hisUnits[0], "2016-04-13"), fortuneOf(broke, ME)], [4000, 100]);
});

test("every strength changes the war, and the same war comes out however he skips", () => {
  const usual = play(sent(unit("Plain")), [60]), first = took(usual)[0].date, places = (w) => took(w).length;
  assert.ok(places(usual) > 0);
  assert.ok(places(play(sent(unit("Strong", { attack: 4 })), [20])) > places(play(sent(unit("Plain")), [20])), "attack");
  assert.ok(places(play(sent(unit("Quick", { speed: 5 })), [40])) > places(play(sent(unit("Plain")), [40])), "speed");
  const worn = (w) => own(w).fight.help[0].condition;
  assert.ok(worn(play(sent(unit("Hard", { tough: 5 })), [40])) > worn(play(sent(unit("Plain")), [40])), "toughness");
  assert.ok(worn(play(sent(unit("Healers", {}, ["heal"])), [40])) > worn(play(sent(unit("Plain")), [40])), "heal");
  const capital = (w) => took(w).find((one) => one.capital || one.place === "Small 5-0")?.date || "9999";
  assert.ok(capital(play(sent(unit("Sappers", { cities: 5 })), [60])) < capital(usual), "taking cities");
  // Those nobody finds are not worn for as long, and a country's friends come that much later.
  const treaty = { agreements: [{ id: "t", type: "mutual_defense", status: "active", title: "The Pact", parties: ["Small", "Friend"] }] };
  const came = (one) => own(play(sent(one, treaty), [1])).fight.came[0].from;
  assert.equal(came(unit("Ghosts", { hidden: 5 })), addGameDays(came(unit("Plain")), 30));
  assert.equal(marchOdds(world({ units: [unit("Ghosts", { hidden: 5 })], ...treaty }), "Small", forcesOf(world({ units: [unit("Ghosts", { hidden: 5 })] }), { date: START })).later, 30);
  assert.equal(worn(play(sent(unit("Ghosts", { hidden: 5 })), [25])), 100);
  // Over the front to the capital first; and more than one landing at once.
  assert.ok(took(play(sent(unit("Eagles", {}, ["fly"])), [60]))[0].date < first, "fly");
  assert.ok(took(play(sent(unit("Divers", {}, ["water"])), [60]))[0].date <= first, "cross water");
  // Holding is weighed by how they hold.
  const holds = (one) => { let w = play(sent(one), [30]); w = withWarOrder(w, { do: "hold", war: own(w).id, country: "The Vanguard" }, { date: "2016-02-14", player: ME }).world; w = play(w, [5], "2016-02-14"); return own(w).fight; };
  assert.equal(holds(unit("Wall", { defence: 5 }, ["dig"])).aims[0].do, "hold");
  for (const one of [unit("All", { attack: 5, defence: 5, speed: 5, tough: 5, cities: 5, hidden: 5 }, Object.keys(CAN), 9000), unit("Quick", { speed: 5 }, ["fly"], 30000)]) {
    const whole = play(sent(one), [90]);
    for (const cuts of [[1, 29, 45, 15], Array(18).fill(5), Array(90).fill(1)]) assert.deepEqual(play(sent(one), cuts), whole, `${one.name} ${cuts.length}`);
  }
});

test("a side that holds counts them as they hold, and one that attacks as they attack", async () => {
  const { strengthOf } = await import("./wars.js"), force = { kind: "units", id: "u", name: "Wall", count: 10000, good: { ...PLAIN, attack: 1, defence: 5 }, can: ["dig"] };
  const war = (does) => ({ id: "w", title: "The War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: START, fight: { on: START, aims: [{ do: "attack", size: "medium" }, { do: does, size: "medium" }], help: [{ side: 1, by: ME, what: "Wall", thousands: 5, from: START, his: true, force, condition: 100 }] } });
  const [holding, attacking] = ["hold", "attack"].map((does) => strengthOf(world(), land, normalizeWarRecords([war(does)])[0], START)[1]);
  assert.deepEqual([holding.help, attacking.help], [108, 5]);
  assert.deepEqual([holding.go, attacking.stay], [attacking.all, holding.all]);
});

test("a war's film carries his units, as many as they are, for the map to draw", () => {
  const w = play(sent(unit("Titans", { attack: 5 }, [], 4000, { badge: "enhanced", id: "unit-titans" })), [60]), film = warFilm(w, own(w).id);
  const at = (n) => film[n].armies.find((one) => one.side === 0).units, last = film.length - 1;
  assert.deepEqual(at(2), [{ id: "unit-titans", name: "Titans", badge: "enhanced", count: 4000, condition: at(2)[0].condition, does: "coming ashore", his: true }]);
  assert.ok(["attacking", "worn"].includes(at(last)[0].does));
  assert.equal(film[2].armies.find((one) => one.side === 1).units, undefined, "a country's own mix is the map's to draw");
  // Beside a country he helps they are a row of their own, and those of one name sent twice are one.
  const war = { id: "w", title: "The War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: START }, begun = play(world({ units: [unit("Titans", {}, [], 4000, { id: "unit-titans" })], wars: [war] }), [2]);
  const help = (from, count) => withWarOrder(from, { do: "send", war: "w", country: "Small", name: "Titans", count }, { date: "2016-01-17", player: ME }).world, two = play(help(help(begun, "1000"), "2000"), [10], "2016-01-17");
  const beside = warFilm(two, "w").at(-1).armies.filter((one) => one.side === 1);
  assert.deepEqual(beside.map((one) => [one.who, one.lead, one.units?.map((mine) => [mine.name, mine.count])]), [["Small", true, undefined], [ME, false, [["Titans", 3000]]]]);
});

test("he lets some go, and never those who are away", () => {
  const w = world({ units: [unit("Titans", {}, [], 4000)] });
  assert.equal(withUnitsGone(w, "Titans", 500).world.hisUnits[0].made[0].count, 3500);
  assert.equal(withUnitsGone(w, "Titans").world.hisUnits, undefined);
  // Not in figures, nobody goes; and none of what he paid for is lost, however many lots it came in.
  assert.match(withUnitsGone(w, "Titans", "a few").problem, /in figures/);
  let lots = world({ fortune: 1e12 });
  for (let n = 0; n < 60; n += 1) lots = withUnitsMade(lots, ME, TITANS, 1000, { date: addGameDays(START, n) }).world;
  assert.deepEqual([readyOf(lots.hisUnits[0]), lots.hisUnits[0].made.length], [60000, 40]);
  const away = withWarOrder(w, { do: "march", country: "Small", name: "Titans", count: "4000" }, { date: START, player: ME }).world;
  assert.match(withWarOrder(away, { do: "lose", name: "Titans" }, { date: START, player: ME }).problem, /away at a war/);
  assert.equal(whoGoes(away, { name: "all" }, START).length, 0);
});

test("what the AI is told keeps to what he agreed", () => {
  const long = { ...TITANS, what: "Volunteers changed in my lab, twice as strong as anyone alive. ".repeat(6), made: [{ count: 4000, ready: "2016-01-01" }] };
  const many = world({ units: [long, { ...long, name: "Echo Legion" }, { ...long, name: "Iron Guard" }, { ...long, name: "Ghosts" }] });
  assert.equal(unitsSaid(world()), "");
  for (const room of [74, 150]) assert.ok(unitsSaid(many, room).length <= room, unitsSaid(many, room));
  // Whole phrases of his, not half of one.
  const two = { hisUnits: [{ name: "Titans", what: "Volunteers changed in my lab. Twice as strong as anyone alive, they heal overnight", made: [{ count: 9, ready: "2016-01-01" }] }, { name: "Echoes", what: "Robots built from the plans I stole, silent and patient", made: [{ count: 9, ready: "2016-01-01" }] }] };
  assert.equal(unitsSaid(two, 150), "Fighters of his own making. Echoes: Robots built from the plans I stole, silent and patient. Titans: Volunteers changed in my lab.");
  assert.equal(unitsSaid(two, 74), "Fighters of his own making. Echoes: Robots built from the plans I…");
  assert.ok(unitsGrammar(world()).length <= 131 && unitsGrammar(many, START).length <= 400, `${unitsGrammar(many, START).length}`);
  // At peace, with nobody to send and nothing made, not a word of it.
  assert.equal(armyGrammar(world(), { date: START, player: ME }), "");
  assert.equal(warsForAdvisor(world(), { date: START, player: ME, home: "Far" }), "");
  const when = { from: START, to: "2016-02-15", home: "Far" }, marks = hisRecordsBlock([{ status: "planned", kind: "action" }]).match(/ army \| do: make[^;]*;/)[0].length;
  for (const orders of [true, false]) { const more = skipWarsBlock(many, many, { ...when, orders }).split("\n").find((line) => line.startsWith("Fighters")).length + (orders ? marks : 0); assert.ok(more <= 150, `${more}`); }
});

test("a line's design is read by its exact names", () => {
  assert.deepEqual(designOf({ name: "X", good: "attack 9, toughness: 4, bravery 5", can: "Heal, sing", type: "Clone" }).good, { ...UNIT_KINDS.clone.good, attack: 9, tough: 4 });
  assert.equal(normalizeUnits([designOf({ name: "X", good: "attack 9" })])[0].good.attack, 5);
  assert.deepEqual(designOf({ can: "Heal, sing" }).can, ["heal"]);
});
