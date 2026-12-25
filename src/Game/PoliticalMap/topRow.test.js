/*! Open Historia — the Political map's row at the top: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/topRow.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { topRowPlace } from "./topRow.js";

test("in the middle between the way out and the date, and under them where there isn't the room", () => {
  assert.deepEqual(topRowPlace({ need: 600, from: 460, to: 1620 }), { left: 740 });
  assert.deepEqual(topRowPlace({ need: 600, from: 445, to: 1069 }), { left: 457 });
  assert.deepEqual(topRowPlace({ need: 600, from: 445, to: 1068 }), { below: true, left: null });
  // Under them, in the middle of the screen: the phone (to 305) covered half of it.
  assert.deepEqual(topRowPlace({ need: 645, from: 507, to: 1070, edge: 1358 }), { below: true, left: 357 });
  // With the Advisor open the middle is under the phone: past it, where there is the room, and in the middle where there isn't.
  assert.deepEqual(topRowPlace({ need: 590, from: 460, to: 670, edge: 965 }), { below: true, left: 317 });
  assert.deepEqual(topRowPlace({ need: 700, from: 460, to: 670, edge: 965 }), { below: true, left: 133 });
  assert.deepEqual(topRowPlace({ need: 0, from: 445, to: 1600 }), { below: true, left: null });
});
