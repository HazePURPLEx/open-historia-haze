/*! Open Historia — tests: the woods of other worlds, seen from the air © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createField } from "../../walk/strewn.js";
import { gladeThing } from "./glade.js";
import { reefThing } from "./reef.js";

test("what is seen from the air has a light shape of its own, as high and as wide as the plant it stands for", () => {
  for (const it of [gladeThing("lglobe"), reefThing("rtable"), reefThing("rfan")]) {
    assert.ok(it.afar.index.count / 3 < 300, it.name); assert.ok(it.afar.attributes.position.array.every(Number.isFinite), it.name); it.afar.computeBoundingBox();
    const { min, max } = it.afar.boundingBox; assert.ok(Math.abs(max.y - it.high.y) < 0.12, `${it.name}: ${max.y} and ${it.high.y}`); assert.ok(Math.abs(max.x - min.x - (it.high.x - it.low.x)) < 0.4, it.name);
  }
  assert.equal(reefThing("rdome").afar, null);
});

test("a field that isn't worked out yet says how far it is, so that nobody sees where it ends", () => {
  let now = 0; const field = createField({ cell: 10, reach: 400, make: (x, z) => ({ x, z }) }); assert.equal(field.whole, 0);
  assert.equal(field.work(0, 0, 3, () => (now += 1)), false); const { whole } = field; assert.ok(whole < 400); assert.equal(field.work(0, 0), true); assert.equal(field.whole, 400);
});
