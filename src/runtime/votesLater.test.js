/*! Open Historia — the big votes after 2016: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/votesLater.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { runDays } from "./countryDays.js";
import { addGameDays } from "./gameDates.js";
import { peopleInPower } from "./inPower/known.js";
import { LATER_YEARS } from "./laterYears.js";
import { leaderOf, leadersInEvents } from "./leadersChanged.js";
import { officeChangeOps } from "./officeChanges.js";
import { politicsChanged } from "./politicsTold.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { ladderOf, raceFor, withStand } from "./races.js";
import { historyOfCountry } from "./regions/his/historyChanged.js";
import { mapLayers } from "./regions/view.js";
import { realProvince, realVote } from "./regions/real.js";
import { electorsOf, voteByProvince, voteNight } from "./regions/votesHere.js";
import { advisorVotesBlock, daysToVote, nextElectionOf, openVotes, skipVotesBlock, splitVoteLines, voteCards, votedHere, votesOf, withPush } from "./votes.js";
import { goesOn, laterVote, LATER_CALENDAR, LATER_VOTES } from "./votesLater.js";

const UK = "United Kingdom", US = "United States", DEM = "Democratic Party", REP = "Republican Party", EM = "En Marche!", FN = "National Front";
const TRUMP_16 = { id: "cal-2016-11-08-donald-trump-wins-the-us-election", date: "2016-11-08", title: "Donald Trump Wins the US Election", text: "x" };
const beats = [TRUMP_16, ...LATER_YEARS];
const party = (id, name, percent, more = {}) => ({ id, name, support: { percent, basis: "generated-estimate" }, ...more });
const due = (kind, earliestDate, latestDate = earliestDate) => ({ status: "scheduled", kind, earliestDate, latestDate });
const world = (home = UK, more = {}) => ({
  person: { name: "Rowan Marsh", home }, character: { identities: [] },
  politicalActors: { schemaVersion: 6, byPolity: {
    [UK]: { polityKey: UK, politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, government: { headOfGovernment: { name: "David Cameron", title: "Prime Minister" }, approval: 42, stability: 80, nextElection: due("legislative", "2020-05-07") }, parties: [party("con", "Conservative Party", 37, { ruling: true, shortName: "Conservatives" }), party("lab", "Labour Party", 31, { shortName: "Labour" })] },
    France: { polityKey: "France", politicalSystem: { type: "semi_presidential_republic", representation: "electoral" }, leader: { name: "François Hollande", title: "President" }, government: { headOfState: "François Hollande", headOfGovernment: "Manuel Valls", rulingPartyIds: ["socialist-party"], approval: 40, stability: 70, nextElection: due("head-of-state", "2017-04-01", "2017-05-31") }, parties: [party("socialist-party", "Socialist Party", 28, { ruling: true, shortName: "PS" }), party("the-republicans", "The Republicans", 32), party("national-front", FN, 25, { shortName: "FN" })] },
    Germany: { polityKey: "Germany", politicalSystem: { type: "parliamentary_republic", representation: "electoral" }, leader: { name: "Angela Merkel", title: "Chancellor" }, government: { headOfGovernment: { name: "Angela Merkel", title: "Chancellor" }, headOfState: "Joachim Gauck", rulingPartyIds: ["cdu-csu", "spd"], coalitionPartyIds: ["cdu-csu", "spd"], approval: 55, stability: 85, nextElection: due("legislative", "2017-08-27", "2017-10-22") }, parties: [party("cdu-csu", "CDU/CSU", 38, { ruling: true }), party("spd", "Social Democratic Party", 25, { ruling: true, shortName: "SPD" }), party("greens", "Alliance 90/The Greens", 12, { shortName: "Greens" }), party("the-left", "The Left", 10, { shortName: "Die Linke" }), party("afd", "Alternative for Germany", 15, { shortName: "AfD" })] },
    [US]: { polityKey: US, politicalSystem: { type: "presidential_republic", representation: "electoral" }, leader: { name: "Barack Obama", title: "President" }, government: { headOfState: "Barack Obama", headOfGovernment: "Barack Obama", rulingPartyIds: ["democratic-party"], coalitionPartyIds: ["democratic-party"], approval: 45, stability: 75, nextElection: due("head-of-state", "2016-11-08") }, parties: [party("democratic-party", DEM, 48, { ruling: true, shortName: "Democrats" }), party("republican-party", REP, 47, { shortName: "Republicans" })] },
  } }, ...more,
});
const reload = (w) => JSON.parse(JSON.stringify(w));
const play = (w, from, to, given = {}) => runDays(w, { from, to, beats, given });
const go = (w, from, to) => reload(play(w, from, to).world);
const leads = (w, country) => leaderOf(w, country).name;
const push = (w, date, vote, side, size, more = {}) => { const done = withPush(w, { vote, side, size, what: `${side} ${size}`, ...more }, { date, open: openVotes(w, { date, beats }), mayWin: true }); assert.equal(done.problem, undefined); return done.world; };
const later = (w, id) => votesOf(w, beats).find((vote) => vote.id === id);
const said = (vote) => vote.sides.filter((side) => !side.rest).map((side) => side.short || side.name);

test("each of them is whole: a day of the calendar's, sides that add up, and somebody the record or the cast can have", () => {
  assert.ok(LATER_YEARS.some(({ id }) => id === LATER_CALENDAR));
  assert.deepEqual([goesOn(beats), goesOn([TRUMP_16]), goesOn([])], [true, false, false]);
  assert.deepEqual(LATER_VOTES.map((row) => row.date), [...LATER_VOTES.map((row) => row.date)].sort());
  for (const row of LATER_VOTES) {
    const all = row.sides.reduce((sum, side) => sum + side.start, 0);
    assert.ok(all <= 100.01 && all > 85, row.id);
    assert.equal([...row.sides].sort((a, b) => b.start - a.start)[0].party, row.real, `${row.id}: left alone it goes as it did`);
    assert.ok(row.takes > row.date && row.from && row.sides.find((side) => side.party === row.real).who);
  }
});

test("left alone, each goes as it did, on its day, and whoever won takes over on theirs", () => {
  let w = world(), at = "2016-10-01";
  const until = (to) => { const { world: next, events } = play(w, at, to); w = reload(next); at = to; return events.filter((event) => /France|Germany|US/.test(event.title)); };
  const day = (date, country, before, after) => { until(addGameDays(date, -1)); assert.equal(leads(w, country), before); until(date); assert.equal(leads(w, country), after, `${country} on ${date}`); };
  day("2017-01-20", US, "Barack Obama", "Donald Trump");
  const [macron] = until("2017-05-07");
  assert.equal(macron.title, "Emmanuel Macron is elected President of France");
  assert.equal(macron.description, "Emmanuel Macron has won the race for President of France, with 66.1% to 33.9% for Marine Le Pen. Emmanuel Macron becomes President on 14 May 2017.");
  assert.deepEqual([macron.date, macron.life, macron.concerns], ["2017-05-07", "world", ["France"]]);
  assert.match(peopleInPower(w, "France", { date: "2017-05-08", beats }).find((one) => one.name === "Emmanuel Macron").role, /^President from 14 May 2017$/);
  day("2017-05-14", "France", "François Hollande", "Emmanuel Macron");
  assert.deepEqual(getPoliticalProfile(w, "France").government.rulingPartyIds, ["en-marche"]);
  const [union] = until("2017-09-24");
  assert.match(union.description, /^CDU\/CSU have won Germany's election, with 32\.9% to 20\.5% for SPD, 12\.6% for AfD and 10\.7% for FDP\. Angela Merkel stays Chancellor\.$/);
  assert.ok(getPoliticalProfile(w, "Germany").parties.some((one) => one.id === "fdp" && one.support.percent === 11), "a party the record had not is on it now");
  const [biden] = until("2020-11-03");
  assert.match(biden.description, /with 306 electors to 232 for Donald Trump and 51\.3% of the votes to 46\.8% for Donald Trump\. Joe Biden becomes President on 20 January 2021/);
  day("2021-01-20", US, "Donald Trump", "Joe Biden");
  assert.deepEqual(peopleInPower(w, US, { date: "2021-02-01", beats }).filter((one) => /Trump|Biden/.test(one.name)).map((one) => [one.name, one.role]), [["Joe Biden", "President"], ["Donald Trump", "Was President"]]);
  day("2021-12-08", "Germany", "Angela Merkel", "Olaf Scholz");
  const { rulingPartyIds, coalitionPartyIds } = getPoliticalProfile(w, "Germany").government;
  assert.deepEqual([rulingPartyIds, coalitionPartyIds], [["spd"], ["greens", "fdp"]]);
  until("2022-06-01");
  assert.equal(leads(w, "France"), "Emmanuel Macron");
  day("2025-01-20", US, "Joe Biden", "Donald Trump");
  assert.equal(electorsOf(w, later(w, "us-president-2024"), US).count[REP], 312);
  day("2025-05-06", "Germany", "Olaf Scholz", "Friedrich Merz");
  assert.equal(later(w, "de-bundestag-2025").result.date, "2025-02-23");
  for (const country of ["France", "Germany", US]) assert.deepEqual(historyOfCountry(w, country, "2025-06-01"), [], `${country}: nothing has gone another way`);
});

test("the same nine years in one skip, by the month and by the day come to the same", () => {
  const start = world(), whole = play(start, "2016-10-01", "2025-12-31").world;
  const cut = (days) => { let w = start, at = "2016-10-01"; while (at < "2025-12-31") { const to = addGameDays(at, days); w = go(w, at, to > "2025-12-31" ? "2025-12-31" : to); at = to; } return w; };
  for (const days of [30, 97]) { const w = cut(days); assert.deepEqual([w.votes, w.politicalActors], [reload(whole).votes, reload(whole).politicalActors]); }
});

test("by state and by region, with nobody pushing: 306 to 232, 312 to 226, and Corsica for Le Pen in 2022", () => {
  const w = go(world(), "2016-10-01", "2025-06-01"), of = (id, from) => voteByProvince(w, later(w, id), from), share = (id, from, place, side) => Math.round(of(id, from).at.get(`${from}|${place}`).find((one) => one.name === side).share * 10) / 10;
  assert.deepEqual(electorsOf(w, later(w, "us-president-2020"), US).count, { [DEM]: 306, [REP]: 232 });
  assert.deepEqual(electorsOf(w, later(w, "us-president-2024"), US).count, { [REP]: 312, [DEM]: 226 });
  assert.deepEqual([share("us-president-2020", US, "Georgia", DEM), share("us-president-2024", US, "Texas", REP)], [49.5, 56.1]);
  const each = electorsOf(w, later(w, "us-president-2020"), US).each;
  assert.deepEqual([each.get(`${US}|Nebraska`), each.get(`${US}|Maine`)], [{ [REP]: 4, [DEM]: 1 }, { [DEM]: 3, [REP]: 1 }]);
  assert.deepEqual([share("fr-president-2017", "France", "Paris Region", EM), share("fr-president-2017", "France", "Corsica", EM), share("fr-president-2022", "France", "Corsica", FN)], [78.7, 51.5, 58]);
  // In no other country, and by nobody's figures but its own.
  for (const from of [UK, US, "Germany"]) assert.equal(of("fr-president-2017", from), null);
  assert.equal(voteNight(w, "us-president-2020").at(-1).electors[DEM], 306);
  // The whole of it comes to the country's own, near enough.
  for (const [id, from] of [["us-president-2020", US], ["us-president-2024", US], ["fr-president-2017", "France"], ["fr-president-2022", "France"]]) {
    const real = realVote(from, id), rows = [...of(id, from).at.keys()].map(realProvince), sum = (key) => rows.reduce((all, one) => all + one[key], 0), all = Object.values(real.sides).reduce((total, key) => total + sum(key), 0);
    for (const [side, key] of Object.entries(real.sides)) assert.ok(Math.abs((100 * sum(key)) / all - real.whole[side]) < 1, `${id} ${side}: ${(100 * sum(key)) / all}`);
  }
});

test("he takes a side in one abroad: it's told to nobody before it's near, time stops on its day, and it moves", () => {
  const w = go(world(), "2016-10-01", "2017-01-02");
  assert.deepEqual(openVotes(w, { date: "2017-01-02", beats }).filter((vote) => vote.race?.later).map((vote) => vote.id), [], "months off, it is none yet");
  assert.doesNotMatch(skipVotesBlock(w, { from: "2017-01-02", to: "2017-01-05", beats }), /France/);
  assert.match(skipVotesBlock(w, { from: "2017-01-02", to: "2017-05-20", beats }), /President of France/, "but for a skip that goes past it");
  assert.match(advisorVotesBlock(w, { date: "2017-02-01", beats }), /Abroad, if what he does is about it: President of France, 7 May, Emmanuel Macron or Marine Le Pen\./);
  assert.equal(daysToVote(w, { from: "2017-02-01", days: 365, beats }).vote, null, "nothing of his is in it");
  let his = push(w, "2017-02-01", "President of France", "Marine Le Pen", "huge");
  assert.equal(daysToVote(his, { from: "2017-02-01", days: 365, beats }).vote.date, "2017-05-07");
  assert.match(advisorVotesBlock(his, { date: "2017-02-02", beats }), /He moved it: Marine Le Pen, huge/);
  const [card] = voteCards(his, { date: "2017-02-02", beats });
  assert.deepEqual([card.name, card.sides.map((side) => side.name)], ["President of France", ["Emmanuel Macron", "Marine Le Pen"]]);
  assert.ok(card.colours.every((colour) => /^#/.test(colour)));
  his = push(his, "2017-02-03", "President of France", "Marine Le Pen", "wins", { what: "she wins" });
  const won = play(reload(his), "2017-02-03", "2017-05-14");
  assert.equal(won.events.at(-1).title, "Marine Le Pen is elected President of France");
  assert.equal(leads(won.world, "France"), "Marine Le Pen");
  assert.deepEqual(historyOfCountry(won.world, "France", "2017-06-01").map((one) => one.what), ["President of France: Marine Le Pen won", "Marine Le Pen leads, not Emmanuel Macron"]);
  assert.ok(politicsChanged(his, won.world, { player: "Rowan Marsh" }).some((line) => /^President of France: Marine Le Pen won, \d/.test(line)));
  // In 2022 she's the one in office, against him.
  const on = go(reload(won.world), "2017-05-14", "2022-01-10");
  assert.deepEqual(said(later(on, "fr-president-2022")), ["Emmanuel Macron", "Marine Le Pen"]);
  assert.equal(leads(on, "France"), "Marine Le Pen");
  assert.equal(leads(go(on, "2022-01-10", "2022-06-01"), "France"), "Emmanuel Macron", "and left alone from there he has it");
});

test("a line of his Action in a skip that goes past the day moves it, by the name the AI was told", () => {
  const w = go(world(), "2016-10-01", "2017-01-02"), events = [{ date: "2017-02-10", impacts: { actionIds: ["a1"] } }];
  const { pushes, refused } = splitVoteLines(w, ["push | vote: President of France | side: Marine Le Pen | size: huge | what: his money | action: a1"], { events, orders: ["a1"], from: "2017-01-02", to: "2017-06-01", beats });
  assert.deepEqual([pushes.length, refused], [1, []]);
  const { world: after, events: told } = play(w, "2017-01-02", "2017-06-01", { pushes: pushes.map((row) => ({ ...row, points: 20 })) });
  assert.equal(told[0].title, "Marine Le Pen is elected President of France");
  assert.equal(leads(after, "France"), "Marine Le Pen");
});

test("where history has changed, the vote is between who there is", () => {
  // Hillary Clinton won in 2016: she's the one in office in 2020, and has had her two terms by 2024.
  let w = push(world(), "2016-10-01", "US presidential election", "Hillary Clinton", "wins");
  w = go(w, "2016-10-01", "2020-08-01");
  assert.equal(leads(w, US), "Hillary Clinton");
  assert.deepEqual(said(later(w, "us-president-2020")), ["Hillary Clinton", "Donald Trump"]);
  const again = go(w, "2020-08-01", "2024-08-01");
  assert.equal(leads(again, US), "Hillary Clinton");
  assert.deepEqual(historyOfCountry(again, US, "2024-08-01").map((one) => one.what), ["US presidential election: Hillary Clinton won", "US presidential election: Hillary Clinton won", "Hillary Clinton leads, not Joe Biden"]);
  assert.deepEqual(said(later(again, "us-president-2024")), ["Donald Trump", "Kamala Harris"]);
  // Trump won twice: somebody else of his party's, from those the game knows.
  let twice = go(world(), "2016-10-01", "2020-08-01");
  twice = go(push(twice, "2020-08-01", "US presidential election", "Donald Trump", "wins"), "2020-08-01", "2024-08-01");
  assert.equal(leads(twice, US), "Donald Trump");
  const [rep, dem] = said(later(twice, "us-president-2024"));
  assert.ok(rep && rep !== "Donald Trump", rep);
  assert.equal(dem, "Kamala Harris");
  // Dead, on the record: his party puts up somebody else, and the start stays the party's.
  const gone = go(world(), "2016-10-01", "2020-07-01");
  gone.politicalActors.byPolity[US].died = ["Joe Biden"];
  const vote = later(gone, "us-president-2020");
  assert.ok(vote.sides[0].short && vote.sides[0].short !== "Joe Biden");
  assert.equal(vote.sides[0].start, 51.3);
  // Laschet won in 2021, so he's the one in office in 2025, and nothing fell in November: it's on the day the law has it.
  let laschet = go(world(), "2016-10-01", "2021-08-01");
  laschet = go(push(laschet, "2021-08-01", "Germany's election", "CDU/CSU", "wins"), "2021-08-01", "2025-01-01");
  assert.equal(leads(laschet, "Germany"), "Armin Laschet");
  assert.equal(later(laschet, "de-bundestag-2025").date, "2025-09-28");
  const kept = play(laschet, "2025-01-01", "2025-12-31");
  assert.match(kept.events.find((event) => /Germany/.test(event.title)).description, /Armin Laschet stays Chancellor/);
});

test("a country that is his holds no such vote: taken by a demand, led by one he put up, or by somebody nobody knows", () => {
  const base = go(world(), "2016-10-01", "2017-02-01"), has = (w) => Boolean(later(w, "fr-president-2017"));
  assert.equal(has(base), true);
  const rule = { id: "race:x:1", race: { kind: "rule", country: "France", date: "2017-01-20", begun: "2017-01-01", title: "President", who: "Rowan Marsh", him: true, front: "Marine Le Pen", sides: [{ name: "Rowan Marsh", start: 60 }, { name: "The government", start: 40 }] }, pushes: [], result: { date: "2017-01-20", side: "Rowan Marsh", shares: { "Rowan Marsh": 60, "The government": 40 } } };
  assert.equal(has({ ...base, votes: [...base.votes, rule] }), false);
  const led = structuredClone(base);
  led.politicalActors.byPolity.France.government.headOfState = "Rowan Marsh"; led.politicalActors.byPolity.France.leader = { name: "Rowan Marsh", title: "President" };
  assert.equal(has(led), false);
  assert.equal(leads(go(led, "2017-02-01", "2017-06-01"), "France"), "Rowan Marsh", "nobody is voted in over him");
  assert.equal(votedHere(led, "France", { earliestDate: "2017-04-01", latestDate: "2017-05-31" }, beats, "2017-02-01"), false, "it's the story's, as before");
  // He had moved it, and then took the country: the push comes to nothing.
  const moved = push(base, "2017-02-01", "President of France", "Marine Le Pen", "small");
  assert.equal(has(moved), true);
  assert.equal(has({ ...moved, politicalActors: led.politicalActors }), false);
  // Somebody he has seen into the office between the vote and the day stays there.
  const between = go(base, "2017-02-01", "2017-05-10");
  between.politicalActors.byPolity.France.government.headOfState = "Rowan Marsh"; between.politicalActors.byPolity.France.leader = { name: "Rowan Marsh", title: "President" };
  assert.equal(leads(go(between, "2017-05-10", "2017-06-01"), "France"), "Rowan Marsh");
});

test("its election is the game's to tell, not the story's; one whose day had gone before the game had it is the story's still", () => {
  const w = go(world(), "2016-10-01", "2017-04-10"), france = { earliestDate: "2017-04-01", latestDate: "2017-05-31" };
  assert.equal(votedHere(w, "France", france, beats, "2017-04-10"), true);
  assert.equal(votedHere(w, "France", france, [TRUMP_16], "2017-04-10"), false, "a calendar that ends in 2016 has none of them");
  assert.equal(votedHere(w, "France", france, beats, "2017-05-20"), false);
  assert.deepEqual(play(w, "2017-05-20", "2017-06-20").events, []);
  assert.deepEqual(votesOf(w, [TRUMP_16]).filter((vote) => vote.race?.later), []);
});

test("he can stand in one, at home or abroad: on its real day, against who there is, from where they really stood", () => {
  for (const home of ["France", UK]) {
    const w = go(world(home), "2016-10-01", "2017-02-01"), when = { date: "2017-02-01", beats, player: "Rowan Marsh" };
    assert.equal(ladderOf(w, "France", when).find((one) => one.kind === "country").date, "2017-05-07");
    const { race, problem } = raceFor(w, { for: "country", country: "France" }, when);
    assert.equal(problem, undefined);
    assert.equal(race.date, "2017-05-07");
    assert.deepEqual(race.sides.map((side) => side.short || side.name), ["Rowan Marsh", "Emmanuel Macron", "Marine Le Pen"]);
    const stood = withStand(w, { for: "country", country: "France" }, when).world;
    assert.equal(votesOf(stood, beats).filter((vote) => vote.country === "France" && !vote.result).length, 1, "it is that vote, not another beside it");
    const lost = play(reload(stood), "2017-02-01", "2017-05-14");
    assert.equal(lost.events[0].title, "Emmanuel Macron is elected President of France");
    assert.equal(leads(lost.world, "France"), "Emmanuel Macron");
    const won = play(push(reload(stood), "2017-02-01", "President of France", "Rowan Marsh", "wins"), "2017-02-01", "2017-05-08");
    assert.equal(won.events[0].title, "Rowan Marsh is elected President of France");
    assert.equal(leads(won.world, "France"), "Rowan Marsh");
    assert.equal(later(won.world, "fr-president-2022"), undefined, "and he is not voted out by history");
  }
});

test("a party he leads in Germany is in its election with those who back it", () => {
  const w = go(world(), "2016-10-01", "2017-06-01"), when = { date: "2017-06-01", beats, player: "Rowan Marsh" };
  const led = withStand(w, { for: "party", party: "New Dawn", country: "Germany" }, when).world, vote = later(led, "de-bundestag-2017");
  const his = vote.sides.find((side) => side.name === "New Dawn");
  assert.ok(his.start > 0);
  assert.ok(Math.abs(vote.sides.reduce((sum, side) => sum + side.start, 0) - 100) < 0.6);
  assert.ok(vote.sides.find((side) => side.name === "CDU/CSU").start < 32.9);
});

test("on the map it's by who stands, from the day it was plain who does", () => {
  const w = go(world(), "2016-10-01", "2017-04-25"), layer = (date) => mapLayers({ ...w, regionOwnershipOverrides: {} }, { date, beats }).find((one) => one.key === "vote:fr-president-2017");
  assert.equal(layer("2017-04-20"), undefined);
  assert.deepEqual([layer("2017-04-25").sides, layer("2017-04-25").colours.length], [["Emmanuel Macron", "Marine Le Pen"], 2]);
  assert.match(layer("2017-04-25").say(layer("2017-04-25").value("France|Corsica")), /^Emmanuel Macron 5\d/);
});

test("the next election is shown by its day once it's months off, and as the record has it before that", () => {
  const w = go(world(), "2016-10-01", "2017-04-25"), when = (country, date, calendar = beats) => nextElectionOf(w, country, { date, beats: calendar }).when;
  assert.equal(when("France", "2017-04-25"), "7 May 2017");
  assert.equal(when("France", "2016-10-01"), "April or May 2017");
  assert.equal(when("France", "2017-04-25", []), "April or May 2017", "with no later years in the calendar, only the record is known");
  const after = go(w, "2017-04-25", "2017-05-20");
  assert.equal(nextElectionOf(after, "France", { date: "2017-05-20", beats }).when, "24 April 2022");
});

test("nothing longer to the AI: one line while it's near, one when it is settled, and none else", () => {
  const w = go(world(), "2016-10-01", "2017-01-05"), length = (from, to) => skipVotesBlock(play(w, from, to).world, { from, to, beats }).length, none = length("2017-01-05", "2017-01-06");
  assert.ok(length("2017-01-05", "2017-02-05") - none <= 130, `${length("2017-01-05", "2017-02-05") - none}`);
  assert.ok(length("2017-01-05", "2018-01-05") - none <= 260, `a whole year: ${length("2017-01-05", "2018-01-05") - none}`);
  const year = play(w, "2017-01-05", "2018-01-05").world;
  assert.match(skipVotesBlock(year, { from: "2017-01-05", to: "2018-01-05", beats }), /Settled abroad, and the game writes these events, so write none: 7 May 2017, President of France, Emmanuel Macron, in office from 14 May 2017; 24 September 2017, Germany's election, CDU\/CSU, and Angela Merkel stays\./);
  assert.doesNotMatch(skipVotesBlock(year, { from: "2018-01-05", to: "2018-02-05", beats }), /France|Germany/, "and once it's over, not a word where it went as it did");
  const changed = play(push(w, "2017-01-10", "President of France", "Marine Le Pen", "wins"), "2017-01-10", "2017-05-08").world;
  changed.votes = changed.votes.map((entry) => ({ ...entry, pushes: [] }));
  assert.match(skipVotesBlock(changed, { from: "2020-01-05", to: "2020-02-05", beats }), /Not as in real life: 2017, President of France, Marine Le Pen won\./);
  assert.equal(laterVote("nothing"), null);
});

// --- What C2 found ------------------------------------------------------------------------------------------------------------
const kept = new Map();
// A game left alone till a day.
const on = (date, home = UK) => { const key = `${date} ${home}`; if (!kept.has(key)) kept.set(key, go(world(home), "2016-01-01", date)); return structuredClone(kept.get(key)); };
const when = (date) => ({ date, beats, player: "Rowan Marsh" });
const rules = (w, country) => getPoliticalProfile(w, country).government.rulingPartyIds[0];
const operate = (w, polityKey, row) => { const next = structuredClone(w), done = applyPoliticalActorOperation(next, { ...row, polityKey, argsJson: JSON.stringify(row) }); assert.ok(done.applied, row.op); return next; };
const dead = (w, ...names) => ({ ...w, circle: { people: names.map((name) => ({ name, status: "dead" })) } });
// A skip whose story has a change of office in it: the record has it before the days are gone through, as in the game.
const told = (w, from, to, date, change) => {
  let end = w;
  for (const row of officeChangeOps(end, change).ops) end = operate(end, row.polityKey, { op: row.op, ...JSON.parse(row.argsJson) });
  return play(end, from, to, { leaders: leadersInEvents(w, [{ date, impacts: { officeChanges: change } }]) });
};

test("he can stand for President of the United States for either party, by its own states", () => {
  for (const [date, day] of [["2020-08-10", "2020-11-03"], ["2024-08-10", "2024-11-05"]]) for (const name of [REP, DEM]) {
    const w = withStand(on(date), { for: "country", party: name, country: US }, when(date)).world;
    assert.ok(advisorVotesBlock(w, when(date)) && skipVotesBlock(w, { from: date, to: addGameDays(date, 7), beats }));
    const [card] = voteCards(w, when(date)), count = Object.fromEntries(card.sides.map((side) => [side.name, side.electors]));
    assert.equal(Object.values(count).reduce((sum, n) => sum + n, 0), 538);
    assert.ok(count["Rowan Marsh"] > 100, `${name}: ${count["Rowan Marsh"]}`);
    assert.ok(later(play(w, date, day).world, day === "2020-11-03" ? "us-president-2020" : "us-president-2024").result);
  }
});

test("the story may swear the winner in itself: the government is theirs all the same, and the vote was between who there was", () => {
  for (const [country, from, mid, to, date, change, party, id] of [
    ["France", "2017-05-01", "2017-05-10", "2017-06-01", "2017-05-14", "France~headOfState~Emmanuel Macron", "en-marche", "fr-president-2017"],
    [US, "2020-10-15", "2021-01-10", "2021-02-01", "2021-01-20", "United States~headOfState~Joe Biden", "democratic-party", "us-president-2020"],
    ["Germany", "2021-09-01", "2021-12-01", "2021-12-31", "2021-12-08", "Germany~headOfGovernment~Olaf Scholz", "spd", "de-bundestag-2021"],
    [US, "2024-10-15", "2025-01-10", "2025-02-01", "2025-01-20", "United States~headOfState~Donald Trump", "republican-party", "us-president-2024"],
    ["Germany", "2025-02-01", "2025-05-01", "2025-06-01", "2025-05-06", "Germany~headOfGovernment~Friedrich Merz", "cdu-csu", "de-bundestag-2025"],
  ]) {
    assert.equal(rules(told(on(mid), mid, to, date, change).world, country), party, date);
    const both = told(on(from), from, to, date, change).world;
    assert.equal(rules(both, country), party, `${date}, the vote in the same skip`);
    assert.deepEqual(later(both, id).race.sides.slice(0, 2).map((side) => side.lead), laterVote(id).sides.slice(0, 2).map((side) => side.who));
  }
});

test("a party he leads puts him in, one the record hasn't yet can be stood for, and a push at home counts however far off the vote", () => {
  let w = withStand(on("2017-06-01"), { for: "party", party: "SPD", country: "Germany" }, when("2017-06-01")).world;
  w = go(push(w, "2017-06-01", "Leader of the Social Democratic Party", "Rowan Marsh", "wins"), "2017-06-01", "2017-08-15");
  assert.equal(leads(play(push(w, "2017-08-15", "Germany's election", "SPD", "wins"), "2017-08-15", "2018-03-15").world, "Germany"), "Rowan Marsh");
  const stood = withStand(on("2017-02-01"), { for: "country", party: EM, country: "France" }, when("2017-02-01")).world;
  assert.ok(later(stood, "fr-president-2017").sides[0].start > 40);
  assert.equal(rules(play(push(stood, "2017-02-10", "President of France", "Rowan Marsh", "wins"), "2017-02-10", "2017-05-20").world, "France"), "en-marche");
  push(on("2020-06-01", US), "2020-06-01", "US presidential election", "Donald Trump", "large");
  push(on("2017-05-01", "Germany"), "2017-05-01", "Germany's election", "SPD", "large");
  push(on("2021-08-01"), "2021-08-01", "Germany's election", "Olaf Scholz", "large");
});

test("whoever wins, somebody takes office: any party's own, over whoever stands in for the last one, and never the dead", () => {
  const won = (date, side, to) => play(push(on(date), date, "Germany's election", side, "wins"), date, to).world;
  assert.deepEqual([rules(won("2017-06-01", "FDP", "2018-03-15"), "Germany"), leads(won("2017-06-01", "FDP", "2018-03-15"), "Germany")], ["fdp", "Christian Lindner"]);
  assert.equal(leads(won("2025-01-10", "AfD", "2025-06-01"), "Germany"), "Alice Weidel");
  for (const [from, date, change, to, country, name] of [
    ["2020-12-10", "2020-12-20", "United States~headOfState~Mike Pence", "2021-02-01", US, "Joe Biden"],
    ["2024-12-10", "2024-12-20", "United States~headOfState~Kamala Harris", "2025-02-01", US, "Donald Trump"],
    ["2017-05-08", "2017-05-10", "France~headOfState~Gérard Larcher~died", "2017-06-01", "France", "Emmanuel Macron"],
  ]) { const next = addGameDays(date, 1); assert.equal(leads(play(reload(told(on(from), from, next, date, change).world), next, to).world, country), name, date); }
  assert.notEqual(leads(play(dead(on("2017-05-09"), "Emmanuel Macron"), "2017-05-09", "2017-06-01").world, "France"), "Emmanuel Macron");
  // Dead before the vote, with nobody to stand instead: the story has it, and the record still has it to come.
  for (const w of [on("2017-04-25"), push(on("2017-04-25"), "2017-04-25", "President of France", "Marine Le Pen", "large")]) {
    const { world: after, events } = play(dead(w, "Emmanuel Macron"), "2017-04-25", "2017-05-20");
    assert.deepEqual([events.filter((event) => /France/.test(event.title)).length, getPoliticalProfile(after, "France").government.nextElection.latestDate], [0, "2017-05-31"]);
  }
});

test("no vote for a party or a country that is no more, nor a handover where nobody is elected any longer", () => {
  assert.equal(later(play(operate(on("2021-06-01"), "Germany", { op: "dissolve-party", partyId: "spd" }), "2021-06-01", "2021-10-01").world, "de-bundestag-2021").result.side, "CDU/CSU");
  const gone = { ...on("2017-05-01"), polityOverrides: { France: { code: "France", name: "France", aliases: [], status: "dissolved" } } };
  assert.deepEqual(play(gone, "2017-05-01", "2017-06-01").events.filter((event) => /France/.test(event.title)), []);
  const junta = operate(on("2020-12-01"), US, { op: "set-political-system", patch: { type: "military_dictatorship", representation: "none", regimeCharacter: "authoritarian" } });
  assert.equal(leads(play(junta, "2020-12-01", "2021-02-01").world, US), "Donald Trump");
});

test("one he stands in goes with the record to another day, and one long over is told in few words", () => {
  const stood = withStand(on("2021-06-10"), { for: "country", country: "France" }, when("2021-06-10")).world, moved = structuredClone(stood);
  moved.politicalActors.byPolity.France.government.nextElection = due("head-of-state", "2021-12-12");
  assert.equal(play(moved, "2021-06-10", "2022-06-01").world.votes.find((vote) => vote.id === "fr-president-2022").result.date, "2021-12-12");
  const w = go(push(on("2017-04-01"), "2017-04-01", "President of France", "Marine Le Pen", "wins"), "2017-04-01", "2020-04-01");
  const lines = skipVotesBlock(w, { from: "2020-04-01", to: "2020-04-08", beats }).split("\n").filter((line) => /President of France/.test(line)).join("\n");
  assert.ok(lines && lines.length < 160, lines);
});

test("a game that never held them isn't told that history changed", () => {
  const w = reload(runDays(world(), { from: "2016-01-01", to: "2018-01-01", beats: [TRUMP_16] }).world);
  assert.deepEqual(historyOfCountry(w, "France", "2018-01-01"), []);
});

test("after the last of the real years whoever the story puts in office stays there", () => {
  const end = LATER_YEARS.map((beat) => beat.date).sort().at(-1);
  let w = go(world(), "2016-10-01", "2029-12-31");
  assert.ok(end < "2029-12-31");
  // (What a skip writes in `officeChanges`, taken into the record as a skip takes it.)
  for (const [country, office, name] of [[US, "headOfState", "Alice Monroe"], ["France", "headOfState", "Claire Dubois"], ["Germany", "headOfGovernment", "Jonas Weber"], [UK, "headOfGovernment", "Priya Holt"]]) {
    const next = reload(w);
    for (const packed of officeChangeOps(next, `${country}~${office}~${name}`).ops) applyPoliticalActorOperation(next, { ...JSON.parse(packed.argsJson), op: packed.op, polityKey: packed.polityKey });
    w = next;
    assert.equal(leads(w, country), name);
  }
  const later = go(w, "2030-01-01", "2030-04-30");
  assert.deepEqual([US, "France", "Germany", UK].map((country) => leads(later, country)), ["Alice Monroe", "Claire Dubois", "Jonas Weber", "Priya Holt"]);
  assert.deepEqual([US, "France", "Germany"].map((country) => leads(go(later, "2030-04-30", "2033-06-01"), country)), ["Alice Monroe", "Claire Dubois", "Jonas Weber"]);
});

test("after a last round of two, France's parties stand as in its first, and the one that governs is in the next vote", () => {
  const w = go(go(world("France"), "2016-10-01", "2017-05-20"), "2017-05-20", "2022-05-20"), of = (id) => getPoliticalProfile(w, "France").parties.find((one) => one.id === id)?.support?.percent;
  assert.deepEqual([of("en-marche"), of("national-front")], [28, 23]);
  const next = openVotes(w, { date: "2022-05-20", beats }).find((vote) => vote.country === "France");
  assert.equal(next.sides[0].name, EM);
  // A party of his keeps who backs it.
  const his = withStand(world("France"), { for: "party", party: FN }, { date: "2016-10-01", beats, player: "Rowan Marsh" }).world, led = go({ ...his, votes: his.votes.map((vote) => ({ ...vote, pushes: [{ date: "2016-10-01", side: "Rowan Marsh", size: "wins", points: 0, what: "x" }] })) }, "2016-10-01", "2017-05-20");
  const before = getPoliticalProfile(his, "France").parties.find((one) => one.name === FN).support.percent;
  assert.equal(getPoliticalProfile(led, "France").parties.find((one) => one.name === FN).support.percent, before);
});

test("nobody is President of America or France a third time, also after the votes that are written", () => {
  let w = go(world(US), "2016-10-01", "2028-11-01"), title = "";
  assert.equal(leads(w, US), "Donald Trump");
  const { world: after, events } = play(w, "2028-11-01", "2028-11-20"); w = reload(after); title = events.find((event) => /presidential election/.test(event.title));
  assert.ok(title && !/Donald Trump (stays|becomes)/.test(title.description), title?.description);
  assert.ok(leads(w, US) && leads(w, US) !== "Donald Trump");
  const f = go(world("France"), "2016-10-01", "2027-06-10");
  assert.notEqual(leads(f, "France"), "Emmanuel Macron");
});
