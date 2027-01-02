import assert from "node:assert/strict";
import test from "node:test";
import { diceOf, placeOf, spotsOn, spreadOn, upOf } from "./fixedPlaces.js";

const apart = (a, b) => (Math.acos(Math.min(1, a.up[0] * b.up[0] + a.up[1] * b.up[1] + a.up[2] * b.up[2])) * 180) / Math.PI;
test("large things stand in the same places each time, in others in another game, far apart, and only where the ground fits", () => {
  const ask = { place: "p:a:1", what: "halls", many: 5, apart: 25, belt: [-40, 40], fits: ({ lng }) => (lng > 0 ? 1 : 0) }, one = spotsOn({ dice: "one", ...ask }), other = spotsOn({ dice: "two", ...ask });
  assert.deepEqual(one, spotsOn({ dice: "one", ...ask })); assert.notDeepEqual(one, other); assert.notDeepEqual(one, spotsOn({ dice: "one", ...ask, place: "p:a:2" })); assert.equal(one.length, 5);
  for (const a of one) { assert.ok(a.lng > 0 && Math.abs(a.lat) <= 40); for (const b of one) assert.ok(a === b || apart(a, b) >= 25); }
  assert.equal(spotsOn({ dice: "one", ...ask, fits: () => 0 }).length, 0);
});
test("many small ones are the same from wherever they are asked for", () => {
  const radius = 6e6, ask = { dice: "one", place: "p:a:1", what: "herds", cell: 120, radius, chance: 0.8 };
  for (const [lng, lat] of [[20, 8], [179.9999, -33], [5, 89.99]]) {
    const here = spreadOn({ ...ask, round: upOf(lng, lat), reach: 1500 }), step = (700 / radius) * (180 / Math.PI), there = spreadOn({ ...ask, round: upOf(lng, lat - step), reach: 1500 }), ids = new Map(there.map((one) => [one.id, one])), middle = { up: upOf(lng, lat - step / 2) };
    const share = Math.PI * (1500 / 120) ** 2 * 0.8; assert.ok(Math.abs(here.length - share) < share * 0.2, `${here.length} for ${share}`); assert.equal(new Set(here.map((one) => one.id)).size, here.length);
    for (const one of here) if (apart(one, middle) < (1100 / radius) * (180 / Math.PI)) assert.deepEqual(ids.get(one.id), one);
  }
});
test("a place and the way to it are the same thing", () => { const at = placeOf(upOf(-131, 47)); assert.ok(Math.abs(at.lng + 131) < 1e-9 && Math.abs(at.lat - 47) < 1e-9); assert.equal(diceOf({ nature: { seed: "x" } }), "x"); assert.equal(diceOf({}), ""); });
