/*! Open Historia — the pirates' hideout as a place to go to: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../gameDates.js";
import { settleSpace } from "../program.js";
import { withPiratesAt } from "./bands.js";
import { marketAt } from "./buying.js";
import { himOn } from "./him.js";
import { jobBy, jobSaid, jobsAt, jobsOf, withJobTaken } from "./jobs.js";
import { withLairs } from "./lairs.js";
import { partyOf, placesOf, ROAD_PIRATES } from "./parties.js";
import { withLanding } from "./pilot.js";
import { taken } from "./pirates.js";
import { policeAt } from "./police.js";
import { ageOf, withAge } from "./record.js";
import { folkAboard, saysAboard } from "./stationFolk.js";
import { doesAt, letsIn, sizeOf, stationBy, stationsOn } from "./stations.js";
import { worldsRound } from "./stars.js";

const DAY = "2060-01-01", ME = "Zed Smith", FAR = worldsRound("tau-ceti")[0].key, ID = "lair:pirates", THERE = worldsRound("sirius")[0]?.key || "", STAR = THERE ? "sirius" : "wolf-359", PLACE = THERE || worldsRound(STAR)[0].key;
const colony = (id, place, people) => ({ id, name: `Home ${id.at(-1)}`, place, site: "", spot: { lng: 0, lat: 0 }, since: "2050-01-01", people, plots: [], next: [], got: 1, own: true, calling: "" });
const world = (pirates, more = {}) => ({
  person: { home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 1e9 } }, character: { settings: { fortuneStat: "fortune" } }, builtInRules: {},
  science: { discoveries: ["Rocketry", "Reusable Rockets", "Life Support", "Living off the Land", "Nuclear Engine", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, bases: [], age: { credits: 1e9 / 1000, on: DAY, tree: { found: ["Orbital Dock", "Antimatter Engine", "Warp One"].map((name) => ({ name, on: "2050-01-01" })) }, colonies: [colony("colony-1", "moon", 6e4), colony("colony-2", FAR, 2000)], routes: [{ id: "route-1", from: "sun", to: "tau-ceti", line: "people", on: "2059-01-01" }], pilot: { ships: [{ id: "own-1", kind: "raptor", on: DAY }], flies: "own-1" }, pirates, ...more } },
});
const hidden = { since: "2058-01-01", warned: "2059-07-01", base: STAR, taken: 3, took: { building: 4000 } }, found = { ...hidden, found: "2059-12-01" };
const run = (from, days, step = days, start = DAY) => { let next = from, at = start; for (let done = 0; done < days; done += step) { const to = addGameDays(at, Math.min(step, days - done)); next = JSON.parse(JSON.stringify(settleSpace(next, ME, at, to).world)); at = to; } return next; };

test("nobody can go there till it is known where they live, and then everybody can", () => {
  assert.equal(stationBy(run(world(hidden), 3), ID), null);
  const now = run(world(found), 3), row = stationBy(now, ID, "2060-01-04"); assert.equal(row.place, PLACE); assert.equal(row.owner, ROAD_PIRATES); assert.equal(sizeOf(row).walk, true); assert.deepEqual(doesAt(now, ID, "2060-01-04"), ["dock", "mend", "jobs", "market", "bar"]);
  assert.equal(letsIn(now, ID, "2060-01-04", ME).in, true); assert.equal(partyOf(now, ROAD_PIRATES).name, "Pirates"); assert.equal(policeAt(now, ID, "2060-01-04"), null); assert.ok(marketAt(now, ID, "2060-01-04").length); assert.equal(stationsOn(now, "2060-01-04", { place: PLACE }).length, 1);
});
test("he docks there, and stands in it; taken, it is gone and he is over that world", () => {
  const now = run(world(found), 3), date = "2060-01-04", went = withLanding(now, ID, { date }, ME); assert.equal(went.problem, undefined); const due = himOn(went.world, date).due, there = run(went.world, 1500, 1500, date), end = addGameDays(date, 1500); assert.ok(due < end); if (stationBy(there, ID)) assert.equal(himOn(there, end).at, ID);
  const won = taken(went.world, ME, date, { by: "You" }).world; assert.equal(stationBy(won, ID), null); assert.equal(ageOf(won).him.at, PLACE); assert.ok(!placesOf(won, date).some(({ id }) => id === ID));
});
test("what hangs on their board is what they took, and it goes when they do", () => {
  const now = run(world(found), 40), date = "2060-02-10", rows = jobsAt(now, ID, date), job = rows.find(({ why }) => why.what === "loot"); assert.ok(job, JSON.stringify(jobsOf(now).map(({ id }) => id))); assert.equal(job.goal.key, "building"); assert.match(job.goal.to, /^colony-/);
  const { title, says } = jobSaid(now, job, date); assert.doesNotMatch(title + says, /undefined|lair:|other:/); assert.ok(!jobsAt(now, "colony-1", date).some(({ id }) => id === job.id));
  const took = withJobTaken(now, job.id, { date, at: ID }); assert.equal(took.problem, undefined); const won = taken(now, ME, date, { by: "You" }).world; assert.equal(jobBy(won, job.id), null); assert.equal(jobBy(taken(took.world, ME, date, { by: "You" }).world, job.id).state, "taken");
});
test("a year in one skip and in 365 comes to the same", () => { const kept = (now) => { const { stations, jobs, pirates, him } = ageOf(now); return { stations, jobs, pirates, him }; }; assert.deepEqual(kept(run(world(found), 365)), kept(run(world(found), 365, 1))); });
test("Dev mode's pirates have one at once, and nothing is written where nothing changed", () => {
  const now = withPiratesAt(world(null), STAR, DAY).world; assert.ok(stationBy(now, ID, DAY)); assert.equal(withLairs(now, DAY), now); assert.equal(stationBy(withLairs(withAge(now, () => ({ pirates: null })), DAY), ID), null);
});
test("those who live there talk as people do there", () => {
  const now = run(world(found), 3), row = stationBy(now, ID), folk = folkAboard(row, "2060-01-04", doesAt(now, ID, "2060-01-04"), 0, 600); assert.equal(folk.length, 600); assert.deepEqual(folk.slice(0, 3).map(({ keeps }) => keeps), ["bar", "market", "mend"]);
  for (const one of folk.slice(3, 40)) assert.doesNotMatch(saysAboard(now, row, one, "2060-01-04"), /turns|street|ducks|under my bed/);
});
