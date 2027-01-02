import assert from "node:assert/strict";
import { test } from "node:test";
import { monthOn } from "../program.js";
import { hasMoneyUpThere, moneyUpThere } from "./moneyUpThere.js";

const DATE = "2041-01-27", ME = "Ama Boateng";
const world = (age, more = {}) => ({ person: { on: true, country: "United Kingdom", values: { fortune: 5e6 }, stats: [{ key: "fortune", label: "Fortune", prefix: "£" }] }, character: {}, hisSpace: { age: { on: DATE, ...age }, ...more } });
const fleet = { id: "fleet-1", name: "First Fleet", ships: { cruiser: 2, freighter: 4 }, at: "earth", since: "2040-01-01" };

test("nothing of it stands there for somebody who has nothing in space", () => {
  for (const one of [{}, undefined, { character: {} }]) { const now = moneyUpThere(one, ME, DATE); assert.deepEqual([now.space.rows, now.home.rows, now.credits], [[], [], null]); assert.equal(hasMoneyUpThere(one, ME, DATE), false); }
});
test("a fleet is one line, whatever it earns and costs, and its press leads to it", () => {
  const now = moneyUpThere(world({ credits: 1250, fleets: [fleet] }), ME, DATE), row = now.space.rows.find(({ id }) => id === "fleet-1");
  assert.equal(now.credits, 1250); assert.equal(row.name, "First Fleet"); assert.deepEqual(row.to, { place: "fleets", craft: "fleet-1" }); assert.equal(now.space.rows.filter(({ id }) => id.startsWith("fleet-1")).length, 1);
});
test("credits and the money of home are two lists that together are the month a day is paid by, and are never one sum", () => {
  const all = world({ credits: 10, fleets: [fleet] }, { bases: [{ id: "base-1", name: "Peary", place: "moon", since: "2035-01-01", people: 12, parts: {} }] }), now = moneyUpThere(all, ME, DATE), rows = monthOn(all, DATE), of = (home) => rows.filter((row) => Boolean(row.home) === home).reduce((sum, row) => sum + row.amount, 0);
  assert.ok(now.home.rows.length && now.space.rows.length);
  assert.equal(now.space.month, of(false)); assert.equal(now.home.month, of(true)); assert.ok(!("month" in now) && !("all" in now));
  for (const side of [now.space, now.home]) assert.ok(Math.abs(side.rows.reduce((sum, { amount }) => sum + amount, 0) - side.month) < 1);
});
test("the same sold to several countries is one line, with how many they are", () => {
  const sell = (id, country) => ({ id, what: "power", country, many: 1, on: "2040-01-01" }), now = moneyUpThere(world({ sells: [sell("s-1", "France"), sell("s-2", "Japan")] }), ME, DATE), one = moneyUpThere(world({ sells: [sell("s-1", "France")] }), ME, DATE);
  assert.deepEqual(now.home.rows.map(({ name }) => name), ["Power for 2 countries"]); assert.equal(one.home.rows[0].name, "Power for France"); assert.ok(now.home.month > one.home.month);
});
