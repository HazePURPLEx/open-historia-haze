import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { withOwnArrival, withOwnCourse, withOwnTrip, withShipBought } from "../../../../runtime/space/age/pilot.js";
import { ageOf } from "../../../../runtime/space/age/record.js";
import { withDevMode } from "../../../../runtime/devMode.js";
import { KM } from "../flight.js";
import { createDrive } from "./drive.js";
import { wayOut } from "./inGame.js";

const ME = "Kim Reed", DAY = "2016-05-10", on = (date) => ({ date, round: 1 }), loaded = (world) => JSON.parse(JSON.stringify(world)), V = (...a) => new THREE.Vector3(...a);
const his = () => withShipBought(withDevMode({ character: { owner: ME, stats: [] }, hisSpace: {} }, true, DAY), ME, "orionis", on(DAY)).world;
const ballOf = (drive, place) => drive.balls.find(({ one }) => one.place === place && !one.giant);
const begins = (out, date) => { const drive = createDrive({ date }), to = ballOf(drive, out.to); drive.between(to, { ...out, from: ballOf(drive, out.from) }); return { drive, to, far: to.at.length() }; };

test("a game saved between the worlds has him out there again when it is loaded, as far on as the days have brought him", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), at = callisto.at.clone().add(V(9000, -4000, 30000)), off = { on: DAY, at: drive.offFrom(callisto, at) };
  const world = loaded(withOwnCourse(his(), "jupiter", 4, on(DAY), off).world), out = wayOut(world, DAY); assert.equal(out.to, "jupiter"); assert.equal(out.from, "earth"); assert.equal(out.rest, 4);
  const now = begins(out, DAY); assert.ok(Math.abs(now.far - V(9000, -4000, 30000).length()) < 3, String(now.far)); assert.equal(now.drive.anchor, null); assert.equal(now.drive.held, false);
  assert.ok(Math.abs(begins(wayOut(world, "2016-05-12"), "2016-05-12").far * 2 - now.far) < 1200); assert.equal(wayOut(world, "2016-05-14"), null);
});
test("there he is on no way, and nothing of it is left in the save", () => {
  const there = loaded(withOwnArrival(withOwnCourse(his(), "jupiter", 4, on(DAY), { on: DAY, at: [1, 2, 3] }).world, on("2016-05-11")).world); assert.equal(wayOut(there, "2016-05-11"), null); assert.equal(ageOf(there).him.off, undefined);
  const home = withOwnCourse(there, "earth", 3, on("2016-05-12"), { on: "2016-05-12", at: [5000, 0, 0] }).world; assert.deepEqual([wayOut(home, "2016-05-12").to, wayOut(home, "2016-05-12").from], ["earth", "jupiter"]); assert.equal(wayOut(loaded(withOwnArrival(home, on("2016-05-13")).world), "2016-05-13"), null);
});
test("where an older save doesn't know how far off he is, his way still takes the days that are left", () => {
  for (const [place, date] of [["mars", DAY], ["jupiter", DAY], ["saturn", DAY]]) { const world = loaded(withOwnCourse(his(), place, 3, on(date)).world), { drive, to, far } = begins(wayOut(world, date), date); const days = drive.daysTo(to, V()); assert.ok(days <= 3.01 && days > 0, `${place}: ${days}`); assert.ok(far * KM > 1e4); }
  const trip = withOwnTrip(his(), "mars", on(DAY)); if (!trip.problem && trip.due > DAY) assert.equal(wayOut(loaded(trip.world), DAY).to, "mars");
});
test("he never begins inside of a world", () => {
  const drive = createDrive({ date: DAY }), callisto = ballOf(drive, "jupiter"), jupiter = drive.ballOf("jupiter"), into = jupiter.at.clone().sub(callisto.at).applyQuaternion(drive.turn).toArray();
  drive.between(callisto, { off: into }); assert.ok(jupiter.at.length() > jupiter.r * 1.05); assert.equal(drive.near, jupiter);
});
