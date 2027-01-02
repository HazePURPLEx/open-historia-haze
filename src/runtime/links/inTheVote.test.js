/*! Open Historia — what he brings down from space, in the next vote: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { runDays } from "../countryDays.js";
import { supportMoved, withSumsBegun } from "../countrySums.js";
import { provinceTable } from "../regions/provinces.js";
import { voteCards } from "../votes.js";
import { BARS, withYourStatsBegun, yourStatRows } from "../yourStats.js";
import { spaceInVote } from "./inTheVote.js";

const GB = "United Kingdom", DAY = "2016-02-01", VOTE = { id: "eu", country: GB, date: "2018-02-01", government: "Remain", sides: [] };
const map = Object.fromEntries(provinceTable().flatMap((one) => one.areas.map((area) => [area, one.from])));
const sells = (many, country = GB) => ({ hisSpace: { on: DAY, age: { on: DAY, tree: { found: ["Orbital Dock", "Sun Power"].map((name) => ({ name, on: "2016-01-01" })) }, sells: [{ id: "sale-1", country, what: "power", many, since: DAY, on: DAY }] } } });
const game = (more = {}) => withSumsBegun(withYourStatsBegun({ regionOwnershipOverrides: map, person: { home: GB, name: "Rowan Marsh", stats: yourStatRows(), values: Object.fromEntries(BARS.map(({ key }) => [key, 0])) }, schedule: { settings: { home: "London" } }, character: { cash: 0, turf: [], identities: [] },
  politicalActors: { byPolity: { [GB]: { parties: [], government: { approval: 40, stability: 60 }, leader: { name: "David Cameron" } } } }, ...more }), GB, DAY);
const later = (world, to) => runDays(world, { from: DAY, to, beats: [], given: {} }).world;

test("the points are those the country's own days come to, with and without what he sends", () => {
  const with_ = game(sells(4)), without = game();
  for (const to of ["2017-02-01", "2018-02-01"]) { const moved = (supportMoved(later(with_, to), GB) - supportMoved(later(without, to), GB)) / 10, said = spaceInVote(later(with_, to), { ...VOTE, date: "2019-02-01" }, to, 10); assert.ok(moved > 0.1); assert.ok(Math.abs(said.now - moved) <= 0.051, `${said.now} ${moved}`); }
  const moved = (supportMoved(later(with_, VOTE.date), GB) - supportMoved(later(without, VOTE.date), GB)) / 10, said = spaceInVote(with_, VOTE, DAY, 10); assert.equal(said.now, 0); assert.ok(Math.abs(said.then - moved) <= 0.051, "and what it will be by the vote is told beforehand");
});
test("nothing where nothing of his comes down, for a vote of another country, one with no government in it, and one that is over", () => {
  assert.equal(spaceInVote(game(), VOTE, DAY, 10), null); assert.equal(spaceInVote(game(sells(4, "France")), VOTE, DAY, 10), null);
  for (const more of [{ government: undefined }, { result: {} }, { of: "MPs" }, { date: DAY }]) assert.equal(spaceInVote(game(sells(4)), { ...VOTE, ...more }, DAY, 10), null);
});
test("it is on the vote's card, for the government's side", () => {
  const card = (world) => voteCards(later(world, "2016-04-01"), { date: "2016-04-01", beats: [{ id: "cal-2016-06-24-britain-votes-to-leave-the-eu" }] }).find((one) => one.id === "eu-referendum-2016"), seen = card(game(sells(40))); assert.equal(seen.space.side, "Remain"); assert.ok(seen.space.then > 0); assert.equal(card(game()).space, undefined);
});
