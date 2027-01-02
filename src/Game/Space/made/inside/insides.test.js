/*! Open Historia — tests for the rooms in the water's mirror © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { waterShows } from "./insides.js";

// A canal along z, 29 wide, 2 m below the pavement, and a room beside it that opens towards it.
const sheet = { at: -2, over: [-60, -1100, 60, 60], water: [-14.5, -1100, 14.5, 60] }, room = { lo: [-9.8, 0, -12], hi: [9.8, 5, 10] }, stood = [50, -200, -Math.PI / 2];
test("the water shows a room from the other bank, not from its own side, nor to who is in it", () => {
  const from = (x, z = -200, y = 1.7) => waterShows(stood, room, { x, y, z }, sheet);
  assert.equal(from(-34), true); assert.equal(from(-20, -260), true); assert.equal(from(28), false); assert.equal(from(50), false);
  assert.equal(from(0), true, "from a bridge"); assert.equal(waterShows(stood, room, { x: 28, y: 1.7, z: -200 }, { at: -40 }), true, "the open sea lies everywhere");
});
