/*! Open Historia — tests of the drowned land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { SWAMP } from "../../../runtime/space/age/swampWorld.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { WADE } from "../walk/walker.js";
import { createHeights, ripple } from "./height.js";
import { makePiece } from "./tiles.js";
import { bogged, cracked, evens, lies, sinks } from "./bog.js";

const { bog } = themeOf(SWAMP);
test("every pool of the swamp can be waded through, and water lies level between its banks", () => {
  for (let h = -30; h < 30; h += 0.07) for (let hump = -8; hump <= 8; hump += 0.5) { const { high, water } = bogged(h, hump, bog); assert.ok(water - high < WADE, `${h} ${hump}`); assert.ok(Math.abs(water / bog.step - Math.round(water / bog.step)) < 1e-9); }
});
test("the land has no gap where one step of it goes over into the next", () => {
  for (let k = -5; k < 5; k += 1) for (let hump = -6; hump <= 6; hump += 0.75) { const at = (k + 0.5) * bog.step, below = bogged(at - 1e-6, hump, bog).high, above = bogged(at + 1e-6, hump, bog).high; assert.ok(Math.abs(below - above) < 0.01, `${k} ${hump}: ${below} ${above}`); }
});
test("only the swamp has a theme so far", () => { assert.equal(themeOf("mars"), null); assert.ok(Object.isFrozen(themeOf(SWAMP).sky)); });
test("no water lies on a mountain's side, and none is left where the drowned land runs out", () => {
  const slope = (much) => lies((x) => x * much, 5, 5, 5 * much); assert.equal(slope(0), 1); assert.equal(slope(0.05), 1); assert.equal(slope(0.4), 0); assert.equal(sinks(1, bog.step), 0);
  for (let flat = 0; flat < 0.7; flat += 0.05) for (let h = -1.5; h < 1.5; h += 0.1) for (let hump = -8; hump <= 8; hump += 1) { const { high, water } = bogged(h, hump, bog); assert.ok(water - sinks(flat, bog.step) < h + (high - h) * flat, `${flat} ${h} ${hump}`); }
});
test("from high up no pool is left that the ground's points are too far apart for, and wet patches stand in for them", () => {
  assert.equal(evens(30), 0); assert.equal(evens(170), 1);
  const radius = 6371000, map = (fill) => ({ w: 8, h: 4, data: Uint8Array.from({ length: 128 }, (_, n) => fill[n % 4]) }), maps = { heights: map([140, 0, 0, 255]), rivers: map([0, 0, 0, 255]), base: map([90, 90, 90, 255]) }, heights = createHeights({ maps, look: { bars: { air: 1, warmth: 0.9, water: 0.1, life: 0.6 }, sea: -8000, bog }, radius });
  const far = makePiece(heights, "0/8/130/130"), near = makePiece(heights, "0/16/33280/33280"); assert.equal(far.water, null); assert.ok(near.water);
  const wet = far.patch.filter((_, n) => n % 2 === 0); assert.ok(Math.min(...wet) < 0.4 && Math.max(...wet) > 0.4); assert.equal(far.patch.length, far.dry.length * 2);
});

// --- The molten world: the same steps, with lava in them
const along = (heat, fine = 1) => Array.from({ length: 4000 }, (_, n) => cracked(ripple, n * 7, 0, 0, fine, heat).up), under = (rows) => rows.filter((up) => up < 0).length / rows.length;
test("its rivers are narrow between wide plates, and where its own map glows it is mostly lava", () => { assert.ok(under(along(0)) > 0.01 && under(along(0)) < 0.2, `${under(along(0))}`); assert.ok(under(along(1)) > 0.4, `${under(along(1))}`); });
test("no river has a bed where the ground's points lie further apart than it is wide", () => { assert.equal(under(along(0, 40)), 0); assert.ok(under(along(0, 5)) > 0 && under(along(0, 5)) < under(along(0))); });
test("every point of a molten world's ground knows where on the globe it is, to the centimetre", () => {
  const radius = 6371000, flat = { at: () => ({ high: 100, water: -1e9, hue: [0, 0, 0], patch: [0, 1] }), radius, plates: true }, made = makePiece(flat, "3/14/9000/300"); assert.equal(makePiece({ ...flat, plates: false }, "3/14/9000/300").near, null);
  for (const n of [0, 500, 1088]) { const at = [0, 1, 2].map((k) => made.from[n * 3 + k] + made.near[n * 3 + k]); assert.ok(at.every((v, k) => Number.isInteger(made.from[n * 3 + k]) && Math.abs((v / radius) * (radius + 100) - made.middle[k] - made.position[n * 3 + k]) < 0.01)); }
});
test("lava lies on the slope of the land, with no steps and no banks in it", () => {
  const lava = { step: 5, dry: 0, deep: 1.6, lava: true };
  for (const hump of [-3, 0, 4]) { let last = null; for (let h = -30; h < 30; h += 0.05) { const { high, water } = bogged(h, hump, lava); assert.equal(water, h); if (last !== null) assert.ok(Math.abs(high - last - 0.05) < 1e-9, `${h} ${hump}`); last = high; } }
});
test("how much a place lies in the dale of a wide river is the same from near and from far, and it goes over into the land softly", () => {
  let last = null, most = 0; for (let n = 0; n < 6000; n += 1) { const one = cracked(ripple, n * 5, 0, 0, 1, 0.5).dale; for (const fine of [20, 80, 400]) assert.equal(cracked(ripple, n * 5, 0, 0, fine, 0.5).dale, one); if (last !== null) assert.ok(Math.abs(one - last) < 0.08, `${n}: ${last} ${one}`); last = one; most = Math.max(most, one); }
  assert.ok(most > 0.9);
});
