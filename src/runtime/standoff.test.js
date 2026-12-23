/*! Open Historia — a country that fights back © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { sumsOf } from "./countrySums.js";
import { normalizeDeals } from "./deals.js";
import { leaderOf } from "./leadersChanged.js";
import { behindIt, movementsOf, withMovementIn } from "./movements.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { withStand } from "./races.js";
import { provinceTable } from "./regions/provinces.js";
import { howNow, threatOpen } from "./standoff.js";
import { behindHim, wordOf } from "./takeover.js";
import { fileVoteReply, normalizeVotes, openVotes, skipVotesBlock, voteCards, voteThatStops } from "./votes.js";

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
  assert.equal(voteThatStops(first.world, { from: "2016-05-10", beats: [] }).date, "2016-06-04", "only the first time");
  const whole = play(world, "2016-05-30").world;
  assert.deepEqual(race(whole).hits.map((one) => one.on).slice(0, 2), ["guns", "people"]);
  assert.ok(people(whole) < people(play(start, "2016-05-30").world));
  // The same however the days are cut, and kept in a save.
  const cut = play(play(play(world, "2016-05-10").world, "2016-05-13", "2016-05-10").world, "2016-05-30", "2016-05-13").world;
  assert.deepEqual(race(cut), race(whole)); assert.equal(robots(cut), robots(whole));
  assert.deepEqual(normalizeVotes(JSON.parse(JSON.stringify(whole.votes))).at(-1).race.hits, race(whole).hits);
});

test("a threat they believe keeps them off him; a bluff he let go doesn't the next time, and one he carried out counts for more", () => {
  const world = demand(strong(), { threat: "army" }), { world: refused, events } = play(world, "2016-06-10");
  assert.equal(events.length, 1); assert.match(events[0].description, /had said that if they refused, his robots and guards would move in/);
  assert.equal(robots(refused), 4000);
  const word = (w, day) => wordOf(w, { player, date: day }).value;
  assert.equal(word(refused, "2016-06-10"), 1, "he has thirty days to do it");
  assert.ok(threatOpen(refused, GB, "2016-06-10")); assert.equal(threatOpen(refused, GB, "2016-07-20"), null);
  assert.ok(word(refused, "2016-07-20") < 1);
  const later = { date: "2016-07-20", player, beats: [] }, again = withStand(refused, { for: "rule", country: GB, threat: "army" }, later).world;
  assert.equal(howNow(again, openVotes(again, later).find((vote) => vote.race?.kind === "rule").id, later.date), "fights");
  const did = withStand(refused, { do: "act", for: "rule" }, { ...at, date: "2016-06-12" });
  assert.match(did.note, /did it: his robots and guards hold the streets/); assert.ok(word(did.world, "2016-07-20") > 1);
  assert.match(withStand(did.world, { do: "act", for: "rule" }, { ...at, date: "2016-06-12" }).problem, /no threat standing/);
  // His word as somebody else is that man's own.
  assert.equal(wordOf(refused, { player, as: "The Emperor", date: "2016-07-20" }).value, 1);
});

test("done while the demand stands, it is felt, and there is nothing left to hold them off", () => {
  const few = demand(strong(200), { threat: "strike" }), id = openVotes(few, at).at(-1).id;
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
  const pushedMore = fileVoteReply(pushed, `[PUSH] vote: The demand for the United Kingdom | side: ${player} | size: huge | what: the army stays home`, { ...at, date: "2016-05-12" }).world;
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
