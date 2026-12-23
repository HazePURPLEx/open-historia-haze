/*! Open Historia — a movement of his, and how many are behind it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { backersOf, behindIt, movementsNow, movementsOf, withMovementIn, withMovementSide } from "./movements.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { withStand } from "./races.js";
import { voteNight } from "./regions/index.js";
import { provinceTable } from "./regions/provinces.js";
import { openVotes } from "./votes.js";

const player = "Rowan Marsh", GB = "United Kingdom", date = "2016-05-05";
const parties = [["conservative-party", "Conservative and Unionist Party", "Conservatives", 37], ["labour-party", "Labour Party", "Labour", 30], ["ukip", "UK Independence Party", "UKIP", 13]]
  .map(([id, name, shortName, percent]) => ({ id, name, shortName, support: { percent, basis: "generated-estimate" } }));
// The map as it is on the first day: every area its own country's.
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const game = () => ({
  regionOwnershipOverrides,
  person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 } },
  schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: { [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties, leader: { name: "David Cameron", title: "Prime Minister" },
    government: { approval: 38, stability: 79, headOfGovernment: "David Cameron", rulingPartyIds: ["conservative-party"], nextElection: { status: "scheduled", kind: "legislative", earliestDate: "2020-05-07", latestDate: "2020-05-07" } } } } },
});
const begun = (place = "Leeds") => withMovementIn(game(), { name: "New Dawn", creed: "Work for everyone", place }, { date });
const one = (world) => movementsOf(world)[0];

test("there is none until he begins one, and it begins where he says", () => {
  const world = game();
  assert.equal(runDays(world, { from: date, to: "2017-05-05", beats: [] }).world.character?.movements?.length || 0, 0);
  const { world: next, note } = begun();
  assert.match(note, /New Dawn is founded, in Leeds/);
  assert.deepEqual(Object.keys(one(next).backers.by).length, 1);
  assert.ok(backersOf(one(next)) > 500, "his name brings some on the first day");
  assert.equal(one(next).countries[0].name, GB);
  assert.match(withMovementIn(world, { name: "New Dawn", place: "Nowhere at all" }, { date }).problem, /isn't a place on the map/);
  assert.match(withMovementIn(world, { name: "" }, { date }).problem, /called/);
});

test("it grows by itself on the first of the month, the same however the days are cut, and never shrinks", () => {
  const { world } = begun(), whole = runDays(world, { from: date, to: "2017-05-05", beats: [] }).world;
  assert.ok(backersOf(one(whole)) > 2 * backersOf(one(world)));
  const half = runDays(world, { from: date, to: "2016-11-17", beats: [] }).world, cut = runDays(half, { from: "2016-11-17", to: "2017-05-05", beats: [] }).world;
  assert.deepEqual(one(cut).backers, one(whole).backers);
  let last = 0;
  for (const to of ["2016-06-01", "2016-07-01", "2016-08-01"]) { const n = backersOf(one(runDays(world, { from: date, to, beats: [] }).world)); assert.ok(n >= last); last = n; }
});

test("what he does for it wins more at once: where he did it, or all over the country", () => {
  const { world } = begun(), said = (text) => fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | ${text} | why: a rally`, { date }).world;
  const there = said("grew: large | place: Leeds"), all = said("grew: large");
  assert.equal(Object.keys(one(there).backers.by).length, 1);
  assert.ok(Object.keys(one(all).backers.by).length > 5, "it is heard of everywhere");
  assert.ok(backersOf(one(all)) > 100000);
  assert.ok(backersOf(one(said("grew: huge"))) > backersOf(one(all)));
  assert.equal(backersOf(one(said("grew: enormous"))), backersOf(one(world)), "a size that isn't one of the four is nothing");
});

test("a strength the story gives it brings the people for it", () => {
  const { world } = begun();
  const strong = movementsNow({ ...world, character: { ...world.character, movements: [{ ...one(world), countries: [{ name: GB, strength: "mainstream" }] }] } }, date);
  assert.ok(behindIt(strong, one(strong), GB, date).share >= 0.029);
});

test("it takes a side in a vote once, because he said so", () => {
  const { world } = begun(), beats = [{ id: "leave-vote", title: "The European Union referendum", date: "2016-06-23" }];
  const open = openVotes(world, { date, beats, player }), about = open.find((vote) => vote.country === GB && vote.sides.length);
  assert.ok(about, "there is a vote to take a side in");
  const side = about.sides[0].name, first = withMovementSide(world, { name: "New Dawn", vote: about.id, side }, { date, open });
  assert.ok(!first.problem, first.problem);
  const again = withMovementSide(first.world, { name: "New Dawn", vote: about.id, side }, { date, open: openVotes(first.world, { date, beats, player }) });
  assert.match(again.problem, /has taken a side in it already/);
});

test("made a party, those behind it vote for it, and its seats are where they are", () => {
  let { world } = begun();
  for (let i = 0; i < 6; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | place: Leeds | why: rally ${i}`, { date }).world;
  const founded = withStand(world, { for: "party", party: "New Dawn", country: GB }, { date, player, beats: [] });
  assert.ok(!founded.problem, founded.problem);
  const list = founded.world.politicalActors.byPolity[GB].parties, mine = list.find((party) => party.name === "New Dawn");
  assert.ok(mine.support.percent > 1, JSON.stringify(mine));
  assert.ok(list.find((party) => party.id === "labour-party").support.percent < 30, "the old ones have fewer");
  assert.equal(one(founded.world).countries[0].strength, "party");
  const vote = openVotes(founded.world, { date, beats: [], player }).find((each) => each.race?.kind === "country");
  const passed = runDays(founded.world, { from: "2020-05-01", to: "2020-05-07", beats: [] }).world, night = voteNight(passed, vote.id, { beats: [] });
  assert.ok(night.at(-1).electors["New Dawn"] > 0, "it wins seats");
});
