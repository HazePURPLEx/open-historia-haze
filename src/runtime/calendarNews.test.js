// What the calendar's own events do to a country (calendarNews.js), and a skip's days that count them (countryDays.js).
// Run with: node --test src/runtime/calendarNews.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CALENDAR_NEWS } from "./calendarNews.js";
import { runDays } from "./countryDays.js";
import { HEADS, PARTS, PART_SIZES } from "./countryParts.js";
import { sumsOf } from "./countrySums.js";
import { LATER_YEARS } from "./laterYears.js";
import { withoutBeatIds } from "../Game/AI/worldDirection.js";

const UK = "United Kingdom";
const beats = JSON.parse(readFileSync(new URL("../../server/seed/bundled/rise-to-power/scenario.json", import.meta.url))).scenario.features.worldDirection.scriptedEvents;
const world = (prime = "David Cameron") => ({ person: { home: UK }, politicalActors: { schemaVersion: 1, byPolity: { [UK]: { politicalSystem: { type: "parliamentary_republic", representation: "electoral" },
  government: { approval: 42, stability: 80, headOfGovernment: { name: prime, title: "Prime Minister" }, rulingPartyIds: [] }, parties: [] } } } });
const play = (w, days, more = {}) => days.slice(1).reduce(({ world: at, settled }, to, index) => { const next = runDays(at, { from: days[index], to, beats, ...more }); return { world: next.world, settled: [...settled, ...next.settled] }; }, { world: w, settled: [] });

test("every event it names is on the calendar, and every move is one the game can count", () => {
  for (const [id, { what, moves }] of Object.entries(CALENDAR_NEWS)) {
    assert.ok([...beats, ...LATER_YEARS].some((beat) => beat.id === id), id);
    assert.ok(what && moves.length);
    for (const move of moves) assert.ok((Object.hasOwn(PARTS, move.stat) || Object.hasOwn(HEADS, move.stat)) && Object.hasOwn(PART_SIZES, move.size) && ["up", "down"].includes(move.way), id);
  }
});

// BUGS.md B-52 (his own game, 2026-12-23): from January to July 2016 Britain moved twice.
test("the real events of 2016 move Britain by themselves, and the votes left alone still go as they really did", () => {
  const { world: after, settled } = play(world(), ["2016-01-01", "2016-05-05", "2016-06-23", "2016-12-31"]);
  const { log } = sumsOf(after, UK);
  assert.deepEqual([...new Set(log.map((row) => row.what))], ["The bombings in Brussels", "The Panama Papers", "Britain voted to leave the EU", "The pound fell after the vote", "The attack in Nice", "The best Olympics for British athletes in a century", "The attack on a Berlin Christmas market"]);
  assert.deepEqual(settled.map((vote) => vote.result.shares), [{ "Sadiq Khan": 56.8, "Zac Goldsmith": 43.2 }, { Remain: 48.1, Leave: 51.9 }, { "Hillary Clinton": 48.2, "Donald Trump": 46.1, Others: 5.7 }]);
  assert.equal(log.find((row) => row.what.startsWith("The best")).date, "2016-08-21", "the medals come at the end of it");
});

test("the same however the time is cut, each on its day and once", () => {
  const whole = sumsOf(play(world(), ["2016-01-01", "2016-04-30"]).world, UK);
  for (const cut of [["2016-03-22"], ["2016-03-21", "2016-03-22", "2016-03-23"], ["2016-04-03"]]) {
    const other = sumsOf(play(world(), ["2016-01-01", ...cut, "2016-04-30"]).world, UK);
    assert.deepEqual(other.log, whole.log);
    for (const part of Object.keys(PARTS)) assert.ok(Math.abs(other.now[part] - whole.now[part]) < 1e-9, part);
  }
});

test("one that did not happen in his game moves nothing, and a leader's own trouble is that leader's", () => {
  const fired = Object.fromEntries(beats.map((beat) => [beat.id, { outcome: beat.id.includes("brussels") ? "skipped" : "fired", date: beat.date }]));
  const log = (w, more) => sumsOf(play(w, ["2016-01-01", "2016-04-30"], more).world, UK).log.map((row) => `${row.what}: ${row.stat}`);
  assert.deepEqual(log(world(), { fired }), ["The Panama Papers: trust", "The Panama Papers: leader"]);
  assert.deepEqual(log(world("Rowan Marsh"), { fired }), ["The Panama Papers: trust"]);
  // (The record already has who leads it at the skip's end.)
  assert.deepEqual(log(world("Rowan Marsh"), { fired, given: { leaders: [{ country: UK, from: "David Cameron", to: "Rowan Marsh", date: "2016-04-20" }] } }).slice(0, 2), ["The Panama Papers: trust", "The Panama Papers: leader"]);
});

test("his companies' people count from the day of each count of the books, however the skip is cut", () => {
  const firm = (staff) => ({ ...world(), ventures: { ventures: [{ id: "v1", stage: "running", staff }] } });
  const run = (w, from, to, staff, at) => runDays(w, { from, to, at, beats, given: { staff } }).world;
  const whole = run(firm(0), "2016-01-01", "2016-03-15", [{ date: "2016-01-01", staff: 0 }, { date: "2016-02-01", staff: 30000 }, { date: "2016-03-01", staff: 60000 }], firm(0));
  const half = run(firm(0), "2016-01-01", "2016-02-10", [{ date: "2016-01-01", staff: 0 }, { date: "2016-02-01", staff: 30000 }], firm(0));
  const both = run(half, "2016-02-10", "2016-03-15", [{ date: "2016-02-10", staff: 30000 }, { date: "2016-03-01", staff: 60000 }], firm(30000));
  assert.ok(Math.abs(sumsOf(whole, UK).now.jobs - sumsOf(both, UK).now.jobs) < 1e-9);
  assert.deepEqual(sumsOf(whole, UK).yours, sumsOf(both, UK).yours);
  assert.ok(sumsOf(whole, UK).yours.jobs > 5);
});

// BUGS.md B-53 (his own game, 2026-12-23).
test("a calendar's id at the start of a title or in a text is taken off, and is the event's own where it named none", () => {
  const events = [
    { title: "[cal-2016-04-21-prince-dies] Prince is found dead at Paisley Park", description: "He was 57." },
    { title: "Portugal win", description: "It ends 1-0. [cal-2016-07-10-portugal-win-euro-2016]", scriptedBeat: "cal-2016-07-10-portugal-win-euro-2016" },
    { title: "[cal-2016-04-21-his-own] A note [sic] on [cal]", description: "Left alone." },
  ];
  assert.equal(withoutBeatIds(events, beats), 2);
  assert.deepEqual(events.map((event) => [event.title, event.description, event.scriptedBeat]), [
    ["Prince is found dead at Paisley Park", "He was 57.", "cal-2016-04-21-prince-dies"],
    ["Portugal win", "It ends 1-0.", "cal-2016-07-10-portugal-win-euro-2016"],
    ["[cal-2016-04-21-his-own] A note [sic] on [cal]", "Left alone.", undefined],
  ]);
});

test("the pandemic is felt, and heals", () => {
  const all = [...beats, ...LATER_YEARS], at = (to) => sumsOf(runDays(world(), { from: "2020-01-01", to, beats: all }).world, UK).now.growth;
  assert.ok(at("2020-03-22") - at("2020-03-24") > 8);
  assert.ok(at("2022-12-31") > at("2020-03-24") + 3);
});
