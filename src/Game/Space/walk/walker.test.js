import assert from "node:assert/strict";
import test from "node:test";
import { buildCity } from "./city.js";
import { ACROSS, cityOf, DOME, plotMiddle } from "./plan.js";
import { airIn, besideCity, createSolid, WIDE } from "./solid.js";
import { createWalker, RUN, WALK } from "./walker.js";

const KINDS = ["homes", "works", "homes", "farm", "water", "homes", "homes"], plots = KINDS.map((what, at) => ({ at, what }));
const YOUNG = cityOf({ plots, bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } }), OLD = cityOf({ plots: [...plots, { at: 7, what: "park" }], towers: true, bars: { air: 1, warmth: 1, water: 1, life: 1 } });
const solidOf = (city) => { const made = createSolid(), { parts, trees } = buildCity(city); for (const { shape } of parts) made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); for (const one of trees) if (!one.bush && one.y < 1) made.post(one.x, one.z, one.r * 0.085); return made; };
const inHouse = (city, x, z, by = 0) => city.homes.some((h) => Math.abs(h.x - x) < h.w - by && Math.abs(h.z - z) < h.d - by);
const free = (city, solid) => { const mid = plotMiddle(0); for (let r = 1; r < 50; r += 1) for (let a = 0; a < 12; a += 1) { const x = mid.x + Math.cos(a / 2) * r, z = mid.z + Math.sin(a / 2) * r, to = solid.clear(x, z); if (!inHouse(city, x, z, -1) && Math.hypot(to.x - x, to.z - z) < 1e-9) return { x, z }; } throw new Error("nowhere to stand"); };
const wander = (city, solid, seconds, see) => { const air = airIn(city), walker = createWalker({ ...free(city, solid), solid, air }); for (let n = 0; n < seconds * 30; n += 1) { if (n % 40 === 0) walker.look(1.7 + n * 0.013, 0); walker.step(1 / 30, { ahead: true, fast: n % 300 > 150 }); see(walker.me); } return walker.me; };

test("he walks and runs as fast as they say, and stands still when nothing is held", () => {
  const walker = createWalker({ x: 0, z: 0, solid: createSolid() }); for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true }); const from = walker.me.z; for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true }); assert.ok(Math.abs(from - walker.me.z - WALK) < 0.05);
  for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true, fast: true }); const then = walker.me.z; for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true, fast: true }); assert.ok(Math.abs(then - walker.me.z - RUN) < 0.05);
  for (let n = 0; n < 120; n += 1) walker.step(1 / 60, {}); const at = walker.me.z; walker.step(1 / 60, {}); assert.equal(walker.me.z, at);
});
test("he never gets into a house, young city or old", () => { for (const city of [YOUNG, OLD]) { const solid = solidOf(city); let far = 0; const start = free(city, solid); wander(city, solid, 400, (me) => { far = Math.max(far, Math.hypot(me.x - start.x, me.z - start.z)); assert.ok(!inHouse(city, me.x, me.z, city === OLD ? 2.8 : 1.2), `in a house at ${me.x}, ${me.z}`); }); assert.ok(far > 15, `only ${far} metres`); } });
test("a wall is slid along, not stuck to", () => { const solid = createSolid(); solid.line(-20, -2, 20, -2); const walker = createWalker({ x: 0, z: 0, turn: 0.8, solid }); for (let n = 0; n < 240; n += 1) walker.step(1 / 60, { ahead: true }); assert.ok(walker.me.x > 4); assert.ok(walker.me.z > -2 + WIDE - 0.15); });
test("under the domes he stays where there is air, and every passage can be walked through", () => {
  const air = airIn(YOUNG), solid = solidOf(YOUNG), ok = (x, z) => { const to = air(x, z); return Math.hypot(to.x - x, to.z - z) < 0.05; }; wander(YOUNG, solid, 400, (me) => assert.ok(ok(me.x, me.z)));
  assert.ok(YOUNG.ways.length >= 3); for (const way of YOUNG.ways) { const walker = createWalker({ x: way.x - Math.cos(way.turn) * 5, z: way.z - Math.sin(way.turn) * 5, turn: way.turn + Math.PI / 2, solid, air }); for (let n = 0; n < 6 * 60; n += 1) walker.step(1 / 60, { ahead: true }); const on = (walker.me.x - way.x) * Math.cos(way.turn) + (walker.me.z - way.z) * Math.sin(way.turn); assert.ok(on > 4.6, `stuck ${on} into the passage from ${way.from} to ${way.to}`); }
});
test("nobody walks into the water of the park", () => { const mid = plotMiddle(7), solid = solidOf(OLD), pond = { x: mid.x + 14, z: mid.z - 7 }, walker = createWalker({ x: mid.x - 20, z: mid.z - 7, turn: Math.PI / 2, solid }); for (let n = 0; n < 60 * 30; n += 1) walker.step(1 / 60, { ahead: true }); assert.ok(Math.hypot(walker.me.x - pond.x, walker.me.z - pond.z) > 23.9); });
test("the sea and steep rock stop him", () => {
  const sea = createWalker({ x: 0, z: 0, solid: createSolid(), ground: (x, z) => z * 0.1, sea: -1 }); for (let n = 0; n < 1800; n += 1) sea.step(1 / 60, { ahead: true }); assert.ok(sea.me.z > -15.3 && sea.me.z < -14);
  const rock = createWalker({ x: 0, z: 0, solid: createSolid(), ground: (x, z) => Math.max(0, -z - 5) * 2 }); for (let n = 0; n < 1800; n += 1) rock.step(1 / 60, { ahead: true }); assert.ok(rock.me.z > -5.3);
});
test("a city has room beside it that isn't on a plot", () => { const beside = besideCity(YOUNG); assert.ok(beside(0, 0) < 0); assert.ok(beside(ACROSS * 5, 0) > 0); assert.ok(DOME < ACROSS); });
