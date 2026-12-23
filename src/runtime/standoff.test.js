/*! Open Historia — a country that fights back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeCharacter } from "./character.js";
import { runDays } from "./countryDays.js";
import { sumsOf } from "./countrySums.js";
import { normalizeDeals } from "./deals.js";
import { advisorOfficeText } from "./hisOffice.js";
import { gripOf } from "./grip.js";
import { countriesHeLeads, frontedFor, leaderOf } from "./leadersChanged.js";
import { behindIt, movementsOf, withMovementIn } from "./movements.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { withStand } from "./races.js";
import { provinceTable } from "./regions/provinces.js";
import { heldNow, howNow, lawyerOf, standoffsPutRight, threatOpen } from "./standoff.js";
import { behindHim, wordOf } from "./takeover.js";
import { applyWorkerOp } from "./workers.js";
import { advisorVotesBlock, fileVoteReply, normalizeVotes, openVotes, skipVotesBlock, voteCards, voteThatStops } from "./votes.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05", at = { date, player, beats: [] };
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const game = (extra = {}) => ({
  regionOwnershipOverrides,
  person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 } }, schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: 38, stability: 79, headOfGovernment: "David Cameron" } } } },
  ...extra,
});
// A movement of a few million, and robots.
const strong = (robots = 4000, extra = {}) => {
  let { world } = withMovementIn(game(extra), { name: "New Dawn", place: "Leeds" }, { date });
  for (let i = 0; i < 5; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world;
  return { ...world, character: { ...world.character, identities: [{ name: "The Emperor", fame: 60 }], builds: [{ name: "Sentinel", does: "Guards", size: "robot", mark: 3, status: "ready", count: robots, worker: true }] } };
};
const demand = (world, row = {}) => withStand(world, { for: "rule", country: GB, ...row }, at).world;
const play = (world, to, from = date) => runDays(world, { from, to, beats: [] });
const race = (world) => world.votes.findLast((entry) => entry.race?.kind === "rule").race;
const robots = (world) => world.character.builds.find((one) => one.name === "Sentinel").count;
const people = (world) => behindIt(world, movementsOf(world)[0], GB, date).n;

test("somebody who doesn't worry them is laughed at, and nothing is done to him", () => {
  const world = demand(game()), { events } = play(world, "2016-06-04");
  assert.equal(howNow(world, openVotes(world, at).at(-1).id, date), "laughs");
  assert.deepEqual(events.map((event) => event.date), ["2016-06-04"]);
});

test("one who worries them and threatens nothing is hit back at, for what counts most first, and time stops the first time", () => {
  const start = strong(), world = demand(start);
  const stop = voteThatStops(world, { from: date, to: "2016-12-01", beats: [] });
  assert.equal(stop.date, "2016-05-10"); assert.equal(stop.name, "The United Kingdom hits back");
  const first = play(world, "2016-05-10");
  assert.match(first.events[0].title, /^Soldiers seize 600 robots$/); assert.equal(robots(first.world), 3400);
  const next = voteThatStops(first.world, { from: "2016-05-10", beats: [] });
  assert.equal(next.date, "2016-05-18"); assert.equal(next.name, "The police come for you");
  assert.equal(voteThatStops(play(first.world, "2016-05-18", "2016-05-10").world, { from: "2016-05-18", beats: [] }).date, "2016-06-04", "and after that only for the day itself");
  const whole = play(world, "2016-05-30").world;
  assert.deepEqual(race(whole).hits.map((one) => one.on), ["guns", "him", "people"]);
  assert.ok(people(play(world, "2016-05-26").world) < people(play(world, "2016-05-25").world));
  // The same however the days are cut, and kept in a save.
  const cut = play(play(play(world, "2016-05-10").world, "2016-05-13", "2016-05-10").world, "2016-05-30", "2016-05-13").world;
  assert.deepEqual(race(cut), race(whole)); assert.equal(robots(cut), robots(whole));
  assert.deepEqual(normalizeVotes(JSON.parse(JSON.stringify(whole.votes))).at(-1).race.hits, race(whole).hits);
});

test("a threat they believe keeps them off him; a bluff he let go doesn't the next time, and one he carried out counts for more", () => {
  const world = demand(strong(9000), { threat: "army" }), { world: refused, events } = play(world, "2016-06-10");
  assert.equal(howNow(world, openVotes(world, at).at(-1).id, date), "stalls");
  assert.equal(events.length, 1); assert.match(events[0].description, /had said that if they refused, his robots and guards would move in/);
  assert.equal(robots(refused), 9000);
  const word = (w, day) => wordOf(w, { player, date: day }).value;
  assert.equal(word(refused, "2016-06-10"), 1, "he has thirty days to do it");
  assert.ok(threatOpen(refused, GB, "2016-06-10")); assert.equal(threatOpen(refused, GB, "2016-07-20"), null);
  assert.ok(word(refused, "2016-07-20") < 1);
  const later = { date: "2016-07-20", player, beats: [] }, again = withStand(refused, { for: "rule", country: GB, threat: "army" }, later).world;
  assert.equal(howNow(again, openVotes(again, later).find((vote) => vote.race?.kind === "rule").id, later.date), "wavers");
  const did = withStand(refused, { do: "act", for: "rule" }, { ...at, date: "2016-06-12" });
  assert.match(did.note, /did it: his robots and guards hold the streets/); assert.ok(word(did.world, "2016-07-20") > 1);
  assert.match(withStand(did.world, { do: "act", for: "rule" }, { ...at, date: "2016-06-12" }).problem, /no threat standing/);
  // His word as somebody else is that man's own.
  assert.equal(wordOf(refused, { player, as: "The Emperor", date: "2016-07-20" }).value, 1);
});

test("done while the demand stands, it is felt, and there is nothing left to hold them off", () => {
  const few = demand(strong(9000), { threat: "army" }), id = openVotes(few, at).at(-1).id;
  assert.equal(howNow(few, id, date), "stalls");
  const done = withStand(few, { do: "act", for: "rule" }, at).world;
  const steady = (w) => behindHim(w, GB, { date, player }).steady;
  assert.ok(sumsOf(done, GB)); assert.ok(steady(done) < steady(few) - 3, `${steady(few)} ${steady(done)}`);
  assert.equal(howNow(done, id, date), "fights");
  assert.ok(play(done, "2016-05-12").events.length > 0);
});

test("a threat of nothing isn't one, and one can be made after the demand", () => {
  assert.equal(race(demand(strong(), { threat: "debt" })).threat, undefined);
  const world = demand(strong()), said = withStand(world, { for: "rule", country: GB, threat: "strike" }, at);
  assert.equal(race(said.world).threat, "strike"); assert.equal(said.world.votes.length, world.votes.length);
  assert.match(withStand(world, { for: "rule", country: GB, threat: "cut" }, at).problem, /nothing there to do that with/);
});

test("in a name nobody knows is his, they find the crowds and the robots and nothing else of his", () => {
  const deals = normalizeDeals({ deals: [{ id: "d1", with: GB, status: "accepted", signed: "2016-01-01", starts: "2016-01-01", state: { country: GB, does: "hospitals", size: "huge" } }] });
  const own = play(demand(strong(200, { deals })), "2016-06-03").world, hidden = play(demand(strong(200, { deals }), { as: "The Emperor" }), "2016-06-03").world;
  assert.ok(race(own).hits.some((one) => one.on === "need")); assert.equal(own.deals.deals[0].status, "off");
  assert.ok(!race(hidden).hits.some((one) => ["need", "money", "inside"].includes(one.on))); assert.equal(hidden.deals.deals[0].status, "accepted");
  assert.ok(!play(demand(strong(200), { as: "The Emperor" }), "2016-06-03").events.some((event) => `${event.title} ${event.description}`.includes("Marsh")));
});

test("what they seized is his again when he takes it or calls it off, and a threat called off is remembered", () => {
  const hit = play(demand(strong()), "2016-05-12").world;
  assert.equal(robots(hit), 3400);
  const off = withStand(hit, { do: "withdraw", for: "rule" }, { ...at, date: "2016-05-12" }).world;
  assert.equal(robots(off), 4000); assert.ok(!off.votes.some((entry) => entry.race?.kind === "rule"));
  const pushed = fileVoteReply(hit, `[PUSH] vote: The demand for the United Kingdom | side: ${player} | size: huge | what: a million march`, { ...at, date: "2016-05-12" }).world;
  const pushedMore = ["the army stays home", "a general strike", "two ministers walk out", "the banks close"].reduce((w, what) => fileVoteReply(w, `[PUSH] vote: The demand for the United Kingdom | side: ${player} | size: huge | what: ${what}`, { ...at, date: "2016-05-12" }).world, pushed);
  const won = play(pushedMore, "2016-06-04", "2016-05-12");
  assert.equal(leaderOf(won.world, GB).name, player); assert.equal(robots(won.world), 4000);
  assert.ok(won.events.at(-1).date < "2016-06-04", "ahead, they have three days left in them");
  const bluff = withStand(demand(strong(), { threat: "army" }), { do: "withdraw", for: "rule" }, at).world;
  assert.ok(wordOf(bluff, { player, date }).value < 1); assert.deepEqual(voteCards(bluff, at).filter((one) => one.kind === "rule"), []);
  assert.doesNotMatch(skipVotesBlock(bluff, { from: date, to: "2016-05-12", beats: [], orders: false }), /demand/);
});

test("where nobody can vote them out they go further", () => {
  const world = strong(); world.politicalActors.byPolity[GB].politicalSystem.representation = "elite_factions";
  assert.equal(robots(play(demand(world), "2016-05-10").world), 3000);
});

test("they come for him once they've gone for something of his, and his lawyer has him out", () => {
  const start = demand(strong()), run = (w, to = "2016-06-03", from = date) => play(w, to, from), taken = run(start, "2016-05-18");
  assert.match(taken.events.at(-1).title, /^Rowan Marsh is arrested$/);
  const held = heldNow(taken.world, "2016-05-18");
  assert.equal(held.until, "2016-05-20", "three days with an ordinary lawyer, and half of it with that crowd outside");
  assert.ok(people(taken.world) > people(run(start, "2016-05-17").world), "more people are behind him for it");
  assert.match(advisorVotesBlock(taken.world, { date: "2016-05-18", beats: [] }), /\[In custody\].*out on 2016-05-20/); assert.match(skipVotesBlock(taken.world, { from: "2016-05-18", to: "2016-05-25", beats: [], orders: false }), /\[In custody\]/);
  const out = play(taken.world, "2016-05-24", "2016-05-18");
  assert.match(out.events[0].title, /^Rowan Marsh is out$/); assert.equal(heldNow(out.world, "2016-05-24"), null); assert.doesNotMatch(skipVotesBlock(out.world, { from: "2016-05-24", to: "2016-05-25", beats: [], orders: false }), /custody/);
  // One of his own people is quicker, from the day he names them.
  const circle = { people: [{ name: "Livia Marchetti", group: "circle", status: "active" }, { name: "Priya Nair", group: "people", status: "active" }] }, own = { ...taken.world, circle };
  const named = withStand(own, { do: "lawyer", who: "Livia Marchetti" }, { ...at, date: "2016-05-18" });
  assert.equal(named.problem, undefined); assert.equal(lawyerOf(named.world), "Livia Marchetti"); assert.equal(heldNow(named.world, "2016-05-18").until, "2016-05-19");
  assert.match(withStand(own, { do: "lawyer", who: "Priya Nair" }, at).problem, /isn't one of your people/);
  assert.equal(lawyerOf({ ...named.world, character: normalizeCharacter(JSON.parse(JSON.stringify(named.world.character))) }), "Livia Marchetti", "kept in a save");
  // Out by an Action, or by his word in the chat, whatever the lawyer does.
  const free = fileVoteReply(taken.world, "[STAND] do: out", { ...at, date: "2016-05-18" }).world;
  assert.equal(heldNow(free, "2016-05-18"), null); assert.ok(!play(free, "2016-05-24", "2016-05-18").events.some((event) => /is out/.test(event.title)));
});

test("where nobody can vote them out he is in for longer; abroad there is a warrant, and it waits; nobody arrests a leader, or a name they can't put a face to", () => {
  const hard = strong(); hard.politicalActors.byPolity[GB].politicalSystem.representation = "elite_factions";
  assert.equal(heldNow(play(demand(hard), "2016-05-18").world, "2016-05-18").until, "2016-05-25");
  const abroad = strong(); abroad.person = { ...abroad.person, at: "France" };
  const wanted = play(demand(abroad), "2016-05-18").world;
  assert.ok(race(wanted).hits.at(-1).warrant); assert.equal(heldNow(wanted, "2016-05-18"), null);
  const back = play({ ...wanted, person: { ...wanted.person, at: GB } }, "2016-05-19", "2016-05-18");
  assert.match(back.events[0].title, /is arrested/); assert.ok(heldNow(back.world, "2016-05-19"));
  const hidden = play(demand(strong(), { as: "The Emperor" }), "2016-06-03").world;
  assert.ok(!race(hidden).hits.some((one) => one.on === "him"));
  const leader = strong(); leader.politicalActors.byPolity.France = { politicalSystem: { type: "semi_presidential", representation: "electoral" }, parties: [], leader: { name: player, title: "President" }, government: { approval: 50, stability: 60, headOfGovernment: player, headOfState: player } };
  assert.ok(!race(play(demand(leader), "2016-06-03").world).hits.some((one) => one.on === "him"));
});

test("the units he designed are rounded up as his robots are, and are his again", () => {
  const { character, ...rest } = strong(), { builds: _, ...bare } = character, hisUnits = [{ id: "unit-titans", name: "Titans", kind: "clone", badge: "infantry", since: date, good: {}, can: [], made: [{ count: 40000, ready: date }] }];
  const ready = (w) => w.hisUnits[0].made.reduce((sum, lot) => sum + lot.count, 0), hit = play(demand({ ...rest, character: bare, hisUnits }), "2016-05-10");
  assert.match(hit.events[0].title, /^Soldiers round up 6,000 fighters$/); assert.equal(ready(hit.world), 34000);
  assert.equal(normalizeVotes(JSON.parse(JSON.stringify(hit.world.votes))).at(-1).race.hits[0].took[0].unit, true);
  assert.equal(ready(withStand(hit.world, { do: "withdraw", for: "rule" }, { ...at, date: "2016-05-10" }).world), 40000);
});

// --- What B2 broke, 2026-12-23 ----------------------------------------------------------------------------------------------
const day = (date, more = {}) => ({ ...at, date, ...more });
const stand = (world, row, date_ = date) => withStand(world, row, day(date_)).world;
const push = (world, what, date_ = date) => fileVoteReply(world, `[PUSH] vote: The demand for the United Kingdom | side: ${player} | size: huge | what: ${what}`, day(date_)).world;

test("called off after a threat, he can ask again, and a word he kept is still kept", () => {
  const off = stand(demand(strong(), { threat: "army" }), { do: "withdraw", for: "rule" });
  assert.equal(withStand(off, { for: "rule", country: GB }, day("2016-07-01")).problem, undefined);
  const kept = stand(stand(demand(strong(), { threat: "army" }), { do: "act", for: "rule" }), { do: "withdraw", for: "rule" });
  assert.ok(wordOf(kept, { player, date }).value > 1);
  const two = demand(demand(strong(), { country: "France" }), { threat: "army" });
  assert.match(withStand(two, { do: "act" }, at).note, /did it/); assert.match(withStand(two, { do: "withdraw", for: "rule" }, at).problem, /Which one: the demand for France, or for the United Kingdom\?/);
});

test("a name nobody knows is his is what they know him by, everywhere, and a name nobody can place is hidden too", () => {
  let world = demand(strong(), { as: "The Emperor" });
  const told = skipVotesBlock(world, { from: date, to: "2016-05-12", beats: [], orders: false });
  assert.match(told, /The Emperor \d/); assert.doesNotMatch(told, /Marsh|Sentinel|New Dawn/);
  for (let i = 0; i < 8; i += 1) world = push(world, `deed ${i}`);
  const won = play(world, "2016-06-04");
  assert.match(won.events.at(-1).title, /gives in to The Emperor/); assert.ok(!won.events.some((event) => /Marsh/.test(event.title + event.description)));
  assert.equal(leaderOf(won.world, GB).name, "The Emperor"); assert.deepEqual(countriesHeLeads(won.world, player), [GB]);
  assert.match(advisorOfficeText(won.world, player), /He leads the United Kingdom as The Emperor, and nobody there knows who that is/);
  assert.ok(!play(demand(strong(), { as: "Emperor" }), "2016-06-03").events.some((event) => /Marsh/.test(event.title)));
});

test("a movement the police broke up stays broken up", () => {
  const few = (() => { let { world } = withMovementIn(game(), { name: "New Dawn", place: "Leeds" }, { date }); for (let i = 0; i < 3; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world; return { ...world, character: { ...world.character, builds: strong(300).character.builds } }; })();
  const hit = play(demand(few), "2016-05-10").world, n = people(hit);
  assert.ok(n < people(few)); assert.equal(people(play(hit, "2016-05-17", "2016-05-10").world), n);
  assert.equal(people(play(JSON.parse(JSON.stringify({ ...hit, character: normalizeCharacter(hit.character) })), "2016-05-17", "2016-05-10").world), n, "and in a save");
});

test("a contract torn up is over whatever its last day was, and runs again when the country is his", () => {
  const deals = normalizeDeals({ deals: [{ id: "d1", with: GB, status: "accepted", signed: "2016-01-01", starts: "2016-01-01", ends: "2018-01-01", state: { country: GB, does: "hospitals", size: "huge" } }] });
  const hit = play(demand(strong(200, { deals })), "2016-06-03").world, need = (w) => behindHim(w, GB, { date: "2016-06-03", player }).rows.find((row) => row.key === "need").got;
  assert.equal(hit.deals.deals[0].status, "off"); assert.equal(need(hit), 0);
  let won = hit; for (let i = 0; i < 12; i += 1) won = push(won, `deed ${i}`, "2016-06-03");
  won = play(won, "2016-06-04", "2016-06-03").world;
  assert.equal(leaderOf(won, GB).name, player); assert.equal(won.deals.deals[0].status, "accepted"); assert.equal(won.deals.deals[0].ends, "2018-01-01");
});

test("robots seized are his again though he renamed the rest, or sold them all", () => {
  const hit = play(demand(strong()), "2016-05-12").world, off = (op, more) => stand({ ...hit, character: applyWorkerOp(hit.character, op, { name: "Sentinel", ...more }, { date }).character }, { do: "withdraw", for: "rule" }, "2016-05-12").character.builds;
  assert.deepEqual(off("name", { called: "Guardian", to: "Guardian" }).map((one) => one.count), [4000]);
  assert.deepEqual(off("lose", { quantity: "all" }).map((one) => [one.name, one.count, one.size]), [["Sentinel", 600, "robot"]]);
});

test("time stops the day they give in, and the day he comes home to a warrant; and nothing is done to him inside the skip he asks in", () => {
  let world = demand(strong(9000)); for (let i = 0; i < 7; i += 1) world = push(world, `deed ${i}`);
  const stop = voteThatStops(world, { from: date, beats: [] }), end = play(world, "2016-06-04").events.at(-1);
  assert.match(end.title, /gives in/); assert.equal(stop.date, end.date); assert.ok(stop.date < "2016-06-04");
  const abroad = strong(); abroad.person = { ...abroad.person, at: "France" };
  const wanted = play(demand(abroad), "2016-05-18").world, home = { ...wanted, person: { ...wanted.person, at: GB } };
  assert.equal(voteThatStops(home, { from: "2016-05-18", beats: [] }).name, "The police come for you");
  assert.equal(voteThatStops(home, { from: "2016-05-18", beats: [] }).date, "2016-05-19");
  const inside = withStand(strong(), { for: "rule", country: GB }, day(date, { after: "2016-07-01" })).world;
  assert.equal(race(inside).begun, "2016-07-01"); assert.equal(race(inside).date, "2016-07-31"); assert.equal(play(inside, "2016-07-01").events.length, 0);
});

test("the country is his: nobody holds him any more; and called off, he is out when his lawyer said", () => {
  const hard = strong(); hard.politicalActors.byPolity[GB].politicalSystem.representation = "elite_factions";
  let taken = play(demand(hard), "2016-05-18").world; assert.ok(heldNow(taken, "2016-05-18"));
  const off = stand(taken, { do: "withdraw", for: "rule" }, "2016-05-18"); assert.ok(heldNow(off, "2016-05-18"));
  assert.match(play(off, "2016-06-04", "2016-05-18").events.map((event) => event.title).join(), /Rowan Marsh is out/);
  for (let i = 0; i < 9; i += 1) taken = push(taken, `deed ${i}`, "2016-05-18");
  const won = play(taken, "2016-05-22", "2016-05-18"); assert.deepEqual(countriesHeLeads(won.world, player), [GB]); assert.equal(heldNow(won.world, "2016-05-22"), null);
});

test("what a turn told of it is put right by the days as the turn leaves them", () => {
  const one = (title, on = "2016-05-18", description = "x") => ({ date: on, title, description }), told = [one("Rowan Marsh is arrested"), one("Soldiers seize 600 robots", "2016-05-26")], events = [{ ...one("The weather"), id: "e1" }, { ...told[0], id: "e2" }, { ...told[1], id: "e3" }];
  assert.equal(standoffsPutRight(events, told, told), events);
  const right = standoffsPutRight(events, told, [one("The United Kingdom puts out a warrant for Rowan Marsh"), one("Police break up New Dawn's marches", "2016-05-27")], (event) => ({ ...event, id: "new" }));
  assert.deepEqual(right.map((event) => [event.id, event.title]), [["e1", "The weather"], ["e2", "The United Kingdom puts out a warrant for Rowan Marsh"], ["new", "Police break up New Dawn's marches"]]);
});

test("broken rows in a save are left out", () => {
  const votes = JSON.parse(JSON.stringify(play(demand(strong()), "2016-05-12").world.votes)); votes.at(-1).race.hits[0].took = [null, { name: "" }, { name: "Sentinel", n: "600" }];
  assert.deepEqual(normalizeVotes(votes).at(-1).race.hits[0].took, [{ name: "Sentinel", n: 600 }]);
});

test("second round: his own name is no other name, a slip finds the one he means, and one found out is no secret", () => {
  for (const as of ["Rowan Marsh", "himself", "none"]) assert.equal(race(demand(strong(), { as })).as, undefined);
  assert.equal(race(demand(strong(), { as: "Emperor" })).as, "The Emperor"); assert.equal(race(demand(strong(), { as: "The Phantom" })).as, "The Phantom");
  const won = runDays(strong(), { from: date, to: "2016-05-08", beats: [], given: { stands: [{ for: "rule", country: GB, as: "The Emperor", size: "wins", player, date: "2016-05-07" }] } }).world, out = { ...won, character: { ...won.character, identities: [{ name: "The Emperor", fame: 60, status: "burned" }] } };
  assert.equal(gripOf(won, GB, { date: "2016-05-08", player, people: [] }).masked, true); assert.deepEqual(frontedFor(out), []);
  assert.doesNotMatch(advisorOfficeText(out, player), /nobody there knows/); assert.deepEqual(countriesHeLeads(out, player), [GB]);
});

test("second round: he is where he lived that day, whatever the turn leaves; and a refusal doesn't call off a warrant", () => {
  const abroad = strong(); abroad.person = { ...abroad.person, at: "France", home: "France" };
  const wanted = play(demand(abroad), "2016-06-04").world, moved = { ...wanted, person: { ...wanted.person, at: GB, home: GB, moves: [{ date: "2016-06-20", from: "France", to: GB, note: "" }] } };
  assert.ok(race(wanted).hits.some((one) => one.warrant));
  const back = play(moved, "2016-06-25", "2016-06-04");
  assert.deepEqual(back.events.map((event) => [event.date, event.title]).slice(0, 1), [["2016-06-20", "Rowan Marsh is arrested"]]);
  assert.equal(voteThatStops({ ...moved, person: { ...moved.person, moves: [] } }, { from: "2016-06-04", beats: [] }).date, "2016-06-05");
});

test("second round: a demand made in the middle of a skip is answered after it, however long the skip was", () => {
  const made = (after) => { let world = withStand(strong(), { for: "rule", country: GB }, day("2016-05-08", { after })).world; for (let i = 0; i < 8; i += 1) world = push(world, `deed ${i}`, "2016-05-08"); return play(world, after, "2016-05-08"); };
  assert.equal(made("2016-05-20").events.length, 0); assert.equal(made("2016-06-14").events.length, 0);
});

test("second round: what his army holds of a country steadies nobody, and new events stand in their place by the day", () => {
  const world = strong(), areas = provinceTable().filter((one) => one.from === GB).flatMap((one) => one.areas), half = areas.slice(0, Math.floor(areas.length / 2)), own = { id: "own-1", title: "War", status: "active", own: true, his: true, sideA: ["Marsh's army"], sideB: [GB], startedDate: date };
  const taken = { ...world, wars: [own], regionOwnershipOverrides: { ...world.regionOwnershipOverrides, ...Object.fromEntries(half.map((id) => [id, "Marsh's army"])) }, regionSovereigntyOverrides: Object.fromEntries(half.map((id) => [id, GB])) };
  assert.ok(Math.abs(behindHim(taken, GB, { date, player }).steady - 40) <= 2);
  const events = ["2016-05-01", "2016-05-10", "2016-05-20"].map((on, n) => ({ id: `e${n}`, date: on, title: `t${n}`, description: "" }));
  assert.deepEqual(standoffsPutRight(events, [], [{ date: "2016-05-12", title: "new", description: "" }]).map((event) => event.title), ["t0", "t1", "new", "t2"]);
});
