import assert from "node:assert/strict";
import { test } from "node:test";
import { PROGRAMME_STEPS } from "./programmes.js";
import { countryUpThere, hasPowerUpThere, powerUpThere } from "./powerUpThere.js";

const DATE = "2041-01-27", bare = { hisSpace: { age: { on: DATE } } };

test("the countries stand in it as far as they have come, the furthest first", () => {
  const { countries } = powerUpThere(bare, DATE), far = countries.map(({ says }) => PROGRAMME_STEPS.indexOf(says));
  assert.ok(countries.length > 3); assert.ok(countries.every(({ name, says }) => name && says)); assert.deepEqual(far, [...far].sort((a, b) => b - a));
  assert.equal(countryUpThere(bare, countries[0].name, DATE).says, countries[0].says);
  assert.equal(countryUpThere(bare, "Nowhere at all", "1950-01-01"), null);
});
test("what waits for an answer leads to the card it is answered on", () => {
  const world = { hisSpace: { age: { on: DATE, countries: { asks: [{ id: "ask-1", kind: "seat", country: "France", on: DATE }] } } } }, { asks } = powerUpThere(world, DATE);
  assert.deepEqual(asks.map(({ page, pick }) => [page, pick]), [["countries", "France"]]); assert.match(asks[0].says, /France/); assert.ok(hasPowerUpThere(world, DATE));
});
test("whoever has nothing to do with space has no page for it", () => {
  assert.equal(hasPowerUpThere({}, DATE), false); assert.equal(hasPowerUpThere(bare, DATE), false); assert.deepEqual(powerUpThere({}, DATE).countries, []);
});
