/*! Open Historia — tests of the seat © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { keyTo, onSeat, overWorld, seatNow, setMode, takeSeat } from "./seat.js";

test("M goes to the map and back, Tab to his menus and back", () => {
  assert.deepEqual(["in", "menus", "map"].map((mode) => keyTo("KeyM", mode)), ["map", "map", "in"]);
  // (On the map his menus are there already: the key is the page's own.)
  assert.deepEqual(["in", "menus", "map"].map((mode) => keyTo("Tab", mode)), ["menus", "in", ""]); assert.equal(keyTo("KeyW", "in"), "");
});
test("one seat at a time, and who left it can't change it", () => {
  let told = 0; const stop = onSeat(() => { told += 1; }); setMode("map"); assert.equal(seatNow(), null);
  const leaveShip = takeSeat({ kind: "ship" }); setMode("map"); setMode("map"); setMode("elsewhere"); assert.equal(seatNow().mode, "map"); assert.equal(told, 2);
  const leaveFoot = takeSeat({ kind: "foot" }); assert.deepEqual([seatNow().kind, seatNow().mode], ["foot", "in"]); leaveShip(); assert.equal(seatNow().kind, "foot"); leaveFoot(); assert.equal(seatNow(), null); stop();
});
test("a point round a world is where the maps have it", () => {
  const { lng, lat, high } = overWorld({ x: 0, y: 1100, z: 0 }, 1000); assert.equal(Math.round(lat), 90); assert.ok(Number.isFinite(lng)); assert.ok(Math.abs(high - 1.1) < 1e-9);
  assert.equal(Math.round(overWorld({ x: 5, y: 0, z: 0 }, 1).lng), 90);
});
