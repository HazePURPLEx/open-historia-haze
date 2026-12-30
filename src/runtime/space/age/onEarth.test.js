/*! Open Historia — what his ships do on Earth, each against the same game without them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/space-age/fleets-on-earth.md has the table of it.) On wars.test.js's small made-up map: Small lies between Big and Friend, he lives in Far.
import assert from "node:assert/strict";
import test from "node:test";
import { fortuneOf } from "../../character.js";
import { runDays } from "../../countryDays.js";
import { sumsOf } from "../../countrySums.js";
import { addGameDays } from "../../gameDates.js";
import { gripOf, gripsWorth } from "../../grip.js";
import { grown } from "../../growing.js";
import { marchOdds } from "../../hisPart.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { withStand } from "../../races.js";
import { withThreatDone } from "../../standoff.js";
import { behindHim, behindText } from "../../takeover.js";
import { techAtWork } from "../../techAtWork.js";
import { normalizeWarRecords } from "../../warRecord.js";
import { normalizeForces } from "../../warForces.js";
import { landOf } from "../../warLand.js";
import { fromAbove, leadsOf, strengthOf, takenByHim } from "../../wars.js";
import { ownSaid, skipWarsBlock, warCards } from "../../warsTold.js";
import { withYourStatsBegun, yourStatRows } from "../../yourStats.js";
import { monthOn, settleSpace } from "../program.js";
import { againstHim, fleetsOver, helpCarried, inGarrisons, needsFromSpace } from "./aloft.js";
import { priceOfShip, withOrder } from "./fleets.js";
import { dealsOf, spaceNeeds, withAnswer, withGiven } from "./programmes.js";
import { ageOf } from "./record.js";
import { moreMonth, priceOfStation, withSale, withSaleTo } from "./sales.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const areas = [];
for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) areas.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
areas.push(square("far", 40, 0, "Far"));
const land = landOf({ features: areas }, [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true })));
const DAY = "2030-03-01", ME = "Zed Smith", when = { date: DAY, round: 3 };
const army = (size, quality = 50) => ({ size, quality, reach: 10, condition: 100, called: 0 });
const actor = (name) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: `${name}'s leader`, approval: 50, stability: 60 }, leader: { name: `${name}'s leader` } });
const TECHS = ["Orbital Dock", "Cruisers", "Lift Engine", "Sun Power", "Asteroid Mines", "Fusion Engine"];
const NAMES = /Red Sails|Freighter|Cruiser|fleet|Sun|asteroid|orbit|space|ships/i;
const world = ({ ships = null, found = [], age = {}, ...more } = {}) => ({
  person: { name: ME, home: "Far", stats: yourStatRows(), values: {} }, regionOwnershipOverrides: Object.fromEntries(areas.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name)])) },
  forces: { Big: army(100), Small: army(40), Friend: army(300, 70), Far: army(500, 80) }, character: { builds: [], identities: [], businesses: [] }, ventures: { ventures: [] }, circle: { people: [] }, wars: [],
  ...(ships || age.sells ? { hisSpace: { on: DAY, age: { tree: { found: [...TECHS, ...found].map((name) => ({ name, on: "2029-01-01" })) }, ...(ships ? { fleets: [{ id: "fleet-1", name: "Red Sails", ships, at: "earth" }] } : {}), ...age } } } : {}), ...more,
});
const WAR = { id: "w", title: "The Border War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: DAY, lastUpdatedDate: DAY, zones: [] };
const ok = (done) => { assert.equal(done.problem, undefined, done.problem); return done.world; };
const told = (w, order) => ok(withOrder(w, ME, "fleet-1", order, when));
// A skip as the game does it: the days of the countries from how it began, then his space.
const skip = (from, at, days) => { const to = addGameDays(at, days), up = settleSpace(from, ME, at, to).world, next = runDays(up, { from: at, to, land, given: {}, at: from }).world; return JSON.parse(JSON.stringify({ ...next, wars: normalizeWarRecords(next.wars), forces: normalizeForces(next.forces) })); };
const play = (from, cuts) => cuts.reduce(({ now, at }, days) => ({ now: skip(now, at, days), at: addGameDays(at, days) }), { now: from, at: DAY }).now;
const held = (w, by) => Object.values(w.regionOwnershipOverrides).filter((who) => who === by).length;
const same = (start, days) => { const once = play(start, [days]), odd = play(start, [1, 6, 30, 3, 20, 200, 400].reduce((cuts, n) => { const left = days - cuts.reduce((sum, one) => sum + one, 0); return left > 0 ? [...cuts, Math.min(n, left)] : cuts; }, [])); for (const key of ["wars", "forces", "regionOwnershipOverrides", "countrySums", "hisSpace"]) assert.deepEqual(odd[key], once[key], key); return once; };

test("in a war: Cruisers told to fight a country count for whoever it is at war with, and those that guard one hold it", () => {
  const plain = world({ wars: [WAR] }), first = skip(plain, DAY, 1), without = strengthOf(first, land, first.wars[0], addGameDays(DAY, 1));
  const of = (ships, order, found) => { const w = told(world({ ships, found, wars: [WAR] }), order), one = skip(w, DAY, 1); return { now: one, all: strengthOf({ ...first, hisSpace: one.hisSpace }, land, first.wars[0], addGameDays(DAY, 1)) }; };
  const fights = of({ cruiser: 40 }, { do: "fight", to: "Big" }), guards = of({ cruiser: 40 }, { do: "guard", to: "Small" });
  assert.equal(Math.round((fights.all[1].go - without[1].go) * 1000), 20000); assert.equal(Math.round((fights.all[1].stay - without[1].stay) * 1000), 20000); assert.equal(fights.all[0].go, without[0].go);
  assert.equal(Math.round((guards.all[1].stay - without[1].stay) * 1000), 20000); assert.equal(guards.all[1].go, without[1].go);
  // What he finds makes each worth more, and Star Metal a quarter on top.
  assert.equal(Math.round((of({ cruiser: 10 }, { do: "fight", to: "Big" }, ["Shields"]).all[1].go - without[1].go) * 1000), 20000); assert.equal(Math.round((of({ cruiser: 10 }, { do: "fight", to: "Big" }, ["Shields", "Star Lances", "Star Metal"]).all[1].go - without[1].go) * 1000), 125000);
  // One that stands over it for a demand is in no war; and none of them is ever written into the war's record.
  assert.deepEqual(of({ cruiser: 40 }, { do: "stand", to: "Big" }).all, without); assert.deepEqual(fights.now.wars[0].fight.help, []);
});

test("a fleet too weak for its war digs in, says so, and attacks again once it is strong enough", () => {
  const more = (w, cruiser) => ({ ...w, hisSpace: { ...w.hisSpace, age: { ...w.hisSpace.age, fleets: w.hisSpace.age.fleets.map((one) => ({ ...one, ships: { cruiser } })) } } }), aim = (w) => w.wars[0].fight.aims[0].do;
  const quiet = play(told(world({ ships: { cruiser: 2 } }), { do: "fight", to: "Big", war: true }), [270]), then = addGameDays(DAY, 270), last = (w) => skip(w, then, 60);
  assert.equal(aim(quiet), "hold"); assert.equal(held(quiet, "Big"), 15); assert.match(warCards(quiet)[0].how, /has taken no ground: Big is too strong for it/);
  // As weak as before it stays where it is; with more ships it goes on, with no other word from him.
  assert.equal(aim(last(quiet)), "hold"); assert.equal(held(last(more(quiet, 800)), "Big") < 15, true);
  // In a save from before that was kept, it takes a new order; and one he told to hold holds.
  const { dug: _dug, ...old } = quiet.wars[0].fight.aims[0], with_ = (w, first) => ({ ...w, wars: [{ ...w.wars[0], fight: { ...w.wars[0].fight, aims: [first, w.wars[0].fight.aims[1]] } }] }), before = with_(more(quiet, 800), old);
  assert.equal(aim(last(before)), "hold"); assert.equal(aim(last(ok(withOrder(before, ME, "fleet-1", { do: "fight", to: "Big" }, { date: then, round: 9 })))), "attack");
});

test("in a war of his own, a fleet that guards a country which comes in against him counts for nobody", () => {
  const own = { ...WAR, id: "o", title: "His army in Big", own: true, sideA: [`${ME}'s army`], sideB: ["Big", "Small"] }, there = told(world({ ships: { cruiser: 40 }, wars: [own] }), { do: "guard", to: "Small" });
  assert.equal(fleetsOver(there, "Small", DAY).length, 1); assert.deepEqual(fromAbove(there, own, DAY), []); assert.equal(againstHim(there, "Small"), true);
  // The Wars page says who fights for his army, where only a fleet does (it said that nobody did).
  const says = (w) => ownSaid(w, { size: 0 }, "Big", DAY);
  assert.equal(says(told(world({ ships: { cruiser: 40 }, wars: [own] }), { do: "fight", to: "Big" })), "Yours. Red Sails fights for it, worth about 20,000 soldiers."); assert.equal(says(there), "Yours. Nobody is fighting for it now.");
  // Told to fight it, they count for him; and in a war that isn't his they guard it as ever.
  assert.deepEqual(fromAbove(told(there, { do: "fight", to: "Small" }), own, DAY).map((one) => one.side), [0]);
  const theirs = told(world({ ships: { cruiser: 40 }, wars: [WAR] }), { do: "guard", to: "Small" }); assert.deepEqual(fromAbove(theirs, WAR, DAY).map((one) => one.side), [1]); assert.equal(againstHim(theirs, "Small"), false);
});

test("the same war, with and without: Small keeps its land, however the time is cut, and nothing of his is worn", () => {
  const alone = play(world({ wars: [WAR] }), [240]), helped = same(told(world({ ships: { cruiser: 200 }, wars: [WAR] }), { do: "guard", to: "Small" }), 240);
  assert.ok(held(alone, "Small") < 5, `${held(alone, "Small")}`); assert.equal(held(helped, "Small"), 9);
  assert.equal(ageOf(helped).fleets[0].ships.cruiser, 200);
  // One still on its way counts from the day it is there, in one skip as in many.
  const late = told(world({ ships: { cruiser: 200 }, wars: [WAR], age: { fleets: [{ id: "fleet-1", name: "Red Sails", ships: { cruiser: 200 }, at: "mars" }] } }), { do: "guard", to: "Small" }), due = ageOf(late).fleets[0].leg.due;
  assert.ok(due > addGameDays(DAY, 20)); assert.deepEqual(fromAbove(late, WAR, DAY), []); const end = same(late, 240); assert.ok(held(end, "Small") <= 9 && held(end, "Small") > held(alone, "Small"));
});

test("a war is begun only by his word that it is one, and an Undo before the skip keeps the peace", () => {
  const start = world({ ships: { cruiser: 400 } }), asked = withOrder(start, ME, "fleet-1", { do: "fight", to: "Small" }, when);
  assert.equal(asked.begins, true); assert.equal(asked.world, start); assert.match(asked.problem, /at peace/);
  // A war the story tells is none the game fights: to fight a country that is only in one is to begin its own, and that is what happens.
  const story = { ...WAR, id: "s", title: "The Rising", sideA: ["Small"], sideB: ["Rebels"], zones: [{ name: "the hills" }] }, risen = world({ ships: { cruiser: 400 }, wars: [story] }); assert.equal(withOrder(risen, ME, "fleet-1", { do: "fight", to: "Small" }, when).begins, true); assert.ok(takenByHim(play(told(risen, { do: "fight", to: "Small", war: true }), [300]), "Small"));
  const said = told(start, { do: "fight", to: "Small", war: true }), kept = withRecordChange(start, said, { source: "You (Space)", date: DAY, round: 3, player: ME });
  assert.deepEqual(play(undoRecordChange(kept, kept.recordChanges.at(-1).id).world, [60]).wars, []);
  const after = same(said, 300), war = after.wars.find((one) => one.own);
  assert.deepEqual([leadsOf(war)[1], war.startedDate, war.status], ["Small", DAY, "ended"]);
  // (In a game that keeps his name nowhere else, it is still called after him.)
  assert.equal(play(told({ ...start, person: { ...start.person, name: "" } }, { do: "fight", to: "Small", war: true }), [2]).wars[0].title, "Zed Smith's army in Small"); assert.ok(takenByHim(after, "Small")); assert.equal(after.wars.length, 1, "once, and not again when it is over");
  // Told to fight one that was at war and is not any more: nobody's peace is broken.
  const over = told(world({ ships: { cruiser: 400 }, wars: [WAR] }), { do: "fight", to: "Small" }); assert.equal(play({ ...over, wars: [] }, [30]).wars.length, 0);
  // Called home, it is over once nothing is held.
  const first = play(said, [1]), home = ok(withOrder(first, ME, "fleet-1", { do: "home" }, { date: addGameDays(DAY, 1) })); assert.equal(skip(home, addGameDays(DAY, 1), 2).wars[0].status, "ended");
  assert.ok(marchOdds(said, "Small").yours - marchOdds(start, "Small").yours === 200000);
});

test("what a country has of the space tree counts behind a demand and in his standing there, and the AI is never told of it", () => {
  const start = world({ ships: { scout: 1 } }), given = withGiven(start, "Small", "Lift Engine", when).world, rides = withAnswer({ ...start, hisSpace: { ...start.hisSpace, age: { ...start.hisSpace.age, countries: { asks: [{ id: "ask:1:ride:Small", country: "Small", kind: "ride", on: DAY }] } } } }, "ask:1:ride:Small", "give", when).world;
  const said = (w) => behindText(behindHim(w, "Small", { date: DAY, player: ME })), got = (w) => behindHim(w, "Small", { date: DAY, player: ME }).sum;
  for (const w of [given, rides]) {
    assert.ok(got(w) > got(start)); assert.equal(said(w), said(start));
    const hold = gripOf(w, "Small", { date: DAY, player: ME }).rows.find((row) => row.key === "hold"); assert.equal(hold.above.length, 1); assert.deepEqual(hold.why, []); assert.ok(hold.got > 0);
  }
});

test("over a demand: it counts as his guns do, and a country that laughed at him gives in", () => {
  const guns = (w) => behindHim(w, "Small", { date: DAY, player: ME }).rows.find((row) => row.key === "guns");
  const start = world(), fleet = told(world({ ships: { cruiser: 100 } }), { do: "stand", to: "Small" });
  assert.equal(guns(start).got, 0); assert.equal(guns(fleet).got, 40); assert.deepEqual(guns(fleet).above, ["Red Sails"]);
  const shaky = (w) => ({ ...w, politicalActors: { ...w.politicalActors, byPolity: { ...w.politicalActors.byPolity, Small: { ...actor("Small"), government: { ...actor("Small").government, stability: 40 } } } } }), how = (w, threat = "") => behindHim(w, "Small", { date: DAY, player: ME, threat }).how;
  assert.deepEqual([how(start), how(fleet), how(fleet, "army"), how(shaky(start), "army"), how(shaky(fleet), "army")], ["laughs", "fights", "stalls", "laughs", "gives"]);
  // The AI is told what it was told before, and never of a fleet.
  assert.equal(behindText(behindHim(fleet, "Small", { date: DAY, player: ME })), behindText(behindHim(start, "Small", { date: DAY, player: ME })));
  // His threat carried out, with nobody but the fleet: it goes in.
  const threat = withStand(fleet, { for: "rule", country: "Small", threat: "army" }, { date: DAY, player: ME, beats: [] }).world, done = withThreatDone(threat, "Small", { date: DAY }); assert.equal(done.problem, undefined); assert.equal(ageOf(done.world).fleets[0].order.do, "fight"); assert.ok(play(done.world, [3]).wars.some((war) => war.own));
});

test("help carried: the country is better off while the ships are there, and knows who sent it", () => {
  const plain = world({ ships: { freighter: 10 } }), sent = told(plain, { do: "help", to: "Small" });
  assert.match(withOrder({ ...plain, hisSpace: { on: DAY, age: { ...plain.hisSpace.age, tree: { found: [] } } } }, ME, "fleet-1", { do: "help", to: "Small" }, when).problem, /Lift Engine/);
  assert.equal(helpCarried(sent, "Small"), 0, "not for a word taken back the same day");
  const after = same(sent, 120), base = play({ ...plain, countrySums: after.countrySums.map((entry) => ({ ...entry, on: DAY, now: entry.start, yours: {}, log: [] })) }, [120]), now = (w) => sumsOf(w, "Small").now;
  assert.ok(now(after).services > now(base).services + 2, `${now(after).services} ${now(base).services}`); assert.ok(now(after).safety > now(base).safety);
  const grip = (w) => gripOf(w, "Small", { date: "2030-06-29", player: ME }); assert.deepEqual([grip(play(plain, [120])).value, grip(after).value], [0, 8]); assert.deepEqual(grip(after).rows[0].above, ["Your ships carried help there"]);
  // Called away, what it did for the country goes, and it is not forgotten who came.
  const gone = skip(ok(withOrder(after, ME, "fleet-1", { do: "home" }, { date: "2030-06-29" })), "2030-06-29", 1); assert.deepEqual(sumsOf(gone, "Small").yours, {}); assert.equal(helpCarried(gone, "Small"), 10);
});

test("power and metal sold: they need him for it, more the more there is, and he is paid", () => {
  const start = { ...world({ ships: { freighter: 10 } }), person: { name: ME, home: "Far", stats: [...yourStatRows(), { key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e11 } }, character: { builds: [], settings: { fortuneStat: "fortune" } } };
  const sold = withSale(start, ME, { country: "Small", what: "power", many: 2 }, when), w = ok(sold), on = sold.sale.on;
  assert.equal(sold.cost, 2 * priceOfStation(start, DAY)); assert.equal(fortuneOf(start, ME) - fortuneOf(w, ME), sold.cost);
  assert.deepEqual(needsFromSpace(w, "Small", DAY), []); assert.equal(monthOn(w, DAY).some((row) => row.sale), false); assert.equal(monthOn(w, on).find((row) => row.sale).amount, moreMonth(start, "Small", 2)); assert.equal(moreMonth(start, "Small"), 1.46e8); assert.ok(moreMonth(start, "Small", 2) > 1.8 * 1.46e8 && moreMonth(w, "Small") < 1.46e8);
  const after = same(w, 90), grip = (one) => gripOf(one, "Small", { date: addGameDays(DAY, 90), player: ME }); assert.equal(grip(after).value - grip(play(start, [90])).value, 9); assert.ok(sumsOf(after, "Small").yours.growth > 8);
  assert.deepEqual(gripsWorth(after, ["Big", "Small"], { date: addGameDays(DAY, 90) }), ["Small"]);
  // Stopped, a station is still his, and is sold to another for nothing.
  const other = ok(withSaleTo(after, sold.sale.id, "Friend", { date: addGameDays(DAY, 90) })); assert.deepEqual(needsFromSpace(other, "Small"), []); assert.equal(needsFromSpace(other, "Friend").length, 1);
  // Metal: only while Freighters bring it, shared among whoever buys it.
  const metal = ok(withSale(start, ME, { country: "Small", what: "metal" }, when)); assert.deepEqual(needsFromSpace(metal, "Small", DAY), []);
  const brings = play(told(metal, { do: "trade", to: "ceres" }), [900]), end = addGameDays(DAY, 900); assert.equal(needsFromSpace(brings, "Small", end)[0].worth, 6); const two = ok(withSale(brings, ME, { country: "Big", what: "metal" }, { date: end })); assert.equal(needsFromSpace(two, "Small", end)[0].worth, 4);
  // And what he makes himself of it costs less; which a threat to cut them off can rest on.
  const [a, b] = [techAtWork(play(start, [900])), techAtWork(brings)]; assert.deepEqual([a.making.cost, b.making.cost, a.parts, b.parts], [0.96, 0.84, 1, 0.88]); assert.ok(priceOfShip(brings, "freighter", end) < priceOfShip(start, "freighter", DAY));
  const threat = withStand(after, { for: "rule", country: "Small", threat: "cut" }, { date: addGameDays(DAY, 90), player: ME, beats: [] }).world, cut = withThreatDone(threat, "Small", { date: addGameDays(DAY, 90) }); assert.equal(cut.problem, undefined); assert.deepEqual(needsFromSpace(cut.world, "Small"), []);
});

test("garrisons: the soldiers of his colonies come down where his Cruisers are, as many as there is room for, and never in two places", () => {
  const colony = { id: "colony-1", name: "Ares", place: "mars", since: "2029-01-01", people: 60000, plots: [{ at: 0, what: "garrison", since: "2029-01-01", on: "2029-02-01" }] }, fleets = [{ id: "fleet-1", name: "Red Sails", ships: { cruiser: 10, ark: 2 }, at: "earth" }, { id: "fleet-2", name: "Blue Sails", ships: { cruiser: 10 }, at: "earth" }];
  const start = world({ ships: { cruiser: 1 }, age: { fleets, colonies: [colony] } }), two = ok(withOrder(told(start, { do: "guard", to: "Small" }), ME, "fleet-2", { do: "stand", to: "Big" }, when)), at = (w, country) => fleetsOver(w, country, DAY)[0];
  assert.deepEqual([inGarrisons(start, DAY), at(two, "Small").landed, at(two, "Small").soldiers, at(two, "Big").landed, at(two, "Big").soldiers], [10000, 7000, 12000, 3000, 8000]);
  // Without the ships nobody comes, and without the Lift Engine nobody can come down.
  assert.deepEqual(fromAbove(start, WAR, DAY), []); assert.equal(at({ ...two, hisSpace: { ...two.hisSpace, age: { ...two.hisSpace.age, tree: { found: [{ name: "Cruisers", on: "2029-01-01" }] } } } }, "Small").landed, 0);
  same(told({ ...start, wars: [WAR] }, { do: "guard", to: "Small" }), 120);
});

test("Star Metal: his soldiers and his robots a quarter better, and no more for one that is both", () => {
  const a = techAtWork(world({ ships: { scout: 1 } })), b = techAtWork(world({ ships: { scout: 1 }, found: ["Star Metal"] })); assert.deepEqual([b.soldiers / a.soldiers, b.holding / a.holding, b.robots], [1.25, 1.25, a.robots]);
});

test("his lives: each once, for what the ships did", () => {
  const begin = (w) => withYourStatsBegun({ ...w }), bars = (from, to, days = 30) => { const all = grown(from, to, { from: DAY, to: addGameDays(DAY, days), player: ME }).world.person.values; return ["warlord", "architect", "paragon"].map((key) => all[key] || 0); };
  const start = begin(world({ ships: { cruiser: 400, freighter: 5 }, age: {} })), none = bars(start, { ...start });
  const fought = play(told(start, { do: "fight", to: "Small", war: true }), [300]), helped = play(told(start, { do: "help", to: "Small" }), [30]), end = addGameDays(DAY, 30), sells = { ...start, hisSpace: { on: end, age: { ...start.hisSpace.age, on: end, sells: [{ id: "sale-1", country: "Small", what: "power", many: 1, since: DAY, on: DAY }] } } };
  assert.ok(bars(start, fought, 300)[0] >= none[0] + 15, String(bars(start, fought, 300))); assert.equal(bars(start, helped)[2], none[2] + 6); assert.equal(bars(start, sells)[1], none[1] + 6);
});

test("nothing up there, or nothing of it told to do anything here: every sum as it was, to the figure", () => {
  const bare = world({ wars: [WAR] }), idle = world({ ships: { cruiser: 50, freighter: 9 }, wars: [WAR] }), a = play(bare, [150]), b = play(idle, [150]);
  for (const key of ["wars", "forces", "regionOwnershipOverrides", "countrySums"]) assert.deepEqual(b[key], a[key], key);
  assert.deepEqual(gripOf(b, "Small", { date: DAY, player: ME }), gripOf(a, "Small", { date: DAY, player: ME })); assert.equal(a.hisSpace, undefined);
});

test("what a time skip's AI reads of a war names no ship of his and has no line more", () => {
  const block = (w) => { const after = play(w, [90]); return skipWarsBlock(after, { from: addGameDays(DAY, 90), to: addGameDays(DAY, 120), home: "Far", player: ME, before: after }) || ""; };
  const text = (value) => (typeof value === "string" ? value : JSON.stringify(value)), a = text(block(world({ wars: [WAR] }))), b = text(block(told(world({ ships: { cruiser: 40 }, wars: [WAR] }), { do: "fight", to: "Big" }))), own = text(block(told(world({ ships: { cruiser: 400 } }), { do: "fight", to: "Small", war: true })));
  assert.equal(a.split("\n").length, b.split("\n").length); for (const said of [b, own]) assert.doesNotMatch(said, NAMES, said);
});

test("a hundred fleets over a hundred countries: a year of it is still quick", () => {
  const fleets = Array.from({ length: 100 }, (_, n) => ({ id: `fleet-${n + 1}`, name: `Fleet ${n + 1}`, ships: { cruiser: 5 }, at: "earth", order: { do: "guard", to: `Land ${n}`, on: DAY } })), start = world({ ships: { cruiser: 1 }, age: { fleets }, wars: [WAR] }), at = Date.now();
  play(start, [365]); const took = Date.now() - at, plain = Date.now(); play(world({ wars: [WAR] }), [365]); assert.ok(took < 4000 + (Date.now() - plain), `${took} ms`);
});

test("cutting a country off ends its rides and its room at his base too, and nobody else's", () => {
  const deals = [["Small", "ride"], ["Small", "seat"], ["Friend", "ride"]].map(([country, kind], n) => ({ id: `deal:${n}`, country, kind, since: DAY })), start = world({ ships: { freighter: 1 }, age: { countries: { deals } } }), date = addGameDays(DAY, 30);
  assert.equal(spaceNeeds(start, "Small", date).length, 2);
  const threat = ok(withStand(start, { for: "rule", country: "Small", threat: "cut" }, { date, player: ME, beats: [] })), cut = ok(withThreatDone(threat, "Small", { date }));
  assert.deepEqual(dealsOf(cut, "", date).map(({ country, kind }) => [country, kind]), [["Friend", "ride"]]); assert.deepEqual(spaceNeeds(cut, "Small", date), []);
});
