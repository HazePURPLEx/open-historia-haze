/*! Open Historia — Britain after 2016: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/laterBritain.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { addGameDays } from "./gameDates.js";
import { britishAhead, britishText, BRITISH_DAYS } from "./laterBritain.js";
import { LATER_YEARS } from "./laterYears.js";
import { leaderOf } from "./leadersChanged.js";
import { historyOfCountry } from "./regions/his/historyChanged.js";
import { electorsOf, voteNight } from "./regions/votesHere.js";
import { SEATS } from "./seats.js";
import { seatsNow } from "./theHouse.js";
import { daysToVote, nextElectionOf, openVotes, skipVotesBlock, voteDays, votesOf, withPush } from "./votes.js";

const UK = "United Kingdom", TRUMP_16 = { id: "cal-2016-11-08-donald-trump-wins-the-us-election", date: "2016-11-08", title: "Donald Trump Wins the US Election", text: "x" };
const beats = [TRUMP_16, ...LATER_YEARS];
const party = (id, name, shortName, percent, more = {}) => ({ id, name, shortName, support: { percent, basis: "generated-estimate" }, ...more });
const world = ({ leader = "Theresa May", home = UK, ...more } = {}) => ({
  person: { name: "Rowan Marsh", home }, character: { identities: [] },
  politicalActors: { schemaVersion: 6, byPolity: { [UK]: {
    polityKey: UK, politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, leader: { name: leader, title: "Prime Minister" },
    government: { headOfGovernment: { name: leader, title: "Prime Minister" }, headOfState: "Queen Elizabeth II", rulingPartyIds: ["conservative-party"], approval: 42, stability: 72, nextElection: { status: "scheduled", kind: "legislative", earliestDate: "2020-05-07", latestDate: "2020-05-07" } },
    parties: [party("conservative-party", "Conservative and Unionist Party", "Conservatives", 37, { ruling: true }), party("labour-party", "Labour Party", "Labour", 30), party("liberal-democrats", "Liberal Democrats", "Lib Dems", 8), party("scottish-national-party", "Scottish National Party", "SNP", 5), party("ukip", "UK Independence Party", "UKIP", 13)],
  } } }, ...more,
});
const reload = (w) => JSON.parse(JSON.stringify(w));
const play = (w, from, to, given = {}) => runDays(w, { from, to, beats, given });
const leads = (w) => leaderOf(w, UK).name;
const seats = (w, id) => electorsOf(w, votesOf(w, beats).find((vote) => vote.id === id), UK).count;

test("left alone, Britain votes when it did, and is led by who it was", () => {
  let w = world(), at = "2016-12-01";
  const events = [];
  const until = (to) => { const ran = play(w, at, to); w = reload(ran.world); at = to; events.push(...ran.events.map((event) => `${event.date} ${event.title}`)); };
  for (const [to, leader, next] of [["2017-04-17", "Theresa May", "7 May 2020"], ["2017-04-18", "Theresa May", "8 June 2017"], ["2017-06-09", "Theresa May", "5 May 2022"], ["2019-07-24", "Boris Johnson", "5 May 2022"], ["2019-10-29", "Boris Johnson", "12 December 2019"],
    ["2019-12-13", "Boris Johnson", "December 2024 to January 2025"], ["2022-09-06", "Liz Truss", "December 2024 to January 2025"], ["2022-10-25", "Rishi Sunak", "December 2024 to January 2025"], ["2024-05-22", "Rishi Sunak", "4 July 2024"], ["2024-07-05", "Keir Starmer", "June to August 2029"]]) {
    until(to);
    assert.equal(leads(w), leader, to);
    assert.equal(nextElectionOf(w, UK, { date: to, beats }).when, next, to);
    assert.deepEqual(historyOfCountry(w, UK, to), [], `nothing has gone another way by ${to}`);
  }
  assert.deepEqual(events, [
    "2017-04-18 Theresa May calls an election for 8 June 2017", "2017-06-08 Conservatives come first in the general election", "2019-07-24 Boris Johnson becomes Prime Minister", "2019-10-29 Boris Johnson calls an election for 12 December 2019", "2019-12-12 Conservatives win the general election",
    "2022-09-06 Liz Truss becomes Prime Minister", "2022-10-25 Rishi Sunak becomes Prime Minister", "2024-05-22 Rishi Sunak calls an election for 4 July 2024", "2024-07-04 Labour win the general election",
  ]);
  // Who had more than half of the seats, and who only came first.
  const most = (id, name) => seats(w, id)[name];
  assert.ok(most("gb-general-2017", "Conservative and Unionist Party") < 326 && most("gb-general-2017", "Conservative and Unionist Party") > most("gb-general-2017", "Labour Party"));
  assert.ok(most("gb-general-2019", "Conservative and Unionist Party") > 326 && most("gb-general-2024", "Labour Party") > 326);
});

test("in one skip, by the month or by the day, it comes to the same", () => {
  const one = play(world(), "2017-01-01", "2020-01-01").world;
  let w = world();
  for (let at = "2017-01-01"; at < "2020-01-01";) { const to = [addGameDays(at, 31), "2020-01-01"].sort()[0]; w = reload(play(w, at, to).world); at = to; }
  for (const key of ["votes", "politicalActors"]) assert.deepEqual(reload(w)[key], reload(one)[key], key);
});

test("time stops on its day, also in a skip that begins before anybody has called it", () => {
  assert.equal(daysToVote(world(), { from: "2017-04-01", days: 180, beats }).vote.date, "2017-06-08");
  assert.equal(daysToVote(world(), { from: "2017-04-01", days: 30, beats }).vote, null);
  assert.equal(daysToVote(world({ leader: "George Osborne" }), { from: "2017-04-01", days: 180, beats }).vote, null);
});

test("with anybody else in Downing Street none of it happens, nor in a country he took, nor on a calendar that stops in 2016", () => {
  for (const leader of ["George Osborne", "Rowan Marsh", "Jeremy Corbyn"]) {
    const { world: w, events } = play(world({ leader }), "2017-01-01", "2019-12-31");
    assert.deepEqual([leads(w), events.length, nextElectionOf(w, UK, { date: "2019-12-31", beats }).when], [leader, 0, "7 May 2020"]);
  }
  assert.equal(runDays(world(), { from: "2017-01-01", to: "2017-12-31", beats: [TRUMP_16] }).events.length, 0);
  // Somebody who is dead follows nobody.
  const dead = world(); dead.circle = { people: [{ name: "Boris Johnson", status: "dead" }] };
  assert.equal(leads(play(dead, "2019-07-01", "2019-08-01").world), "Theresa May");
});

test("what he did for a side in the election of 2020 counts in the one that is called", () => {
  const w = world(), open = openVotes(w, { date: "2017-01-10", beats }), pushed = withPush(w, { vote: "General election", side: "Labour", size: "huge", what: "His company put up every Labour poster" }, { date: "2017-01-10", open, mayWin: true });
  assert.equal(pushed.problem, undefined);
  const { world: next, events } = play(reload(pushed.world), "2017-01-10", "2017-06-08"), kept = next.votes.filter((vote) => vote.race?.kind === "country");
  assert.deepEqual(kept.map((vote) => [vote.id, vote.pushes.length, Boolean(vote.result)]), [["gb-general-2017", 1, true]]);
  assert.equal(events.filter((event) => /general election$/.test(event.title)).length, 1);
  assert.ok(kept[0].result.shares["Labour Party"] > 40, "off where they really stood");
});

test("the story is told of what falls in it, and that the game writes it; and of nothing else", () => {
  const ahead = (from, to, w = world()) => britishAhead(w, { from, to, beats }).rows;
  assert.equal(britishText(ahead("2017-05-01", "2017-06-01")), "");
  assert.match(britishText(ahead("2017-04-01", "2017-04-30")), /^In Britain, and the game writes these events, so write none: 18 April 2017, Theresa May calls an election for 8 June 2017\.$/);
  const rows = ahead("2017-04-01", "2017-04-30"), told = skipVotesBlock(world(), { from: "2017-04-01", to: "2017-04-30", beats, british: rows });
  assert.ok(told.includes("Theresa May calls an election"));
  assert.ok(britishText(BRITISH_DAYS.slice(0, 1)).length < 180);
});

test("it is on his calendar once it is called, and on the day it says who won", () => {
  const w = reload(play(world(), "2017-01-01", "2017-05-30").world);
  assert.deepEqual(voteDays(w, { date: "2017-05-30", beats }).map(({ name, country, date, days, stands, won }) => [name, country, date, days, stands, won]), [["General election", "", "2017-06-08", 9, false, ""]]);
  assert.deepEqual(voteDays(reload(play(w, "2017-05-30", "2017-06-08").world), { date: "2017-06-08", beats }).map(({ date, won }) => [date, won]), [["2017-06-08", "Conservatives"]]);
});

test("a party beaten in one keeps the leader it had, for when it wins again", () => {
  const w = world(), led = { id: "race:2016-12-01:9", pushes: [], race: { kind: "party", country: UK, date: "2016-12-01", begun: "2016-12-01", title: "Leader of the Labour Party", who: "Rowan Marsh", him: true, party: "Labour Party", sides: [{ name: "Rowan Marsh", start: 60 }, { name: "Jeremy Corbyn", start: 40 }] }, result: { date: "2016-12-01", side: "Rowan Marsh", shares: { "Rowan Marsh": 60, "Jeremy Corbyn": 40 } } };
  let next = reload(play({ ...w, votes: [led] }, "2016-12-02", "2017-05-01").world);
  const won = withPush(next, { vote: "General election", side: "Labour", size: "wins", what: "An Action" }, { date: "2017-05-01", open: openVotes(next, { date: "2017-05-01", beats }), mayWin: true });
  next = reload(play(won.world, "2017-05-01", "2017-06-10").world);
  assert.equal(leads(next), "Rowan Marsh");
  assert.equal(next.politicalActors.byPolity[UK].parties[0].leader.name, "Theresa May");
  // And nobody calls another early while he leads it: the next is on the day the law has.
  const { world: after, events } = play(next, "2017-06-10", "2021-12-31");
  assert.deepEqual([leads(after), events.filter((event) => event.concerns?.includes(UK)).length], ["Rowan Marsh", 0]);
});

test("an election is counted once: the night, its event and the House say the same, and the real seats where nothing went otherwise (B-545)", () => {
  const house = (w, date) => Object.fromEntries(seatsNow(w, UK, { date })[0].parties.map((one) => [one.id, one.n]));
  const ids = { "Conservative and Unionist Party": "conservative-party", "Labour Party": "labour-party", "Scottish National Party": "scottish-national-party", "Liberal Democrats": "liberal-democrats", "Reform UK": "reform-uk" };
  const agree = (w, id, date) => {
    const night = voteNight(w, id, { beats }).at(-1).electors, own = electorsOf(w, votesOf(w, beats).find((vote) => vote.id === id), UK), sits = house(w, date);
    assert.deepEqual(own.count, night);
    for (const [name, key] of Object.entries(ids)) assert.equal(night[name] || 0, sits[key] || 0, `${id}: ${name}`);
    const byRegion = {}; for (const row of own.each.values()) for (const [side, n] of Object.entries(row)) byRegion[side] = (byRegion[side] || 0) + n;
    for (const [side, n] of Object.entries(own.count)) assert.equal(byRegion[side] || 0, n, `${id}: ${side} by region`);
    assert.equal(Object.values(sits).reduce((sum, n) => sum + n, 0), 650);
    return sits;
  };
  const left = play(world(), "2016-12-01", "2024-07-10").world;
  for (const row of SEATS[UK].houses["House of Commons"].slice(1)) assert.deepEqual(agree(left, row.vote, row.from), row.seats, row.vote);
  // Moved by him, it moves in all of them: Labour's share up, and its seats with it.
  const start = play(world(), "2016-12-01", "2017-04-20").world, open = openVotes(start, { date: "2017-04-20", beats });
  const pushed = withPush(start, { vote: "General election", side: "Labour", size: "huge", what: "His company put up every Labour poster" }, { date: "2017-04-20", open, mayWin: true });
  assert.equal(pushed.problem, undefined);
  const moved = agree(play(reload(pushed.world), "2017-04-20", "2017-06-09").world, "gb-general-2017", "2017-06-09");
  assert.ok(moved["labour-party"] > 262 && moved["conservative-party"] < 317, JSON.stringify(moved));
});

test("the election of 2017 is won, not only come first in, by whoever has more than half of the seats", () => {
  const w = play(world(), "2017-01-01", "2017-05-01").world, open = openVotes(w, { date: "2017-05-01", beats }), vote = open.find((one) => one.date === "2017-06-08");
  const pushed = withPush(w, { vote: vote.name, side: "Conservative and Unionist Party", size: "huge", points: 20, what: "x" }, { date: "2017-05-01", open }).world;
  const told = play(pushed, "2017-05-01", "2017-06-09").events.find((event) => event.date === "2017-06-08");
  assert.equal(told.title, "Conservatives win the general election"); assert.match(told.description, /It has more than half of the 650/);
});
