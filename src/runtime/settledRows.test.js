/*! Open Historia — a row already in order is not put in order again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/runtime/settledRows.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { isSameData, settledRows } from "./settledRows.js";

test("a row in order is itself from then on, and one that isn't is put in order every time", () => {
  let asked = 0;
  const tidy = settledRows((raw) => { asked += 1; return { name: String(raw.name).trim(), tags: [...(raw.tags || [])] }; });
  const rough = { name: " Forge ", tags: ["steel"] };
  const first = tidy(rough);
  assert.deepEqual(first, { name: "Forge", tags: ["steel"] });
  assert.notEqual(first, rough);
  assert.equal(tidy(first), first);
  assert.equal(asked, 2);
  assert.equal(tidy(first), first);
  assert.equal(asked, 2, "not asked again");
  assert.deepEqual(tidy(rough), first);
  assert.equal(asked, 3);
});

test("one put in order another way is asked again", () => {
  const tidy = settledRows((raw, sorts) => ({ ...raw, sort: sorts.split("\n").includes(raw.sort) ? raw.sort : "Other" }));
  const car = { name: "Car", sort: "Vehicles" };
  assert.equal(tidy(car, "Vehicles\nOther"), car);
  assert.deepEqual(tidy(car, "Homes\nOther"), { name: "Car", sort: "Other" });
});

test("a settled row can't be changed where it stands under the tests, and what is no row goes straight through", () => {
  const tidy = settledRows((raw) => (raw && raw.name ? { name: raw.name } : null));
  const row = tidy({ name: "Forge" });
  tidy(row);
  assert.throws(() => { row.name = "Mill"; }, TypeError);
  assert.equal(tidy(null), null);
  assert.equal(tidy("Forge"), null);
});

test("the same data means the same fields in the same order", () => {
  assert.equal(isSameData({ a: 1, b: [1, { c: null }] }, { a: 1, b: [1, { c: null }] }), true);
  assert.equal(isSameData({ a: 1, b: 2 }, { b: 2, a: 1 }), false);
  assert.equal(isSameData({ a: 1, b: undefined }, { a: 1 }), false);
  assert.equal(isSameData([1, , 3], [1, undefined, 3]), false);
  assert.equal(isSameData({ a: NaN }, { a: NaN }), true);
});
