/*! Open Historia — who takes over abroad © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { runDays } from "./countryDays.js";
import { electionObligationOf } from "./electionSchedule.js";
import { isGameDate } from "./gameDates.js";
import { normalizeWorldState } from "./gameState.js";
import { ABROAD, VOTES_ABROAD, abroadDay } from "./leadersAbroad.js";
import { BY_PARTY } from "./leadersAbroadRows.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { LATER_COUNTRIES } from "./votesLater.js";

const BEATS = [{ id: "cal-2017-02-22", date: "2017-02-22", title: "Seven worlds" }];
const vote = (day, kind = "legislative") => ({ status: "scheduled", kind, earliestDate: day, latestDate: day });
const actor = (name, headOfState, headOfGovernment, more = {}, parties = []) => ({ polityKey: name, name, government: { form: "Republic", headOfState, headOfGovernment, ...more }, parties });
const world = (byPolity = {}, more = {}) => normalizeWorldState({ politicalActors: { byPolity: {
  Italy: actor("Italy", "Sergio Mattarella", "Matteo Renzi", { rulingPartyIds: ["democratic-party"], nextElection: { ...vote("2018-02-01"), latestDate: "2018-05-20" } }, [{ id: "democratic-party", name: "Democratic Party" }, { id: "five-star-movement", name: "Five Star Movement" }]),
  Taiwan: actor("Taiwan", "Ma Ying-jeou", "Mao Chi-kuo", { nextElection: vote("2016-01-16", "head-of-state") }),
  Serbia: actor("Serbia", "Tomislav Nikolić", "Aleksandar Vučić"), Brazil: actor("Brazil", "Dilma Rousseff", "Dilma Rousseff"),
  ...byPolity,
} }, ...more });
const run = (start, from, to, more = {}) => runDays(start, { from, to, beats: BEATS, ...more }).world;
const who = (now, country, office = "headOfGovernment") => { const holder = getPoliticalProfile(now, country).government[office]; return holder?.name ?? holder; };
const due = (now, country) => electionObligationOf(getPoliticalProfile(now, country).government);

test("each takes over on the day they really did, however the time is skipped", () => {
  const start = world();
  assert.equal(who(run(start, "2016-01-01", "2016-12-11"), "Italy"), "Matteo Renzi");
  assert.equal(who(run(start, "2016-01-01", "2016-12-12"), "Italy"), "Paolo Gentiloni");
  const long = run(start, "2016-01-01", "2018-06-01"), short = ["2016-12-12", "2017-05-31", "2018-03-04", "2018-06-01"].reduce(([now, from], to) => [run(now, from, to), to], [start, "2016-01-01"])[0];
  for (const now of [long, short]) {
    assert.equal(who(now, "Italy"), "Giuseppe Conte");
    assert.deepEqual(getPoliticalProfile(now, "Italy").government.rulingPartyIds, ["five-star-movement"]);
    // Both offices where one person had both; one alone where the other goes its own way.
    assert.deepEqual([who(now, "Brazil"), who(now, "Brazil", "headOfState")], ["Michel Temer", "Michel Temer"]);
    assert.deepEqual([who(now, "Serbia"), who(now, "Serbia", "headOfState")], ["Ana Brnabić", "Aleksandar Vučić"]);
    assert.equal(due(now, "Italy"), null);
    assert.equal(due(now, "Taiwan"), null);
  }
  assert.deepEqual(runDays(start, { from: "2016-12-01", to: "2016-12-31", beats: BEATS }).events, [], "nothing is told of it");
});

test("the party that governs goes with them, and none is made up where the record hasn't theirs", () => {
  const start = world({ Kenya: actor("Kenya", "Uhuru Kenyatta", "Uhuru Kenyatta", { rulingPartyIds: ["ken-jubilee"] }, [{ id: "ken-jubilee", name: "Jubilee Alliance" }]), Ireland: actor("Ireland", "Michael D. Higgins", "Micheál Martin", { rulingPartyIds: ["fine-gael"] }, [{ id: "fine-gael", name: "Fine Gael" }]) });
  const now = run(start, "2022-09-12", "2025-11-12"), ruling = (country) => getPoliticalProfile(now, country).government.rulingPartyIds;
  assert.deepEqual([who(now, "Kenya"), ruling("Kenya")], ["William Ruto", []]);
  // A president who doesn't govern changes nothing of it.
  assert.equal(who(now, "Ireland", "headOfState"), "Catherine Connolly");
});

test("where his game has gone another way, it stays that way", () => {
  // Somebody else leads: neither the next leader nor the election is history's any more.
  const other = world({ Italy: actor("Italy", "Sergio Mattarella", "Carla Bianchi", { nextElection: vote("2018-03-04") }) });
  const now = run(other, "2016-12-01", "2018-06-02");
  assert.equal(who(now, "Italy"), "Carla Bianchi");
  assert.ok(due(now, "Italy"));
  // Whoever was to follow is dead in this game: the one before stays, and the one after comes as they did.
  const gone = world({}, { circle: { people: [{ name: "Paolo Gentiloni", status: "dead", group: "people" }] } });
  assert.equal(who(run(gone, "2016-12-01", "2017-01-01"), "Italy"), "Matteo Renzi");
  // The calendar's own event of Taiwan's vote was stopped.
  assert.ok(due(run(world(), "2016-01-01", "2016-02-01", { fired: { "cal-2016-01-16-tsai-ing-wen-wins-taiwan-s-presidency": { outcome: "skipped" } } }), "Taiwan"));
});

test("one the story has told already isn't undone, and a game on another calendar is left alone", () => {
  const told = world({ Italy: actor("Italy", "Sergio Mattarella", "Giuseppe Conte") });
  assert.equal(who(run(told, "2016-12-01", "2017-01-01"), "Italy"), "Giuseppe Conte");
  const start = world(), day = { date: "2016-12-12", from: "2016-12-01", beats: [] }, state = { world: start, events: [] };
  assert.equal(abroadDay(state, day), state);
});

test("a game begun before this has what is behind it gone through once", () => {
  const caught = run(world(), "2019-01-01", "2019-01-02");
  assert.deepEqual([who(caught, "Italy"), due(caught, "Taiwan"), caught.leadersAbroad], ["Giuseppe Conte", null, true]);
  assert.equal(normalizeWorldState(caught).leadersAbroad, true, "and the save says so");
  // After that the story may bring somebody back.
  const back = { ...caught, politicalActors: world().politicalActors };
  assert.equal(who(run(back, "2019-01-02", "2019-01-03"), "Italy"), "Matteo Renzi");
});

test("France's Prime Ministers come under the President who named them, and under nobody else", () => {
  const france = (president, pm) => world({ France: actor("France", president, pm) });
  assert.equal(who(run(france("François Hollande", "Manuel Valls"), "2016-12-01", "2016-12-07"), "France"), "Bernard Cazeneuve");
  const macron = run(france("Emmanuel Macron", "Bernard Cazeneuve"), "2017-05-15", "2020-07-04");
  assert.deepEqual([who(macron, "France"), who(macron, "France", "headOfState")], ["Jean Castex", "Emmanuel Macron"]);
  assert.equal(who(run(france("Marine Le Pen", "Bernard Cazeneuve"), "2017-05-14", "2020-07-04"), "France"), "Bernard Cazeneuve");
});

test("the Crown and Germany's President pass on, where the votes for who governs are the game's own", () => {
  const start = world({ "United Kingdom": actor("United Kingdom", "Queen Elizabeth II", "Ann Other"), Germany: actor("Germany", "Joachim Gauck", "Angela Merkel"), Canada: actor("Canada", "Queen Elizabeth II", "Justin Trudeau") });
  const now = run(start, "2016-12-01", "2022-09-08");
  for (const [country, crown, governs] of [["United Kingdom", "King Charles III", "Ann Other"], ["Canada", "King Charles III", "Justin Trudeau"], ["Germany", "Frank-Walter Steinmeier", "Angela Merkel"]]) assert.deepEqual([who(now, country, "headOfState"), who(now, country)], [crown, governs]);
});

test("nobody on a line is taken for the one before them, or would never take over", () => {
  for (const { country, office, was, rows } of ABROAD) [was, ...rows.map((row) => row.name)].reduce((before, name) => { assert.ok(!samePerson(before, name), `${country} ${office}: ${before}, ${name}`); return name; });
});

test("the table is in order, and has none of the countries whose votes the game counts", () => {
  for (const { country, office, was, rows } of ABROAD) {
    assert.ok((!LATER_COUNTRIES.includes(country) || { France: "headOfGovernment", Germany: "headOfState", "United Kingdom": "headOfState" }[country] === office) && ["headOfState", "headOfGovernment"].includes(office) && was && rows.length, country);
    rows.forEach((row, at) => { assert.ok(isGameDate(row.date) && row.name, `${country} ${row.date}`); if (at) assert.ok(row.date > rows[at - 1].date, `${country} ${row.date}`); });
  }
  assert.equal(new Set(ABROAD.map(({ country, office }) => `${country}|${office}`)).size, ABROAD.length);
  for (const row of VOTES_ABROAD) assert.ok(isGameDate(row.date) && (row.held || ABROAD.some(({ country }) => country === row.country)), row.country);
});

// A country led by whoever `leader` names, of a system where that isn't said by its offices alone.
const ledBy = (name, leader, title, state, head, type = "semi_presidential_republic") => ({ ...actor(name, state, head), politicalSystem: { type, representation: "electoral" }, leader: { name: leader, title } });
const leads = (now, country) => { const { name, title } = leaderOf(now, country); return [name, title]; };
test("whoever leads a country by one office goes on leading it when somebody new takes the other", () => {
  const start = world({ Portugal: ledBy("Portugal", "António Costa", "Prime Minister", "Aníbal Cavaco Silva", "António Costa"), Uzbekistan: ledBy("Uzbekistan", "Islam Karimov", "President", "Islam Karimov", "Shavkat Mirziyoyev", "presidential_republic") });
  const now = run(start, "2016-01-01", "2016-12-31");
  assert.deepEqual([who(now, "Portugal", "headOfState"), ...leads(now, "Portugal")], ["Marcelo Rebelo de Sousa", "António Costa", "Prime Minister"]);
  assert.deepEqual([who(now, "Uzbekistan"), ...leads(now, "Uzbekistan")], ["Abdulla Aripov", "Shavkat Mirziyoyev", "President"]);
  assert.notEqual(getPoliticalProfile(now, "Uzbekistan").government.headOfGovernment.title, "President", "the title stays with the office it is of");
  // The one who leads is followed in it as before, and is remembered by the title they had.
  const later = run(now, "2024-04-01", "2026-03-10");
  assert.deepEqual([who(later, "Portugal", "headOfState"), ...leads(later, "Portugal")], ["António José Seguro", "Luís Montenegro", "Prime Minister"]);
  assert.deepEqual(later.rostra.left.filter((one) => one.country === "Portugal"), [{ name: "António Costa", title: "Prime Minister", country: "Portugal" }]);
});

test("a party's leader leads North Korea and Vietnam, whoever is head of state, until somebody follows them in the party", () => {
  const start = world({ "North Korea": ledBy("North Korea", "Kim Jong Un", "Supreme Leader", "Kim Yong-nam", "Pak Pong-ju", "one_party_state"), Vietnam: ledBy("Vietnam", "Nguyen Phu Trong", "General Secretary", "Truong Tan Sang", "Nguyen Tan Dung", "one_party_state") });
  const now = run(start, "2016-01-01", "2024-08-02");
  assert.deepEqual([who(now, "North Korea", "headOfState"), ...leads(now, "North Korea")], ["Choe Ryong-hae", "Kim Jong Un", "Supreme Leader"]);
  assert.deepEqual([who(now, "Vietnam", "headOfState"), ...leads(now, "Vietnam")], ["To Lam", "Nguyen Phu Trong", "General Secretary"]);
  assert.deepEqual(leads(run(now, "2024-08-02", "2024-11-01"), "Vietnam"), ["To Lam", "General Secretary"]);
  // Somebody else leads there in this game: the party's next leader is not theirs.
  const other = world({ Vietnam: ledBy("Vietnam", "Carla Bianchi", "General Secretary", "Carla Bianchi", "Nguyen Tan Dung", "one_party_state") });
  assert.equal(leads(run(other, "2024-08-02", "2024-08-04"), "Vietnam")[0], "Carla Bianchi");
  for (const rows of Object.values(BY_PARTY)) rows.forEach(([day, name], at) => assert.ok(isGameDate(day) && name && (!at || day > rows[at - 1][0])));
});

