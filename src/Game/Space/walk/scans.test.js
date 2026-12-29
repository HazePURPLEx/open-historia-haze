import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { loadScans, readStones } from "./scans.js";

test("the four stones are read whole and plain, about as wide as the plain ones they take the place of, and sunk a little", () => {
  const file = readFileSync(new URL("../../../../public/space-age/ground/stones.bin", import.meta.url)), stones = readStones(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); assert.equal(stones.length, 4);
  for (const { whole, plain } of stones) for (const [shape, most] of [[whole, 3300], [plain, 120]]) {
    assert.ok(shape.index.count / 3 <= most); shape.computeBoundingBox(); const { min, max } = shape.boundingBox, wide = Math.sqrt((max.x - min.x) * (max.z - min.z)); assert.ok(wide > 1.6 && wide < 1.9, `${wide}`); assert.ok(min.y < -0.2 && max.y > 0.5);
    const { normal, edge, position } = shape.attributes; for (let n = 0; n < position.count; n += 1) assert.ok(Math.abs(Math.hypot(normal.getX(n), normal.getY(n), normal.getZ(n)) - 1) < 0.03 && Math.abs(edge.getX(n)) <= 1); assert.ok(Math.max(...shape.index.array) < position.count);
  }
});
test("where there are no pictures nothing is fetched, and the plain stones stay", async () => { assert.equal(await loadScans(), null); });
