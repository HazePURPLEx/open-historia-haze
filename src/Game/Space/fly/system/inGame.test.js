/*! Open Historia — tests for a ship that is out on its way when a game is loaded © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { OWN_HELM } from "../../../../runtime/space/age/helm.js";
import { withOwnArrival, withOwnCourse, withOwnTrip, withShipBought } from "../../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../../runtime/space/age/record.js";
import { withDevMode } from "../../../../runtime/devMode.js";
import { KM } from "../flight.js";
import { createDrive } from "./drive.js";
import { steered } from "./inGame.js";

const ME = "Kim Reed", DAY = "2016-05-10", on = (date) => ({ date, round: 1 }), loaded = (world) => JSON.parse(JSON.stringify(world)), V = (...a) => new THREE.Vector3(...a);
const his = () => withShipBought(withDevMode({ character: { owner: ME, stats: [] }, hisSpace: {} }, true, DAY), ME, "orionis", on(DAY)).world;
const ballOf = (drive, place) => drive.balls.find(({ one }) => one.place === place && !one.giant), roadOn = (world, date) => OWN_HELM.road(world, date);
const begins = (road, date) => { const drive = createDrive({ date }), to = ballOf(drive, road.to); drive.between({ ...road, from: ballOf(drive, road.from), to }); return { drive, to, far: to.at.length() }; };

test("a game saved between the worlds has him out there again when it is loaded, as far on as the days have brought him", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), at = callisto.at.clone().add(V(9e5, -4e5, 3e6)), off = { on: DAY, at: drive.offFrom(callisto, at) };
  const world = loaded(withOwnCourse(his(), "jupiter", 4, on(DAY), off).world), road = roadOn(world, DAY); assert.deepEqual([road.to, road.from, road.due], ["jupiter", "earth", "2016-05-14"]); assert.ok(steered(road));
  const now = begins(road, DAY); assert.ok(Math.abs(now.far - V(9e5, -4e5, 3e6).length()) < 3, String(now.far)); assert.equal(now.drive.anchor, null); assert.equal(now.drive.held, false);
  assert.ok(Math.abs(begins(roadOn(world, "2016-05-12"), "2016-05-12").far * 2 - now.far) < 5); assert.equal(roadOn(world, "2016-05-14"), null);
});
test("there he is on no way, and nothing of it is left in the save", () => {
  const there = loaded(withOwnArrival(withOwnCourse(his(), "jupiter", 4, on(DAY), { on: DAY, at: [1, 2, 3] }).world, on("2016-05-11")).world); assert.equal(roadOn(there, "2016-05-11"), null); assert.equal(ageOf(there).him.off, undefined);
  const home = withOwnCourse(there, "earth", 3, on("2016-05-12"), { on: "2016-05-12", at: [5000, 0, 0] }).world; assert.deepEqual([roadOn(home, "2016-05-12").to, roadOn(home, "2016-05-12").from], ["earth", "jupiter"]); assert.equal(roadOn(loaded(withOwnArrival(home, on("2016-05-13")).world), "2016-05-13"), null);
});
test("where an older save doesn't know how far off he is, he is as far along his road as the days that have gone", () => {
  for (const place of ["mars", "jupiter", "saturn"]) { const world = loaded(withOwnCourse(his(), place, 4, on(DAY)).world), [start, half] = [DAY, "2016-05-12"].map((date) => begins(roadOn(world, date), date).far); assert.ok(half * KM > 1e4 && Math.abs(half / start - 0.5) < 0.05, `${place}: ${half / start}`); }
  const trip = withOwnTrip(his(), "mars", on(DAY)); if (!trip.problem && trip.due > DAY) assert.equal(roadOn(loaded(trip.world), DAY).to, "mars");
});
test("he never begins inside of a world", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), jupiter = drive.ballOf("jupiter"), into = jupiter.at.clone().sub(callisto.at).applyQuaternion(drive.turn).toArray();
  drive.between({ from: ballOf(drive, "earth"), to: callisto, share: 0.9, off: into }); assert.ok(jupiter.at.length() > jupiter.r * 1.05); assert.equal(drive.near, jupiter);
});
