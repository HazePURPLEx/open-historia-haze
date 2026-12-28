/*! Open Historia — tests: his city out of the save, who stands where in it, and a fight written down © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { hurtOne, createOne, createWays, stepOne } from "../arms/folk.js";
import { ageOf } from "../../../runtime/space/age/record.js";
import { withAgeOn } from "../../../runtime/space/age/record.js";
import { colonyBy } from "../../../runtime/space/age/standing.js";
import { cityThere, hisCity } from "./hisCity.js";
import { lookOf, sunAt } from "../talk/night.js";
import { withFought } from "./fought.js";

const DAY = "2030-01-01", plot = (at, what, more = {}) => ({ at, what, since: "2024-01-01", on: "2024-06-01", ...more });
const begun = (plots, more = {}) => withAgeOn({}, DAY, () => ({ colonies: [{ id: "colony-1", base: "", name: "Ares", place: "mars", people: 1200, founded: "2024-01-01", since: DAY, plots, next: [], coming: [], ...more }] }));

test("the city he walks through is the one of the save: its plots, with what is being built and a dome without air", () => {
  const world = begun([plot(0, "homes"), plot(1, "farm"), plot(2, "lab", { on: "2031-01-01" }), plot(3, "park", { on: "2030-06-01", lost: true })]), city = cityThere(world, colonyBy(world, "colony-1"), DAY);
  assert.deepEqual(city.plots, [{ at: 0, what: "homes" }, { at: 1, what: "farm" }, { at: 2, what: "site" }, { at: 3, what: "park" }]); assert.equal(city.place, "mars"); assert.equal(city.towers, false);
  for (const key of ["air", "warmth", "water", "life"]) assert.ok(city.bars[key] >= 0 && city.bars[key] <= 1);
});
test("where there are no homes yet stands what they landed in", () => { const world = begun([plot(0, "works")]), city = cityThere(world, colonyBy(world, "colony-1"), DAY); assert.ok(city.plots.some((one) => one.what === "camp")); });
test("whoever comes down there gets the same city, and none where nothing of his stands", () => {
  const world = begun([plot(0, "homes"), plot(1, "farm")]), { city } = hisCity(world, "mars", "colony-1", DAY); assert.ok(city.homes.length > 0 && city.domes.length === 2);
  assert.equal(hisCity(world, "mars", "mars", DAY).city, null); assert.deepEqual(hisCity(world, "moon", "nowhere", DAY), { mark: null, city: null });
});
test("a stranger he kills has a card that says so, and there is one person fewer", () => {
  const world = begun([plot(0, "homes")]), folk = [{ name: "Yara Chen", who: "somebody who lives in Ares", kind: "stranger", born: "1990-03-02", age: 39 }], next = withFought(world, "colony-1", { killed: [{ name: "Yara Chen", lives: true }], lost: [] }, folk, DAY);
  assert.equal(colonyBy(next, "colony-1").people, 1199); assert.equal(next.circle.people.find((one) => one.name === "Yara Chen").status, "dead"); assert.ok(ageOf(next).told.length > 0);
});
test("somebody with a place stays there, looks at him while they talk, and runs when there is shooting", () => {
  const ways = createWays({ x: 0, z: 0 }, () => true), air = { domes: [{ open: [] }], ways: [], airAt: () => 1, chokes: () => 0, pull: () => [0, 0], stopped: (_, x, z) => ({ x, z }) }, one = createOne({ id: "Ruth", x: 3, z: 4, turn: 1, stays: true }), go = (seconds) => { for (let n = 0; n < seconds * 30; n += 1) stepOne(one, 1 / 30, { ways, air, exits: [], dome: 0, threat: { x: 0, z: 0 }, clear: (x, z) => ({ x, z }) }); };
  go(20); assert.deepEqual([one.x, one.z], [3, 4]); one.talks = { x: 3, z: 0 }; go(3); assert.ok(Math.abs(Math.sin(one.turn)) < 0.05 && Math.cos(one.turn) > 0.9); one.talks = null; go(6); assert.ok(Math.abs(one.turn - 1) < 0.05); hurtOne(one, 10); go(4); assert.ok(Math.hypot(one.x - 3, one.z - 4) > 4);
});
test("the light of the day goes on without a jump, with a moon only by night", () => {
  let was = null; for (let n = 0; n <= 24 * 60; n += 1) { const hour = n / 60, look = lookOf(hour), [high] = sunAt(hour); assert.ok(high >= 2.5 && high < 60); for (const key of ["sky", "around", "beam", "warm", "inside", "lamps", "throws", "stars"]) { assert.ok(look[key] >= 0 && look[key] <= 1, `${key} at ${hour}`); if (was) assert.ok(Math.abs(look[key] - was[key]) < 0.06, `${key} jumps at ${hour}`); } was = look; }
  assert.equal(lookOf(12).lamps, 0); assert.equal(lookOf(23.5).stars, 1);
});
