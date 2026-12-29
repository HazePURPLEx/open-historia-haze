/*! Open Historia — tests of the drowned land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { SWAMP } from "../../../runtime/space/age/swampWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { WADE } from "../walk/walker.js";
import { bogged } from "./bog.js";

const { bog } = themeOf(SWAMP);
test("every pool of the swamp can be waded through, and water lies level between its banks", () => {
  for (let h = -30; h < 30; h += 0.07) for (let hump = -8; hump <= 8; hump += 0.5) { const { high, water } = bogged(h, hump, bog); assert.ok(water - high < WADE, `${h} ${hump}`); assert.ok(Math.abs(water / bog.step - Math.round(water / bog.step)) < 1e-9); }
});
test("the land has no gap where one step of it goes over into the next", () => {
  for (let k = -5; k < 5; k += 1) for (let hump = -6; hump <= 6; hump += 0.75) { const at = (k + 0.5) * bog.step, below = bogged(at - 1e-6, hump, bog).high, above = bogged(at + 1e-6, hump, bog).high; assert.ok(Math.abs(below - above) < 0.01, `${k} ${hump}: ${below} ${above}`); }
});
test("only the swamp has a theme so far", () => { assert.equal(themeOf("mars"), null); assert.ok(Object.isFrozen(themeOf(SWAMP).sky)); });
