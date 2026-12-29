/*! Open Historia — tests of where "Find me" goes on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { withOwnTrip } from "../../runtime/space/age/pilot.js";
import { findHim } from "./findHim.js";

const DAY = "2030-01-01", when = { date: DAY, round: 3 };
const world = (more = {}, found = ["Fusion Engine"]) => ({
  person: { name: "Zed Smith", home: "United Kingdom", stats: [{ key: "fortune", label: "Fortune", kind: "currency", decimals: 2, minimum: 0 }], values: { fortune: 9e10 } },
  character: { settings: { fortuneStat: "fortune" } }, science: { discoveries: ["Rocketry", "Fusion Engine"].map((name) => ({ name, date: "2020-01-01" })) },
  hisSpace: { on: DAY, age: { tree: { found: found.map((name) => ({ name, on: "2020-01-01" })) }, colonies: [{ id: "colony-1", name: "Ares", place: "mars", people: 6 }], pilot: { ships: [{ id: "own-1", kind: "raptor", on: DAY }], flies: "own-1" }, ...more } },
});
test("at home it stays on the Earth's own maps, and on another world it goes there", () => {
  assert.equal(findHim(world(), DAY), null); const { world: sent, due } = withOwnTrip(world(), "mars", when); assert.equal(findHim(sent, due), "mars");
});
test("on his way in his own ship it goes to the ship, picked, with all of its road in the picture", () => {
  const { world: sent, due } = withOwnTrip(world(), "mars", when); assert.ok(due > "2030-01-03");
  assert.deepEqual(findHim(sent, "2030-01-03"), { level: 2, star: "sun", page: "fleets", pick: "own-ship" });
  const far = withOwnTrip(world({}, ["Torch Engine", "Warp One"]), "p:tau-ceti:1", when); assert.ok(far.due, far.problem); assert.deepEqual(findHim(far.world, "2030-01-03"), { level: 3, star: "sun", page: "fleets", pick: "own-ship" });
});
test("on his way without a ship of his own it shows the road he is on", () => {
  const out = world({ pilot: null, him: { at: "colony-1", left: DAY, due: "2030-05-01", with: [] } }); assert.deepEqual(findHim(out, "2030-02-01"), { level: 2, star: "sun" });
  const back = world({ pilot: null, him: { at: "colony-1", left: "2029-01-01", due: "2029-05-01", with: [], back: { left: DAY, due: "2030-05-01" } } }); assert.deepEqual(findHim(back, "2030-02-01"), { level: 2, star: "sun" });
});
test("aboard his flagship it goes to the flagship as it flies", () => {
  const out = world({ him: { at: "flagship", left: "2029-01-01", due: "2029-01-01", with: [] }, fleets: [{ id: "fleet-1", name: "First Fleet", ships: { flagship: 1 }, at: "earth", leg: { from: "earth", to: "mars", left: DAY, due: "2030-05-01", engine: "fusion" } }] });
  assert.deepEqual(findHim(out, "2030-02-01"), { level: 2, star: "sun", page: "fleets", pick: "fleet-1" });
});
