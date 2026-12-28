/*! Open Historia — tests of a part of a save read through once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { sameThrough, settledOnce } from "./settledOnce.js";

test("a thing is read once, and what reads as it stands is given back itself", () => {
  let times = 0;
  const read = settledOnce((raw) => { times += 1; return (raw || []).filter((n) => n > 0).map((n) => n); });
  const clean = [1, 2], mixed = [1, -2];
  assert.equal(read(clean), clean); assert.equal(read(clean), clean); assert.equal(times, 1);
  const out = read(mixed);
  assert.deepEqual(out, [1]); assert.equal(read(mixed), out); assert.deepEqual(mixed, [1, -2]); assert.equal(times, 2);
  assert.deepEqual(read(undefined), []);
});

test("the same is what would be saved the same: every figure, and the order of the keys", () => {
  assert.ok(sameThrough({ a: [1, { b: "x" }] }, { a: [1, { b: "x" }] }));
  for (const [one, other] of [[{ a: 1, b: 2 }, { b: 2, a: 1 }], [{ a: 1 }, { a: 1, b: undefined }], [[1], { 0: 1 }], [0, -0], [[1, 2], [1]], [{ a: null }, { a: {} }]]) assert.equal(sameThrough(one, other), false);
});
