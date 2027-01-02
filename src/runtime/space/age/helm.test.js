/*! Open Historia — taking the controls of a ship that is on its way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { diffGameDays } from "../../gameDates.js";
import { undoRecordChange, withRecordChange } from "../../recordChanges.js";
import { fleetAt, fleetNamed, fleetPart, withOrder } from "./fleets.js";
import { fleetHelm, helmOf, OWN_HELM } from "./helm.js";
import { boundFor, fliesRound } from "./pilot.js";
import { roadOn } from "./roads.js";

const HIM = "Rowan Marsh", DAY = "2030-01-01", when = (date) => ({ date, round: 3 }), helm = fleetHelm("fleet-1");
const world = (fleet = {}, age = {}) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e10 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine", "Life Support"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, age: { credits: 9e10 / 1000, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 60 }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 2, freighter: 2 }, at: "earth", ...fleet }], ...age } },
});
const sent = () => withOrder(world(), HIM, "fleet-1", { do: "go", to: "mars" }, when(DAY)).world;
const fleet = (its) => fleetNamed(its, "fleet-1");

test("it knows where a fleet is on its way, and where it is once it is there", () => {
  const its = sent(), { leg } = fleet(its); assert.equal(helm.round(world(), DAY), "earth"); assert.equal(helm.road(world(), DAY), null);
  assert.equal(helm.round(its, DAY), ""); assert.equal(helm.bound(its, DAY), "mars"); const road = helm.road(its, leg.left, 0.5); assert.deepEqual([road.from, road.to, road.due], ["earth", "mars", leg.due]); assert.ok(road.share > 0 && road.share < 0.1);
  assert.equal(helm.round(its, leg.due), "mars"); assert.equal(helm.bound(its, leg.due), "");
});
test("steered on towards where it was sent, only the day changes: its order stays", () => {
  const its = sent(), on = helm.course(its, "mars", 9, when("2030-01-05"), 0.4), now = fleetAt(on.world, "fleet-1", "2030-01-05");
  assert.equal(on.due, "2030-01-14"); assert.equal(now.due, "2030-01-14"); assert.ok(Math.abs(now.part - 0.4) < 1e-9); assert.deepEqual(fleet(on.world).order, fleet(its).order);
  assert.equal(fleetAt(on.world, "fleet-1", "2030-01-14").from, "mars"); const there = fleetPart.onDay(on.world, "2030-01-14"); assert.equal(fleet(there.world).at, "mars"); assert.match(there.happened[0].says, /First Fleet reached/);
});
test("a trade goes on where he brings it to the port it was bound for, and ends where he takes it elsewhere", () => {
  const trades = withOrder(world(), HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when(DAY)).world, on = fleet(trades).leg.left > DAY ? fleet(trades).leg.left : DAY;
  const there = helm.comes(trades, "mars", when(on)); assert.equal(there.problem, undefined); assert.equal(fleet(there.world).order.do, "trade"); assert.equal(fleetAt(there.world, "fleet-1", on).from, "mars"); assert.equal(fleet(there.world).leg.to, "earth");
  const away = helm.comes(trades, "jupiter", when(on)); assert.deepEqual(fleet(away.world).order, { do: "go", to: "jupiter" }); assert.equal(fleetAt(away.world, "fleet-1", on).from, "jupiter"); assert.equal(fleetAt(away.world, "fleet-1", on).state, "port"); assert.equal(fleet(away.world).leg, null);
});
test("from a world it is at he takes it wherever he points, and lets it go on by itself", () => {
  const its = helm.course(world({ at: "mars" }), "saturn", 20, when(DAY)); assert.deepEqual(fleet(its.world).order, { do: "go", to: "saturn" }); const now = fleetAt(its.world, "fleet-1", DAY); assert.deepEqual([now.state, now.from, now.to, now.due], ["flying", "mars", "saturn", "2030-01-21"]);
  const turned = helm.course(its.world, "jupiter", 8, when("2030-01-03"), 0.2); assert.deepEqual(fleet(turned.world).order, { do: "go", to: "jupiter" }); assert.equal(fleetAt(turned.world, "fleet-1", "2030-01-11").from, "jupiter");
  const start = world({ at: "mars" }); assert.equal(helm.course(start, "mars", 3, when(DAY)).world, start);
});
test("taken further off than where it set out from, it has the whole way before it again", () => {
  const its = helm.course(sent(), "mars", 30, when("2030-01-05"), 0).world; assert.equal(helm.road(its, "2030-01-05").share, 0); assert.ok(Math.abs(helm.road(its, "2030-01-20").share - 0.5) < 1e-9);
});
test("let go of while the save is some days behind the clock, it is where he left it", () => {
  const its = helm.course(sent(), "mars", 10, when("2030-01-05"), 0.6, { on: "2030-01-10", part: 0.5 }).world, { leg } = fleet(its); assert.equal(leg.due, "2030-01-15"); assert.equal(leg.on, "2030-01-10");
  assert.ok(Math.abs(helm.road(its, "2030-01-10", 0.5).share - 0.6) < 1e-9); assert.ok(helm.road(its, "2030-01-12").share > 0.6); assert.equal(helm.round(its, "2030-01-15"), "mars");
});
test("Undo puts its order and its way back as they were", () => {
  const its = sent(), there = helm.comes(its, "jupiter", when("2030-01-05")).world, kept = withRecordChange(its, there, { source: "You (Space)", date: "2030-01-05", round: 3, player: HIM });
  assert.deepEqual(undoRecordChange(kept, kept.recordChanges.at(-1).id).world.hisSpace.age.fleets, its.hisSpace.age.fleets);
});
test("a fleet that is gone is said to be, and changes nothing", () => { const its = world(), gone = helmOf("fleet-9"); assert.equal(gone.round(its, DAY), ""); assert.equal(gone.road(its, DAY), null); for (const one of [gone.course(its, "mars", 3, when(DAY)), gone.comes(its, "mars", when(DAY))]) { assert.ok(one.problem); assert.equal(one.world, its); } });
test("his own ship: the way out, the way home, and there", () => {
  const pilot = { ships: [{ id: "own-1", kind: "kestrel", on: DAY }], flies: "own-1" }, its = world({}, { pilot, him: { at: "mars", since: DAY, left: DAY, due: "2030-01-31" } }), road = OWN_HELM.road(its, "2030-01-16");
  assert.deepEqual([road.from, road.to, road.share], ["earth", "mars", 0.5]); assert.equal(helmOf("").bound(its, "2030-01-16"), "mars");
  const there = OWN_HELM.comes(its, "mars", when("2030-01-16")); assert.equal(fliesRound(there.world, "2030-01-16"), "mars"); assert.equal(OWN_HELM.road(there.world, "2030-01-16"), null);
  const home = OWN_HELM.course(there.world, "earth", 10, when("2030-02-01")).world, back = OWN_HELM.road(home, "2030-02-06"); assert.deepEqual([back.from, back.to, back.share], ["mars", "earth", 0.5]); assert.equal(boundFor(home, "2030-02-06"), "earth");
  const turned = OWN_HELM.course(its, "earth", 10, when("2030-01-11")).world, half = OWN_HELM.road(turned, "2030-01-16"); assert.deepEqual([half.from, half.to], ["mars", "earth"]);
  // It is where it was as it turned: as far from the Earth as ten days of that road are.
  const full = diffGameDays(DAY, roadOn(its, "earth", "mars", DAY).arrives); assert.ok(Math.abs(OWN_HELM.road(turned, "2030-01-11").share - (1 - 10 / full)) < 1e-9); assert.ok(half.share > 1 - 10 / full && half.share < 1);
});
