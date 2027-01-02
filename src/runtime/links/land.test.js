import test from "node:test"; import assert from "node:assert/strict";
import { normalizeCharacter } from "../character.js"; import { elsewhereOf } from "../elsewhere.js"; import { gripOf, gripsWorth } from "../grip.js"; import { boostOf, monthlyIncome, normalizeVentures, venturesOwners } from "../ventures.js"; import { withSumsBegun, sumsOf } from "../countrySums.js"; import { provinceTable } from "../regions/provinces.js";
import { deskShares, desksIn, housedCountries, housedIn, housedWorth } from "./land.js";
const UK = "United Kingdom", day = "2016-06-01", place = provinceTable().find((one) => one.from === UK).id;
const plot = (id, use, more = {}) => ({ id, name: id, place, of: "", rings: [[0, 51, 0.1, 51, 0.1, 51.1, 0, 51]], m2: 1e4, floor: 5000, open: false, high: 5, paid: 1, since: day, use, floors: 5, units: use === "homes" ? 35000 : 0, build: null, ...more });
const agency = { id: "a", name: "Agency", kind: "agency", stage: "launched", audience: 400, staff: 1000, owner: "him", subscription: 3000 };
const game = (plots, firms = [agency]) => ({ person: { name: "Ada Vale", home: UK }, character: normalizeCharacter({}), ventures: normalizeVentures({ ventures: firms }), plots });
const makes = (world) => monthlyIncome(world.ventures.ventures[0], boostOf(world.ventures.ventures[0], venturesOwners(world, "Ada Vale")));
test("his offices hold his own staff, whose desks then cost nothing", () => {
  const none = game([]), half = game([plot("o", "offices")]), all = game([plot("o", "offices", { floor: 50000 })]);
  assert.equal(desksIn(half, UK), 500); assert.equal(Math.round(makes(half) - makes(none)), 200000); assert.equal(Math.round(makes(all) - makes(none)), 400000);
  assert.equal(makes(game([plot("o", "", { build: { use: "offices", floors: 5, cost: 1, days: 9, spent: 0, done: 0, began: day } })])), makes(none));
  assert.deepEqual(deskShares(all, [{ id: "x", staff: 10, country: "France" }]), {});
  assert.match(elsewhereOf(half, "offices", { date: day, country: UK })[0].does, /^500 staff in your offices, £200,000 a month less rent$/);
});
test("those who live in his homes lift their country, and his grip on it", () => {
  const world = game([plot("h", "homes")], []), bare = game([], []); assert.equal(housedIn(world, UK), 80500); assert.equal(housedWorth(world, UK), 3.2); assert.deepEqual(housedCountries(world), [UK]);
  assert.equal(housedWorth(game([plot("h", "homes", { units: 9e6 })]), UK), 10); assert.equal(housedWorth(world, "France"), 0);
  assert.equal(gripOf(world, UK, { date: day }).value - gripOf(bare, UK, { date: day }).value, 3); assert.deepEqual(gripsWorth(world, [UK, "France"], { date: day }), [UK]);
  assert.deepEqual(elsewhereOf(world, "homes", { date: day, country: UK }).map(({ does }) => does), ["Pay +3.2", "3 points"]); assert.deepEqual(elsewhereOf(world, "homes", { date: day, country: "France" }), []);
  const begun = sumsOf(withSumsBegun(world, UK, day), UK); if (begun) assert.equal(begun.yours.pay, 3.2);
});
