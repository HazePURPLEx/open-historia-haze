/*! Open Historia — checks where the towers of a grown colony stand, and that its lights can be found from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node --test grow/towns.check.js
import assert from "node:assert/strict";
import test from "node:test";
import { planOf, shownAs } from "./towns.js";

const GLASS = 46 / 56, WIDE = 20;   // (How high a dome is for each metre of its radius, and how far a tower reaches from its middle.)
test("no tower stands through the glass of a dome", () => {
  const { domes, needles } = planOf(20e6); let under = 0, beside = 0; assert.ok(domes.length > 100 && needles.length > 50);
  for (const one of needles) for (const dome of domes) { const off = Math.hypot(one.x - dome.x, one.z - dome.z); if (off > dome.r + WIDE) continue; assert.ok(off + WIDE < dome.r, `a tower in the wall of a dome at ${Math.round(one.x)}, ${Math.round(one.z)}`); const reach = (off + WIDE) / dome.r; assert.ok(one.high * 1.1 < dome.r * GLASS * Math.sqrt(1 - reach * reach), `${Math.round(one.high)} m under a dome of ${Math.round(dome.r)}`); under += 1; }
  beside = needles.length - under; assert.ok(under > 20 && beside > 20, `${under} under glass, ${beside} beside it`);
});
test("the towers of one colony always stand where they stood", () => { assert.deepEqual(planOf(20e6).needles, planOf(20e6).needles); assert.equal(planOf(5000).needles.length, 0); });
test("the lights of every colony can be found from far off, a larger one more easily", () => {
  const far = [1000, 5000, 500000, 20e6].map((people) => shownAs(people, 21)); for (const one of far) assert.ok(one.point >= 0.8 && one.bright >= 0.45); for (let n = 1; n < far.length; n += 1) assert.ok(far[n].point >= far[n - 1].point && far[n].bright >= far[n - 1].bright && far[n].times >= far[n - 1].times);
  assert.deepEqual([shownAs(20e6, 0.3).times, shownAs(5000, 0.3).point], [1, 0], "close by everything is as large as it is");
});
