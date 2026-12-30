import assert from "node:assert/strict";
import { test } from "node:test";
import { createOwed, STEP } from "./owed.js";

test("a quick computer, and one slow picture on it, owe nothing", () => { const owed = createOwed(); for (const ms of [16, 17, 900, 16, 400, 300, 16]) assert.equal(owed(ms), 0); });
test("where every picture comes slowly, the way gets all the time that went by", () => {
  const owed = createOwed(); assert.equal(owed(500), 0); assert.equal(owed(500), 0); assert.equal(owed(500), 500 - STEP); assert.equal(owed(500), 500 - STEP); assert.equal(owed(16), 0); assert.equal(owed(500), 0);
});
test("a very long wait is no endless way", () => { const owed = createOwed(); owed(15000); owed(15000); assert.equal(owed(15000), 3000 - STEP); });
