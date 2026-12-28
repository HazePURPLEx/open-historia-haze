/*! Open Historia — tests of where the small card stands © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { besideOf } from "./useBeside.js";

const SCREEN = [14, 56, 1906, 1016], SIZE = { wide: 250, high: 200 };
test("it stands to the right of a world, with a line from its edge", () => {
  const { left, line } = besideOf({ x: 960, y: 540, r: 200 }, SIZE, SCREEN); assert.ok(left > 1160 && left < 1220); assert.ok(line.x > 1140 && line.x < 1160); assert.equal(Math.round(line.x + line.long), Math.round(left));
});
test("near the right edge it stands to the left", () => {
  const { left, line } = besideOf({ x: 1800, y: 540, r: 30 }, SIZE, SCREEN); assert.ok(left + 250 < 1770); assert.ok(line.long < 0);
});
test("it never leaves the screen", () => {
  for (const at of [{ x: 960, y: 2, r: 10 }, { x: 960, y: 1070, r: 10 }, { x: 5, y: 540, r: 10 }, { x: 960, y: 540, r: 940 }]) { const { left, top } = besideOf(at, SIZE, SCREEN); assert.ok(left >= 14 && left + 250 <= 1906, `${left}`); assert.ok(top >= 56 && top + 200 <= 1016, `${top}`); }
});
test("a fleet's card stands away from the world the fleet lies beside, or under the fleet", () => {
  const world = { x: 960, y: 540, r: 250 }, far = besideOf({ x: 560, y: 540, r: 100 }, SIZE, SCREEN, { world }), under = besideOf({ x: 460, y: 540, r: 180 }, SIZE, SCREEN, { world });
  assert.ok(far.left + 250 < 460); assert.ok(far.line.long < 0); assert.ok(under.left + 250 < 710); assert.ok(under.top > 660);
  const all = besideOf({ x: 460, y: 540, r: 90, ships: [290, 460, 650, 680] }, SIZE, SCREEN, { world }); assert.ok(all.top > 680); assert.ok(all.left + 250 < 710);
});
