/*! Open Historia — tests: where the Liss' sea cannons sleep © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { KITS } from "../kit.js";
import { createLand } from "../land.js";
import { GUARDED, guardsOf } from "./guard.js";

test("the sea cannons lie in the water, away from where one lands and from boats and buoys", async () => {
  for (const key of GUARDED) {
    const { default: world, LANDING } = await import(`../worlds/liss-${key}.js`), { height } = createLand(world), spots = guardsOf(key), apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    assert.ok(KITS[world.kit]().battery, `${key}: its kit has no cannon`);
    for (const { at } of spots) {
      assert.ok(world.finds.some((one) => one.shape === "battery" && apart(one.at, at) === 0), `${key}: it stands there`);
      assert.ok(apart(at, LANDING) >= 100, `${key}: too near the landing`);
      // (Its foot reaches 16 metres down; its shell is 19 wide.)
      for (let k = 0; k < 12; k += 1) { const a = (k / 12) * Math.PI * 2, y = height(at[0] + Math.cos(a) * 10, at[1] + Math.sin(a) * 10); assert.ok(y < -3, `${key}: aground at ${at}: ${y}`); } assert.ok(height(...at) > -16, `${key}: its foot hangs in the water at ${at}: ${height(...at)}`);
      for (const one of world.finds) if (/yacht|sailer|fanner|buoy/.test(one.shape)) assert.ok(apart(one.at, at) >= 40, `${key}: ${one.shape} at ${one.at} is too near`);
    }
  }
});
