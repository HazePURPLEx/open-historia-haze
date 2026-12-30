/*! Open Historia — letting go of a shape's numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { BoxGeometry, BufferAttribute } from "three";
import { letGo } from "./letGo.js";

// (As three.js does it when a shape goes to the graphics card.)
const upload = (shape) => { for (const one of [...Object.values(shape.attributes), shape.index]) if (one) one.onUploadCallback(); };

test("once the card has a shape only what is kept is still held, and it still knows how much there is of it", () => {
  const shape = letGo(new BoxGeometry(2, 2, 2), { keep: ["position", "index"] }); assert.equal(shape.attributes.normal.array.length, 72); upload(shape);
  assert.equal(shape.attributes.normal.array.length, 0); assert.equal(shape.attributes.normal.count, 24); assert.equal(shape.attributes.uv.array.length, 0); assert.equal(shape.attributes.position.array.length, 72); assert.equal(shape.index.array.length, 36); assert.ok(shape.boundingSphere.radius > 1.7);
});
test("when the card asks again, its maker is told, once; for what was empty from the start he isn't", async () => {
  let many = 0; const shape = new BoxGeometry(); shape.setAttribute("none", new BufferAttribute(new Float32Array(0), 3)); letGo(shape, { lost: () => { many += 1; } }); upload(shape); await null; assert.equal(many, 0); upload(shape); assert.equal(many, 0); await null; assert.equal(many, 1); upload(shape); await null; assert.equal(many, 1);
});
