/*! Open Historia — tests for space stations © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/space/age/stations.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { spaceHolds } from "./credits.js";
import { addGameDays } from "../../gameDates.js";
import { fliesRound, withLanding } from "./pilot.js";
import { himOn } from "./him.js";
import { monthOfAge } from "./money.js";
import { placesOf } from "./parties.js";
import { settleSpace } from "../program.js";
import { ageOf } from "./record.js";
import { doesAt, letsIn, monthOfStation, SIZES, stationBy, stationPlan, stationsOn, withStation, withStationNamed } from "./stations.js";

const ME = "Zed Smith", DAY = "2040-01-10", when = { date: DAY, round: 3 }, ALL = ["Rocketry", "Reusable Rockets", "Life Support", "Orbital Dock", "Turning Cities"];
const game = ({ found = ALL, money = 40e9, age = {}, ...more } = {}) => ({
  person: { name: ME, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: money } }, character: { settings: { fortuneStat: "fortune" }, builds: [], identities: [], businesses: [], movements: [] }, ventures: { ventures: [] }, schedule: { entries: [], plans: [] },
  hisSpace: { on: DAY, site: { name: "Kourou", lng: -52, lat: 5, own: true }, age: { credits: money / 1000, on: DAY, tree: { found: found.map((name) => ({ name, on: "2029-01-01" })) }, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, ...age } }, ...more,
});
const skip = (world, days, step = days) => { let now = world, day = DAY, left = days; while (left > 0) { const many = Math.min(step, left), to = addGameDays(day, many); now = settleSpace(now, ME, day, to, { round: 4 }).world; day = to; left -= many; } return now; };

test("a Wheel costs what the rules say, opens a year on, and fills in two more", () => {
  const done = withStation(game(), ME, { size: "wheel", place: "earth" }, when); assert.equal(done.problem, undefined); const [row] = ageOf(done.world).stations;
  assert.equal(row.name, "Earth Wheel"); assert.equal(row.owner, "you"); assert.equal(row.since, addGameDays(DAY, 365)); assert.deepEqual(stationsOn(done.world, DAY), []); assert.deepEqual(doesAt(done.world, row.id, DAY), []);
  assert.equal(spaceHolds(done.world, ME), 38e9);
  const open = skip(done.world, 400); assert.equal(stationBy(open, row.id).open, true); assert.ok(stationBy(open, row.id).people > 0); assert.ok(ageOf(open).told.some((one) => one.what === "station"));
  const full = skip(done.world, 1200); assert.equal(stationBy(full, row.id).people, 2000); assert.equal(monthOfStation(full, stationBy(full, row.id)), 35e6); assert.equal(monthOfAge(full, addGameDays(DAY, 1200)).find((one) => one.key === row.id).amount, 35e6);
  assert.deepEqual(doesAt(full, row.id, addGameDays(DAY, 1200)), ["dock", "mend", "jobs", "crew", "market", "bar", "bed"]);
});
test("three years in one skip and month by month are the same", () => {
  const { world } = withStation(game(), ME, { size: "twin", place: "earth" }, when), once = skip(world, 1100), many = skip(world, 1100, 13);
  assert.deepEqual(ageOf(once).stations, ageOf(many).stations); assert.equal(spaceHolds(once, ME), spaceHolds(many, ME));
});
test("what it needs first, and that its owner can strike it", () => {
  const poor = game({ found: ["Rocketry", "Life Support"] }); assert.match(withStation(poor, ME, { size: "wheel" }, when).problem, /Orbital Dock/); assert.match(withStation(poor, ME, { size: "twin" }, when).problem, /Turning Cities/);
  assert.equal(withStation({ ...poor, builtInRules: '{"s-needs":""}' }, ME, { size: "twin" }, when).problem, undefined);
  assert.match(withStation(game(), ME, { size: "wheel", place: "mars" }, when).problem, /has been to Mars/); assert.equal(withStation(game({ age: { been: { mars: DAY } } }), ME, { size: "wheel", place: "mars" }, when).problem, undefined);
  const broke = game({ money: 1e6 }); assert.match(withStation(broke, ME, { size: "wheel" }, when).problem, /costs £2,000,000,000/);
  assert.equal(stationPlan({ ...game(), builtInRules: '{"s-wheel-price":"3.5"}' }, "wheel", "earth", DAY).price, 3.5e9);
});
test("who is let in goes by what its owner thinks; free ones take anybody; no station is needed to have none", () => {
  const theirs = (more, score) => game({ relations: score === undefined ? [] : [{ a: ME, b: "Nowhere", score }], age: { stations: [{ id: "station-1", name: "Rust Port", size: "wheel", owner: "country:Nowhere", place: "earth", since: "2030-01-01", people: 900, ...more }] } });
  const far = theirs({}); assert.match(letsIn(theirs({}, -80), "station-1", DAY, ME).why, /Nowhere won't let you in/); assert.equal(letsIn(theirs({ free: true }, -80), "station-1", DAY, ME).in, true); assert.equal(letsIn(theirs({}, 20), "station-1", DAY, ME).in, true); assert.match(withLanding(theirs({}, -80), "station-1", when, ME).problem, /won't let you in/); assert.equal(letsIn(far, "station-1", DAY, ME).in, true, "no opinion yet"); assert.deepEqual(stationsOn(game(), DAY), []); assert.deepEqual(doesAt(game(), "station-9", DAY), []);
  assert.equal(placesOf(far, DAY).find((one) => one.id === "station-1").owner, "country:Nowhere"); assert.equal(monthOfAge(far, DAY).some((one) => one.key === "station-1"), false, "what others own brings him nothing");
});
test("he docks at it, is there, and its name goes into his days", () => {
  const has = skip(withStation(game(), ME, { size: "wheel", place: "earth", name: "High Harbour" }, when).world, 370), date = addGameDays(DAY, 370), id = ageOf(has).stations[0].id, down = withLanding(has, id, { date, round: 5 }, ME);
  assert.equal(down.problem, undefined); assert.equal(himOn(down.world, date).where, "High Harbour, in orbit"); assert.equal(fliesRound(down.world, date), "earth");
  assert.equal(stationBy(withStationNamed(has, id, "Low Harbour", { date }).world, id).name, "Low Harbour");
  assert.equal(SIZES.outpost.walk, false);
});
