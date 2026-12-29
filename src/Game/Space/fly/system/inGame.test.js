/*! Open Historia — tests for a ship that is out on its way when a game is loaded © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { OWN_HELM } from "../../../../runtime/space/age/helm.js";
import { ownAsFleet } from "../../../../runtime/space/age/ownWay.js";
import { withOwnArrival, withOwnCourse, withOwnTrip, withShipBought } from "../../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../../runtime/space/age/record.js";
import { withDevMode } from "../../../../runtime/devMode.js";
import { createFlight, KM } from "../flight.js";
import { shareOn } from "../../ships/formation.js";
import { createDrive } from "./drive.js";
import { steered } from "./inGame.js";

const ME = "Kim Reed", DAY = "2016-05-10", on = (date) => ({ date, round: 1 }), loaded = (world) => JSON.parse(JSON.stringify(world)), V = (...a) => new THREE.Vector3(...a);
const his = () => withShipBought(withDevMode({ character: { owner: ME, stats: [] }, hisSpace: {} }, true, DAY), ME, "orionis", on(DAY)).world;
const ballOf = (drive, place) => drive.balls.find(({ one }) => one.place === place && !one.giant);
const begins = (road, date) => { const drive = createDrive({ date }), to = ballOf(drive, road.to); drive.between({ ...road, from: ballOf(drive, road.from), to }); return { drive, to, far: to.at.length() }; };

test("a game saved between the worlds has him out there again when it is loaded, as far on as the days have brought him", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), at = callisto.at.clone().add(V(9000, -4000, 30000)), off = { on: DAY, part: 0, at: drive.offFrom(callisto, at) };
  const world = loaded(withOwnCourse(his(), "jupiter", 4, on(DAY), off).world), road = OWN_HELM.road(world, DAY); assert.equal(steered(road), true); assert.deepEqual([road.from, road.to], ["earth", "jupiter"]);
  const now = begins(road, DAY); assert.ok(Math.abs(now.far - V(9000, -4000, 30000).length()) < 3, String(now.far)); assert.equal(now.drive.anchor, null); assert.equal(now.drive.held, false);
  assert.ok(Math.abs(begins(OWN_HELM.road(world, "2016-05-12"), "2016-05-12").far * 2 - now.far) < 1200); assert.equal(OWN_HELM.road(world, "2016-05-14"), null);
});
test("there he is on no way, and nothing of it is left in the save", () => {
  const there = loaded(withOwnArrival(withOwnCourse(his(), "jupiter", 4, on(DAY), { on: DAY, at: [1, 2, 3] }).world, on("2016-05-11")).world); assert.equal(OWN_HELM.road(there, "2016-05-11"), null); assert.equal(ageOf(there).him.off, undefined);
  const home = withOwnCourse(there, "earth", 3, on("2016-05-12"), { on: "2016-05-12", at: [5000, 0, 0] }).world, road = OWN_HELM.road(home, "2016-05-12"); assert.deepEqual([road.to, road.from, road.off], ["earth", "jupiter", [5000, 0, 0]]);
  assert.equal(OWN_HELM.road(loaded(withOwnArrival(home, on("2016-05-13")).world), "2016-05-13"), null);
});
test("the map has the ship where he has flown it, and on from there as the days go", () => {
  const off = { on: DAY, part: 0, at: [1, 2, 3] }, world = loaded(OWN_HELM.course(his(), "jupiter", 4, on(DAY), 0.9, off).world), far = (date) => Number(OWN_HELM.road(world, date).share.toFixed(3));
  assert.deepEqual([far(DAY), far("2016-05-12")], [0.9, 0.95]);
  assert.equal(OWN_HELM.road(loaded(OWN_HELM.course(his(), "jupiter", 4, on(DAY), 0.3, { on: DAY, part: 0 }).world), DAY).off, undefined, "between the stars only how far");
});
test("a trip he pressed for, and an older save, say nothing of it, and he is out there on the road all the same", () => {
  const trip = withOwnTrip(his(), "mars", on(DAY)); if (!trip.problem && trip.due > DAY) { const road = OWN_HELM.road(loaded(trip.world), DAY); assert.equal(road.off, undefined); assert.equal(steered(road), true); }
  const old = OWN_HELM.road(loaded(withOwnCourse(his(), "jupiter", 4, on(DAY)).world), "2016-05-12"); assert.equal(old.off, undefined); assert.ok(old.share > 0.4 && old.share < 0.6); assert.ok(begins(old, "2016-05-12").far > 0);
});
test("he never begins inside of a world", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), jupiter = drive.ballOf("jupiter"), off = jupiter.at.clone().sub(callisto.at).applyQuaternion(drive.turn).toArray();
  drive.between({ from: ballOf(drive, "earth"), to: callisto, share: 0.5, off }); assert.ok(jupiter.at.length() > jupiter.r * 1.05);
});
test("the same from millions of kilometres off, from a save that says no more than how far", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), at = callisto.at.clone().add(V(9e5, -4e5, 3e6)), off = { on: DAY, at: drive.offFrom(callisto, at) };
  const world = loaded(withOwnCourse(his(), "jupiter", 4, on(DAY), off).world), road = OWN_HELM.road(world, DAY); assert.deepEqual([road.to, road.from, road.due], ["jupiter", "earth", "2016-05-14"]); assert.ok(steered(road));
  const now = begins(road, DAY); assert.ok(Math.abs(now.far - V(9e5, -4e5, 3e6).length()) < 3, String(now.far)); assert.equal(now.drive.anchor, null); assert.equal(now.drive.held, false);
  assert.ok(Math.abs(begins(OWN_HELM.road(world, "2016-05-12"), "2016-05-12").far * 2 - now.far) < 5); assert.equal(OWN_HELM.road(world, "2016-05-14"), null);
});
test("where an older save doesn't know how far off he is, he is as far along his road as the days that have gone", () => {
  for (const place of ["mars", "jupiter", "saturn"]) { const world = loaded(withOwnCourse(his(), place, 4, on(DAY)).world), [start, half] = [DAY, "2016-05-12"].map((date) => begins(OWN_HELM.road(world, date), date).far); assert.ok(half * KM > 1e4 && Math.abs(half / start - 0.5) < 0.05, `${place}: ${half / start}`); }
  const trip = withOwnTrip(his(), "mars", on(DAY)); if (!trip.problem && trip.due > DAY) assert.equal(OWN_HELM.road(loaded(trip.world), DAY).to, "mars");
});
test("turned back by hand he is on the road from the world he was bound for, on the map as well, and back again likewise", () => {
  const out = loaded(OWN_HELM.course(his(), "jupiter", 8, on(DAY), 0.3, { on: DAY, part: 0 }).world), back = loaded(OWN_HELM.course(out, "earth", 6, on("2016-05-12"), 0.6, { on: "2016-05-12", part: 0 }).world), road = OWN_HELM.road(back, "2016-05-12");
  assert.deepEqual([road.from, road.to, road.share], ["jupiter", "earth", 0.6]); const { leg } = ownAsFleet(back, "2016-05-15"); assert.ok(Math.abs(shareOn(leg, "2016-05-15") - OWN_HELM.road(back, "2016-05-15").share) < 1e-9);
  const again = loaded(OWN_HELM.course(back, "jupiter", 5, on("2016-05-13"), 0.5, { on: "2016-05-13", part: 0 }).world), on_ = OWN_HELM.road(again, "2016-05-13"); assert.deepEqual([on_.to, on_.share], ["jupiter", 0.5]); assert.ok(on_.from && on_.from !== "jupiter");
});
test("sent elsewhere on the map after he has flown it, it goes on from there; flown again, the save has where he flew it", () => {
  const flown = loaded(OWN_HELM.course(his(), "jupiter", 8, on(DAY), 0.3, { on: DAY, part: 0, at: [1, 2, 3] }).world), sent = loaded(withOwnCourse(flown, "mars", 4, on("2016-05-11"), null, [1.2, 0.4]).world), road = OWN_HELM.road(sent, "2016-05-11");
  assert.deepEqual([road.to, road.by, road.off, road.share, road.left], ["mars", [1.2, 0.4], undefined, 0, "2016-05-11"]); assert.equal(ageOf(sent).him.off, undefined);
  const hand = OWN_HELM.road(loaded(OWN_HELM.course(sent, "mars", 3, on("2016-05-12"), 0.5, { on: "2016-05-12", part: 0, at: [4, 5, 6] }).world), "2016-05-12"); assert.deepEqual([hand.to, hand.by, hand.off, hand.share], ["mars", undefined, [4, 5, 6], 0.5]);
});
test("the part of the day at which he let go counts on the map as well", () => {
  const world = loaded(OWN_HELM.course(his(), "jupiter", 4, on(DAY), 0.4, { on: DAY, part: 0.5 }).world), { leg } = ownAsFleet(world, DAY); assert.ok(Math.abs(OWN_HELM.road(world, DAY, 0.5).share - 0.4) < 1e-9);
  for (const [date, part] of [[DAY, 0.75], ["2016-05-12", 0.25], ["2016-05-13", 0.9]]) assert.ok(Math.abs(shareOn(leg, date, part) - OWN_HELM.road(world, date, part).share) < 1e-9, date);
});
test("where two worlds stand close together as he looks, the one his ship was sent to is the one he points at", () => {
  // (Jupiter and Saturn as they were on that day; a little aside of where he goes, as he sits down.)
  const drive = createDrive({ date: "2041-07-10" }), [from, to] = ["neptune", "saturn"].map((key) => ballOf(drive, key)), ahead = drive.between({ from, to, share: 0.35 }), side = V(0, 1, 0).cross(ahead).normalize(), at = (meant, off) => {
    const state = createFlight({ ship: "orionis", at: [0, 0, 0], ahead: ahead.clone().addScaledVector(side, off).toArray(), balls: drive.balls }); drive.meant = meant; drive.step(1 / 60, state, () => {}); return drive.ahead?.one.place; };
  const others = [-0.13, -0.1, 0.1, 0.13].map((off) => at(null, off)); assert.ok(others.some((one) => one !== "saturn"), String(others)); for (const off of [-0.13, -0.1, 0, 0.1, 0.13]) assert.equal(at(to, off), "saturn"); assert.notEqual(at(to, 1.5), "saturn");
});
