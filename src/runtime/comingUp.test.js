/*! Open Historia — what is coming up: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/comingUp.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { calendarWith, comingUp, promisedAhead } from "./comingUp.js";
import { CALENDAR_DAYS, birthdaysAhead, calendarOf, noNumberOf } from "./phoneLife.js";
import { notMetOnRecord } from "./phoneTexts.js";
import { planSuggestions } from "./weekPlanner.js";

const today = "2016-01-07";
const world = () => ({
  person: { name: "Rowan Marsh" },
  schedule: {
    settings: { home: "London" },
    plans: [{ id: "p-1", date: "2016-01-22", part: "evening", what: "Boxing", with: "Kane Okoro", status: "planned" }, { id: "p-2", date: "2016-01-04", part: "evening", what: "Dinner", status: "done" }, { id: "p-3", date: "2016-01-07", time: "20:00", what: "Supper", where: "Bocca di Lupo", status: "planned" }],
    entries: [{ id: "a-1", kind: "appearance", what: "Radio", every: "monthly", from: "2016-01-13" }, { id: "a-2", kind: "appearance", what: "The lecture", every: "yearly", from: "2016-09-01" }, { id: "a-3", kind: "appearance", what: "Stopped", every: "weekly", active: false }, { id: "r-1", kind: "routine", what: "Gym", every: "daily" }],
    away: [{ id: "w-1", date: "2016-02-03", until: "2016-02-06", where: "Geneva" }],
  },
  circle: { people: [{ id: "c-1", name: "Maya Osei", born: "1990-01-09" }, { id: "c-2", name: "Joan Reed", born: "1950-02-01", status: "dead" }, { id: "c-3", name: "Ash Lee", born: "1991" }] },
  household: { people: [{ name: "Sophie Lane" }], chronicle: [{ date: "2016-02-14", text: "Promised Mia dinner in Paris" }, { date: "2015-12-25", text: "Christmas at home" }], pregnancies: [{ mother: "Sophie Lane", due: "2016-05-20", conceived: "2015-08-28" }] },
  character: { studies: [{ name: "Night school", status: "attending", ends: "2016-06-30" }, { name: "Imperial", status: "finished", ends: "2016-06-20" }], builds: [{ id: "b-1", name: "Sentinel", size: "robot", ready: "2016-03-01", status: "building" }] },
  ventures: { ventures: [{ id: "v-1", name: "Wave", kind: "app", releases: [{ id: "rel-1", what: "Wave 2.0", date: "2016-02-20", status: "planned" }, { id: "rel-0", what: "Wave 1", date: "2016-01-01", status: "out" }] }] },
  deals: { deals: [{ id: "d-1", with: "Northgate", status: "talking", next: { date: "2016-01-19", what: "Their offer runs out" } }, { id: "d-2", with: "Gone Ltd", status: "declined", next: { date: "2016-01-20", what: "Nothing" } }, { id: "d-3", with: "Booking", about: "Rooms", status: "accepted", signed: "2015-01-01", ends: "2016-12-01" }] },
});
const said = (rows) => rows.map((row) => `${row.date} ${row.kind} ${row.what}`);

test("every day ahead that his records give, soonest first, and none of what is over", () => {
  const rows = said(comingUp(world(), today, { votes: [{ id: "us", name: "US president", country: "United States", date: "2016-11-08" }] }));
  for (const one of ["2016-01-07 plan Supper", "2016-01-09 birthday Maya Osei", "2016-01-13 appearance Radio", "2016-01-19 deal Their offer runs out", "2016-01-22 plan Boxing", "2016-02-03 away Geneva", "2016-02-14 promise Promised Mia dinner in Paris", "2016-02-20 release Wave 2.0", "2016-03-01 build Sentinel",
    "2016-05-20 baby Sophie Lane", "2016-06-30 study Night school", "2016-09-01 appearance The lecture", "2016-11-08 vote US president", "2016-12-01 deal-ends Rooms"]) assert.ok(rows.includes(one), `${one} in\n${rows.join("\n")}`);
  assert.deepEqual(rows, rows.slice().sort((a, b) => a.slice(0, 10).localeCompare(b.slice(0, 10))));
  assert.ok(!rows.some((row) => /Dinner$|Christmas|Joan|Ash Lee|Stopped|Gym|Imperial|Wave 1$|Nothing/.test(row)), rows.join("\n"));
});

test("a name leads to its page, and a plan keeps who it is with", () => {
  const rows = comingUp(world(), today), of = (kind) => rows.find((row) => row.kind === kind);
  assert.deepEqual([of("birthday").to, of("birthday").more, of("release").to.id, of("deal").to.id], [{ kind: "person", name: "Maya Osei" }, "26", "v-1", "d-1"]);
  assert.deepEqual([of("plan").more, rows.find((row) => row.what === "Boxing").with], ["Bocca di Lupo, 8pm", "Kane Okoro"]);
  assert.equal(of("away").until, "2016-02-06");
});

test("his word: what he has planned with somebody, and what his log has for a day to come", () => {
  assert.deepEqual(promisedAhead(comingUp(world(), today)).map((row) => row.what), ["Boxing", "Promised Mia dinner in Paris"]);
});

test("research is said by the day it should be done, and not while it is stalled", () => {
  const research = (more) => ({ ...world(), science: { tree: [{ name: "Self-Defence", field: "Body", tier: 1 }], research: [{ id: "r", tech: "Self-Defence", progress: 90, funding: "standard", started: "2015-12-01", ...more }] } });
  const row = comingUp(research({}), today).find((one) => one.kind === "research");
  assert.ok(row && row.date > today, JSON.stringify(row));
  assert.equal(comingUp(research({ stalled: true }), today).some((one) => one.kind === "research"), false);
});

test("a year ahead at most, an empty life has nothing, and a game without a date has none", () => {
  const w = world(); w.schedule.plans.push({ id: "far", date: "2018-01-01", part: "morning", what: "Far off", status: "planned" });
  assert.ok(!said(comingUp(w, today)).some((row) => /Far off/.test(row)));
  assert.deepEqual([comingUp({}, today), comingUp(world(), ""), comingUp(null, today)], [[], [], []]);
});

test("a day is told as it goes, one thing once, and what he is away on already is today's", () => {
  const plan = (id, more) => ({ id, date: "2016-01-09", status: "planned", ...more });
  const w = { schedule: { plans: [plan("a", { part: "night", what: "A late film" }), plan("b", { part: "morning", what: "Zoo" }), plan("c", { time: "13:30", what: "Lunch with Maya Osei", with: "Maya Osei" })], away: [{ id: "w", date: "2016-01-05", until: "2016-01-08", where: "Geneva" }] },
    household: { people: [{ name: "Maya Osei" }], chronicle: [{ date: "2016-01-09", text: "Lunch with Maya Osei" }] } };
  assert.deepEqual(said(comingUp(w, today)), ["2016-01-07 away Geneva", "2016-01-09 plan Zoo", "2016-01-09 plan Lunch with Maya Osei", "2016-01-09 plan A late film"]);
});

test("a birthday this month that has gone comes round next year, not on the 28th", () => {
  const w = { circle: { people: [{ id: "a", name: "Ada Winter", born: "1990-01-02" }, { id: "b", name: "Leap Day", born: "1992-02-29" }] } };
  assert.deepEqual(comingUp(w, today).map((row) => `${row.date} ${row.what} ${row.more}`), ["2016-02-29 Leap Day 24", "2017-01-02 Ada Winter 27"]);
});

test("the phone's Calendar has all of it, each thing once: on its day in the fortnight, and after", () => {
  const life = { ...world(), deals: { deals: [{ id: "d-1", with: "Deane Freight", status: "offered", next: { date: "2016-01-11", what: "They want an answer" } }] } }, votes = [{ id: "v-1", name: "A by-election", date: "2016-01-12" }, { id: "v-2", name: "EU referendum", date: "2016-06-23" }];
  const ahead = comingUp(life, today, { votes }), { days, later } = calendarWith(calendarOf(life, today, CALENDAR_DAYS, votes), ahead, today, CALENDAR_DAYS);
  assert.deepEqual(days.map((day) => day.index), [...days.map((day) => day.index)].sort((a, b) => a - b), "in order");
  const deal = days.find((day) => day.date === "2016-01-11");
  assert.deepEqual([deal.index, deal.ahead.map((row) => row.what)], [4, ["They want an answer"]], "a day the calendar had nothing for");
  // Nothing is said twice: what the calendar puts on its days itself is not among what else there is.
  for (const day of days) for (const row of day.ahead) assert.ok(!["plan", "vote", "birthday", "baby", "away", "appearance"].includes(row.kind), row.kind);
  assert.ok(later.some((row) => row.what === "EU referendum") && !later.some((row) => row.what === "A by-election"));
  assert.ok(later.some((row) => row.what === "Boxing"), "a plan past the fortnight");
  assert.equal(days.reduce((sum, day) => sum + day.ahead.length, 0) + later.length, ahead.filter((row) => row.date > "2016-01-20" || !["plan", "vote", "birthday", "baby", "away", "appearance"].includes(row.kind)).length);
});

test("what B2 found in the days: nothing missing on a day away, and nothing said again and again", () => {
  const life = { person: { name: "Rowan Marsh" }, schedule: { settings: { home: "London" }, plans: [{ id: "p-1", date: "2016-01-10", part: "evening", what: "Dinner", with: "Priya Nair", where: "Geneva", status: "planned" }],
    entries: [{ id: "a-1", kind: "appearance", what: "Daily show", every: "daily" }, { id: "a-2", kind: "appearance", what: "Radio", every: "Wed" }], away: [{ id: "w-1", date: "2016-01-09", until: "2016-01-12", where: "", why: "a holiday" }] },
    household: { children: [{ name: "Leo", born: "2015-01-20" }, { name: "Ada", born: "2014-08-02" }], pregnancies: [{ mother: "Clara Voss", due: "2016-05-20", life: { stance: "letgo" } }], chronicle: [{ date: "2016-01-10", text: "Dinner with Priya Nair" }, { date: "2016-01-10", text: "Promised to ring Tom" }] } };
  const ahead = comingUp(life, today), { days, later } = calendarWith(calendarOf(life, today, CALENDAR_DAYS), ahead, today, CALENDAR_DAYS), tenth = days.find((one) => one.date === "2016-01-10");
  assert.deepEqual(tenth.ahead.map((row) => [row.kind, row.what]), [["plan", "Dinner"], ["promise", "Promised to ring Tom"]], "the plan of a day away, once");
  assert.deepEqual([tenth.where, tenth.away], ["a holiday", true]);
  assert.equal(ahead.filter((row) => row.what === "Daily show").length, 1);
  assert.ok(ahead.filter((row) => row.what === "Radio").length > 5, "one a week is still on each of its days");
  assert.deepEqual(ahead.filter((row) => row.kind === "birthday").map((row) => [row.what, row.date, row.more]), [["Leo", "2016-01-20", "1"], ["Ada", "2016-08-02", "2"]]);
  assert.ok(later.some((row) => row.what === "Ada") && !ahead.some((row) => row.kind === "baby"));
});

test("somebody he has never met is offered as nobody he knows, and his own birthday is there", () => {
  const plan = (id, name) => ({ id, date: "2016-01-20", part: "evening", what: `See ${name}`, with: name, status: "planned" });
  const w = {
    character: { born: "1996-01-15" },
    schedule: { plans: [plan("p-1", "Tess Rowan"), plan("p-2", "Maya Osei")] },
    circle: { people: [{ name: "Tess Rowan", group: "people", title: "Editor", born: "1980-01-12" }, { name: "Maya Osei", group: "people", met: "at the boxing club", standing: "warm", born: "1990-01-13" }] },
  };
  assert.deepEqual(birthdaysAhead(w.circle, today).map((row) => row.name), ["Maya Osei"]);
  // Met and no more: he hasn't learned when she was born (circle.js knowsAge).
  assert.deepEqual(birthdaysAhead({ people: [{ ...w.circle.people[1], standing: "" }] }, today), []);
  assert.deepEqual(w.circle.people.map((person) => noNumberOf(w, person)), [true, false]);
  const offered = Object.fromEntries(planSuggestions(w).map(({ group, plans }) => [group, plans.map((one) => one.what)]));
  assert.deepEqual([offered.People, offered["Haven't met"]], [["See Maya Osei"], ["Meet Tess Rowan"]]);
  const rows = comingUp(w, today);
  assert.deepEqual(rows.filter((row) => row.kind === "own-birthday").map((row) => [row.date, row.what]), [["2016-01-15", "20"]]);
  assert.deepEqual(promisedAhead(rows, (name) => notMetOnRecord(w, name)).map((row) => row.what), ["See Maya Osei"]);
  // Once he has texted her, he has her number.
  const texted = { ...w, phone: { threads: [{ author: "Tess Rowan", messages: [{ from: "player", text: "Hello", date: today }] }] } };
  assert.equal(noNumberOf(texted, w.circle.people[0]), false);
});
