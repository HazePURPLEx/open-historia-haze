/*! Open Historia — his part in a war: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/hisPart.test.js
// (docs/integration/war-rework/plan.md, "What an order from you does".) On wars.test.js's small made-up map: Big attacks Small, Friend
// is beside it, and he lives in Far, out to sea.
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { addGameDays } from "./gameDates.js";
import { gripOf } from "./grip.js";
import { armyGrammar, fileArmyReply, forcesOf, partIn, saysIn, withWarOrder } from "./hisPart.js";
import { normalizeForces } from "./warForces.js";
import { landOf } from "./warLand.js";
import { normalizeWarOrders } from "./warOrders.js";
import { normalizeWarRecords } from "./warRecord.js";
import { landLost } from "./wars.js";
import { skipWarsBlock, splitArmyLines, warCards, warsChanged } from "./warsTold.js";
import { withRecordChange, undoRecordChange } from "./recordChanges.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const rows = [];
for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
rows.push(square("far", 40, 0, "Far"));
const cities = [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true }));
const land = landOf({ features: rows }, cities);
const START = "2016-03-01", DAY = addGameDays(START, 10), ME = "Zed Smith";
const army = (size, quality = 50, reach = 10) => ({ size, quality, reach, condition: 100, called: 0 });
const actor = (name) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: `${name}'s leader`, approval: 50, stability: 60 }, leader: { name: `${name}'s leader` } });
const world = ({ builds = [], ventures = [], people = [], ...more } = {}) => ({
  person: { name: ME, home: "Far", stats: [], values: {} }, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name)])) },
  forces: { Big: army(100), Small: army(30), Friend: army(60), Far: army(500, 80, 90) }, character: { builds, identities: [], businesses: [] }, ventures: { ventures }, circle: { people },
  wars: [{ id: "w", title: "The Border War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: START }], ...more,
});
const play = (from, cuts, date) => cuts.reduce(({ now, at }, days) => {
  const to = addGameDays(at, days), next = JSON.parse(JSON.stringify(runDays(now, { from: at, to, land, given: {} }).world));
  next.wars = normalizeWarRecords(next.wars); next.forces = normalizeForces(next.forces);
  return { now: next, at: to };
}, { now: from, at: date }).now;
const begun = (more) => play(world(more), [10], START);
const said = (w, line, more = {}) => fileArmyReply(w, `Done.\n[ARMY] ${line}`, { date: DAY, player: ME, ...more });
const lost = (w) => landLost(w, land, w.wars[0])[1].lost;
const squad = { id: "b1", name: "Sentinels", size: "robot", mark: 3, status: "ready", count: 40, worker: true, does: "" };
const leader = (name, more) => ({ id: "c1", name: `${name}'s leader`, relation: "friend", group: "people", status: "active", ...more });

test("help he sends counts from that day on, and is his on the page and in the story", () => {
  const w = begun(), done = said(w, "do: help | war: The Border War | country: Small | what: £5 million of drones | size: large");
  assert.equal(done.reply, "Done.");
  assert.deepEqual(done.notes, ["The Border War: £5 million of drones for Small"]);
  assert.deepEqual(partIn(done.world, w.wars[0], { date: DAY }).map(({ text, word }) => [text, word]), [["£5 million of drones", "on the way"]]);
  const left = play(w, [60], DAY), helped = play(done.world, [60], DAY);
  assert.equal(helped.warOrders, undefined);
  assert.deepEqual(helped.wars[0].fight.help.map(({ what, by, thousands, from, his }) => [what, by, thousands, from, his]), [["£5 million of drones", ME, 20, DAY, true]]);
  assert.ok(lost(helped) < lost(left), `${lost(helped)} with it, ${lost(left)} without`);
  assert.deepEqual(play(done.world, [1, 9, 50], DAY), helped);
  assert.match(skipWarsBlock(done.world, helped, { from: DAY, to: addGameDays(DAY, 60), home: "Far" }), /His part: £5 million of drones beside Small since 11 March/);
  // (And he is known there for it.)
  assert.deepEqual([gripOf(helped, "Small", { player: ME }).rows[0].got, gripOf(helped, "Small", { player: ME }).rows[0].why[0], gripOf(helped, "Big", { player: ME }).rows[0].got], [12, "You sent help when it was at war", 0]);
});

test("his own are counted from what he has, are in one place at a time, wear out, and come home whole", () => {
  const w = begun({ builds: [squad], ventures: [{ id: "v1", name: "Ironside", kind: "security", stage: "launched", staff: 200, audience: 10 }] });
  assert.deepEqual(forcesOf(w, { date: DAY }).map(({ name, kind, free, each }) => [name, kind, free, each]), [["Sentinels", "robots", 40, 20], ["Ironside", "guards", 200, 1.5]]);
  const one = said(w, "do: send | war: The Border War | country: Small | name: Sentinels | count: 30");
  assert.deepEqual(one.notes, ["30 Sentinels: off to The Border War, beside Small"]);
  assert.equal(forcesOf(one.world, { date: DAY })[0].free, 10);
  const two = said(one.world, "do: send | war: The Border War | country: Small | name: Sentinels | count: 30"), three = said(two.world, "do: send | war: The Border War | country: Small | name: Sentinels");
  assert.equal(forcesOf(two.world, { date: DAY })[0].free, 0);
  assert.match(three.reply, /Sentinels: already away\./);
  assert.match(said(w, "do: send | war: The Border War | country: Small | name: The Legion").reply, /nobody called "The Legion"/);
  const month = play(one.world, [30], DAY), row = month.wars[0].fight.help[0];
  assert.ok(row.condition < 100 && row.condition > 60, String(row.condition));
  assert.equal(month.character.builds[0].count, 40);
  // Called back: home, worn, and better for the rest.
  const back = said(month, "do: home | name: Sentinels", { date: addGameDays(DAY, 30) }), home = play(back.world, [5], addGameDays(DAY, 30));
  assert.equal(partIn(home, home.wars[0]).length, 0);
  assert.ok(forcesOf(home, { date: addGameDays(DAY, 35) })[0].condition > row.condition);
  assert.equal(forcesOf(home, { date: addGameDays(DAY, 35) })[0].free, 40);
  assert.equal(forcesOf(home, { date: addGameDays(DAY, 300) })[0].condition, 100);
});

test("sent and called back the same day, nobody ever went", () => {
  const w = begun({ builds: [squad] }), sent = said(w, "do: send | war: The Border War | country: Small | name: Sentinels").world, back = said(sent, "do: home");
  assert.deepEqual(normalizeWarOrders(back.world.warOrders), []);
  assert.deepEqual(back.notes, ["40 Sentinels: coming home"]);
});

test("worn out, they come home by themselves, and he is told", () => {
  const w = begun({ builds: [squad], forces: { Big: army(70), Small: army(60), Friend: army(60), Far: army(500, 80, 90) } });
  const sent = said(w, "do: send | war: The Border War | country: Small | name: Sentinels").world, long = play(sent, [400], DAY), row = long.wars[0].fight.help[0];
  assert.ok(row.to && row.condition < 31, JSON.stringify(row));
  assert.match(warsChanged(sent, long).join(" "), /40 Sentinels came home from the war, worn out\./);
  assert.equal(forcesOf(long, { date: addGameDays(DAY, 400) })[0].free, 40);
});

test("a country's army does as he says only where somebody there listens, and a favour is spent", () => {
  const w = begun({ people: [leader("Friend", { owes: "You got his brother out" })] });
  assert.equal(saysIn(w, "Friend", { date: DAY, player: ME }).how, "owes");
  const no = said(w, "do: hold | war: The Border War | country: Big");
  assert.match(no.reply, /Big's leader doesn't do what you ask yet: your say in Big is 0 of 100, and it takes 60, or their owing you one\./);
  assert.equal(no.changed, false);
  const yes = said(w, "do: join | war: The Border War | country: Friend | beside: Small | size: large");
  assert.deepEqual(yes.notes, ["The Border War: Friend is coming in beside Small. Friend's leader owed you one, and now doesn't"]);
  assert.equal(yes.world.circle.people[0].owes, undefined);
  assert.equal(saysIn(yes.world, "Friend", { date: DAY, player: ME }).how, "");
  const after = play(yes.world, [60], DAY), without = play(w, [60], DAY);
  assert.deepEqual(after.wars[0].sideB, ["Small", "Friend"]);
  assert.ok(lost(after) < lost(without));
});

test("whoever leads a side can be told to ask for peace, or to go home", () => {
  const w = begun({ people: [leader("Big", { owes: "You kept his secret" })] });
  const talk = play(said(w, "do: talk | war: The Border War | country: Big").world, [32], DAY);
  assert.equal(talk.wars[0].status, "ended");
  assert.match(talk.wars[0].note, /Big asked for peace/);
  const leave = play(said(w, "do: leave | war: The Border War | country: Big").world, [3], DAY);
  assert.equal(leave.wars[0].status, "ended");
  assert.equal(lost(leave), 0);
  assert.match(said(w, "do: talk | war: The Border War | country: Friend").reply, /isn't in The Border War/);
});

test("an army he supplies on a contract fights better for as long as he does", () => {
  const deal = { id: "d1", with: "Small's minister", status: "accepted", signed: DAY, state: { country: "Small", does: "army", size: "huge" } }, w = begun();
  // (On this made-up map no contract can be made, as its countries aren't on the real one: the deal is put there as it is kept.)
  const helped = runDays({ ...w, deals: { deals: [deal] } }, { from: DAY, to: addGameDays(DAY, 60), land, given: {} }).world;
  assert.ok(lost(helped) < lost(play(w, [60], DAY)));
});

test("a war begins and ends, and a place is taken, only by an Action", () => {
  assert.match(said(begun(), "do: start | war: The Border War | country: Big").reply, /An army can attack, hold, leave, join or talk/);
});

test("an Action of his can send them too, and only one of his", () => {
  const w = begun({ builds: [squad] }), line = "army | do: send | war: The Border War | country: Small | name: Sentinels | count: 25 | action: a1", events = [{ date: addGameDays(DAY, 4), impacts: { actionIds: ["a1"] } }], to = addGameDays(DAY, 30);
  const { ops, refused } = splitArmyLines(w, [line], { events, orders: ["a1"], from: DAY, to, land });
  assert.deepEqual(refused, []);
  assert.deepEqual([ops[0].date, ops[0].what, ops[0].thousands, ops[0].his], [addGameDays(DAY, 4), "25 Sentinels", 0.5, true]);
  assert.equal(splitArmyLines(w, [line.replace("a1", "zz")], { events, orders: ["a1"], from: DAY, to, land }).ops.length, 0);
  const next = runDays(w, { from: DAY, to, land, given: { wars: ops } }).world;
  assert.deepEqual(partIn(next, next.wars[0], { date: to }).map(({ text }) => text), ["25 Sentinels"]);
  assert.match(skipWarsBlock(w, w, { from: DAY, to, orders: true, home: "Far" }), /His own robots or guards, only where his Action sends them \(Sentinels: 40\)/);
});

test("what the Advisor may write: nothing in peace, help for anybody, armies only where they listen", () => {
  assert.equal(armyGrammar(world({ wars: [] }), { date: DAY, player: ME }), "");
  const plain = armyGrammar(begun(), { date: DAY, player: ME, home: "Far" }), full = armyGrammar(begun({ builds: [squad], people: [leader("Big", { owes: "x" })] }), { date: DAY, player: ME, home: "Far" });
  assert.ok(!/Armies that do as he says|His own/.test(plain));
  assert.match(full, /His own he can send: Sentinels \(40\)/);
  assert.match(full, /Armies that do as he says: Big\./);
  // (A line of it is how a first unit of his own is made: units.test.js.)
  assert.ok(plain.length < 550 && full.length < 900, `${plain.length}, ${full.length}`);
});

test("undone, it was never said; and a war's page opens where he has a part in it", () => {
  const w = begun({ builds: [squad] }), sent = said(w, "do: send | war: The Border War | country: Small | name: Sentinels").world;
  const kept = withRecordChange(w, sent, { id: "m1", source: "Advisor", date: DAY, player: ME });
  assert.equal(kept.recordChanges.at(-1).sections.includes("warOrders"), true);
  assert.deepEqual(normalizeWarOrders(undoRecordChange(kept, "m1", { player: ME }).world?.warOrders), []);
  assert.deepEqual(warCards(sent, { date: DAY })[0].yours.map(({ text, word }) => [text, word]), [["40 Sentinels", "on the way"]]);
});

test("a war the story tells takes help and what is his, wears nobody, and takes no orders", () => {
  const w = world({ builds: [squad], wars: [{ id: "y", title: "The Yemen War", status: "active", sideA: ["Small"], sideB: ["The Houthis"], startedDate: "2015-03-01", zones: ["5-1"] }] });
  assert.match(said(w, "do: attack | war: The Yemen War | country: Small").reply, /The Yemen War is the story's to tell, so no army in it takes an order/);
  assert.match(said(w, "do: help | war: The Yemen War | country: The Houthis | what: money | size: small").reply, /The Houthis isn't a country on the map/);
  const sent = said(said(w, "do: send | war: The Yemen War | country: Small | name: Sentinels | count: 10").world, "do: help | war: The Yemen War | country: Small | what: food | size: small").world;
  // (With the map of its regions, and without.)
  for (const map of [land, null]) {
    const now = JSON.parse(JSON.stringify(runDays(sent, { from: DAY, to: addGameDays(DAY, 40), land: map, given: {} }).world));
    now.wars = normalizeWarRecords(now.wars);
    assert.equal(now.warOrders, undefined);
    assert.deepEqual(partIn(now, now.wars[0], { date: addGameDays(DAY, 40) }).map(({ text, word }) => [text, word]), [["10 Sentinels", "fresh"], ["food", ""]]);
    assert.equal(forcesOf(now, { date: DAY })[0].free, 30);
    assert.match(skipWarsBlock(now, now, { from: DAY, to: addGameDays(DAY, 40) }), /His part: 10 Sentinels beside Small since 11 March, fresh; food beside Small since 11 March: say what comes of it\./);
    const card = warCards(now, { date: addGameDays(DAY, 40) })[0];
    assert.deepEqual([card.open, card.told, card.leads, card.yours.length], [true, true, ["Small"], 2]);
    const home = runDays(said(now, "do: home", { date: addGameDays(DAY, 40) }).world, { from: addGameDays(DAY, 40), to: addGameDays(DAY, 45), land: map, given: {} }).world;
    assert.equal(forcesOf(home, { date: addGameDays(DAY, 45) })[0].free, 40);
  }
  assert.match(armyGrammar(w, { date: DAY, player: ME, home: "Far" }), /Told by the story, and open to help and what is his alone: The Yemen War\./);
});
