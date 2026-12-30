/*! Open Historia — his ships and fleets, against the figures they rest on © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { spaceHolds } from "./credits.js";
import { addGameDays, diffGameDays } from "../../gameDates.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { AGE_ENGINE_KEYS, daysAcross, ENGINE_KEYS, LIGHT_YEAR_KM } from "../orbits.js";
import { spaceTechNamed } from "../places.js";
import { monthOn, settleSpace } from "../program.js";
import { fleetPart, fleetAt, fleetNamed, fleetsOf, fleetsOver, ORDERS, priceOfShip, priceOfShips, SHIP_KEYS, SHIPS, shipsAt, tradePlaces, withFleet, withJoined, withOrder, withShips, yardDone, yardsOf } from "./fleets.js";
import { PEOPLE_DIALS } from "./dials.js";
import { ageOf, withAge } from "./record.js";
import { roadOn } from "./roads.js";

const HIM = "Zed Smith", DAY = "2030-01-01", END = "2031-01-01", when = { date: DAY, round: 3 };
const SHIPS_TECH = ["Rocketry", "Reusable Rockets", "Orbital Dock", "Builder Ships", "Cruisers", "Ark Ships", "The Flagship", "Lift Engine", "Nuclear Engine", "Fusion Engine"];
// (The nine of today are found in his Science, the rest in the space tree.)
const techs = (found) => [...SHIPS_TECH.map((name) => [name, "2020-01-01"]), ...found.map((one) => (Array.isArray(one) ? one : [one, "2020-01-01"]))].map(([name, date]) => ({ name, date }));
// (He has said that a fleet nobody leads stays so: names.test.js has what is asked otherwise.)
const world = (found = [], age = {}, money = 9e10) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: techs(found).filter(({ name }) => spaceTechNamed(name)) },
  hisSpace: { on: DAY, age: { credits: money / 1000, always: { leader: { answer: "no", on: DAY } }, tree: { found: techs(found).filter(({ name }) => !spaceTechNamed(name)).map(({ name, date }) => ({ name, on: date })) }, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6 }], ...age } },
});
const fleet = (ships, more = {}) => ({ fleets: [{ id: "fleet-1", name: "Red Sails", colour: "red", ships, at: "earth", ...more }] });
const json = (value) => JSON.parse(JSON.stringify(value));
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const run = (from, cuts, start = DAY, end = END) => { let at = start, next = from, turn = 0; const sums = { in: 0, out: 0 }; while (at < end) { const day = addGameDays(at, Math.min(cuts[turn % cuts.length], diffGameDays(at, end))), done = settleSpace(next, HIM, at, day); next = json(done.world); sums.in += Math.round(done.credits.in * 100); sums.out += Math.round(done.credits.out * 100); at = day; turn += 1; } return { world: next, sums, one: fleetNamed(next, "fleet-1") }; };
const same = (start, end = END) => { const once = run(start, [9999], DAY, end), daily = run(start, [diffGameDays(DAY, end) > 800 ? 7 : 1], DAY, end), odd = run(start, [3, 30, 1, 77, 12], DAY, end); for (const other of [daily, odd]) { assert.deepEqual(other.world.hisSpace, once.world.hisSpace); assert.deepEqual(other.sums, once.sums); } return once; };

test("an Ark that is there and back within days waits for a month's people, and brings as many", () => {
  const start = ok(withOrder(world(["Torch Engine", "Warp One"], fleet({ ark: 10 })), HIM, "fleet-1", { do: "carry", from: "earth", to: "colony-1" }, when)), done = same(start), one = fleetNamed(done.world, "fleet-1");
  // Once a month from its second trip on, and never with more or fewer aboard for it.
  assert.ok(one.trips >= 11 && one.trips <= 14, one.trips); assert.ok(Math.abs(one.brought / (10 * 1000 + PEOPLE_DIALS.earth * 11) - 1) < 0.05, one.brought); assert.ok(one.leg.left.endsWith("-01") || one.leg.to === "earth");
  // Where the road is long it goes as soon as it can.
  const slow = ageOf(run(ok(withOrder(world([], fleet({ ark: 1 })), HIM, "fleet-1", { do: "carry", from: "earth", to: "colony-1" }, when)), [9999], DAY, "2036-01-01").world).fleets[0]; assert.ok(slow.trips > 1);
});

test("the engines are as fast as the plan's sums, and today's four are as they were", () => {
  assert.deepEqual(ENGINE_KEYS, ["rocket", "ion", "nuclear", "fusion"]); assert.deepEqual(AGE_ENGINE_KEYS, ["torch", "antimatter", "warp1", "warp2", "warp3"]);
  const years = (engine, ly) => daysAcross(engine, ly * LIGHT_YEAR_KM) / 365.25, near = (value, wanted) => assert.ok(Math.abs(value / wanted - 1) < 0.06, `${value}, not ${wanted}`);
  near(years("torch", 4.24), 42.5); near(years("antimatter", 4.24), 9.4); near(years("antimatter", 40.7), 82); near(years("warp1", 40.7), 4.07); near(years("warp2", 26000), 260); near(years("warp3", 26000), 26); near(daysAcross("warp3", 40.7 * LIGHT_YEAR_KM), 14.9);
  const to = (found, place = "mars") => roadOn(world(found), "earth", place, DAY);
  assert.ok(diffGameDays(DAY, to(["Torch Engine"]).arrives) <= 5); assert.ok(diffGameDays(DAY, to(["Torch Engine"], "pluto").arrives) <= 20); assert.equal(to(["Torch Engine", "Warp One"]).engine, "torch", "warp is for between the stars"); assert.equal(to(["Warp One"]).engine, "fusion"); assert.equal(to(["Fusion Engine", "Antimatter Engine", "Warp Two"]).engine, "antimatter"); assert.equal(roadOn(world(["Warp One"]), "earth", "p:alpha-centauri:1", DAY).engine, "warp1"); assert.equal(to([]).engine, "fusion");
  assert.equal(roadOn({}, "earth", "mars", DAY).engine, "rocket"); assert.equal(roadOn(world(), "earth", "p:alpha-centauri:1", DAY), null);
  // From the Moon it is as from here.
  assert.ok(roadOn({}, "moon", "mars", DAY).arrives > DAY); assert.equal(diffGameDays(DAY, roadOn({}, "earth", "moon", DAY).arrives), 3);
});

test("a freighter to Mars makes some 4 trips a year with Fusion and 28 with a Torch, and is paid by the trip", () => {
  const trade = (found) => same(ok(withOrder(world(found, fleet({ freighter: 2 })), HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when)), CYCLE), CYCLE = "2034-04-15"; // (two of Mars's rounds of the Earth: near and far alike)
  const a_year = (done) => (done.one.trips * 365.25) / diffGameDays(DAY, CYCLE);
  const fusion = trade([]), torch = trade(["Torch Engine"]), warp = trade(["Torch Engine", "Warp One"]);
  assert.ok(Math.abs(a_year(fusion) - 4.2) < 0.7, `${a_year(fusion)}`); assert.ok(Math.abs(a_year(torch) - 28) < 4, `${a_year(torch)}`); assert.ok(Math.abs(a_year(warp) - a_year(torch)) < 3, "by Torch all the same");
  // £12m a Freighter a trip, to within the trip that is under way.
  for (const { sums, one } of [fusion, torch, warp]) assert.ok(Math.abs(sums.in / 100 / 2.4e7 - one.trips) <= 1.01, `${sums.in / 2.4e9} for ${one.trips}`);
  // Their crews, and their fuel from the Earth: a quarter of a load a month.
  const months = (12 * diffGameDays(DAY, CYCLE)) / 365, crews = SHIPS.freighter.keep * 2 * months, fuel = fusion.sums.out / 100 - crews; assert.ok(fuel > 0.18e6 * months && fuel < 0.28e6 * months, `${fuel / months}`);
  assert.deepEqual(ageOf(torch.world).told.map(({ says }) => says), ["Red Sails came back with its first load"]);
});

test("a fleet left alone for ten years does its round, on the slow road too", () => {
  const start = world([], fleet({ freighter: 1, ark: 1 })); start.science.discoveries = start.science.discoveries.filter(({ name }) => !["Nuclear Engine", "Fusion Engine"].includes(name));
  const done = same(ok(withOrder(start, HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when)), "2040-01-01");
  assert.equal(done.one.trips, 2, "a rocket waits for the planets at both ends"); assert.equal(done.one.order.do, "trade");
});

test("Arks bring settlers, who wait at their colony to be taken in; from the Earth come as many as ask to, and from a colony of his some of those who live there", () => {
  const carry = (found) => same(ok(withOrder(world(found, fleet({ ark: 10 })), HIM, "fleet-1", { do: "carry", from: "earth", to: "colony-1" }, when))), brought = (done) => ageOf(done.world).colonies[0].coming.reduce((sum, one) => sum + one.people, 0);
  const fusion = carry([]), torch = carry(["Torch Engine"]);
  // Ten thousand each time with Fusion. A Torch is quicker than people ask to go: a year's worth, those of the year before, and no more.
  const year = PEOPLE_DIALS.earth * 12; assert.ok(brought(fusion) >= 1.5e4 && brought(fusion) <= 5e4, `${brought(fusion)}`); assert.ok(brought(torch) >= year * 0.9 && brought(torch) <= 2 * year, `${brought(torch)}`); assert.equal(torch.one.brought, brought(torch));
  assert.ok(brought(carry(["Torch Engine", "Great Arks"])) >= brought(torch));
  // A quarter of the town goes, once, and it is that many fewer.
  const town = withAge(world(["Warp One"], fleet({ ark: 10 }, { at: "moon" })), (age) => ({ colonies: [{ ...age.colonies[0], people: 100 }, { id: "colony-2", name: "Luna", place: "moon", people: 8000 }] })), gone = ok(withOrder(town, HIM, "fleet-1", { do: "carry", from: "colony-2", to: "colony-1" }, when)), people = (now, n) => ageOf(now).colonies[n].people;
  assert.equal(people(gone, 1), 8000 * (1 - PEOPLE_DIALS.aboard / 100)); same(gone);
});

test("the yard: paid for as he presses, one after another, a new fleet of them, and in line behind what is being built", () => {
  const start = world(); let now = ok(withShips(start, HIM, { what: "freighter", many: 3 }, when));
  assert.equal(spaceHolds(start, HIM) - spaceHolds(now, HIM), priceOfShips(start, "freighter", 3, "earth", DAY)); assert.ok(priceOfShips(start, "freighter", 3, "earth", DAY) > 3 * priceOfShip(start, "freighter", DAY)); assert.equal(priceOfShip({ ...start, science: null }, "freighter", DAY), 1.2e8);
  now = ok(withShips(now, HIM, { what: "scout", many: 2 }, when));
  assert.deepEqual(ageOf(now).yards.map(({ on }) => on), ["2030-01-21", undefined]); assert.deepEqual([yardDone(now, "yard-1", DAY), yardDone(now, "yard-2", DAY)], ["2030-03-02", "2030-03-22"]);
  const done = same(now); assert.deepEqual(ageOf(done.world).yards, []); assert.deepEqual(fleetsOf(done.world).map(({ name, ships, at }) => [name, ships, at]), [["First Fleet", { freighter: 3 }, "earth"], ["Second Fleet", { scout: 2 }, "earth"]]);
  assert.equal(fleetsOf(settleSpace(now, HIM, DAY, "2030-01-25").world)[0].ships.freighter, 1);
  assert.deepEqual(ageOf(done.world).told.map(({ on }) => on), ["2030-03-02", "2030-03-22"]);
  // Ten in the time of one.
  const quick = same(ok(withShips(world(["World Factories"]), HIM, { what: "cruiser", many: 25 }, when))); assert.equal(ageOf(quick.world).told[0].on, addGameDays(DAY, 120));
  // What he has yet to find, can't pay, or can have only one of.
  assert.match(withShips(withAge(start, () => ({ tree: null })), HIM, { what: "scout" }, when).problem, /Orbital Dock/); assert.match(withShips(world([], {}, 1e6), HIM, { what: "scout" }, when).problem, /costs [\d,]+ cr/);
  const own = ok(withShips(start, HIM, { what: "flagship" }, when)); assert.match(withShips(own, HIM, { what: "flagship" }, when).problem, /only one/); assert.match(withShips(same(own).world, HIM, { what: "flagship" }, when).problem, /only one/);
  assert.ok(Math.abs(priceOfShip(world(["Moon Mines"]), "cruiser", DAY) / priceOfShip(world(), "cruiser", DAY) - 2 / 3) < 0.02);
});

test("a colony with a Shipyard builds as well, beside the dock", () => {
  const yard = withAge(world(), (age) => ({ colonies: age.colonies.map((one) => ({ ...one, plots: [{ at: 0, what: "shipyard", since: DAY, on: DAY }] })) }));
  assert.deepEqual(yardsOf(yard, DAY).map(({ at }) => at), ["earth", "colony-1"]); assert.deepEqual(yardsOf(world(), DAY).map(({ at }) => at), ["earth"]);
  assert.equal(fleetsOf(same(ok(withShips(yard, HIM, { what: "scout", at: "colony-1" }, when))).world)[0].at, "mars"); assert.ok(withShips(world(), HIM, { what: "scout", at: "colony-1" }, when).problem);
});

test("ships built for a fleet that is away catch up with it, and none is lost on the way", () => {
  let now = ok(withOrder(world([], fleet({ freighter: 1 })), HIM, "fleet-1", { do: "trade", to: "mars" }, when)); now = ok(withShips(now, HIM, { what: "freighter", many: 4, fleet: "fleet-1" }, when));
  assert.deepEqual(same(now).one.ships, { freighter: 5 }); assert.equal(fleetsOf(run(now, [9999]).world).length, 1);
});

test("an order given on the way: it turns round, or goes on, whichever is sooner, from where it is", () => {
  const out = ok(withOrder(world([], fleet({ freighter: 1, ark: 1 })), HIM, "fleet-1", { do: "carry", to: "mars" }, when)), { leg } = fleetNamed(out, "fleet-1"), early = addGameDays(DAY, 10);
  const mid = json(settleSpace(out, HIM, DAY, early).world), at = fleetAt(mid, "fleet-1", early), days = diffGameDays(DAY, leg.due);
  assert.deepEqual([at.state, at.from, at.to], ["flying", "earth", "mars"]); assert.ok(Math.abs(at.part - 10 / days) < 0.001);
  const home = ok(withOrder(mid, HIM, "fleet-1", { do: "home" }, { date: early })), back = fleetAt(home, "fleet-1", early);
  assert.deepEqual([back.from, back.to, back.due], ["mars", "earth", addGameDays(early, 10)]); assert.ok(Math.abs(back.part - (1 - at.part)) < 0.001, "it stands where it stood");
  const there = run(home, [1], early, END); assert.deepEqual([there.one.at, there.one.aboard], ["earth", undefined]); assert.deepEqual(run(home, [9999], early, END).world.hisSpace, there.world.hisSpace);
  // Turned twice, it is on its first road again.
  const again = fleetAt(ok(withOrder(home, HIM, "fleet-1", { do: "go", to: "mars" }, { date: early })), "fleet-1", early); assert.ok(Math.abs(diffGameDays(again.due, leg.due)) <= 1); assert.equal(again.to, "mars");
  // Told to trade while on the way there, it goes on, and people aboard land with the next order that takes them.
  const trade = run(ok(withOrder(mid, HIM, "fleet-1", { do: "trade", to: "mars" }, { date: early })), [9999], early, END); assert.ok(trade.one.trips >= 2);
  // Nothing to do: it stays.
  const free = ok(withOrder(out, HIM, "fleet-1", {}, when)); assert.equal(run(free, [9999]).one.order, null);
});

test("a skip that ends on the way and goes on is the same as one that doesn't; Undo of an order puts ships and money back", () => {
  const start = json(world([], fleet({ freighter: 3 }))), ordered = ok(withOrder(start, HIM, "fleet-1", { do: "trade", to: "mars" }, when));
  const kept = withRecordChange(start, ordered, { id: "o1", source: "player", date: DAY, player: HIM }); assert.match(kept.recordChanges[0].notes.join(), /Red Sails: trading between the Earth and Mars/);
  // (And nothing is said of one it had nothing to do with.)
  const both = withAge(start, (age) => ({ fleets: [...age.fleets, { id: "fleet-2", name: "Eyes", ships: { scout: 1 }, at: "mars" }] })); assert.deepEqual(withRecordChange(both, ok(withOrder(both, HIM, "fleet-1", { do: "trade", to: "mars" }, when)), { id: "o2", source: "player", date: DAY, player: HIM }).recordChanges[0].notes, ["Red Sails: trading between the Earth and Mars"]);
  assert.deepEqual(ageOf(undoRecordChange(kept, "o1").world), ageOf(start));
  const bought = withRecordChange(start, ok(withShips(start, HIM, { what: "cruiser", many: 2 }, when)), { id: "b1", source: "player", date: DAY, player: HIM }), undone = undoRecordChange(bought, "b1").world;
  assert.match(bought.recordChanges[0].notes.join(), /Being built: 2 Cruisers/); assert.deepEqual(ageOf(undone).yards, []); assert.equal(spaceHolds(undone, HIM), spaceHolds(start, HIM));
  same(ordered, addGameDays(DAY, 47));
});

test("an engine found on the way: every ship has it, one on the slow road is fetched on, and no year is lost whichever way it is cut", () => {
  const start = world([["Torch Engine", "2030-03-01"]], fleet({ scout: 1 })); start.science.discoveries = start.science.discoveries.filter(({ name }) => !["Nuclear Engine", "Fusion Engine"].includes(name));
  const out = ok(withOrder(start, HIM, "fleet-1", { do: "go", to: "jupiter" }, { date: DAY })), first = fleetNamed(out, "fleet-1").leg, done = same(out);
  assert.equal(done.one.at, "jupiter"); assert.ok(first.due > "2031-06-01"); assert.ok(ageOf(done.world).told.at(-1).on < "2030-03-20");
  // And one that was years on its way already keeps the road it has behind it.
  const far = world([["Torch Engine", "2030-03-01"]], fleet({ scout: 1 }, { knew: "fusion", order: { do: "go", to: "pluto" }, leg: { from: "earth", to: "pluto", left: "2029-10-01", due: "2030-08-01", engine: "fusion" } }));
  const before = fleetAt(settleSpace(far, HIM, DAY, "2030-02-28").world, "fleet-1", "2030-02-28").part, after = fleetAt(settleSpace(far, HIM, DAY, "2030-03-01").world, "fleet-1", "2030-03-01");
  assert.equal(after.engine, "torch"); assert.ok(after.part >= before && after.part < before + 0.02); assert.match(ageOf(same(far).world).told[0].says, /Red Sails was fetched on by a faster ship, and is there \d+ days sooner/);
});

test("an engine the space tree finds on a day is the fleets' that same day, however the days are cut", () => {
  const start = world([], { tree: { found: ["Orbital Dock", "Lift Engine"].map((name) => ({ name, on: "2020-01-01" })), going: [{ name: "Torch Engine", since: "2029-01-01", done: 99.6 }] }, ...fleet({ freighter: 2 }) }), done = same(ok(withOrder(start, HIM, "fleet-1", { do: "trade", to: "mars" }, when)));
  const found = ageOf(done.world).tree.found.find(({ name }) => name === "Torch Engine");
  assert.ok(found.on > DAY && found.on < END); assert.equal(done.one.knew, "torch"); assert.ok(done.one.trips > 4);
  assert.equal(fleetNamed(settleSpace(start, HIM, DAY, found.on).world, "fleet-1").knew, "torch"); assert.equal(fleetNamed(settleSpace(start, HIM, DAY, addGameDays(found.on, -1)).world, "fleet-1").knew, "fusion");
});

test("with warp found the rounds of a trade are gone through together, and come to the same as day by day: a port built on the way, and one more engine", () => {
  const colony = { colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: "2025-01-01", people: 2000, plots: [{ at: 0, what: "port", since: "2029-12-01", on: "2030-05-07" }] }] }, traded = ok(withOrder(world(["Torch Engine", "Antimatter Engine", "Warp One", ["Warp Two", "2030-08-11"]], { ...fleet({ freighter: 5 }), ...colony }), HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when));
  const done = same(traded); assert.ok(done.one.trips > 20, done.one.trips); assert.equal(done.one.knew, "warp2+antimatter"); assert.ok(done.one.round > 5, `${done.one.round}`);
  // Once settled it is nothing a skip stops for; an Ark is, as what it brings changes the colony.
  const at = { world: done.world, from: END }, age = ageOf(done.world), next = fleetPart.nextDay(age, END, { ...at, best: "warp2+antimatter", finds: [] }); assert.equal(next, ""); assert.notEqual(fleetPart.nextDay({ ...age, fleets: age.fleets.map((one) => ({ ...one, trips: 1 })) }, END, { ...at, best: "warp2+antimatter", finds: [] }), "");
});

test("a round that already counts on a port still being built is paid as that from the day it leaves, however the skip is cut", () => {
  // (Through a wormhole, where a round is four days: whichever of them the port opens on.)
  for (let n = 0; n < 4; n += 1) {
    const on = addGameDays(DAY, 395 + n), last = addGameDays(on, -1), start = ok(withOrder(world(["Antimatter Engine", "First Wormhole"], { ...fleet({ freighter: 5 }), colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: "2025-01-01", people: 2000, plots: [{ at: 0, what: "port", since: "2029-12-01", on }] }] }), HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when));
    const whole = settleSpace(start, HIM, DAY, last).world; let day = addGameDays(on, -6), cut = settleSpace(start, HIM, DAY, day).world;
    for (; day < last; day = addGameDays(day, 1)) cut = settleSpace(cut, HIM, day, addGameDays(day, 1)).world;
    assert.equal(spaceHolds(whole, HIM), spaceHolds(cut, HIM), on);
  }
});

test("ships finished for a fleet that has settled into its trade join it the same day, however the skip is cut", () => {
  const found = ["Torch Engine", "Antimatter Engine", "Warp One", "Orbital Dock"], colony = { colonies: [{ id: "colony-1", name: "Ares", place: "mars", since: "2025-01-01", people: 2000 }], yards: [{ id: "yard-1", what: "freighter", count: 2, at: "earth", fleet: "fleet-1", on: "2030-07-09" }] };
  const done = same(ok(withOrder(world(found, { ...fleet({ freighter: 3 }), ...colony }), HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when))); assert.equal(done.one.ships.freighter, 5); assert.ok(done.one.trips > 5);
});

test("over the countries: at once from the ground, or when it is home, and it counts for more as he finds more", () => {
  const now = ok(withOrder(world([], fleet({ cruiser: 4 })), HIM, "fleet-1", { do: "stand", to: "France" }, when));
  assert.deepEqual(fleetsOver(now, "france", DAY), [{ id: "fleet-1", name: "Red Sails", do: "stand", cruisers: 4, landed: 0, soldiers: 2000 }]); assert.deepEqual(fleetsOver(now, "Spain", DAY), []);
  assert.equal(fleetsOver(ok(withOrder(world(["Shields", "Star Lances"], fleet({ cruiser: 1 })), HIM, "fleet-1", { do: "fight", to: "France", war: true }, when)), "France", DAY)[0].soldiers, 10000);
  const away = ok(withOrder(world([], fleet({ cruiser: 4 }, { at: "mars" })), HIM, "fleet-1", { do: "guard", to: "France" }, when)); assert.deepEqual(fleetsOver(away, "France", DAY), []);
  const there = same(away); assert.equal(fleetsOver(there.world, "France", END).length, 1); assert.equal(ageOf(there.world).told[0].says, "Red Sails is over France");
});

test("Builders stand where they were told to make it green", () => {
  const done = same(ok(withOrder(world([], fleet({ builder: 6 })), HIM, "fleet-1", { do: "green", to: "mars" }, when))); assert.equal(shipsAt(done.world, "mars", "builder", END, { green: true }), 6); assert.equal(shipsAt(done.world, "earth", "builder", END), 0);
});

test("one fleet made into two and two into one, in port and on the way, with every ship still there", () => {
  const start = ok(withOrder(world([], fleet({ freighter: 5, scout: 2 })), HIM, "fleet-1", { do: "trade", to: "mars" }, when)), mid = settleSpace(start, HIM, DAY, "2030-01-10").world, now = { date: "2030-01-10" };
  const two = withFleet(mid, HIM, { from: "fleet-1", ships: { scout: 9 }, name: "Eyes", colour: "blue" }, now), eyes = fleetNamed(ok(two), two.id);
  assert.deepEqual([eyes.name, eyes.colour, eyes.ships, eyes.order], ["Eyes", "blue", { scout: 2 }, null]); assert.deepEqual(fleetNamed(two.world, "fleet-1").ships, { freighter: 5 }); assert.equal(fleetAt(two.world, two.id, now.date).part, fleetAt(two.world, "fleet-1", now.date).part);
  const one = run(ok(withJoined(two.world, HIM, { id: two.id, into: "fleet-1" }, now)), [9999], now.date); assert.deepEqual(one.one.ships, { scout: 2, freighter: 5 }); assert.equal(fleetsOf(one.world).length, 1);
  assert.ok(withFleet(mid, HIM, { from: "fleet-1", ships: { freighter: 5, scout: 2 } }, now).problem); assert.ok(withFleet(mid, HIM, { from: "fleet-1", ships: { ark: 1 } }, now).problem);
});

test("whoever is aboard comes along when two fleets become one, and goes with the last Ark when one becomes two", () => {
  const two = { fleets: [{ id: "fleet-1", name: "Red Sails", colour: "red", ships: { ark: 2 }, at: "earth" }, { id: "fleet-2", name: "Seeders", colour: "blue", ships: { ark: 3, scout: 1 }, at: "earth" }] }, carry = { do: "carry", from: "earth", to: "colony-1" }, now = { date: "2030-01-10" };
  const both = ok(withOrder(ok(withOrder(world([], two), HIM, "fleet-1", carry, when)), HIM, "fleet-2", carry, when)), mid = settleSpace(both, HIM, DAY, now.date).world, all = (at) => fleetsOf(at).reduce((sum, one) => sum + (one.aboard || 0) + (one.joining || []).reduce((sums, each) => sums + (each.aboard || 0), 0), 0), had = all(both);
  assert.deepEqual(fleetsOf(both).map((one) => one.aboard), [2000, 3000]);
  // In port beside each other, and on the way.
  const port = world([], { fleets: two.fleets.map((one, turn) => ({ ...one, at: "mars", aboard: 100 * (turn + 1) })) }); assert.equal(fleetNamed(ok(withJoined(port, HIM, { id: "fleet-2", into: "fleet-1" }, when)), "fleet-1").aboard, 300);
  const one = ok(withJoined(mid, HIM, { id: "fleet-2", into: "fleet-1" }, now)); assert.equal(all(one), had);
  const there = same(withAge(one, () => ({})), END); assert.equal(there.one.ships.ark, 5); assert.ok(ageOf(there.world).colonies[0].people + (ageOf(there.world).colonies[0].coming || []).reduce((sum, each) => sum + each.people, 0) >= 6 + had);
  const apart = withFleet(mid, HIM, { from: "fleet-2", ships: { ark: 3 } }, now), old = fleetNamed(ok(apart), "fleet-2"), made = fleetNamed(apart.world, apart.id);
  assert.deepEqual([old.ships, old.aboard, old.order, made.ships, made.aboard, all(apart.world)], [{ scout: 1 }, undefined, null, { ark: 3 }, 3000, had]);
  const part = withFleet(mid, HIM, { from: "fleet-2", ships: { ark: 1 } }, now); assert.deepEqual([fleetNamed(ok(part), "fleet-2").aboard, fleetNamed(part.world, "fleet-2").order.do, fleetNamed(part.world, part.id).aboard], [3000, "carry", undefined]);
});

test("somebody he knows leads it, or his robots, and never a child", () => {
  const his = { ...world([], fleet({ scout: 1 })), circle: { people: [{ id: "person-1", name: "Mia Reed" }, { id: "person-2", name: "Kit", born: "2016-05-01" }, { id: "person-3", name: "Ada", born: "2019-01-01" }] }, household: { children: [{ id: "child-1", name: "Ada", born: "2019-01-01", mother: "Mia Reed" }] } };
  const lead = (id, date = DAY) => withFleet(his, HIM, { id: "fleet-1", lead: id }, { date });
  assert.equal(fleetNamed(ok(lead("person-1")), "fleet-1").lead, "person-1"); assert.equal(fleetNamed(ok(lead("robots")), "fleet-1").lead, "robots");
  for (const id of ["person-2", "person-3", "person-9"]) assert.ok(lead(id).problem, id); assert.equal(fleetNamed(ok(lead("person-3", "2037-06-01")), "fleet-1").lead, "person-3");
});

test("what an order needs, and what can't be done, is said in words", () => {
  const his = world([], fleet({ scout: 1, freighter: 1, builder: 1 })), no = (order) => withOrder(his, HIM, "fleet-1", order, when).problem;
  for (const order of [{ do: "carry", to: "mars" }, { do: "fight", to: "France" }, { do: "go" }, { do: "go", to: "nowhere" }, { do: "go", to: "p:proxima:1" }, { do: "trade", to: "earth" }, { do: "trade", to: "pluto" }, { do: "green", to: "earth" }]) assert.ok(no(order), JSON.stringify(order));
  assert.deepEqual(tradePlaces(his, DAY), ["earth", "colony-1"]); assert.deepEqual([Object.keys(ORDERS).length, SHIP_KEYS.length], [9, 6]);
  assert.equal(monthOn(his, DAY).length, 1); assert.ok(monthOn(his, DAY)[0].amount < 0);
});

test("everything at once, for a year and however it is cut", () => {
  let now = world([["Torch Engine", "2030-06-03"]], { fleets: [{ id: "fleet-1", name: "Red Sails", ships: { freighter: 9 }, at: "earth" }, { id: "fleet-2", name: "Long Road", ships: { ark: 3 }, at: "mars" }, { id: "fleet-3", name: "Seeders", ships: { builder: 2 }, at: "venus" }, { id: "fleet-4", name: "Eyes", ships: { scout: 2 }, at: "earth" }] });
  now = ok(withOrder(now, HIM, "fleet-1", { do: "trade", to: "colony-1" }, when)); now = ok(withOrder(now, HIM, "fleet-2", { do: "carry", to: "colony-1" }, when)); now = ok(withOrder(now, HIM, "fleet-3", { do: "green", to: "mars" }, when)); now = ok(withOrder(now, HIM, "fleet-4", { do: "go", to: "saturn" }, when));
  now = ok(withShips(now, HIM, { what: "freighter", many: 7, fleet: "fleet-1" }, when)); now = ok(withShips(now, HIM, { what: "cruiser", many: 2 }, when));
  const done = same(now); assert.equal(fleetsOf(done.world).length, 5); assert.deepEqual(done.one.ships, { freighter: 16 });
});

test("the first round of a trade is said, and paid, as long as the rest: with its days in port", () => {
  const start = ok(withOrder(world(["Orbital Dock", "Lift Engine", "Torch Engine"], fleet({ freighter: 4 })), HIM, "fleet-1", { do: "trade", to: "mars" }, when)), first = start.hisSpace.age.fleets[0].round;
  const later = settleSpace(start, HIM, DAY, addGameDays(DAY, first * 3 + 1)).world.hisSpace.age.fleets[0];
  assert.ok(later.trips >= 1); assert.ok(Math.abs(later.round - first) <= 2, `${first} days, then ${later.round}`);
});
