import test from "node:test";
import assert from "node:assert/strict";
import { shortDay } from "./shortDay.js";

test("a day far off says its year, and one near does not", () => {
  assert.equal(shortDay("2025-02-01", "2025-06-06"), "1 Feb");
  assert.equal(shortDay("2024-12-12", "2025-01-03"), "12 Dec");
  assert.equal(shortDay("2025-12-30", "2025-01-03"), "30 Dec");
  assert.equal(shortDay("2019-12-12", "2025-06-06"), "12 Dec 2019");
  assert.equal(shortDay("2024-06-06", "2025-06-06"), "6 Jun 2024");
  assert.equal(shortDay("2027-06-06", "2025-06-06"), "6 Jun 2027");
});

test("with no day to compare with, or no day at all, nothing is made up", () => {
  assert.equal(shortDay("2019-12-12", null), "12 Dec");
  assert.equal(shortDay("", "2025-06-06"), "");
});
