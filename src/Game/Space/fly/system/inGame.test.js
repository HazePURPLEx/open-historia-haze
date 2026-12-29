import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { withOwnArrival, withOwnCourse, withOwnTrip, withShipBought } from "../../../../runtime/space/age/pilot.js";
import { OWN_HELM } from "../../../../runtime/space/age/helm.js";
import { ageOf } from "../../../../runtime/space/age/record.js";
import { withDevMode } from "../../../../runtime/devMode.js";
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
