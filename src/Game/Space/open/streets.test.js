/*! Open Historia — tests for the city that covers a whole world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { ORDIN_HOME } from "../../../runtime/space/age/ordinHome.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { siteOn } from "../land/way.js";
import { createBlocks } from "../walk/blocks.js";
import { createHeights } from "./height.js";
import { AGAIN, beginOf, BLOCK, lotOf, PITCH, TOWER } from "./streets.js";

const radius = 1.0056e7, bars = { air: 0.52, warmth: 0.5, water: 0, life: 0 }, theme = themeOf(ORDIN_HOME, bars), map = (fill) => ({ w: 8, h: 4, data: Uint8Array.from({ length: 128 }, (_, n) => fill[n % 4]) });
const heights = createHeights({ maps: { heights: map([140, 60, 0, 255]), rivers: map([0, 0, 0, 255]), base: map([90, 90, 90, 255]) }, look: { bars, sea: -4000, streets: theme.streets }, radius }), all = new Proxy({}, { get: () => ({ value: null }), ownKeys: () => [], getOwnPropertyDescriptor: () => undefined });
const [land] = landsOn(ORDIN_HOME), blocks = createBlocks(all, heights, theme), site = siteOn({ lng: land.lng, lat: land.lat, radius: radius + heights.at(0, 0, 1, 1).high }); blocks.from({ site });

test("a ship comes down on a great square, and nothing stands on it", () => {
  assert.deepEqual([land.lng, land.lat], [theme.streets.lng, theme.streets.lat]); const begin = beginOf(theme.streets, radius); assert.equal(lotOf(...begin, begin).what, "square");
  for (let x = -230; x <= 230; x += 10) for (let z = -230; z <= 230; z += 10) if (Math.hypot(x, z) < 230) assert.equal(blocks.stands(x, z), 0, `${x} ${z}`);
});
test("the whole world is level and dry", () => { for (let n = 0; n < 400; n += 1) { const y = 1 - (2 * (n + 0.5)) / 400, a = n * 2.39996, r = Math.sqrt(1 - y * y), { high, water } = heights.at(Math.cos(a) * r, y, Math.sin(a) * r, 2); assert.equal(high, 0); assert.ok(water < -1e6); } });
test("every five kilometres there is a square and one great tower, and every block has streets on all four sides", () => {
  const begin = [7, -3], many = { square: 0, tower: 0, avenue: 0, block: 0 }; let hearts = 0; for (let i = 0; i < AGAIN; i += 1) for (let j = 0; j < AGAIN; j += 1) { const one = lotOf(i, j, begin); many[one.what] += 1; hearts += one.heart ? 1 : 0; assert.deepEqual(lotOf(i + AGAIN, j - 3 * AGAIN, begin), one); if (one.what === "block") assert.ok(one.rank >= 0 && one.rank <= 5); }
  assert.equal(many.square, 25); assert.equal(many.tower, 25); assert.equal(hearts, 1); assert.ok(many.block > 1400); assert.ok(PITCH - BLOCK >= 28 && TOWER < AGAIN / 2);
});
test("somebody can walk along the streets and into no block; a ship finds how high each stands", () => {
  let built = 0, free = 0, tallest = 0; for (let x = -2600; x <= 2600; x += 23) for (let z = -2600; z <= 2600; z += 23) {
    const high = blocks.stands(x, z); if (!high) { free += 1; continue; } built += 1; tallest = Math.max(tallest, high); const to = blocks.clear(x, z, 0.4); assert.equal(blocks.stands(to.x, to.z), 0, `${x} ${z}`); assert.ok(Math.hypot(to.x - x, to.z - z) < (high > 1000 ? 280 : 56), `${x} ${z}`);
  }
  assert.ok(built > free * 0.7 && free > built * 0.3, `${built} ${free}`); assert.ok(tallest > 1300 && tallest < 1486, `${tallest}`); // (Under the height from which way.js no longer asks what stands there.)
});
