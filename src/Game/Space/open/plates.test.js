/*! Open Historia — tests of the plates of a frozen sea © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { broken, PLATES, seam } from "./plates.js";

const along = (heat = 0, fine = 1, step = 3) => Array.from({ length: 12000 }, (_, n) => ({ ...broken(3e6 + n * step, 2e6, 5e6, fine, heat) })), part = (rows, is) => rows.filter(is).length / rows.length;
test("the ice is mostly plates, with narrow cracks between and here and there a wall that is higher than somebody", () => {
  const rows = along(); assert.ok(part(rows, ({ up }) => up === 0) > 0.004 && part(rows, ({ up }) => up === 0) < 0.15, `${part(rows, ({ up }) => up === 0)}`); assert.ok(part(rows, ({ wall }) => wall > 2) > 0.005 && part(rows, ({ wall }) => wall > 2) < 0.2, `${part(rows, ({ wall }) => wall > 2)}`);
  assert.ok(rows.every(({ up, wall }) => up >= wall && wall >= 0 && up < 40)); assert.ok(part(along(1), ({ up }) => up === 0) > 0.3);
});
test("a seam is the same from both sides, and no plate's edge jumps", () => {
  let last = null; for (let n = 0; n < 40000; n += 1) { const { off, pair, own } = seam(1e6 + n * 0.25, 4e6, 4e6, PLATES[2][0]); assert.ok(off >= 0); if (last && own !== last.own && last.off < 0.3 && off < 0.3) assert.equal(pair, last.pair); last = { off, pair, own }; }
});
test("from far off nothing is left that the ground's points are too far apart for", () => { assert.ok(along(0, 200, 60).every(({ up, wall }) => up > 0 && wall === 0)); });
