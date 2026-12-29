/*! Open Historia — tests for the worlds round another star © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { STARS, worldsRound } from "../../../../runtime/space/age/stars.js";
import { createFlight } from "../flight.js";
import { createDrive, dialsOf } from "./drive.js";
import { bodiesRound, outFrom, roundAStar } from "./farWorlds.js";
import { createWorlds } from "./worlds.js";

const DAY = "2030-05-04";
test("round every star each world keeps clear of the star and of every other one, for years", () => {
  for (const { key } of STARS) {
    const bodies = bodiesRound(key), its = createWorlds(DAY, [], bodies), [star] = its.all; assert.ok(bodies.length > 1, key); assert.ok(worldsRound(key).filter(roundable).every((one) => its.all.some(({ place }) => place === one.key)), key);
    for (const days of [0, 3.3, 40, 700]) { its.at(days); for (const one of its.all) { assert.ok(Number.isFinite(one.at.length()), one.key); if (one === star) assert.equal(one.at.length(), 0); else assert.ok(one.at.length() > star.r * 2 + one.r, `${one.key} is in its star`); for (const other of its.all) if (other !== one && other !== star && one !== star) assert.ok(one.at.distanceTo(other.at) > one.r + other.r, `${one.key} is in ${other.key}`); } }
  }
});
const roundable = (one) => !one.twinOf && one.year > 0;
test("the Earth's year round a star as heavy as the Sun is as far out as the Earth", () => { assert.ok(Math.abs(outFrom({ heavy: 1 }, 365.25) / 149597870.7 - 1) < 1e-6); });
test("which worlds a ship can be steered to: those of another star, and not the Sun's or the moon that flies", () => { const [one] = worldsRound("tau-ceti"); assert.ok(roundAStar(one.key)); for (const no of ["mars", "earth", "", null, "m:tau-ceti", "p:nowhere:1"]) assert.equal(roundAStar(no), false, String(no)); });
test("half way between two worlds he turns on the hyperdrive and comes out of it over the one he goes to, in the days that were left", () => {
  for (const key of ["proxima-centauri", "tau-ceti", "trappist-1", "55-cancri"]) {
    const [a, b] = worldsRound(key).filter(roundable).slice(-2), worlds = createWorlds(DAY, [], bodiesRound(key)), at = { days: 0, km: 1 }, drive = createDrive({ date: DAY, worlds, across: (km) => (km * at.days) / at.km, dials: () => dialsOf() }), flight = createFlight({ balls: drive.balls });
    const [from, to] = [a, b].map((one) => drive.balls.find((ball) => ball.one.key === one.key)), ahead = drive.between({ from, to, share: 0.5 }); flight.at.set(0, 0, 0); flight.turn.setFromUnitVectors(flight.at.clone().set(0, 0, -1), ahead); at.days = 2; at.km = (to.at.length() - to.r) * to.km; drive.start(); let gone = 0, seconds = 0;
    for (; seconds < 90 && drive.on; seconds += 1 / 60) { drive.step(1 / 60, flight, (turn, by) => { flight.at.applyQuaternion(turn).add(by); flight.turn.premultiply(turn); }); gone += drive.went; }
    assert.equal(drive.on, false, `${key}: never there`); assert.equal(drive.came, to.name, key); assert.ok(gone > 1.5 && gone < 2.6, `${key}: ${gone} days`);
  }
});
