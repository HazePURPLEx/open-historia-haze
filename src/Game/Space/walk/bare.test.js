import assert from "node:assert/strict";
import { test } from "node:test";
import { builtOver, stepsOf, stonesOf, troddenBy } from "./bare.js";
import { ACROSS, plotMiddle } from "./plan.js";
import { builder, KIND } from "./shapes.js";

const at = 7, mid = plotMiddle(at), paths = [{ line: [[mid.x - 20, mid.z], [mid.x + 20, mid.z]], wide: 1.2 }], open = () => false;
test("ground is trodden along a path and nowhere else", () => { const much = troddenBy(mid.x, mid.z, paths).at; assert.ok(much(mid.x, mid.z) > 0.9); assert.equal(much(mid.x, mid.z + 6), 0); assert.equal(much(mid.x + 30, mid.z), 0); });
test("stones lie on the plot, the same each time, small, and none in a wall", () => {
  const b = builder(); b.box(mid.x + 10, mid.z + 10, 6, 4, 0, 3, KIND.paint, "#ffffff"); const over = builtOver(mid.x, mid.z, [b.done()]), much = troddenBy(mid.x, mid.z, paths).at, rows = stonesOf({ ...mid, at }, over, much);
  assert.ok(over(mid.x + 16, mid.z + 10) && !over(mid.x - 10, mid.z + 10)); assert.ok(rows.length > 500 && rows.length < 20000, `${rows.length}`); assert.deepEqual(rows, stonesOf({ ...mid, at }, over, much));
  for (const { x, z, r } of rows) { assert.ok(r > 0.01 && r < 0.45); assert.ok(Math.hypot(x - mid.x, z - mid.z) < ACROSS * 0.89); assert.ok(!(Math.abs(Math.abs(x - mid.x - 10) - 6) < 0.02 && Math.abs(z - mid.z - 10) < 4)); }
});
test("feet come down beside their path, and not where something stands", () => { const rows = stepsOf(paths, open); assert.ok(rows.length > 60); for (const { z } of rows) assert.ok(Math.abs(z - mid.z) < 2); assert.equal(stepsOf(paths, () => true).length, 0); });
