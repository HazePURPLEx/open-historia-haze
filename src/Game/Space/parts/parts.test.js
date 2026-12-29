import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { heap, readParts } from "./parts.js";
import { fireAt } from "./power.js";

const read = (set) => { const file = fs.readFileSync(new URL(`../../../../public/space-age/parts/${set}.bin`, import.meta.url)); return readParts(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)); };
test("every piece is as large as it says, crates stand on the ground, and metal parts have their back at the wall", () => {
  for (const [set, many] of [["crates", 22], ["metal", 37], ["neon", 4], ["power", 2]]) {
    const all = read(set); assert.equal(all.size, many);
    for (const { name, size, shape } of all.values()) { shape.computeBoundingBox(); const { min, max } = shape.boundingBox; ["x", "y", "z"].forEach((k, n) => assert.ok(Math.abs(max[k] - min[k] - size[n]) < 0.13, `${name} ${k}`)); if (name === "power-fire") assert.ok(min.y > 1.5 && max.y < 3.5 && min.z > 0.2); else assert.ok(Math.abs(min[set === "metal" ? "z" : "y"]) < 0.06, name); assert.ok(shape.index.count / 3 <= ({ crates: 3000, metal: 1500, neon: 8000, power: 24000 })[set]); }
  }
});
test("the fire of the power plant lives, and never goes dark or blinks", () => {
  const all = Array.from({ length: 6000 }, (_, n) => fireAt(n / 60)); assert.ok(Math.min(...all) > 0.65 && Math.max(...all) < 1.35); assert.ok(all.every((v, n) => !n || Math.abs(v - all[n - 1]) < 0.04)); assert.ok(Math.max(...all) - Math.min(...all) > 0.4);
});
test("a heap is all of its pieces, where they were put", () => {
  const all = read("crates"), part = all.get("crate"), made = heap([{ part, at: [0, 0, 0] }, { part, at: [10, 2, 0], turn: 1, scale: 2 }]);
  assert.equal(made.index.count, part.shape.index.count * 2); made.computeBoundingBox(); assert.ok(made.boundingBox.max.x > 10.5 && Math.abs(made.boundingBox.min.y) < 0.02 && Math.abs(made.boundingBox.max.y - (2 + part.size[1] * 2)) < 0.1);
});
