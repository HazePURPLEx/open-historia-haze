// A long coat or a dressing gown under somebody who lies down (`sits`, layers.js): level thighs alone are not sitting.
import test from "node:test"; import assert from "node:assert/strict"; import { sits } from "./layers.js";
/** A bone whose own way up points to (x, y, z), as matrixWorld.elements has it, `size` times as large. */
const bone = (x, y, z, size = 1) => { const m = new Float64Array(16); m[4] = x * size; m[5] = y * size; m[6] = z * size; return m; };
test("who stands does not sit, who sits does, whatever size they are", () => {
  for (const size of [1, .8]) { assert.ok(Math.abs(sits(bone(0, 1, 0), bone(0, 1, 0))) < 1e-9); assert.ok(sits(bone(0, 1, 0, size), bone(0, 0, -1, size)) > .9); }
});
test("who lies with straight legs does not sit, on the back or on the side", () => { assert.ok(sits(bone(0, 0, 1), bone(0, 0, 1)) < .01); assert.ok(sits(bone(1, 0, 0), bone(1, 0, 0)) < .01); });
test("who lies with the legs drawn up does", () => { assert.ok(sits(bone(1, 0, 0), bone(0, 0, 1)) > .9); });
