import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PERIOD } from "../open/tiles.js";

// The open ground counts its metres anew after so many: whatever in the floor doesn't come again after just as many breaks off there along a straight line.
const code = readFileSync(new URL("./glass.js", import.meta.url), "utf8");
test("the pictures of the breaks and of the blows come again where the ground's metres begin anew", () => {
  const [, plates, blows, folds] = code.match(/PLATES = \{ wide: (\d+).*?BLOWS = \{ wide: (\d+).*?FOLDS = (\d+)/); for (const wide of [plates, blows, folds]) assert.equal(PERIOD % wide, 0, wide);
});
test("every fold asked for by a place in the floor fits as well", () => {
  const floor = code.slice(code.indexOf("const WET = `"), code.indexOf("export const bareOn")); assert.ok(floor.length > 1000);
  // (A plain number there would not have been fitted. The bending of what is mirrored far off may have any.)
  assert.deepEqual([...floor.matchAll(/folds\((?:g|e|q)[^;]*?,(\d*\.\d+),/g)].map(([, k]) => k), []);
});
