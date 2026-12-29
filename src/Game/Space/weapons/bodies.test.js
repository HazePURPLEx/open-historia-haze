// The bodies superweapons wear: the Sunderer's hull is whole, as long as it says and opens where it should; the gun towers' files are there.
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import { SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { BODIES } from "./bodies.js";
import { readBody } from "./look/body.js";
import { cageShape, HULL_LONG, hullShapes } from "./look/dreadnought.js";

const lies = (name) => new URL(`../../../../public/space-age/weapons/${name}`, import.meta.url);

test("the gun towers are there with their pictures, whole, and one high", () => {
  const file = fs.readFileSync(lies("tower.bin")), { parts } = readBody(file.buffer.slice(file.byteOffset, file.byteOffset + file.length)); let low = 9, high = -9;
  for (const { places, corners, uv } of Object.values(parts)) { const count = places.length / 3; assert.equal(corners.length % 3, 0); assert.ok(corners.every((n) => n < count)); assert.ok(uv.every((v) => v >= 0 && v <= 1)); for (let n = 2; n < places.length; n += 3) { low = Math.min(low, places[n]); high = Math.max(high, places[n]); } }
  assert.ok(Math.abs(high - low - 1) < 0.01); for (const what of ["colour", "make", "face"]) assert.ok(fs.existsSync(lies(`tower-${what}.webp`)), what);
});

test("the Sunderer's hull is whole from near by and on a map, as long as it says, and its halves are parts of it", () => {
  for (const fine of [true, false]) {
    const shapes = hullShapes(fine); let low = 9, high = -9;
    for (const [name, one] of [...Object.entries(shapes), ["cage", cageShape(fine)]]) {
      const { position, normal, spot } = one.attributes, count = position.count; assert.ok(one.index.array.every((n) => n < count), name); assert.ok(position.array.every(Number.isFinite) && spot.array.every(Number.isFinite), name); assert.equal(normal.count, count);
      if (name === "cage") continue; one.computeBoundingBox(); low = Math.min(low, one.boundingBox.min.x); high = Math.max(high, one.boundingBox.max.x);
    }
    assert.ok(Math.abs(high - low - HULL_LONG) < 0.12, `${high - low}`); for (const name of Object.keys(BODIES.sunderer.opens)) assert.ok(shapes[name], name);
    assert.ok(shapes.left.boundingBox.max.z < 0.03 && shapes.right.boundingBox.min.z > -0.03);
  }
});

test("a body is a weapon there is, and its frame stands square", () => {
  for (const [kind, { along, up }] of Object.entries(BODIES)) assert.ok(SHIP_METRES[kind] > 1000 && Math.abs(Math.hypot(...along) - 1) < 0.001 && Math.abs(Math.hypot(...up) - 1) < 0.001 && Math.abs(along.reduce((sum, v, n) => sum + v * up[n], 0)) < 0.001, kind);
});
