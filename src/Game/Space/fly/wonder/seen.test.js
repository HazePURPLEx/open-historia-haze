/*! Open Historia — what of a game is seen round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { livesAt } from "./index.js";
import { seenOf } from "./seen.js";

const DAY = "2030-01-01", world = (age = {}, more = {}) => ({ person: { name: "Zed Smith" }, hisSpace: { on: DAY, age: { on: DAY, tree: { found: [] }, ...age }, ...more } });
const NOTHING = { homes: {}, fleets: {}, building: {}, raid: false };
test("where he has nothing in space, nobody's ships are about", () => { assert.deepEqual(seenOf(world(), DAY), NOTHING); assert.deepEqual(seenOf({}, DAY), NOTHING); });
test("ships go where people of his live, and from the Earth to them", () => { const { homes } = seenOf(world({ colonies: [{ id: "c-1", name: "Ares", place: "mars", spot: 0, since: "2029-01-01", people: 400 }] }), DAY); assert.deepEqual(homes, { mars: 1, earth: 1 }); });
test("a fleet lies where it is that day, and is nowhere on its way", () => {
  const fleet = { id: "fleet-1", name: "Red Sails", colour: "red", ships: { cruiser: 2 }, at: "earth" }; assert.deepEqual(seenOf(world({ fleets: [fleet] }), DAY).fleets, { earth: [{ name: "Red Sails", ships: { cruiser: 2 } }] });
  assert.deepEqual(seenOf(world({ fleets: [{ ...fleet, leg: { from: "earth", to: "mars", left: "2029-12-01", due: "2030-02-01", engine: "torch" } }] }), DAY).fleets, {});
});
test("a station that was ordered is half built half way there, and people live there once it opens", () => {
  const stations = [{ id: "s-1", name: "High Town", size: "wheel", owner: "you", place: "mars", begun: "2029-12-01", since: "2030-02-01", people: 0 }], { building } = seenOf(world({ stations }), DAY); assert.equal(building.mars[0].size, "wheel"); assert.ok(Math.abs(building.mars[0].done - 0.5) < 0.02);
  const open = seenOf(world({ stations }), "2030-02-01"); assert.deepEqual(open.building, {}); assert.equal(open.homes.mars, 1);
});
test("reading it changes nothing", () => { const its = world({ colonies: [{ id: "c-1", name: "Ares", place: "mars", spot: 0, since: "2029-01-01", people: 400 }] }), was = JSON.stringify(its); seenOf(its, DAY); assert.equal(JSON.stringify(its), was); });
test("a star has the same creatures every time, and the Sun none", () => { assert.equal(livesAt("sun"), ""); const all = Array.from({ length: 200 }, (_, n) => livesAt(`star-${n}`)); assert.deepEqual(all, all.map((_, n) => livesAt(`star-${n}`))); for (const kind of ["", "maw", "swarm"]) assert.ok(all.includes(kind)); });
