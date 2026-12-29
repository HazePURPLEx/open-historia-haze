import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { daysAcross, LIGHT_YEAR_KM } from "../../../../runtime/space/orbits.js";
import { lightYears } from "../../../../runtime/space/age/stars.js";
import { createFlight, KM } from "../flight.js";
import { amongStars, createStars, LIGHT_YEAR } from "./amongStars.js";
import { createDrive, dialsOf, keepsPace } from "./drive.js";

const DAY = "2070-01-01", GOAL = "p:proxima-centauri:2", FACE = new THREE.Vector3(0, 0, -1);
const begun = ({ share = 0.4, to = GOAL, engine = "warp1", brake = null } = {}) => {
  const stars = createStars({ from: "earth", to, meant: (star) => `p:${star}:1` }), dials = () => ({ ...dialsOf(), most: stars.apart * 0.08 }), drive = createDrive({ date: DAY, part: 0, worlds: stars, across: (km) => daysAcross(engine, km), dials });
  const goal = drive.balls.find(({ one }) => one.place === to), ahead = drive.between({ from: drive.ballOf("sun"), to: goal, share }), state = createFlight({ ship: "cruiser", at: [0, 0, 0], ahead: ahead.toArray(), balls: drive.balls }); state.turn.setFromUnitVectors(FACE, ahead); drive.meant = goal;
  const run = (seconds, till = () => false) => { let at = 0; for (; at < seconds && !till(); at += 1 / 30) { if (brake) drive.brake = brake(drive); drive.step(1 / 30, state, (turn, by) => { state.at.applyQuaternion(turn).add(by); state.turn.premultiply(turn); state.way.applyQuaternion(turn); }); } return at; };
  return { stars, drive, goal, state, run };
};

test("the stars stand as far from each other as they do, and each stands for one world", () => {
  const { all, by, apart } = createStars({ from: "earth", to: GOAL, meant: (star) => `p:${star}:1` });
  assert.ok(Math.abs(apart / LIGHT_YEAR - lightYears("", "proxima-centauri")) < 1e-9); assert.ok(Math.abs(by.sirius.at.distanceTo(by["tau-ceti"].at) / LIGHT_YEAR - lightYears("sirius", "tau-ceti")) < 1e-9);
  assert.equal(by["proxima-centauri"].place, GOAL); assert.equal(by.sun.place, "earth"); assert.equal(by.sirius.place, "p:sirius:1"); assert.equal(new Set(all.map(({ key }) => key)).size, all.length);
  assert.ok(amongStars({ from: "mars", to: GOAL }) && !amongStars({ from: "mars", to: "earth" }) && !amongStars({ from: "p:proxima-centauri:1", to: GOAL }) && !amongStars(null));
});
test("he begins where his ship is on its way, and the hyperdrive takes him to the star in under half a minute and in as many days as the engine takes", () => {
  const { drive, goal, run } = begun(), far = goal.at.length() / LIGHT_YEAR; assert.ok(Math.abs(far - lightYears("", "proxima-centauri") * 0.6) < 0.01);
  drive.start(); const took = run(60, () => drive.held); assert.ok(took > 5 && took < 30, `${took} s`); assert.equal(drive.anchor, goal);
  const days = daysAcross("warp1", (far * LIGHT_YEAR * KM)); assert.ok(Math.abs(drive.days - days) < days * 0.02, `${drive.days} days, not ${days}`); assert.ok(Math.abs(far * LIGHT_YEAR * KM - far * LIGHT_YEAR_KM) < 1);
  assert.ok(drive.high < goal.one.out * 1.2 && drive.high > goal.one.out * 0.5);
});
test("beside a star that stands near the one he is bound for he still points at his own", () => {
  const { drive, goal, state, run } = begun({ share: 0.05 }), other = drive.ballOf("alpha-centauri"); state.turn.setFromUnitVectors(FACE, goal.at.clone().normalize().lerp(other.at.clone().normalize(), 0.7).normalize()); drive.start(); run(1); assert.equal(drive.ahead, goal);
  run(40, () => drive.held); assert.equal(drive.anchor, goal);
});
test("he goes no faster than the days can go by", () => {
  let by = 0; const { drive, run } = begun({ engine: "torch", brake: (its) => { by += 60 / 30; return Math.max(0, Math.min(1, 1 - (its.days - by - 5) / 25)); } }); drive.start(); run(20); assert.ok(drive.days <= by + 31, `${drive.days} days, ${by} gone by`); assert.ok(drive.days > by - 5);
});
test("the ship is lit by the star it is nearest to", () => { for (const [share, key] of [[0.1, "sun"], [0.9, "proxima-centauri"]]) { const { drive } = begun({ share }); assert.ok(drive.sun.angleTo(drive.ballOf(key).at) < 0.2); } });
test("a ship taken over among the stars is there on the day it was to be", () => assert.equal(keepsPace(900, 5e12, { days: 700, km: 5e12 }), 700));
