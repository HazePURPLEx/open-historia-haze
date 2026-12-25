import test from "node:test"; import assert from "node:assert/strict"; import { chancesIn } from "./where.js";
test("each share is out of a hundred, no country is certain, and an unknown one says nothing", () => {
  for (const code of ["GBR", "NGA", "JPN", "IND", "BRA", "USA", "EGY"]) { const c = chancesIn(code), l = Object.values(c); assert.equal(l.reduce((a, b) => a + b, 0), 100, code); assert.ok(Math.max(...l) < 100, code); }
  assert.equal(chancesIn(""), null); assert.equal(chancesIn("XXX"), null);
});
