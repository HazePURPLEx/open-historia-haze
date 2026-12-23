/*! Open Historia — demanding a country © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { gripOf } from "./grip.js";
import { advisorOfficeText, skipOfficeBlock } from "./hisOffice.js";
import { countriesHeLeads, frontedFor, leaderOf } from "./leadersChanged.js";
import { withMovementIn } from "./movements.js";
import { fileParagonReply } from "./paragonsLedger.js";
import { provinceTable } from "./regions/provinces.js";
import { raceFor, withStand } from "./races.js";
import { behindHim } from "./takeover.js";
import { fileVoteReply, openVotes, sharesOf, skipVotesBlock, voteThatStops } from "./votes.js";

const player = "Rowan Marsh", GB = "United Kingdom", KSA = "Saudi Arabia", date = "2016-05-05", at = { date, player, beats: [] };
// The map as it is on the first day: every area its own country's.
const regionOwnershipOverrides = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const game = (extra = {}) => ({
  regionOwnershipOverrides,
  person: { home: GB, at: GB, stats: [{ key: "publicProfile", label: "Public profile", value: 20 }], values: { publicProfile: 20 } },
  schedule: { settings: { home: "Hackney, London" } },
  politicalActors: { byPolity: {
    [GB]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, parties: [], leader: { name: "David Cameron", title: "Prime Minister" }, government: { approval: 38, stability: 60, headOfGovernment: "David Cameron" } },
    [KSA]: { politicalSystem: { type: "absolute_monarchy", representation: "elite_factions" }, parties: [], government: { headOfState: "King Salman", headOfGovernment: "King Salman", stability: 60 }, leader: { name: "King Salman", title: "King" } },
  } },
  ...extra,
});
const got = (world, key, more = {}) => behindHim(world, GB, { date, player, ...more }).rows.find((row) => row.key === key).got;
// A movement of millions, and four thousand robots of his.
const strong = () => {
  let { world } = withMovementIn(game(), { name: "New Dawn", place: "Leeds" }, { date });
  for (let i = 0; i < 6; i += 1) world = fileParagonReply(world, `[LEDGER] movement update | name: New Dawn | grew: huge | why: rally ${i}`, { date }).world;
  return { ...world, character: { ...world.character, builds: [{ name: "Sentinel", does: "Guards", size: "robot", mark: 3, status: "ready", count: 40000, worker: true }] } };
};

test("with nothing behind him they hold out, and it costs him nothing", () => {
  const world = game(), asked = raceFor(world, { for: "rule", country: GB }, at);
  assert.ok(asked.answer.days === 30 && asked.behind.share < 20);
  const { world: next, note } = withStand(world, { for: "rule", country: GB }, at);
  assert.match(note, /demands the United Kingdom, by 4 June 2016/);
  assert.match(withStand(next, { for: "rule", country: GB }, at).problem, /already/);
  assert.equal(voteThatStops(next, { from: date, to: "2016-12-01", beats: [] })?.date, "2016-06-04");
  const passed = runDays(next, { from: date, to: "2016-06-04", beats: [] });
  assert.match(passed.events.at(-1).title, /holds out against Rowan Marsh/);
  assert.equal(leaderOf(passed.world, GB).name, "David Cameron");
  assert.ok(!withStand(passed.world, { for: "rule", country: GB }, { ...at, date: "2016-06-05" }).problem, "he can ask again");
});

test("crowds, robots and a name they fear each count: a steady country digs in, and a shaky one gives in within three days", () => {
  const steady = strong(), world = structuredClone(steady); world.politicalActors.byPolity[GB].government.stability = 40;
  assert.ok(got(world, "people") > 15 && got(world, "guns") > 30);
  const feared = { ...world, character: { ...world.character, identities: [{ name: "The Emperor", fame: 90 }] } };
  assert.ok(got(feared, "fear", { as: "The Emperor" }) > got(world, "fear"));
  const asked = raceFor(world, { for: "rule", country: GB }, at);
  assert.ok(asked.behind.takes > asked.behind.steady); assert.equal(asked.answer.days, 3);
  const firm = raceFor(steady, { for: "rule", country: GB }, at); assert.ok(firm.behind.sum > firm.behind.steady && firm.behind.sum < firm.behind.takes, "more than steady is not enough"); assert.equal(firm.answer.days, 30);
  const { world: next } = withStand(world, { for: "rule", country: GB }, at), day = openVotes(next, at).find((vote) => vote.race?.kind === "rule").date;
  const passed = runDays(next, { from: date, to: day, beats: [] });
  assert.match(passed.events.at(-1).title, /^The United Kingdom gives in to Rowan Marsh$/);
  assert.equal(leaderOf(passed.world, GB).name, player);
  assert.deepEqual(countriesHeLeads(passed.world, player), [GB]);
  assert.match(withStand(passed.world, { for: "rule", country: GB }, { ...at, date: day }).problem, /yours already/);
});

test("what he brings before the day moves it, and what he says of it reaches the AI only while it is open", () => {
  const { world } = withStand(game(), { for: "rule", country: GB }, at), share = (w) => sharesOf(openVotes(w, at).find((vote) => vote.race?.kind === "rule"), w)[0].share;
  const pushed = fileVoteReply(world, `[PUSH] vote: The demand for the United Kingdom | side: ${player} | size: huge | what: a million march`, at);
  assert.equal(pushed.notes.length, 1); assert.ok(share(pushed.world) > share(world));
  assert.match(skipVotesBlock(world, { from: date, to: "2016-05-12", beats: [], orders: false }), /demands it hand itself over/);
  assert.doesNotMatch(skipVotesBlock(game(), { from: date, to: "2016-05-12", beats: [], orders: false }), /demand/);
});

test("somebody may front it: it is his all the same, until they are gone", () => {
  // (Written in an Action that he takes it: it happens on that day, whatever the numbers were.)
  const day = "2016-05-20", { world: won, events } = runDays(game(), { from: date, to: "2016-06-04", beats: [], given: { stands: [{ for: "rule", country: KSA, front: "Denise Okafor", size: "wins", player, date: day }] } });
  assert.match(events.at(-1).title, /^Saudi Arabia gives in to Rowan Marsh$/); assert.equal(events.at(-1).date, day);
  assert.equal(leaderOf(won, KSA).name, "Denise Okafor"); assert.equal(leaderOf(won, KSA).title, "Ruler");
  assert.deepEqual(frontedFor(won), [{ country: KSA, front: "Denise Okafor" }]);
  assert.ok(countriesHeLeads(won, player).includes(KSA)); assert.equal(gripOf(won, KSA, { date: day, player }).value, 100);
  assert.match(advisorOfficeText(won, player), /runs Saudi Arabia from behind Denise Okafor, who leads it in name\..*\[LAW\]/); assert.match(skipOfficeBlock(won, player), /it does what he orders and nothing he did not/);
  const other = withStand(won, { for: "rule", country: KSA, front: "Priya Nair" }, { ...at, date: day }).world;
  assert.equal(leaderOf(other, KSA).name, "Priya Nair"); assert.deepEqual(frontedFor(other), [{ country: KSA, front: "Priya Nair" }]);
  const himself = withStand(other, { for: "rule", country: KSA, front: player }, { ...at, date: day }).world;
  assert.equal(leaderOf(himself, KSA).name, player); assert.deepEqual(frontedFor(himself), []); assert.deepEqual(countriesHeLeads(himself, player), [KSA]);
  const kings = structuredClone(won); kings.politicalActors.byPolity[KSA] = structuredClone(game().politicalActors.byPolity[KSA]);
  assert.deepEqual(frontedFor(kings), []); assert.ok(gripOf(kings, KSA, { date: day, player }).value < 100);
});
