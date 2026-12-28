/*! Open Historia — what the menu is told: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/GameUI/menu/offers.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { offer, offersNow } from "./offers.js";

const maps = (on, count) => [{ key: "space", label: "Space", on, count, press: () => {} }];
test("the menu hears of a change, and not of the same again with a press made anew", () => {
  offer("maps", maps(false, 2)); const was = offersNow();
  offer("maps", maps(false, 2)); assert.equal(offersNow(), was);
  offer("maps", maps(true, 2)); assert.notEqual(offersNow(), was); assert.equal(offersNow().maps[0].on, true);
  offer("maps", undefined); offer("phone", 3); assert.deepEqual([offersNow().maps, offersNow().phone], [undefined, 3]);
});
