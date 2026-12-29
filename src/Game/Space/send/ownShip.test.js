/*! Open Historia — sending his own ship by a press on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { addGameDays } from "../../../runtime/gameDates.js";
import { undoRecordChange, withRecordChange } from "../../../runtime/recordChanges.js";
import { OWN_HELM } from "../../../runtime/space/age/helm.js";
import { himOn } from "../../../runtime/space/age/him.js";
import { ownAsFleet, OWN_SHIP } from "../../../runtime/space/age/ownWay.js";
import { boundFor, fliesRound, withOwnTrip } from "../../../runtime/space/age/pilot.js";
import { glideOfOwn } from "../ships/glide.js";
import { wayOf } from "../ships/formation.js";
import { withEarthStopped } from "../../../runtime/space/age/stopped.js";
import { moverOf } from "./movers.js";
import { sentBy } from "./fleet.js";
import { isLongWay, LONG_WAY } from "./longWay.js";
import { ownSent } from "./ownShip.js";

const HIM = "Zed Smith", DAY = "2030-01-01", when = { date: DAY, round: 3 };
const world = (found = ["Torch Engine"], him = null) => ({
  person: { name: HIM, home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e10 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2020-01-01" })) }, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6 }], fleets: [{ id: "fleet-1", name: "First Fleet", ships: { cruiser: 2 }, at: "earth" }], pilot: { ships: [{ id: "own-1", kind: "raptor", on: DAY }], flies: "own-1" }, ...(him ? { him } : {}) } },
});
const goes = (from, on, at = when) => { const its = ownSent(from, on, at); assert.equal(its.state, "goes", its.problem); return { its, world: its.acts[0].change(from).world }; };

test("his own ship is picked as a fleet is, and a press on a planet sends it there as Fly there does", () => {
  const start = world(), one = moverOf(start, HIM, { page: "fleets", pick: OWN_SHIP }, when); assert.equal(one.kind, "own"); assert.equal(one.going, "");
  assert.equal(moverOf(start, HIM, { page: "fleets", pick: "fleet-1" }, when).kind, "fleet");
  const { its, world: sent } = goes(start, { place: "mars" }); assert.equal(one.sees({ place: "mars" }).due, its.due); assert.ok(its.days > 0); assert.deepEqual([its.plan.from, its.plan.to, its.plan.arrives], ["earth", "mars", its.due]);
  assert.deepEqual(sent.hisSpace.age.him, withOwnTrip(start, "mars", when).world.hisSpace.age.him); assert.equal(boundFor(sent, DAY), "mars"); assert.equal(fliesRound(sent, its.due), "mars");
  assert.equal(ownSent(sent, { place: "mars" }, when).state, "told"); assert.equal(moverOf(sent, HIM, { page: "fleets", pick: OWN_SHIP }, when).going, himOn(sent, DAY).to);
  // Trying it changed nothing, and Undo puts it back as it was.
  assert.deepEqual(start, world()); const kept = withRecordChange(start, sent, { source: "You (Space)", date: DAY, round: 3, player: HIM }); assert.deepEqual(undoRecordChange(kept, kept.recordChanges.at(-1).id).world.hisSpace.age.him ?? null, null);
});
test("where it is already a press sends nothing, and without a ship nothing is picked", () => {
  assert.equal(ownSent(world(), { place: "orbit" }, when).state, "there"); assert.equal(ownSent(world(), { star: "no such star" }, when).state, "no");
  const none = world(); none.hisSpace.age.pilot = null; assert.equal(moverOf(none, HIM, { page: "fleets", pick: OWN_SHIP }, when), null);
});
test("sent elsewhere on its way it turns where it is, and is there on the day it says", () => {
  const { its, world: sent } = goes(world(["Fusion Engine"]), { place: "jupiter" }), mid = addGameDays(DAY, Math.floor(its.days / 2)), on = { date: mid, round: 4 }, was = OWN_HELM.road(sent, mid), at = wayOf(was)(was.share);
  const { its: next, world: turned } = goes(sent, { place: "mars" }, on), road = OWN_HELM.road(turned, mid), stands = wayOf(road)(road.share);
  assert.ok(Math.hypot(at.x - stands.x, at.y - stands.y) < 1e-9); assert.equal(road.to, "mars"); assert.equal(road.due, next.due); assert.equal(boundFor(turned, mid), "mars"); assert.equal(himOn(turned, mid).due, next.due);
  const home = goes(turned, { place: "orbit" }, on).world, way = OWN_HELM.road(home, mid), here = wayOf(way)(way.share); assert.equal(boundFor(home, mid), "earth"); assert.ok(Math.hypot(at.x - here.x, at.y - here.y) < 1e-9);
});
test("on its way to a star it turns round for home, and goes on anywhere else from there", () => {
  const { its, world: sent } = goes(world(["Torch Engine", "Warp One"]), { star: "tau-ceti" }), on = { date: addGameDays(DAY, 10), round: 4 }; assert.ok(its.days > 20);
  assert.equal(ownSent(sent, { place: "mars" }, on).state, "no"); const home = goes(sent, { place: "orbit" }, on); assert.equal(home.its.days, 10); assert.equal(boundFor(home.world, on.date), "earth");
});
test("coming home to an Earth that is stopped is asked first", () => {
  const { its, world: sent } = goes(world(), { place: "mars" }), on = { date: its.due, round: 4 }, there = withEarthStopped(sent, on);
  assert.equal(there.problem, undefined); const back = ownSent(there.world, { place: "orbit" }, on); assert.equal(back.asks, true); assert.equal(back.acts[0].home, true);
});
test("the map sees it go along its road as the days go by, and all of it where the trip took no day", () => {
  const start = world(), { its, world: sent } = goes(start, { place: "mars" }), a = ownAsFleet(start, DAY), b = ownAsFleet(sent, DAY), day = addGameDays(DAY, 1); assert.equal(a.at, "earth"); assert.equal(b.leg.to, "mars");
  assert.deepEqual(glideOfOwn(a, DAY, b, DAY, false), []); const [part] = glideOfOwn(b, DAY, ownAsFleet(sent, day), day, true); assert.equal(part.from, 0); assert.ok(part.to > 0 && part.to <= 1);
  const last = glideOfOwn(ownAsFleet(sent, day), day, ownAsFleet(sent, its.due), its.due, true); assert.equal(last.at(-1).to, 1); assert.equal(last.at(-1).leg.to, "mars");
  const [whole] = glideOfOwn(a, DAY, { ...a, at: "mars" }, DAY, false); assert.deepEqual([whole.from, whole.to, whole.leg.from, whole.leg.to], [0, 1, "earth", "mars"]);
});
test("a very long journey is asked about once first, and a ship on its way can turn back to where it came from", () => {
  const start = world(["Torch Engine"]), far = ownSent(start, { star: "tau-ceti" }, when), near = ownSent(start, { place: "mars" }, when); assert.ok(far.days >= LONG_WAY, `${far.days}`); assert.equal(far.asks, true); assert.equal(near.asks, false);
  const fleet = sentBy(start, HIM, "fleet-1", { star: "tau-ceti" }, when); assert.equal(fleet.asks, isLongWay(fleet.days));
  const pick = (its, at) => moverOf(its, HIM, { page: "fleets", pick: OWN_SHIP }, at); assert.equal(pick(start, when).back, null);
  const mars = near.acts[0].change(start).world, on = { date: addGameDays(DAY, 1), round: 4 }, one = pick(mars, on); assert.deepEqual(one.back, { place: "earth" }); assert.equal(one.sees(one.back).state, "goes"); assert.equal(boundFor(one.sees(one.back).acts[0].change(mars).world, on.date), "earth");
  const from = near.due, back = { date: from, round: 4 }, jupiter = ownSent(mars, { place: "jupiter" }, back).acts[0].change(mars).world; assert.deepEqual(pick(jupiter, { date: addGameDays(from, 1), round: 5 }).back, { place: "mars" });
  const star = far.acts[0].change(start).world; assert.deepEqual(pick(star, on).back, { place: "earth" }); assert.equal(pick(star, on).sees({ place: "earth" }).asks, false);
});
test("turned round on its way to a star it is seen where it was, also when it set off from another world than the Earth", () => {
  const mars = goes(world(["Torch Engine", "Warp One"]), { place: "mars" }), out = goes(mars.world, { star: "tau-ceti" }, { date: mars.its.due, round: 4 }), day = addGameDays(mars.its.due, 40), was = OWN_HELM.road(out.world, day);
  const home = goes(out.world, { place: "earth" }, { date: day, round: 5 }).world, is = OWN_HELM.road(home, day), leg = ownAsFleet(home, day).leg; assert.equal(was.from, "mars"); assert.equal(is.from, was.to); assert.equal(is.to, "earth");
  assert.ok(Math.abs(is.share - (1 - was.share)) < 0.02, `${was.share} ${is.share}`); assert.equal(leg.had, is.share); assert.equal(moverOf(home, HIM, { page: "fleets", pick: OWN_SHIP }, { date: day, round: 5 }).back, null);
  assert.equal(OWN_HELM.road(home, himOn(home, day).back.due), null); assert.ok(OWN_HELM.road(home, addGameDays(himOn(home, day).back.due, -1)).share > 0.98);
});
test("on its way it is said to go to the place he goes to, as its card says, and not to the world that is on", () => {
  const start = world(); start.hisSpace.age.colonies.push({ id: "colony-2", name: "Galileo", place: "jupiter", people: 6 }); const sent = withOwnTrip(start, "colony-2", when).world;
  const its = moverOf(sent, HIM, { page: "fleets", pick: OWN_SHIP }, when), now = himOn(sent, DAY); assert.equal(now.state, "going"); assert.match(now.to, /^Galileo/); assert.equal(its.going, now.to); assert.equal(boundFor(sent, DAY), "jupiter");
});
