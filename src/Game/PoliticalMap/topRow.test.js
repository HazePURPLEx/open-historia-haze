/*! Open Historia — the Political map's row at the top: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/PoliticalMap/topRow.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { topRowPlace } from "./topRow.js";

test("in the middle between the way out and the date, and under them where there isn't the room", () => {
  assert.deepEqual(topRowPlace({ need: 600, from: 460, to: 1620 }), { left: 740 });
  assert.deepEqual(topRowPlace({ need: 600, from: 445, to: 1069 }), { left: 457 });
  assert.deepEqual(topRowPlace({ need: 600, from: 445, to: 1068 }), { below: true });
  assert.deepEqual(topRowPlace({ need: 0, from: 445, to: 1600 }), { below: true });
});
