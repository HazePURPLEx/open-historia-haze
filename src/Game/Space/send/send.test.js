/*! Open Historia — sending a fleet by a press on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { undoRecordChange, withRecordChange } from "../../../runtime/recordChanges.js";
import { fleetAt, withOrder } from "../../../runtime/space/age/fleets.js";
import { sentBy, worldMeant } from "./fleet.js";
import { moverOf } from "./movers.js";

const HIM = "Zed Smith", DAY = "2030-01-01", when = { date: DAY, round: 3 };
const world = (fleet = {}, found = []) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e10 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2020-01-01" })) }, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6 }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 2 }, at: "earth", ...fleet }] } },
});
const sent = (from, on) => sentBy(from, HIM, "fleet-1", on, when);

test("a press on a planet sends the fleet there, and the day it says is the day it is there", () => {
  const start = world(), its = sent(start, { place: "mercury" }); assert.equal(its.state, "goes"); assert.equal(its.name, "Mercury"); assert.deepEqual(its.order, { do: "go", to: "mercury" });
  const done = withOrder(start, HIM, "fleet-1", its.order, when); assert.equal(done.problem, undefined); const now = fleetAt(done.world, "fleet-1", DAY);
  assert.equal(now.to, "mercury"); assert.equal(now.due, its.due); assert.ok(its.days > 0); assert.equal(its.plan.from, "earth"); assert.equal(its.plan.to, "mercury"); assert.equal(its.first, "");
  assert.equal(fleetAt(done.world, "fleet-1", its.due).from, "mercury"); assert.equal(sent(done.world, { place: "mercury" }).state, "told");
  // Trying it changed nothing, and Undo puts it back as it was.
  assert.deepEqual(start, world()); const kept = withRecordChange(start, done.world, { source: "You (Space)", date: DAY, round: 3, player: HIM }); assert.deepEqual(undoRecordChange(kept, kept.recordChanges.at(-1).id).world.hisSpace.age.fleets, start.hisSpace.age.fleets);
});
test("where it is already a press sends nothing, and neither does one where no ship can go", () => {
  assert.equal(sent(world(), { place: "orbit" }).state, "there"); assert.equal(sent(world({ at: "mars" }), { place: "orbit" }).state, "goes");
  assert.equal(sent(world(), { place: "p:alpha-centauri:1" }).state, "no"); assert.equal(sent(world(), { star: "no such star" }).state, "no"); assert.equal(sentBy(world(), HIM, "gone", { place: "mars" }, when), null);
});
test("a fleet that waits to leave for one world and is wanted where it stands stays, today", () => {
  const its = sent(world({ order: { do: "go", to: "mars" }, leg: { from: "earth", to: "mars", left: "2030-02-01", due: "2030-06-01", engine: "fusion" } }), { place: "orbit" });
  assert.equal(its.state, "goes"); assert.equal(its.days, 0); assert.equal(its.plan, null);
});
test("one that is half-way somewhere says where it comes to first, and when it is where he wants it", () => {
  const start = world({ order: { do: "go", to: "mars" }, leg: { from: "earth", to: "mars", left: "2029-10-01", due: "2030-02-01", engine: "fusion" } }), its = sent(start, { place: "jupiter" });
  assert.equal(its.state, "goes"); assert.ok(["Mars", "the Earth"].includes(its.first)); assert.equal(its.plan.to, "jupiter"); assert.ok(its.due > "2030-02-01");
});
test("a press on a star means the world there where people of his live, or its first; the Sun means the Earth", () => {
  assert.equal(worldMeant(world(), { star: "sun" }, DAY), "earth"); assert.equal(worldMeant(world(), { star: "tau-ceti" }, DAY), "p:tau-ceti:1");
  const settled = world(); settled.hisSpace.age.colonies.push({ id: "colony-2", name: "Nova", place: "p:tau-ceti:2", people: 9, since: "2029-01-01" }); assert.equal(worldMeant(settled, { star: "tau-ceti" }, DAY), "p:tau-ceti:2");
  assert.equal(sent(world({}, ["Torch Engine", "Warp One"]), { star: "tau-ceti" }).state, "goes");
});
test("the fleet he has opened is what a press sends, with one thing to do there, and nothing is with no fleet open", () => {
  const start = world(), its = moverOf(start, HIM, { page: "fleets", pick: "fleet-1" }, when); assert.equal(its.name, "First Fleet"); assert.equal(its.going, "");
  const { acts } = its.sees({ place: "mars" }); assert.equal(acts.length, 1); const done = acts[0].change(start); assert.equal(done.problem, undefined); assert.equal(moverOf(done.world, HIM, its.keep, when).going, "Mars");
  for (const at of [{ page: "fleets", pick: "" }, { page: "fleets", pick: "design" }, { page: "", pick: "fleet-1" }]) assert.equal(moverOf(start, HIM, at, when), null);
});
test("a fleet that still loads leaves on a day, and isn't said to be on its way", () => {
  const start = world({ order: { do: "go", to: "mars" }, leg: { from: "earth", to: "mars", left: "2030-02-01", due: "2030-06-01", engine: "fusion" } }), at = { page: "fleets", pick: "fleet-1" };
  const its = moverOf(start, HIM, at, when); assert.equal(its.going, ""); assert.deepEqual(its.leaves, { to: "Mars", on: "2030-02-01" });
  const out = moverOf(start, HIM, at, { date: "2030-02-02", round: 4 }); assert.equal(out.going, "Mars"); assert.equal(out.leaves, undefined);
});
