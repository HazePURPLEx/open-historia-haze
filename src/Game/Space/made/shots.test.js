/*! Open Historia — tests of what a shot meets in a made city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/made/shots.test.js
import assert from "node:assert/strict";
import test from "node:test";
import { CITY } from "./city.js";
import liss from "./doings/liss/city.js";
import { stopsOf } from "./inside/stops.js";
import { KITS, shapesOf } from "./kit.js";
import { createLand } from "./land.js";
import { createShots } from "./shots.js";
import { createStops } from "./stops.js";

const { say } = liss, kit = { ...shapesOf(say.dyes), ...KITS[say.kit]() }, land = createLand(say), stops = createStops(land, (name) => kit[name]?.[3] || 0), near = [];
for (let i = -2; i <= 1; i += 1) for (let j = -4; j <= 1; j += 1) { const rows = Object.entries(land.city.rowsIn(i, j)); stops.add(`${i},${j}`, rows); near.push({ x: (i + 0.5) * CITY, z: (j + 0.5) * CITY, r: CITY * 0.75, rows }); } stops.fixed(stopsOf(say.insides.units));
const shots = createShots({ near: () => near, stops, shape: (name) => kit[name]?.[0](0.22) || null }), houses = near.flatMap(({ rows }) => rows.filter(([name]) => /^house[0-3]$/.test(name)).flatMap(([, list]) => Array.from({ length: list.length / 10 }, (_, n) => [...list.subarray(n * 10, n * 10 + 6)])));

test("no shot goes through a house, at any height of it, from the street, from behind or from over its roof", () => {
  assert.ok(houses.length > 20); for (const [x, y, z, turn] of houses) { const c = Math.cos(turn), s = Math.sin(turn), at = (a, h, b) => [x + a * c - b * s, y + h, z + a * s + b * c]; for (const a of [-6.3, -2.1, 3.4, 7.2]) { for (const h of [0.5, 1.2, 1.55, 2.4, 4.1, 7]) { assert.ok(shots.first(at(a, h, -8), at(a, h, 26)) < 1, `${h} m`); assert.ok(shots.first(at(a, h, 26), at(a, h, -8)) < 1, `${h} m from behind`); } assert.ok(shots.first(at(a, 18, 14), at(a, 1.2, 4)) < 1, "through the roof"); assert.ok(shots.first(at(a, 9, 8), at(a, 1.2, -0.6)) < 1, "down through the balcony"); } }
});
test("along the open street a shot is free, and over a rail", () => {
  let free = 0, all = 0; for (let z = -60; z > -320; z -= 7) for (const x of [-34, -31, -28]) { all += 1; if (shots.first([x, 1.55, z], [x + 0.4, 1.2, z - 22]) >= 1) free += 1; } assert.ok(free / all > 0.7, `${free} of ${all}`); assert.equal(shots.first([-31, 6, -110], [-31, 1.2, -118]), 1);
});
test("a round and a box stop it only as high as they go, also when they are thin", () => {
  const own = createStops({ towns: {}, besides: () => -9, height: () => 0 }, () => [{ x: 0, z: 0, w: 5, d: 0.03, high: 3 }]); own.add("a", [["pane", new Float32Array([0, 0, 0, 0, 1, 1, 0, 0, 0, 0])]]); own.fixed([{ x: 20, z: 0, r: 0.3, high: 2.2 }]);
  assert.ok(Math.abs(own.struck(1, 1.5, -10, 1, 1.5, 10) - 0.4985) < 1e-3); assert.equal(own.struck(1, 3.5, -10, 1, 3.5, 10), 1); assert.equal(own.struck(6, 1.5, -10, 6, 1.5, 10), 1); assert.ok(own.struck(20, 1.5, -10, 20, 1.5, 10) < 0.5); assert.equal(own.struck(20, 2.5, -10, 20, 2.5, 10), 1); assert.ok(own.struck(20.05, 4, -1, 20.05, 1, 1) < 1);
});
test("a line through the street costs little", () => { const from = performance.now(); for (let n = 0; n < 2000; n += 1) shots.first([-31, 1.5, -60 - (n % 200)], [-34 + (n % 9), 1.2, -100 - (n % 200)]); const each = (performance.now() - from) / 2000; console.log(`one: ${each.toFixed(3)} ms`); assert.ok(each < 1, String(each)); });
