/*! Open Historia — his fleets where they are seen: over the planets and over the countries © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fewOf } from "./ships/formation.js";
import { fleetsIn } from "./spaceView.js";

const DAY = "2030-01-01", ships = { cruiser: 5 };
const world = { hisSpace: { on: DAY, age: { fleets: [
  { id: "fleet-1", name: "Red Sails", colour: "red", ships, at: "earth", order: { do: "guard", to: "France", from: "earth" } },
  { id: "fleet-2", name: "The Long Watch", colour: "blue", ships, at: "earth", leg: { from: "earth", to: "mars", left: "2029-12-30", due: "2030-01-04", engine: "torch" } },
  { id: "fleet-3", name: "Home Fleet", colour: "gold", ships, at: "earth" },
] } } };

test("each fleet is where its orders have it that day, and says so", () => {
  const [guard, going, idle] = fleetsIn(world, DAY);
  assert.deepEqual([guard.at, guard.flying, guard.over, guard.says], ["earth", false, "France", "Over France"]);
  assert.deepEqual([going.at, going.flying, going.over], ["", true, ""]); assert.match(going.says, /^To Mars, there in 3 days$/);
  assert.deepEqual([idle.at, idle.says], ["earth", "Waiting for you"]);
  // On the day it is due it stands at the end of its road.
  assert.equal(fleetsIn(world, "2030-01-04")[1].at, "mars");
  assert.equal(fewOf(ships).length, 3);
});
