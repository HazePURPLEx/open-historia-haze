import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { heap, readParts } from "./parts.js";

const read = (set) => { const file = fs.readFileSync(new URL(`../../../../public/space-age/parts/${set}.bin`, import.meta.url)); return readParts(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength)); };
test("every piece is as large as it says, crates stand on the ground, and metal parts have their back at the wall", () => {
  for (const [set, many] of [["crates", 22], ["metal", 37]]) {
    const all = read(set); assert.equal(all.size, many);
    for (const { name, size, shape } of all.values()) { shape.computeBoundingBox(); const { min, max } = shape.boundingBox; ["x", "y", "z"].forEach((k, n) => assert.ok(Math.abs(max[k] - min[k] - size[n]) < 0.12, `${name} ${k}`)); assert.ok(Math.abs(min[set === "crates" ? "y" : "z"]) < 0.06, name); assert.ok(shape.index.count / 3 <= (set === "crates" ? 3000 : 1500)); }
  }
});
test("a heap is all of its pieces, where they were put", () => {
  const all = read("crates"), part = all.get("crate"), made = heap([{ part, at: [0, 0, 0] }, { part, at: [10, 2, 0], turn: 1, scale: 2 }]);
  assert.equal(made.index.count, part.shape.index.count * 2); made.computeBoundingBox(); assert.ok(made.boundingBox.max.x > 10.5 && Math.abs(made.boundingBox.min.y) < 0.02 && Math.abs(made.boundingBox.max.y - (2 + part.size[1] * 2)) < 0.1);
});
