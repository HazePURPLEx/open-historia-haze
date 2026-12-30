/*! Open Historia — an army of his own: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/hisArmy.test.js
// (docs/integration/war-rework/plan.md: "make it a side of its own ... a country it takes is yours, grip 100".) On wars.test.js's small
// made-up map: Small lies between Big and Friend, and he lives in Far, out to sea.
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { addGameDays } from "./gameDates.js";
import { gripOf } from "./grip.js";
import { advisorOfficeText } from "./hisOffice.js";
import { countriesHeLeads, frontedFor, leaderOf } from "./leadersChanged.js";
import { withStand } from "./races.js";
import { armyGrammar, armyName, canMarchOn, fileArmyReply, forcesOf, marchOdds, marchesOf, saysIn, whyNobody, withWarOrder, withoutMarch } from "./hisPart.js";
import { normalizeForces } from "./warForces.js";
import { landOf } from "./warLand.js";
import { normalizeWarOrders } from "./warOrders.js";
import { normalizeWarRecords } from "./warRecord.js";
import { heldByHim, hisArmies, landsHeld, leadsOf, takenByHim } from "./wars.js";
import { hisArmiesSaid, skipWarsBlock, splitArmyLines, warCards, warsChanged, warsForAdvisor } from "./warsTold.js";
import { readyOf } from "./units.js";
import { settleUnits } from "./unitsMade.js";
import { powerView } from "../Game/GameUI/power/model.js";
import { undoRecordChange, withRecordChange } from "./recordChanges.js";

const square = (id, x, y, owner) => ({ properties: { id, name: `${owner} ${id}`, owner }, geometry: { type: "Polygon", coordinates: [[[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1], [x, y]]] } });
const rows = [];
for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) rows.push(square(`${x}-${y}`, x, y, x < 5 ? "Big" : x < 8 ? "Small" : "Friend"));
rows.push(square("far", 40, 0, "Far"));
const cities = [["Bigton", 1.5, 1.5], ["Smallton", 6.5, 1.5], ["Friendton", 10.5, 1.5], ["Farton", 40.5, 0.5]].map(([name, lng, lat]) => ({ name, lng, lat, population: 1000, capital: true }));
const land = landOf({ features: rows }, cities);
const START = "2016-03-01", ME = "Zed Smith", ARMY = "The Vanguard";
const army = (size, quality = 50, reach = 10) => ({ size, quality, reach, condition: 100, called: 0 });
const actor = (name) => ({ polityKey: name, politicalSystem: { type: "republic" }, government: { headOfState: `${name}'s leader`, approval: 50, stability: 60 }, leader: { name: `${name}'s leader` } });
const guards = (staff) => ({ id: "g", name: "Zed Guard", kind: "security", stage: "growing", staff, audience: 5 });
const squad = { id: "b1", name: "Sentinels", size: "robot", mark: 3, status: "ready", count: 40, worker: true, does: "" };
const treaty = { agreements: [{ id: "t", type: "mutual_defense", status: "active", title: "The Pact", parties: ["Small", "Friend"] }] };
const world = ({ staff = 40000, builds = [], forces = {}, ...more } = {}) => ({
  person: { name: ME, home: "Far", stats: [], values: {} }, regionOwnershipOverrides: Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner])), regionSovereigntyOverrides: {},
  politicalActors: { schemaVersion: 6, byPolity: Object.fromEntries(["Big", "Small", "Friend", "Far"].map((name) => [name, actor(name)])) },
  forces: { Big: army(100), Small: army(20), Friend: army(300, 70, 50), Far: army(500, 80, 90), ...forces }, character: { builds, identities: [], businesses: [] }, ventures: { ventures: staff ? [guards(staff)] : [] }, circle: { people: [] }, wars: [], ...more,
});
const play = (from, cuts, date = START) => cuts.reduce(({ now, at }, days) => {
  const to = addGameDays(at, days), next = JSON.parse(JSON.stringify(runDays(now, { from: at, to, land, given: {} }).world));
  next.wars = normalizeWarRecords(next.wars); next.forces = normalizeForces(next.forces); next.warOrders = normalizeWarOrders(next.warOrders);
  if (!next.warOrders.length) delete next.warOrders;
  return { now: next, at: to };
}, { now: from, at: date }).now;
const march = (w, row = {}) => withWarOrder(w, { do: "march", country: "Small", as: ARMY, ...row }, { date: START, player: ME });
const own = (w) => w.wars.find((war) => war.own);

test("he sends his own army into a country, and it takes it, holds it, and it is his", () => {
  const sent = march(world());
  assert.equal(sent.note, "The Vanguard: 40,000 guards of Zed Guard, off to Small");
  assert.deepEqual(marchesOf(sent.world), [{ war: "own-small-2016-03-01", as: ARMY, country: "Small", what: ["40,000 guards of Zed Guard"] }]);
  assert.equal(forcesOf(sent.world, { date: START })[0].free, 0, "they are on their way");
  const after = play(sent.world, [200]), war = own(after);
  assert.equal(war.status, "ended");
  assert.deepEqual(leadsOf(war), [ARMY, "Small"]);
  assert.equal(heldByHim(after, "Small"), 1);
  assert.ok(takenByHim(after, "Small"));
  // The land is held, and stays whose it was.
  const taken = Object.entries(after.regionOwnershipOverrides).filter(([, who]) => who === ARMY);
  assert.equal(taken.length, 9);
  assert.ok(taken.every(([id]) => after.regionSovereigntyOverrides[id] === "Small"));
  const grip = gripOf(after, "Small", { date: "2016-09-01", player: ME, people: [] });
  assert.equal(grip.value, 100);
  assert.equal(grip.title, "In charge");
  assert.ok(grip.rows.find((row) => row.key === "hold").why.includes("Your army holds it"));
  assert.equal(saysIn(after, "Small", { date: "2016-09-01", player: ME }).how, "leads", "its own army does as he says");
  // Its laws, its money and who stands in front of it are his too (races.js, takeover.js).
  assert.deepEqual(countriesHeLeads(after, ME), ["Small"]);
  assert.match(advisorOfficeText(after, ME), /His own army holds Small, and he rules it\..*\[LAW\]/);
  const fronted = withStand(after, { for: "rule", country: "Small", front: "Ann Other" }, { date: "2016-10-01", player: ME }).world;
  assert.equal(leaderOf(fronted, "Small").name, "Ann Other"); assert.deepEqual(frontedFor(fronted), [{ country: "Small", front: "Ann Other" }]);
  assert.match(advisorOfficeText(fronted, ME), /runs Small from behind Ann Other/);
  // Nobody of his is lost, and all are home.
  assert.equal(forcesOf(after, { date: "2016-10-01" })[0].free, 40000);
  // No country's army was made of it.
  assert.equal(after.forces[ARMY], undefined);
});

test("it comes to the same however the skip is cut", () => {
  const sent = march(world({ builds: [squad] })).world, facts = (w) => JSON.stringify([w.wars, w.forces, w.countrySums, w.regionOwnershipOverrides, w.regionSovereigntyOverrides]);
  const whole = facts(play(sent, [150]));
  for (const cut of [[1, 149], [40, 60, 50], Array(30).fill(5)]) assert.equal(facts(play(sent, cut)), whole);
});

test("one too small takes nothing, and a country's friends throw a larger one out", () => {
  const few = play(march(world({ staff: 500 })).world, [90]);
  assert.equal(heldByHim(few, "Small"), 0);
  assert.equal(own(few).status, "active");
  const friends = play(march(world(treaty)).world, [120]), war = own(friends);
  assert.ok(war.fight.news.some((one) => one.did === "joined" && one.who === "Friend"));
  assert.equal(heldByHim(friends, "Small"), 0);
  assert.equal(gripOf(friends, "Small", { date: "2016-07-01", player: ME, people: [] }).value < 100, true);
});

test("the odds he is told are what the war weighs", () => {
  const w = world(treaty), going = forcesOf(w, { date: START }).map((one) => ({ ...one, count: one.free })), odds = marchOdds(w, "Small", going);
  assert.deepEqual([odds.yours, odds.theirs, odds.enough, odds.friends], [60000, 15000, true, ["Friend"]]);
  assert.ok(odds.all > odds.theirs && !odds.enoughForAll);
  assert.equal(marchOdds(world(), "Small", going).enoughForAll, true);
});

test("a country with nuclear weapons is entered on his order, as by his Action", () => {
  const nuclear = world({ regionOwnershipOverrides: { ...Object.fromEntries(rows.map(({ properties }) => [properties.id, properties.owner === "Small" ? "Israel" : properties.owner])) } });
  const ordered = march(nuclear, { country: "Israel" }); assert.equal(ordered.problem, undefined); assert.ok(canMarchOn(nuclear).includes("Israel"));
  const war = own(play(ordered.world, [30])); assert.deepEqual([war.status, war.his, war.fight.aims[0].into], ["active", true, true], "and may take ground there, if it is strong enough");
  const line = "army | do: march | country: Israel | name: all | as: The Vanguard | action: a-1", events = [{ date: "2016-03-04", impacts: { actionIds: ["a-1"] } }];
  const his = splitArmyLines(nuclear, [line], { events, orders: ["a-1"], from: START, to: "2016-04-01", land });
  assert.deepEqual(his.ops.map(({ do: what, date, country, as, thousands }) => [what, date, country, as, thousands]), [["march", "2016-03-04", "Israel", ARMY, 60]]);
  const after = runDays(nuclear, { from: START, to: "2016-04-01", land, given: { wars: his.ops } }).world;
  assert.equal(own(after).startedDate, "2016-03-04");
  // And the story's own line sends nobody.
  const story = splitArmyLines(nuclear, [line.replace(" | action: a-1", "")], { events, orders: ["a-1"], from: START, to: "2016-04-01", land });
  assert.equal(story.ops.length, 0);
  assert.equal(story.refused.length, 1);
});

test("he can call it off before it goes, bring it home after, and undo the word", () => {
  const w = world(), sent = march(w).world;
  assert.equal(withoutMarch(sent, "own-small-2016-03-01").warOrders.length, 0);
  assert.equal(withWarOrder(sent, { do: "home" }, { date: START, player: ME }).world.warOrders.length, 0);
  const kept = withRecordChange(w, sent, { source: "You (Wars)", date: START, round: 1, player: ME });
  assert.deepEqual(normalizeWarOrders((undoRecordChange(kept, kept.recordChanges[0].id).world || {}).warOrders), []);
  // Part of the way through: what it held is taken back, and it is over.
  const day = addGameDays(START, 12), on = play(sent, [12]);
  assert.ok(heldByHim(on, "Small") > 0 && heldByHim(on, "Small") < 1, `${heldByHim(on, "Small")}`);
  const leave = withWarOrder(on, { do: "leave", country: ARMY }, { date: day, player: ME });
  assert.match(leave.note, /is coming home/);
  const home = play(leave.world, [30], day);
  assert.equal(own(home).status, "ended");
  assert.equal(heldByHim(home, "Small"), 0);
  assert.deepEqual(home.regionOwnershipOverrides, w.regionOwnershipOverrides);
});

test("more of his join it there, and a country that listens to him comes in beside it", () => {
  const on = play(march(world({ builds: [squad] }), { name: "Zed Guard" }).world, [6]), day = addGameDays(START, 6);
  const more = withWarOrder(on, { do: "march", country: "Small", name: "Sentinels" }, { date: day, player: ME });
  assert.match(more.note, /^The Vanguard: 40 Sentinels, off to Small/);
  const both = play(more.world, [3], day);
  assert.equal(both.wars.filter((war) => war.own).length, 1);
  assert.deepEqual(own(both).fight.help.map((one) => one.force.name), ["Zed Guard", "Sentinels"]);
});

test("it is named as he says, then as the last one was, and never as a country", () => {
  assert.equal(armyName(world(), ME), "Zed Smith's army");
  const after = play(march(world()).world, [5]);
  assert.equal(armyName(after, ME), ARMY);
  assert.deepEqual(hisArmies(after), [ARMY]);
  assert.match(march(world(), { as: "Friend" }).problem, /is a country's name/);
  assert.match(march(world({ staff: 0 })).problem, /nobody free to send/);
  assert.match(march(world(), { country: "Narnia" }).problem, /isn't a country on the map/);
});

test("his Advisor can send it, with a war on or none, and is told what it is and what it holds", () => {
  const w = world(), grammar = armyGrammar(w, { date: START, player: ME, home: "Far" });
  assert.match(grammar, /do: march \| country: <whose land>.*Zed Guard \(40000\)/);
  assert.equal(armyGrammar(world({ staff: 0 }), { date: START, player: ME }), "");
  const done = fileArmyReply(w, "At once.\n[ARMY] do: march | country: Small | name: all | as: The Vanguard", { date: START, player: ME });
  assert.equal(done.reply, "At once.");
  assert.match(done.notes[0], /off to Small/);
  const after = play(done.world, [200]);
  assert.equal(hisArmiesSaid(after), "The Vanguard is his own army: no country, and nobody's but his. It holds all of Small, and what he says goes there.");
  assert.match(warsForAdvisor(after, { date: "2016-09-20", player: ME, home: "Far" }), /It holds all of Small/);
  assert.equal(hisArmiesSaid(w), "");
  // (No more than he agreed the wars may take of an Advisor message.)
  assert.ok(warsForAdvisor(play(done.world, [6]), { date: addGameDays(START, 6), player: ME, home: "Far" }).length <= 1770);
  const on = play(done.world, [6]);
  assert.match(skipWarsBlock(on, play(on, [10], addGameDays(START, 6)), { from: addGameDays(START, 6), to: addGameDays(START, 16), home: "Far" }), /The Vanguard attacks, putting in all of it that is there/);
});

test("the Wars page has his own army on it, and what changed says it", () => {
  const w = march(world()).world, on = play(w, [8]), card = warCards(on)[0];
  assert.equal(card.own, true);
  assert.match(card.armies[0].text, /^Yours, worth about 60,000 soldiers\. Fresh\.$/);
  assert.deepEqual(card.yours.map(({ text, country }) => [text, country]), [["40,000 guards of Zed Guard", ARMY]]);
  assert.match(warsChanged(w, on)[0], /^The Vanguard went to war with Small\./);
  // Who came in against him is said with it.
  const [war] = on.wars.filter((one) => one.own), more = { ...on, wars: on.wars.map((one) => (one === war ? { ...war, fight: { ...war.fight, news: [...war.fight.news, { date: war.fight.on, who: "Big", did: "joined", side: 1 }] } } : one)) };
  assert.match(warsChanged(w, more)[0], / Big came in on Small's side\.$/);
});

test("nobody fighting is said so, and what it holds is still his", () => {
  const after = play(march(world()).world, [200]);
  assert.match(warCards(after)[0].armies[0].text, /^Yours\. Nobody is fighting for it now\.$/);
});

test("why nobody can go is said: away, still being made, or nobody by that name (B-579)", () => {
  const w = { ...world(), hisUnits: [{ id: "unit-titans", name: "Titans", kind: "robot", made: [{ count: 5000, ready: "2016-04-01" }] }] }, all = march(w).world;
  assert.equal(march(w, { name: "Titans" }).problem, "5,000 Titans will be ready on 1 April.");
  assert.equal(march(all).problem, "Zed Guard: already away. 5,000 Titans will be ready on 1 April.");
  assert.equal(march(all, { name: "Zed Guard" }).problem, "Zed Guard: already away.");
  assert.match(march(w, { name: "Ghosts" }).problem, /nobody called "Ghosts"/);
});

test("an Action sends as many as it says, whoever he has, and those still being made at once (B-585)", () => {
  const titans = { id: "unit-titans", name: "Titans", kind: "robot", made: [{ count: 5000, ready: "2016-04-01" }, { count: 2000, ready: "2016-05-01" }] }, on = "2016-03-04", to = "2016-03-20";
  const skip = (w, ...lines) => splitArmyLines(w, lines.map((line) => `army | do: march | country: Small | ${line} | action: a-1`), { events: [{ date: on, impacts: { actionIds: ["a-1"] } }], orders: ["a-1"], from: START, to, land });
  const went = (said) => said.ops.map((op) => [op.force.name, op.force.count]), after = (w, said) => settleUnits(w, ME, said.units).world, have = (w, name) => forcesOf(w, { date: on }).find((one) => one.name === name)?.count;
  const w = { ...world({ staff: 4000, builds: [squad] }), hisUnits: [titans], person: { ...world().person, values: { fortune: 100 } } };
  // More than he has; as many as he has or fewer, nothing of his changes; and with no figure, all of them.
  for (const [count, sent, staff] of [["10,000", 10000, 10000], ["10 thousand", 10000, 10000], ["3000", 3000, 4000], ["", 4000, 4000]]) {
    const said = skip(w, `name: Zed Guard | count: ${count}`), then = after(w, said);
    assert.deepEqual([said.refused, went(said), have(then, "Zed Guard"), then.person.values.fortune], [[], [["Zed Guard", sent]], staff, 100], count);
    if (staff === 4000) assert.equal(then, w);
  }
  // Being made: those that he sends are ready that day, the first to come first, and the rest on their own day. None is paid for again.
  const part = skip(w, "name: Titans | count: 6000"), left = after(w, part);
  assert.deepEqual([went(part), left.hisUnits[0].made, left.person.values.fortune], [[["Titans", 6000]], [{ count: 1000, ready: "2016-05-01" }, { count: 6000, ready: on }], 100]);
  assert.deepEqual(went(skip(w, "name: Titans")), [["Titans", 7000]]);
  assert.deepEqual([went(skip(w, "name: Titans | count: 30,000,000")), readyOf(after(w, skip(w, "name: Titans | count: 30,000,000")).hisUnits[0], on)], [[["Titans", 3e7]], 3e7]);
  // Robots: a squad, and one on the bench.
  assert.deepEqual([went(skip(w, "name: Sentinels | count: 90")), have(after(w, skip(w, "name: Sentinels | count: 90")), "Sentinels")], [[["Sentinels", 90]], 90]);
  const bench = world({ staff: 0, builds: [{ ...squad, status: "building", ready: "2016-06-01" }] });
  assert.deepEqual([went(skip(bench, "name: Sentinels")), have(after(bench, skip(bench, "name: Sentinels")), "Sentinels")], [[["Sentinels", 40]], 40]);
  // "All" with a figure is that many in all; those away stay away, and as many as he says go besides; the same line twice is one.
  assert.equal(went(skip(w, "name: all | count: 3000")).reduce((sum, [, many]) => sum + many, 0), 3000);
  const away = march(w, { name: "Zed Guard" }).world, more = skip(away, "name: Zed Guard | count: 500", "name: Zed Guard | count: 500");
  assert.deepEqual([went(more), have(after(away, more), "Zed Guard")], [[["Zed Guard", 500]], 4500]);
  // Nobody by that name is still nobody, and only his own Action does any of it: the story's line and his page send what he has.
  assert.match(skip(w, "name: Ghosts | count: 5").refused[0].why, /nobody called "Ghosts"/);
  const story = splitArmyLines(w, ["army | do: march | country: Small | name: Titans | count: 9 | action: zz"], { orders: ["a-1"], from: START, to, land });
  assert.deepEqual([story.ops, story.units], [[], []]);
  assert.equal(march(w, { name: "Zed Guard", count: "10000" }).world.warOrders[0].force.count, 4000);
});

test("his page and what changed say what his army holds, that a country is his, and that it gets nowhere (B-581, B-582)", () => {
  const sent = march(world()).world, after = play(sent, [200]);
  assert.deepEqual(landsHeld(after), [{ army: ARMY, country: "Small", held: 9, of: 9, yours: true }]);
  assert.match(warsChanged(sent, after)[0], /^The war between The Vanguard and Small is over: .*\. Small is yours\.$/);
  assert.deepEqual(powerView(after, "Far", { date: "2016-10-01", player: ME }).elsewhere.filter((one) => one.foothold).map((one) => [one.country, one.title]), [["Small", "In charge"]]); // (B-580)
  const small = march(world({ staff: 500 })).world, stood = play(small, [60]), more = play(stood, [30], addGameDays(START, 60));
  assert.deepEqual(landsHeld(stood), []);
  assert.equal(warCards(stood)[0].how, "The Vanguard has taken no ground: Small is too strong for it. Send more of yours, or bring it home.");
  assert.equal(warsChanged(stood, more)[0], warCards(stood)[0].how);
  // Told to hold, it isn't said to be too weak; and the AI is told what it was.
  const holds = play(withWarOrder(stood, { do: "hold", country: ARMY }, { date: addGameDays(START, 60), player: ME }).world, [10], addGameDays(START, 60));
  assert.doesNotMatch(warCards(holds)[0].how, /too strong/);
  assert.match(warsForAdvisor(stood, { date: addGameDays(START, 60), player: ME, home: "Far" }), /Nobody is winning/);
});

test("robots still on his bench have a day too, when they are sent by name (B-593)", () => {
  const robots = (more) => ({ character: { possessions: [], builds: [{ name: "Sentinels", size: "robot", worker: true, count: 200, mark: 1, started: "2016-01-01", ready: "2016-02-01", status: "building", ...more }] } });
  assert.match(whyNobody(robots(), "Sentinels", "2016-01-10"), /^200 Sentinels will be ready on 1 February\.$/);
  assert.match(whyNobody(robots({ status: "ready", count: 0, coming: { count: 30, ready: "2016-03-02" } }), "Sentinels", "2016-01-10"), /30 Sentinels will be ready on 2 March/);
  assert.match(whyNobody(robots(), "Ghosts", "2016-01-10"), /nobody called "Ghosts"/);
});
