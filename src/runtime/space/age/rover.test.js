/*! Open Historia — tests of where his rover stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { shipAt, withShipAt } from "./pilot.js";
import { ageOf, normalizeAge } from "./record.js";
import { roverOut, sameStand, withRover, withShipCalled } from "./rover.js";

const day = "2070-01-01", when = { date: day, round: 1 }, him = { at: "moon", since: day, left: day, due: day, there: true };
const world = (at) => ({ hisSpace: { on: day, age: { on: day, him, pilot: { ships: [{ id: "own-1", kind: "kestrel", on: day }], flies: "own-1", at: { place: "moon", lng: 23.4, lat: 0.6, landed: true, turn: 10, ...at } } } } });
const spot = { place: "moon", lng: 23.40123456789, lat: 0.6012345, turn: 91.4, from: { lng: 23.4, lat: 0.6 } };

test("a save from before has it aboard, and nothing in it changes", () => { const was = world(); assert.equal(roverOut(was), null); assert.equal(withRover(was, null, when), was); assert.equal(shipAt(was, day).lng, 23.4); assert.equal(withRover({}, spot, when).hisSpace, undefined); });
test("it stays where he left it, also when saved and read again", () => {
  const out = withRover(world(), spot, when), read = { hisSpace: { ...out.hisSpace, age: normalizeAge(JSON.parse(JSON.stringify(out.hisSpace.age))) } };
  for (const one of [out, read]) assert.deepEqual(roverOut(one), { place: "moon", lng: 23.401235, lat: 0.601235, turn: 91, from: { lng: 23.4, lat: 0.6 } }); assert.equal(roverOut(withRover(read, null, when)), null); assert.equal(ageOf(withRover(read, null, when)).pilot.rover, undefined);
});
test("while his ship flies over it it still stands there; once the ship stands elsewhere, or is at another world, it is aboard", () => {
  const out = withRover(world(), spot, when), at = (more) => withShipAt(out, { place: "moon", lng: 23.4, lat: 0.6, ...more }, when);
  assert.ok(roverOut(at({ landed: false, lng: 80 }))); assert.ok(roverOut(at({ landed: true }))); assert.equal(roverOut(at({ landed: true, lng: 23.6 })), null); assert.equal(roverOut(at({ place: "mars", landed: false })), null);
  assert.ok(sameStand(spot, { lng: 23.4, lat: 0.6001 })); assert.ok(sameStand({ from: { lng: 179.9999, lat: 0 } }, { lng: -179.9999, lat: 0 })); assert.ok(!sameStand(spot, { lng: 23.42, lat: 0.6 }));
});
test("the ship he has called stands where it came down, and the rover stays where it was", () => {
  const out = withRover(world(), spot, when), to = { place: "moon", lng: 25.5, lat: 1.2, turn: 40, landed: true }, came = withShipCalled(out, to, when), { from, ...stands } = roverOut(came), { from: _from, ...stood } = roverOut(out);
  assert.equal(shipAt(came, day).lng, 25.5); assert.deepEqual(stands, stood); assert.deepEqual(from, { lng: 25.5, lat: 1.2 }); assert.equal(roverOut(withShipAt(came, { ...to, lng: 80 }, when)), null);
  assert.equal(roverOut(withShipCalled(world(), to, when)), null); assert.equal(roverOut(withShipCalled(withShipAt(out, { ...to, lng: 80 }, when), to, when)), null);
});
test("what makes no sense in a save counts for nothing", () => { for (const rover of [{ place: "moon" }, { ...spot, lng: "x" }, { ...spot, from: null }, 7]) { const { hisSpace } = world(); assert.equal(roverOut({ hisSpace: { ...hisSpace, age: { ...hisSpace.age, pilot: { ...hisSpace.age.pilot, rover } } } }), null); } });
