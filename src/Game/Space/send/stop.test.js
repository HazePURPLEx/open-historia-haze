/*! Open Historia — stopping his ship and his fleets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../../runtime/gameDates.js";
import { fleetAt, withOrder } from "../../../runtime/space/age/fleets.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { boundFor, fliesRound } from "../../../runtime/space/age/pilot.js";
import { withAgeOn } from "../../../runtime/space/age/record.js";
import { moverOf } from "./movers.js";
import { ownSent } from "./ownShip.js";
import { fleetStop, ownStop } from "./stop.js";

const HIM = "Zed Smith", DAY = "2030-01-01", when = { date: DAY, round: 3 }, on = (days) => ({ date: addGameDays(DAY, days), round: 4 });
const world = (found = ["Fusion Engine"]) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e10 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2020-01-01" })) }, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6 }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 2, freighter: 2 }, at: "earth" }], pilot: { ships: [{ id: "own-1", kind: "raptor", on: DAY }], flies: "own-1" } } },
});
const sentOwn = (from, to, at = when) => { const its = ownSent(from, to, at); assert.equal(its.state, "goes", its.problem); return { days: its.days, world: its.acts[0].change(from).world }; };

test("his ship stops at the world that is nearest to it, and the button says which", () => {
  const { days, world: sent } = sentOwn(world(), { place: "jupiter" }); assert.equal(ownStop(world(), when), null, "it is on no way");
  const early = ownStop(sent, on(1)); assert.equal(early.place, "earth"); assert.equal(early.label, "Stop at the Earth"); assert.equal(boundFor(early.change(sent).world, on(1).date), "earth");
  const late = ownStop(sent, on(days - 1)); assert.equal(late, null, "where it is nearly there, there is nothing to stop");
  const one = moverOf(sent, HIM, { page: "fleets", pick: OWN_SHIP }, on(1)); assert.equal(one.stop.place, "earth"); assert.deepEqual(one.stop.change(sent).world.hisSpace.age.him, early.change(sent).world.hisSpace.age.him);
});

test("a journey that hasn't begun is called off where he is", () => {
  const { days, world: sent } = sentOwn(world(), { place: "mars" }), at = on(days + 2), there = withAgeOn(sent, at.date, () => ({})); assert.equal(fliesRound(there, at.date), "mars");
  const { him } = there.hisSpace.age, waits = withAgeOn(there, at.date, () => ({ him: { ...him, at: "venus", from: him.at, left: addGameDays(at.date, 20), due: addGameDays(at.date, 90), there: undefined } })); assert.equal(himOn(waits, at.date).state, "waiting");
  const stop = ownStop(waits, at), after = stop.change(waits).world; assert.equal(stop.label, "Stop"); assert.equal(himOn(after, at.date).state, "there"); assert.equal(fliesRound(after, at.date), "mars"); assert.equal(fliesRound(after, addGameDays(at.date, 200)), "mars"); assert.equal(ownStop(after, at), null);
  const home = withAgeOn(world(), DAY, () => ({ him: { at: "mars", since: DAY, left: addGameDays(DAY, 20), due: addGameDays(DAY, 90), flown: true } })), off = ownStop(home, when).change(home); assert.equal(off.problem, undefined); assert.equal(himOn(off.world, DAY), null); assert.equal(fliesRound(off.world, DAY), "earth");
});

test("a fleet ends its way at the nearer of its two worlds, and one that goes back and forth stays where it comes to", () => {
  const start = world(), goes = withOrder(start, HIM, "fleet-1", { do: "go", to: "mars" }, when).world, { due } = fleetAt(goes, "fleet-1", DAY), all = Math.round((Date.parse(due) - Date.parse(DAY)) / 864e5); assert.equal(fleetStop(start, HIM, "fleet-1", when), null);
  const early = fleetStop(goes, HIM, "fleet-1", on(1)); assert.equal(early.label, "Stop at the Earth"); assert.equal(fleetAt(early.change(goes).world, "fleet-1", on(1).date).to, "earth");
  assert.equal(fleetStop(goes, HIM, "fleet-1", on(all - 1)), null, "it ends there anyway");
  const round = withOrder(start, HIM, "fleet-1", { do: "trade", from: "earth", to: "mars" }, when); assert.equal(round.problem, undefined); const its = fleetAt(round.world, "fleet-1", DAY), late = { date: addGameDays(its.due, -1), round: 5 }, stop = fleetStop(round.world, HIM, "fleet-1", late);
  if (fleetAt(round.world, "fleet-1", late.date).state === "flying") { assert.equal(stop.label, "Stop at Mars"); const after = stop.change(round.world).world.hisSpace.age.fleets[0]; assert.equal(after.order ?? null, null); assert.equal(after.leg.to, "mars"); }
});
