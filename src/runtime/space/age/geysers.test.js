import assert from "node:assert/strict";
import test from "node:test";
import { GEYSERS, geysersOn } from "./geysers.js";

const PLACE = "p:ross-154:4";
test("a geyser blows again and again, never twice at once, and never long after it was told", () => {
  const all = geysersOn(PLACE, { dice: "a" }), { every, long } = GEYSERS[PLACE]; let blown = 0;
  for (let n = 0; n < 5; n += 1) for (let t = 4e5; t < 4e5 + 200; t += 0.05) { const one = all.at(n, t); if (one.blows) blown += 1; assert.ok(one.since >= 0 && one.until > 0 && one.until < every * 1.7 && one.since < every * 1.7); assert.ok(one.since + one.until > long * 1.25 + 0.05); assert.ok(Math.abs(all.at(n, t + one.until + 1e-6).since) < 1e-3); }
  const share = blown / (5 * 4000); assert.ok(share > 0.2 && share < 0.36, String(share));
});
test("the same game has the same ones, another game others, and a planet without any has none", () => {
  const a = geysersOn(PLACE, { dice: "a" }).at(2, 4e5).since; assert.equal(geysersOn(PLACE, { dice: "a" }).at(2, 4e5).since, a); assert.notEqual(geysersOn(PLACE, { dice: "b" }).at(2, 4e5).since, a); assert.equal(geysersOn("mars"), null);
});
