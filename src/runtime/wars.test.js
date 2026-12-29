/*! Open Historia — wars that play out by themselves: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/wars.test.js
// (docs/integration/THE-PLAN.md, piece 4; HazePURPLEx, 2026-12-22.) On a small made-up map: three countries in a row along a coast,
// each of squares a degree across, and an island country out to sea.
import test from "node:test";
import assert from "node:assert/strict";
import { addGameDays } from "./gameDates.js";
import { runDays } from "./countryDays.js";
import { sumsOf } from "./countrySums.js";
import { armyOf, armyText, normalizeForces } from "./warForces.js";
import { landOf } from "./warLand.js";
import { normalizeWarRecords } from "./warRecord.js";
import { homeOf, isQuiet, landLost, liveWars, normalizeFight, strengthOf, warOpsOf, warsOnNewLeader, withFoughtOver } from "./wars.js";
import { advisorWarsBlock, skipWarsBlock, splitArmyLines, warCards, warEvents, warsChanged } from "./warsTold.js";
import { polityChanged } from "../../server/polityChanged.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const rows = [];
for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
rows.push(square("isle", 6, 5, "Small"), square("far", 40, 0, "Far"));
const cities = [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true }));
const land = landOf({ features: rows }, cities);
const START = "2016-03-01";
const army = (size, quality = 50, reach = 10) => ({ size, quality, reach, condition: 100, called: 0 });
const actor = (name, approval = 50) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: `${name}'s leader`, approval, stability: 60 }, leader: { name: `${name}'s leader` } });
const world = ({ forces = {}, wars = [], ...more } = {}) => ({
  person: { home: "Far" }, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name)])) },
  forces: { Big: army(100), Small: army(20), Friend: army(60), Far: army(500, 80, 90), ...forces }, wars, ...more,
});
const war = (more = {}) => ({ id: "w", title: "The Border War", status: "active", sideA: ["Big"], sideB: ["Small"], startedDate: START, ...more });
const treaty = { agreements: [{ id: "t", type: "mutual_defense", status: "active", title: "The Pact", parties: ["Small", "Friend"] }] };
// Skips one after another, saved and opened between; an op of the turn goes with the skip its day is in.
const play = (from, cuts, ops = [], date = START) => {
  let now = from;
  for (const days of cuts) {
    const to = addGameDays(date, days), mine = ops.filter((op) => op.date > date && op.date <= to);
    now = JSON.parse(JSON.stringify(runDays(now, { from: date, to, land, given: { wars: mine } }).world));
    now.wars = normalizeWarRecords(now.wars); now.forces = normalizeForces(now.forces); date = to;
  }
  return now;
};
const only = (now) => now.wars[0];
const holds = (now, who) => Object.values(now.regionOwnershipOverrides).filter((name) => name === who).length;

test("the map's own borders say which regions touch, and an island of a country's own is part of it", () => {
  assert.deepEqual(land.at("5-1").near, ["4-1", "5-0", "5-2", "6-1"]);
  assert.equal(land.at("5-1").coast, false);
  assert.equal(land.at("5-0").coast, true);
  assert.equal(land.at("5-1").km > 100 && land.at("5-1").km < 115, true);
  const home = homeOf(world(), land, "Small");
  assert.equal(home.ids.size, 10);
  assert.equal(home.capital, "6-1");
});

test("a stronger country takes a weaker one, and the war is the same however it is skipped", () => {
  const whole = play(world({ wars: [war()] }), [200]);
  assert.equal(only(whole).status, "ended");
  assert.deepEqual(only(whole).outcome.lost, ["Small"]);
  assert.ok(holds(whole, "Big") > 15);
  // Taken, but still lawfully the other's.
  assert.equal(whole.regionSovereigntyOverrides["5-1"], "Small");
  for (const cuts of [[100, 100], [1, 29, 45, 7, 118], Array(40).fill(5), Array(200).fill(1)]) assert.deepEqual(play(world({ wars: [war()] }), cuts), whole, cuts.length);
});

test("an army under a Hush can't fight, and those who came to help it still can", () => {
  const hush = (country) => ({ hisSpace: { age: { weapons: [{ id: "weapon-1", kind: "hush", name: "The Hush", at: "sun", since: "2010-01-01", on: "2012-01-01", drop: { country, on: START } }] } } }), at = (country, more = {}) => ({ ...world({ wars: [war()], ...more }), ...hush(country) });
  assert.equal(holds(play(at("Big"), [60]), "Big"), 15); assert.ok(holds(play(world({ wars: [war()] }), [60]), "Big") > 15);
  const alone = strengthOf(at("Small"), land, { ...only(play(at("Small"), [1])) }, addGameDays(START, 1)); assert.equal(alone[1].all, 0); assert.ok(alone[0].all > 0);
  const helped = play({ ...world({ wars: [war()], ...treaty }), ...hush("Small") }, [20]), sides = strengthOf(helped, land, only(helped), addGameDays(START, 20)); assert.ok(sides[1].friends.length > 0 && sides[1].all > 0); assert.equal(sides[1].own, 0);
});

test("an even fight goes nowhere, and after six months both sides dig in and it costs nobody anything", () => {
  const now = play(world({ forces: { Big: army(30) }, wars: [war()] }), [400]);
  assert.equal(only(now).status, "active");
  assert.deepEqual(landLost(now, land, only(now)).map(({ lost }) => lost), [0, 0]);
  assert.equal(isQuiet(only(now), addGameDays(START, 400)), true);
  assert.equal(only(now).fight.aims[0].do, "hold");
  const later = play(now, [200], [], addGameDays(START, 400));
  assert.ok(Math.abs(sumsOf(later, "Big").now.leader - sumsOf(now, "Big").now.leader) < 6);
});

test("whoever is bound by treaty comes, each on a day of its own, and changes it", () => {
  const alone = play(world({ wars: [war()] }), [60]), helped = play(world({ ...treaty, wars: [war()] }), [60]);
  assert.ok(only(helped).sideB.includes("Friend"));
  assert.deepEqual(only(helped).fight.news.filter((one) => one.did === "joined").map((one) => [one.who, one.date]), [["Friend", addGameDays(START, 3)]]);
  assert.ok(landLost(helped, land, only(helped))[1].lost < landLost(alone, land, only(alone))[1].lost);
  // One bound to both stays out of it.
  const both = play(world({ agreements: [...treaty.agreements, { ...treaty.agreements[0], id: "u", parties: ["Big", "Friend"] }], wars: [war()] }), [30]);
  assert.deepEqual(only(both).sideB, ["Small"]);
});

test("nobody goes into a country with nuclear weapons but by his own word", () => {
  const named = (name) => rows.map((row) => ({ ...row, properties: { ...row.properties, owner: row.properties.owner === "Small" ? name : row.properties.owner } }));
  const france = (more) => ({ ...world({ wars: [war({ sideB: ["France"], ...more })], forces: { France: army(20) } }), regionOwnershipOverrides: Object.fromEntries(named("France").map(({ properties }) => [properties.id, properties.owner])) });
  assert.equal(holds(play(france({}), [90]), "Big"), 15);
  assert.ok(holds(play(france({ his: true }), [90]), "Big") > 15);
});

test("a place his Action takes is taken, whoever is winning, and the war goes on from there", () => {
  const day = addGameDays(START, 20), took = { do: "row", date: day, id: "2-1", holder: "Small", owner: "Big" };
  const before = play(world({ wars: [war()] }), [19]), now = play(world({ wars: [war()] }), [20], [took]);
  assert.equal(before.regionOwnershipOverrides["2-1"], "Big");
  assert.equal(now.regionOwnershipOverrides["2-1"], "Small");
  assert.equal(now.regionSovereigntyOverrides["2-1"], "Big");
  assert.ok(only(now).fight.news.some((one) => one.did === "took" && one.who === "Small" && one.date === day));
  assert.deepEqual(play(world({ wars: [war()] }), [7, 13, 40], [took]), play(world({ wars: [war()] }), [60], [took]));
});

test("what a turn did to a war is told from how it stands: started, taken, ended, each on its day", () => {
  const base = { ...world(), wars: [] };
  const after = { ...base, wars: [war({ status: "active", startedDate: "2016-03-05" })], regionOwnershipOverrides: { ...base.regionOwnershipOverrides, "6-1": "Big" }, regionSovereigntyOverrides: { "6-1": "Small" } };
  const events = [{ date: "2016-03-12", impacts: { actionIds: ["a"], regionControlOps: [{ op: "control", regionId: "6-1", fromCode: "Small", toCode: "Big", basis: "occupation" }] } }];
  const { start, ops } = warOpsOf(base, after, { events, to: "2016-03-31" });
  assert.deepEqual(ops.map((op) => [op.do, op.date]), [["row", "2016-03-12"], ["record", "2016-03-05"]]);
  assert.equal(start.regionOwnershipOverrides["6-1"], "Small");
  assert.deepEqual(start.wars, []);
  // The skip told by its events alone, before its records are written, comes to the same.
  assert.deepEqual(warOpsOf(base, { ...base, wars: after.wars }, { events, to: "2016-03-31" }).ops, ops);
  const now = runDays(start, { from: START, to: "2016-03-31", land, given: { wars: ops } }).world;
  assert.equal(only(now).his, true);
  assert.equal(now.regionOwnershipOverrides["6-1"], "Big");
  // Ended by an Action, it stops there.
  const over = { ...now, wars: [{ ...only(now), status: "ended", endedDate: "2016-04-10", note: "Each keeps what it holds" }] };
  const end = warOpsOf(now, over, { events: [], to: "2016-04-30" });
  const done = runDays(end.start, { from: "2016-03-31", to: "2016-04-30", land, given: { wars: end.ops } }).world;
  assert.deepEqual([only(done).status, only(done).fight.on <= "2016-04-10"], ["ended", true]);
  // A turn that touched none of it leaves it be.
  assert.deepEqual(warOpsOf(now, now, {}).ops, []);
});

test("a government that has lost its people's patience asks for peace, and has it thirty days later", () => {
  const long = { forces: { Big: army(48), Small: army(20, 60) }, wars: [war()] };
  const now = play({ ...world(long), politicalActors: { ...world().politicalActors, byPolity: { ...world().politicalActors.byPolity, Small: actor("Small", 32) } } }, [500]);
  const asked = only(now).fight.news.find((one) => one.did === "asked");
  assert.ok(asked, only(now).note);
  assert.equal(only(now).endedDate, addGameDays(asked.date, 30));
  assert.match(only(now).note, /asked for peace, and each side keeps what it holds/);
});

test("an army told to leave goes home, and what it held is whose it was", () => {
  const now = play(world({ wars: [war()] }), [15, 5], [{ do: "order", date: addGameDays(START, 18), war: "w", side: 0, aim: { do: "leave" } }]);
  assert.deepEqual([only(now).status, only(now).endedDate, holds(now, "Small"), Object.keys(now.regionSovereigntyOverrides).length], ["ended", addGameDays(START, 18), 10, 0]);
  assert.match(only(now).note, /gone home/);
  assert.match(warsChanged(play(world({ wars: [war()] }), [15]), now)[0], /is over: Big has gone home/);
});

test("a war with a side that holds no land is the story's own, and is still told of", () => {
  const now = play(world({ wars: [war({ sideB: ["The Rebels"] })] }), [30]);
  assert.equal(only(now).fight, undefined);
  assert.match(skipWarsBlock(now, now, { from: START, to: addGameDays(START, 30) }), /The Border War, since 2016: Big against The Rebels\. The game does not work this one out/);
});

test("a new leader of a country that had asked chooses again", () => {
  const asking = { ...world(), wars: [{ ...war(), fight: normalizeFight({ on: "2016-05-01", aims: [{ do: "attack", size: "large" }, {}], gained: ["2016-04-20", ""], asked: { side: 1, date: "2016-04-28" } }) }] };
  assert.equal(only(warsOnNewLeader(asking, { country: "Small", date: "2016-05-02" })).fight.asked, undefined);
  assert.ok(only(warsOnNewLeader(asking, { country: "Big", date: "2016-05-02" })).fight.asked);
  assert.equal(warsOnNewLeader(asking, { country: "Friend", date: "2016-05-02" }), asking);
});

test("the story's lines: a war begun, an order, help; what is no country, no war or no order is refused and said", () => {
  const now = play(world({ wars: [war()] }), [10]), events = [{ date: "2016-03-20", impacts: { actionIds: ["a1"] } }];
  const read = (lines, more = {}) => splitArmyLines(now, lines, { events, orders: ["a1"], from: "2016-03-11", to: "2016-03-31", land, ...more });
  const { ops, rest, refused } = read(["circle update | name: Ann", "army | do: start | by: Far | against: Friend | on: 2016-03-15 | why: fish", "army | do: start | by: Far | against: Big | on: 2016-03-16",
    "army | do: attack | war: The Border War | country: Small | size: huge | place: Big 4-1 | action: a1", "army | do: help | war: The Border War | country: Small | by: Rowan | what: 40 robots | size: small | action: a1", "army | do: dance | war: The Border War | country: Big", "army | do: start | by: Narnia | against: Big"]);
  assert.deepEqual(rest, ["circle update | name: Ann"]);
  assert.deepEqual(ops.map((op) => [op.do, op.date]), [["record", "2016-03-15"], ["order", "2016-03-20"], ["help", "2016-03-20"]]);
  assert.deepEqual(ops[1].aim, { do: "attack", size: "huge", place: "4-1", into: true });
  assert.equal(refused.length, 3);
  assert.match(refused[0].why, /One war a skip/);
  const after = play(now, [21], ops.map((op) => (op.do === "record" ? { ...op, war: { ...op.war, startedDate: op.date } } : op)), "2016-03-11");
  assert.equal(liveWars(after).length, 2);
  assert.equal(after.wars.find((one) => one.id === "w").fight.help[0].what, "40 robots");
});

test("in words: to the story, to him, and an event for what the story could not know", () => {
  const before = play(world({ wars: [war()] }), [5]), after = play(before, [40], [], addGameDays(START, 5)), to = addGameDays(START, 45);
  const block = skipWarsBlock(before, after, { from: addGameDays(START, 5), to, home: "Small" });
  assert.match(block, /- The Border War, since 1 March 2016\. Big attacks, putting in half its army; Small holds/);
  assert.match(block, /Big took Small 6-1, the capital/);
  assert.match(block, /give no battle, capture, retreat or ending of your own/);
  // Far from his life it is a line, and with no war there is only how one begins.
  assert.ok(skipWarsBlock(before, after, { from: addGameDays(START, 5), to, home: "Far" }).length < block.length / 2);
  assert.doesNotMatch(skipWarsBlock(world(), world(), {}), /The game settles/);
  assert.equal(advisorWarsBlock(world()), "");
  assert.match(advisorWarsBlock(before, { date: addGameDays(START, 5) }), /The Border War, since 2016: Big against Small/);
  assert.match(warsChanged(before, after)[0], /The Border War/);
  assert.deepEqual(warsChanged(after, after), []);
  const [card] = warCards({ ...after, whatChanged: { from: START } });
  assert.equal(card.title, "The Border War");
  assert.ok(card.news.length > 0 && card.armies.length === 2);
  const events = warEvents(before, after, { from: START, home: "Far" });
  assert.equal(events.length, 1);
  assert.equal(events[0].importance, "major");
  assert.deepEqual(warEvents(after, after, { from: START }), []);
  assert.equal(armyText(armyOf({}, "United Kingdom")), "A medium-sized army, excellent, can fight almost anywhere. Fresh.");
});

test("ground being fought over is claimed on the map by whoever is taking it, and a country's army goes with its name", () => {
  const now = play(world({ wars: [war()] }), [10]), going = Object.keys(only(now).fight.going);
  assert.ok(going.length > 0);
  assert.deepEqual(withFoughtOver({ [going[0]]: ["Friend"] }, now.wars)[going[0]], ["Friend", "Big"]);
  const peace = {};
  assert.equal(withFoughtOver(peace, []), peace);
  const renamed = polityChanged(now, { how: "renamed", from: "Big", to: "Bigger" });
  assert.deepEqual([Boolean(renamed.forces.Bigger), renamed.forces.Big, renamed.wars[0].fight.news[0].who], [true, undefined, "Bigger"]);
});
