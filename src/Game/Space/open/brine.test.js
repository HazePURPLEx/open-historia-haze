/*! Open Historia — tests of the brine, and of where its towers of salt stand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createBrine, SIZES } from "./brine.js";
import { ripple } from "./height.js";

const R = 7698658, made = createBrine({ ripple, radius: R }), line = (over, fine, many = 400, step = 3.7) => Array.from({ length: many }, (_, n) => ({ ...made.at(n * step, R, 900, over, 5, 0, 1, fine) }));

test("it is shallow for kilometres: where the map has brine it is wet, seldom over a man's head, and where the map has a plain it is dry", () => {
  const low = line(-30, 1, 900, 41), dry = line(50, 1, 900, 41), wet = (rows) => rows.filter(({ high }) => high < -0.05).length / rows.length; assert.ok(wet(low) > 0.4, `${wet(low)}`); assert.ok(wet(dry) < 0.3, `${wet(dry)}`); assert.ok(low.every(({ high }) => high > -4.5 && high < 3)); assert.ok(line(-400, 1, 900, 41).every(({ high }) => high > -4.5));
});
test("a hill of old salt keeps the height the map gives it, and where a town stands nothing is changed", () => {
  assert.deepEqual({ ...made.at(100, R, 100, 400, 377, 2, 1, 1) }, { high: 379, hills: 1, free: 1 }); assert.deepEqual({ ...made.at(100, R, 100, -30, 12, 1, 0, 1) }, { high: 13, hills: 0, free: 0 });
});
test("nowhere is there a step in it", () => { for (const over of [-60, -5, 30, 90, 160]) { const rows = line(over, 1, 4000, 0.5); for (let n = 1; n < rows.length; n += 1) assert.ok(Math.abs(rows[n].high - rows[n - 1].high) < 0.35, `${over}, ${n}`); } });
test("towers stand in both sizes, always the same, and each on a dry foot of its own", () => {
  for (const n of [0, 1]) {
    let got = []; for (let k = 0; k < 12 && got.length < 8; k += 1) got = got.concat(made.round(n, k * 9000, R, k * 4000, n ? 700 : 5000)); assert.ok(got.length >= 8, `${n}: ${got.length}`); assert.deepEqual(made.round(n, 0, R, 0, 900).map(({ x }) => x), createBrine({ ripple, radius: R }).round(n, 0, R, 0, 900).map(({ x }) => x));
    for (const one of got) { assert.ok(one.towers.length >= 3 && one.towers.every(({ wide, high }) => wide < SIZES[n].wide && high < SIZES[n].high * 1.4 && high > 0)); assert.ok(made.at(one.x, one.y, one.z, -30, 0, 0, 1, 1).high > 0.1, "dry under it"); }
  }
});
