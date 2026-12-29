import assert from "node:assert/strict";
import { test } from "node:test";
import { linesOn, PATH, standsOnGreen, treesOnGreen } from "../ground/greenTown.js";
import { quartersOf } from "../ground/houses.js";
import { alleySpot, barSpot } from "../talk/spots.js";
import { makeCity } from "./city.js";
import { cityOf, plotMiddle } from "./plan.js";
import { createSolid } from "./solid.js";

const GREEN = { air: 1, warmth: 1, water: 1, life: 1 }, plots = (many) => Array.from({ length: many }, (_, at) => ({ at, what: at === 4 ? "power" : "homes" }));
const built = (city) => { const work = makeCity(city); let one = work.next(); while (!one.done) one = work.next(); return one.value; };
test("a town lies in a park only where the air is open and the world green", () => {
  assert.equal(quartersOf(plots(5), { towers: false, tall: 0.42, life: 1 }).size, 0); assert.equal(quartersOf(plots(5), { towers: false, tall: 1, life: 0.3 }).size, 0); assert.ok([...quartersOf(plots(5), { towers: false, tall: 1, life: 1 }).values()].every((one) => one.green && !one.towers));
  const grown = quartersOf(plots(37), { towers: true, tall: 1, life: 1 }); assert.ok([...grown.values()].every((one) => one.green !== one.towers)); assert.ok([...grown.values()].some((one) => one.green));
  const bare = cityOf({ plots: plots(5), bars: { air: 1, warmth: 1, water: 0.4, life: 0.1 } }); assert.equal(bare.windy, false); assert.deepEqual(bare.greens, []);
});
test("on every plot the houses stand clear of each other, and trees off the houses and out of the water", () => {
  for (let at = 0; at < 40; at += 1) {
    const homes = standsOnGreen(at), { stream } = linesOn(at); assert.deepEqual(standsOnGreen(at), homes);
    homes.forEach((a, n) => homes.slice(n + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) > a.w + b.w + 0.5 || Math.abs(a.z - b.z) > a.d + b.d + 0.5, `${at}: ${a.kind} and ${b.kind}`)));
    const trees = treesOnGreen(at); assert.ok(trees.length > 30, String(trees.length)); for (const { x, z } of trees) { assert.ok(homes.every((one) => Math.abs(x - one.x) > one.w || Math.abs(z - one.z) > one.d)); assert.ok(stream.every(([a, c, r]) => Math.hypot(x - a, z - c) > r)); }
  }
});
test("he can walk along every path and over every bridge, and not through the water", () => {
  const city = cityOf({ plots: plots(9), bars: GREEN }), solid = createSolid(), { parts, trees, greenhouses, wheels } = built(city); assert.equal(wheels.length, 3); assert.equal(greenhouses.length, city.homes.filter((one) => one.kind === "glasshouse").length);
  for (const { shape } of parts) { solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); for (const line of shape.userData.holds || []) solid.full(line); } for (const one of trees) if (!one.bush && one.y < 1) solid.post(one.x, one.z, one.r * 0.085);
  for (const at of city.greens) { const mid = plotMiddle(at), { paths, stream, bridges } = linesOn(at); for (const path of paths) for (const [x, z] of path) if (Math.max(Math.abs(z), Math.abs(x) * 0.866 + Math.abs(z) * 0.5) < 52) assert.equal(solid.taken(mid.x + x, mid.z + z), false, `${at}: ${x}, ${z}`); for (const [x, z] of stream.slice(4, -4)) if (bridges.every((one) => Math.hypot(one.x - x, one.z - z) > one.half + PATH + 1)) assert.equal(solid.wet(mid.x + x, mid.z + z), true, `${at}: ${x}, ${z}`); }
  assert.ok(barSpot(city, solid)); assert.ok(alleySpot(city, solid));
});
