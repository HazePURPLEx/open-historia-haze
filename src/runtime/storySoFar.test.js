/*! Open Historia — tests of "Your story so far" © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { storySoFar, STORY_PARTS } from "./storySoFar.js";

const game = { country: "Rex Vale", startDate: "2016-01-01", gameDate: "2016-09-30" };
const world = () => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", min: 0, max: 1e12 }], values: { fortune: 1_200_000 } },
  circle: { people: [
    { id: "p1", name: "Ada Quill", group: "people", stage: "girlfriend", since: "2016-02-03", stages: [{ stage: "met", date: "2016-02-03" }, { stage: "dating", date: "2016-03-01" }, { stage: "girlfriend", date: "2016-04-10" }] },
    { id: "p2", name: "Mum Vale", group: "family", stage: "family", since: "2016-01-02", stages: [{ stage: "family", date: "2016-01-02" }] },
    { id: "p3", name: "Heard Of", group: "people", stage: "talking", stages: [{ stage: "talking", date: "2016-05-01" }] },
    { id: "p4", name: "Hidden Fay", group: "people", stage: "girlfriend", hush: true, since: "2016-05-05", stages: [{ stage: "girlfriend", date: "2016-05-06" }] },
  ] },
  household: {
    brides: [{ id: "b1", name: "Ivy Lane", since: "2016-06-01" }],
    children: [{ id: "c1", name: "Rosa", mother: "Ivy Lane", born: "2016-08-20" }],
    expecting: [{ id: "x1", mother: "Ada Quill", conceived: "2016-07-01", due: "2017-04-01" }],
    log: { nights: [{ name: "Ada Quill", date: "2016-07-07", what: "BEDWORD" }] }, chronicle: [{ date: "2016-07-07", text: "BEDWORD" }],
  },
  character: {
    settings: { fortuneStat: "fortune" },
    jobs: [{ id: "j1", name: "Mill Lane Garage", role: "mechanic", started: "2016-02-01", status: "working" }, { id: "j0", name: "Paper round", role: "boy", started: "2014-02-01", status: "left" }],
    ledger: [{ date: "2016-03-05", text: "Sold a car", amount: 90_000 }, { date: "2016-07-05", text: "Sold a patent", amount: 1_100_000 }],
  },
  ventures: { ventures: [{ id: "v1", name: "Z-Call", kind: "app", stage: "growing", started: "2016-04-02", history: [{ date: "2016-05-01", audience: 9000 }, { date: "2016-06-01", audience: 150_000 }] }] },
  science: { discoveries: [{ id: "d1", name: "Fusion", field: "Physics", tier: 4, date: "2016-07-20" }, { id: "d2", name: "Cloak", field: "Physics", tier: 4, date: "2016-08-01", secret: true }] },
  wars: [{ id: "w1", title: "The Baltic War", status: "ended", sideA: ["United Kingdom"], sideB: ["Freedonia"], startedDate: "2016-05-20", endedDate: "2016-08-30" }, { id: "w2", title: "A far war", status: "active", sideA: ["Chile"], sideB: ["Peru"], startedDate: "2016-05-20" }],
  votes: [{ id: "council:1", race: { kind: "council", country: "United Kingdom", town: "Hackney", title: "Councillor for Hackney", who: "Rex Vale", him: true, date: "2016-05-05", begun: "2016-03-01", sides: [{ name: "Rex Vale", start: 50 }, { name: "Jo Day", start: 50 }] }, result: { date: "2016-05-05", side: "Rex Vale", shares: { "Rex Vale": 60, "Jo Day": 40 } } }],
  simulationHistory: [{ fromDate: "2016-08-15", date: "2016-09-30", eventIds: ["e-new"] }],
});
const events = () => [
  { id: "e-life", date: "2016-07-08", title: "BEDWORD at home", life: "life", importance: "major" },
  { id: "e-world", date: "2016-06-23", title: "Britain votes to leave", life: "world", importance: "major" },
  { id: "e-small", date: "2016-06-24", title: "A small thing", life: "world", importance: "minor" },
  { id: "e-new", date: "2016-09-01", title: "Not shown yet", life: "world", importance: "major" },
];
const all = (story) => story.months.flatMap(({ rows }) => rows);
const ids = (story) => all(story).map((row) => row.id);

test("tells the campaign newest first, each on its own day", () => {
  const story = storySoFar({ world: world(), events: events(), game });
  assert.deepEqual(story.months.map(({ month }) => month), ["2016-09", "2016-08", "2016-07", "2016-06", "2016-05", "2016-04", "2016-03", "2016-02"]);
  for (const { month, rows } of story.months) for (const { date } of rows) assert.equal(date.slice(0, 7), month);
  const said = Object.fromEntries(all(story).map((row) => [row.id, row]));
  assert.equal(said["met:p1:2016-02-03"].text, "You met Ada Quill");
  assert.deepEqual(said["met:p1:2016-02-03"].link, { kind: "person", id: "p1", name: "Ada Quill" });
  assert.equal(said["wife:b1"].text, "You married Ivy Lane");
  assert.equal(said["born:c1"].text, "Rosa was born, to you and Ivy Lane");
  assert.equal(said["job:j1"].text, "You started as mechanic at Mill Lane Garage");
  assert.equal(said["crowd:v1:100000"].text, "Z-Call reached 100,000 people");
  assert.equal(said["race:council:1"].text, "You won the vote: Councillor for Hackney");
  assert.equal(said["peace:w1"].text, "The Baltic War ended");
  assert.equal(said["event:e-world"].text, "Britain votes to leave");
  assert.deepEqual([story.count.met, story.count.won, story.count.businesses, story.count.born, story.count.found], [2, 1, 1, 1, 2]);
  assert.ok(all(story).every((row) => STORY_PARTS.some(([key]) => key === row.part)));
});

test("leaves out what he has only heard of, his own family, what came before the game, and a war far from him", () => {
  const story = storySoFar({ world: world(), events: events(), game }), said = JSON.stringify(story);
  for (const name of ["Heard Of", "Mum Vale", "Paper round", "A far war", "A small thing"]) assert.ok(!said.includes(name), name);
});

test("a pregnancy nobody has told him of is never here, and one he was told of is, from the day he was told", () => {
  const before = JSON.stringify(storySoFar({ world: world(), events: events(), game }));
  assert.ok(!before.includes("expecting"));
  const told = world();
  told.household.pregnancies = [{ id: "g1", mother: "Ivy Lane", kind: "bride", conceived: "2016-06-10", due: "2017-03-10", life: { told: [{ k: "tells", on: "2016-07-15" }] } }];
  const row = all(storySoFar({ world: told, events: events(), game })).find(({ id }) => id === "expecting:g1");
  assert.deepEqual([row.date, row.text], ["2016-07-15", "Ivy Lane told you she is expecting"]);
});

test("nothing of bed, and his private life only counted", () => {
  const story = storySoFar({ world: world(), events: events(), game });
  assert.ok(!JSON.stringify(story).includes("BEDWORD"));
  assert.equal(story.months.find(({ month }) => month === "2016-07").own, 1);
});

test("while a skip is still being shown, nothing from the day it began on", () => {
  const story = storySoFar({ world: world(), events: events(), game, unseen: new Set(["e-new"]) });
  assert.equal(story.held, true); assert.equal(story.to, "2016-08-15"); assert.equal(story.count.leads, 0);
  assert.ok(all(story).every(({ date }) => date < "2016-08-15"));
  assert.ok(!ids(story).includes("born:c1"));
  // (And with no day kept for it, nothing at all rather than too much.)
  const lost = world(); lost.simulationHistory = [];
  assert.deepEqual(storySoFar({ world: lost, events: events(), game, unseen: new Set(["e-new"]) }).months, []);
});

test("money is worked back through the bank's own lines, and stops where they don't add up", () => {
  const story = storySoFar({ world: world(), events: [], game, fmt: (sum) => `£${sum}` });
  assert.deepEqual(all(story).filter(({ sign }) => sign === "money").map(({ date, text }) => [date, text]), [["2016-07-05", "Your bank reached £1000000"], ["2016-03-05", "Your bank reached £100000"]]);
  const other = world(); other.schedule = { recaps: [{ from: "2016-05-01", to: "2016-06-01", days: 31, stats: [{ stat: "Fortune", from: 5, to: 900_000, change: 1 }] }] };
  assert.deepEqual(ids(storySoFar({ world: other, events: [], game })).filter((id) => id.startsWith("fortune:")), ["fortune:1000000"]);
});

test("offices taken and lost in the story, from the event's own record", () => {
  const led = (id, date, name) => ({ id, date, title: "x", life: "country", importance: "minor", impacts: { politicalActorOps: [{ op: "replace-leader", polityKey: "France", argsJson: JSON.stringify({ office: "headOfState", leader: { name } }) }] } });
  const rows = all(storySoFar({ world: world(), events: [led("a", "2016-03-03", "Rex Vale"), led("b", "2016-04-04", "Rex Vale"), led("c", "2016-05-05", "Anne Roy")], game })).filter(({ id }) => id.includes("office:"));
  assert.deepEqual(rows.map(({ date, text }) => [date, text]), [["2016-05-05", "Anne Roy took over from you as the leader of France"], ["2016-03-03", "You took office as the leader of France"]]);
});

test("space: many finds of a month in one line, and the great days up there", () => {
  const found = [["Rocketry", "2016-02-01"], ["Moon Rocket", "2016-03-02"], ["Life Support", "2016-03-05"], ["Ion Engine", "2016-03-05"], ["Mars Lander", "2016-03-20"]].map(([name, on]) => ({ name, on }));
  const up = { on: "2016-09-01", age: { on: "2016-09-01", tree: { found }, told: [{ on: "2016-04-01", what: "star", id: "tau-ceti", says: "Pathfinder is the first ship at Tau Ceti" }, { on: "2016-04-02", what: "life", id: "x", says: "A quiet month at Ares" }] } };
  const { months, count } = storySoFar({ world: { ...world(), hisSpace: up }, events: [], game }), rows = months.flatMap((one) => one.rows).filter(({ id }) => /^(tech|up):/.test(id));
  assert.deepEqual(rows.map(({ date, text }) => `${date} ${text}`), ["2016-04-01 Pathfinder is the first ship at Tau Ceti", "2016-03-20 You discovered Mars Lander, Life Support and 2 more things", "2016-02-01 You discovered Rocketry"]);
  assert.equal(count.found, storySoFar({ world: world(), events: [], game }).count.found + 5);
});

test("what only he knows is marked", () => {
  const rows = Object.fromEntries(all(storySoFar({ world: world(), events: [], game })).map((row) => [row.id, row]));
  assert.equal(rows["girlfriend:p4:2016-05-06"].secret, true);
  assert.equal(rows["found:d2"].secret, true);
  assert.equal(rows["found:d1"].secret, undefined);
});

test("changes nothing it reads, and tells an undone world as it was", () => {
  const before = world(), kept = JSON.stringify(before), first = storySoFar({ world: before, events: events(), game });
  assert.equal(JSON.stringify(before), kept);
  const after = world(); after.circle.people.push({ id: "p9", name: "New Face", group: "people", stage: "met", stages: [{ stage: "met", date: "2016-09-20" }] });
  assert.notDeepEqual(storySoFar({ world: after, events: events(), game }), first);
  assert.deepEqual(storySoFar({ world: JSON.parse(kept), events: events(), game }), first);
});

test("an empty or broken save gives an empty story, never an error", () => {
  for (const given of [undefined, null, {}, { circle: null, household: "x", character: 3, ventures: [], votes: {}, wars: {}, laws: 1, net: "", deals: { press: 4 }, science: [], hisSpace: 7, simulationHistory: 2 }]) {
    assert.deepEqual(storySoFar({ world: given, events: null, game }).months, []);
  }
  assert.deepEqual(storySoFar({ world: world(), game: {} }).months, []);
});
