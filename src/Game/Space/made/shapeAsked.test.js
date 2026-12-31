/*! Open Historia — made worlds: tests for the shapes that are made beside the page © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { answer } from "./asked.js";
import { allShapes, besidePage, FINE, shapesBack } from "./shapeAsked.js";
import say from "./worlds/liss-city.js";

test("a shape that comes from beside the page is the one the page would have made", () => {
  const asks = answer(say), shapes = allShapes(say);
  for (const name of ["palm0", "bench", "house0", "skiff"]) {
    assert.ok(besidePage(name)); const all = shapesBack(structuredClone(asks(["shape", name]).rows)), [make, far] = shapes[name];
    far.forEach((to, n) => { if (!to) { assert.ok(!all[n]); return; } const own = make(FINE[n]); assert.deepEqual(all[n].index.array, own.index.array, name); assert.deepEqual(Object.keys(all[n].attributes).sort(), Object.keys(own.attributes).sort()); for (const [key, one] of Object.entries(own.attributes)) { const got = all[n].attributes[key]; assert.deepEqual(got.array, one.array, `${name} ${key}`); assert.equal(got.itemSize, one.itemSize); assert.equal(got.normalized, one.normalized); } });
  }
});
test("what comes out of a file stays with the page, and so does what can't be made", () => {
  assert.equal(besidePage("shellfood"), false); assert.equal(shapesBack(answer({ ...say, dyes: {} })(["shape", "basins0"]).rows), null);
});
