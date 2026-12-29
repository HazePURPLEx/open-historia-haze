import assert from "node:assert/strict";
import test from "node:test";
import { ACROSS, cityOf, DOME, DOME_HIGH, FLOOR, GROUND_FLOOR, plotMiddle, toMap, heightHere } from "./plan.js";
import { MIDDLE, PAD } from "../ground/land.js";
import { officeOn } from "../ground/offices.js";
import { beforeDoors, OUT } from "./seatInside.js";

const YOUNG = { plots: ["homes", "works", "homes", "farm", "water", "homes", "homes"].map((what, at) => ({ at, what })), bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } };
const OLD = { ...YOUNG, towers: true, bars: { air: 1, warmth: 1, water: 1, life: 1 } };
const apart = (a, b) => Math.abs(a.x - b.x) >= a.w + b.w || Math.abs(a.z - b.z) >= a.d + b.d;

test("the same city is laid out the same way every time", () => assert.deepEqual(cityOf(YOUNG), cityOf(YOUNG)));
test("no two houses stand in each other, and each stands on its own plot", () => {
  for (const city of [cityOf(YOUNG), cityOf(OLD)]) {
    assert.ok(city.homes.length > 15); // (One plot has the great tower alone.)
    city.homes.forEach((one, n) => { assert.ok(city.homes.slice(n + 1).every((other) => apart(one, other))); assert.ok(city.plots.some(({ at }) => { const mid = plotMiddle(at); return Math.hypot(one.x - mid.x, one.z - mid.z) < ACROSS; })); });
  }
});
test("houses under a dome fit under it", () => { const { homes, domes } = cityOf(YOUNG); for (const one of homes) assert.ok(domes.some((dome) => Math.hypot(one.x - dome.x, one.z - dome.z) < DOME)); });
test("a grown city fits under its domes too, its glass towers with it", () => {
  const { homes, offices, domes } = cityOf({ ...YOUNG, towers: true }); assert.ok(offices.length); const roomAt = (x, z) => Math.max(...domes.map((dome) => 1.5 + DOME_HIGH * Math.sqrt(Math.max(0, 1 - (Math.hypot(x - dome.x, z - dome.z) / DOME) ** 2))));
  for (const one of homes.filter(({ tower }) => tower)) assert.ok(GROUND_FLOOR + (one.floors + one.top - 1) * FLOOR < roomAt(one.x, one.z), `${one.floors} and ${one.top} floors`);
  for (const one of offices) for (const [a, b] of [[20.3, -8.2], [20.3, 13], [3.6, 13], [3.6, -8.2]]) assert.ok(GROUND_FLOOR + (one.floors - 1) * FLOOR + 4.6 < roomAt(one.x + one.side * a, one.z + one.side * b));
});
test("a glass tower stands in the middle of a grown city only, where the map has it, in nobody's way and never twice the same", () => {
  assert.equal(cityOf(YOUNG).offices.length, 0); const { homes, offices } = cityOf({ ...OLD, plots: Array.from({ length: 48 }, (_, at) => ({ at, what: "homes" })) }); assert.ok(offices.length > 4 && offices.some((one) => one.at === 0)); assert.ok(new Set(offices.map((one) => one.floors)).size > 3); assert.ok(new Set(offices.map((one) => one.side)).size === 2);
  for (const one of offices) { assert.deepEqual({ x: one.x, z: one.z }, { x: plotMiddle(one.at).x + officeOn(one.at, 1).x * ACROSS, z: plotMiddle(one.at).z + officeOn(one.at, 1).z * ACROSS }); assert.ok(homes.every((home) => apart(home, { x: one.x + one.side * 2.6, z: one.z, w: 22.7, d: 13.1 }))); }
});
test("a grown city has every kind of tall house, no plot looks like the next, and estates only in the open", () => {
  const plots = Array.from({ length: 48 }, (_, at) => ({ at, what: "homes" })), { homes, estates, offices, night, garden } = cityOf({ ...OLD, plots }), tall = homes.filter((one) => one.tower), of = (at) => { const mid = plotMiddle(at); return tall.filter((one) => Math.hypot(one.x - mid.x, one.z - mid.z) < 55).map((one) => one.kind); };
  assert.deepEqual([...new Set(tall.map((one) => one.kind))].sort(), ["bloom", "cream", "deco", "estate", "fins", "frame", "garden", "great", "landmark", "neon", "round", "seat", "stone", "teal", "twin", "wing"]); assert.ok(estates.length > 2 && estates.every((at) => of(at).length >= 4 && of(at).every((kind) => kind === "estate") && offices.every((one) => one.at !== at)));
  for (let at = 0; at < 19; at += 1) if (!estates.includes(at) && at !== night && at !== garden) assert.ok(new Set(of(at)).size > of(at).length * 0.6, `plot ${at}: ${of(at)}`); assert.equal(cityOf({ ...YOUNG, plots, towers: true }).estates.length, 0);
});
test("one plot of a grown city is the night quarter, with one black tower in its middle, and none while there are domes", () => {
  for (const what of [[0, 1, 2, 3], [0, 4], [0, 2, 3, 5]]) { const city = cityOf({ ...OLD, plots: Array.from({ length: 19 }, (_, at) => ({ at, what: what.includes(at) ? "homes" : "works" })) }), mid = plotMiddle(city.night); assert.ok(what.includes(city.night) && city.night > 0); assert.ok(!city.estates.includes(city.night) && city.offices.every((one) => one.at !== city.night)); const black = city.homes.filter((one) => one.kind === "landmark"); assert.equal(black.length, 1); assert.deepEqual([black[0].x, black[0].z], [mid.x, mid.z]); }
  assert.equal(cityOf({ ...OLD, plots: [{ at: 0, what: "homes" }] }).night, -1); assert.equal(cityOf({ ...YOUNG, towers: true }).night, -1);
});
test("one plot of a grown city has the great tower alone, higher than all others, and none while there are domes", () => {
  const plots = Array.from({ length: 19 }, (_, at) => ({ at, what: "homes" })), city = cityOf({ ...OLD, plots }), [it, ...more] = city.homes.filter((one) => one.kind === "great"), near = (one) => Math.hypot(one.x - it.x, one.z - it.z) < 55;
  assert.ok(it && !more.length); assert.equal(city.homes.filter(near).length, 1); assert.ok(!city.offices.some(near)); assert.ok(city.homes.every((one) => one === it || one.high < it.high)); assert.ok(![city.night, city.garden, ...city.estates].some((at) => near(plotMiddle(at))));
  assert.ok(cityOf({ ...YOUNG, plots, towers: true }).homes.every((one) => one.kind !== "great")); assert.ok(cityOf({ ...OLD, plots: [{ at: 0, what: "homes" }] }).homes.every((one) => one.kind !== "great"));
});
test("one plot of a city on a green world is the gardens, and none where nothing grows", () => {
  const plots = Array.from({ length: 19 }, (_, at) => ({ at, what: "homes" })), green = cityOf({ ...OLD, plots }), bare = cityOf({ ...OLD, plots, bars: { ...OLD.bars, life: 0.2 } }); assert.ok(green.garden > 0 && green.garden !== green.night && !green.estates.includes(green.garden)); assert.equal(green.homes.filter((one) => one.kind === "bloom").length, 4); assert.equal(bare.garden, -1); assert.ok(bare.homes.every((one) => one.kind !== "bloom"));
});
test("domes stand over homes and farms until the air can be breathed", () => { assert.equal(cityOf(YOUNG).domes.length, 5); assert.equal(cityOf(OLD).domes.length, 0); });
test("every dome has a way out: to another dome or to the street", () => { const { domes, ways, locks } = cityOf(YOUNG); for (const { at } of domes) assert.ok(ways.some((way) => way.from === at || way.to === at) || locks.some((lock) => lock.at === at)); });
test("it lies where the map of space has it", () => { assert.deepEqual(toMap(0, 0), { x: MIDDLE.x, y: MIDDLE.y }); assert.equal(heightHere(PAD), 0); });

test("whoever stands before the doors of the government's seat is told that they stay shut, and nobody else", () => {
  const { homes } = cityOf({ ...OLD, plots: Array.from({ length: 19 }, (_, at) => ({ at, what: "homes" })) }), seat = homes.find(({ kind }) => kind === "seat"), out = seat.look ? 1 : -1, at = (far, side = 0) => beforeDoors(homes, seat.x + side, seat.z + out * (OUT + far));
  assert.ok(at(0.5) && at(4)); assert.ok(!at(6) && !at(2, 5) && !at(-OUT) && !at(-2 * OUT - 3)); assert.equal(beforeDoors(homes.filter((one) => one !== seat), seat.x, seat.z + out * (OUT + 1)), false);
});
