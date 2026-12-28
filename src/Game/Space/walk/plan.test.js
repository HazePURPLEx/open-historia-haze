import assert from "node:assert/strict";
import test from "node:test";
import { ACROSS, cityOf, DOME, plotMiddle, toMap, heightHere } from "./plan.js";
import { MIDDLE, PAD } from "../ground/land.js";

const YOUNG = { plots: ["homes", "works", "homes", "farm", "water", "homes", "homes"].map((what, at) => ({ at, what })), bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } };
const OLD = { ...YOUNG, towers: true, bars: { air: 1, warmth: 1, water: 1, life: 1 } };
const apart = (a, b) => Math.abs(a.x - b.x) >= a.w + b.w || Math.abs(a.z - b.z) >= a.d + b.d;

test("the same city is laid out the same way every time", () => assert.deepEqual(cityOf(YOUNG), cityOf(YOUNG)));
test("no two houses stand in each other, and each stands on its own plot", () => {
  for (const city of [cityOf(YOUNG), cityOf(OLD)]) {
    assert.ok(city.homes.length > 40);
    city.homes.forEach((one, n) => { assert.ok(city.homes.slice(n + 1).every((other) => apart(one, other))); assert.ok(city.plots.some(({ at }) => { const mid = plotMiddle(at); return Math.hypot(one.x - mid.x, one.z - mid.z) < ACROSS; })); });
  }
});
test("houses under a dome fit under it", () => { const { homes, domes } = cityOf(YOUNG); for (const one of homes) assert.ok(domes.some((dome) => Math.hypot(one.x - dome.x, one.z - dome.z) < DOME)); });
test("domes stand over homes and farms until the air can be breathed", () => { assert.equal(cityOf(YOUNG).domes.length, 5); assert.equal(cityOf(OLD).domes.length, 0); });
test("every dome has a way out: to another dome or to the street", () => { const { domes, ways, locks } = cityOf(YOUNG); for (const { at } of domes) assert.ok(ways.some((way) => way.from === at || way.to === at) || locks.some((lock) => lock.at === at)); });
test("it lies where the map of space has it", () => { assert.deepEqual(toMap(0, 0), { x: MIDDLE.x, y: MIDDLE.y }); assert.equal(heightHere(PAD), 0); });
