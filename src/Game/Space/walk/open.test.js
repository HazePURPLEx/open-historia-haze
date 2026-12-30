/*! Open Historia — tests of what lies on open ground, and of each world's sky © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { STARS, worldsRound } from "../../../runtime/space/age/stars.js";
import { heavensOf, ringsOver } from "./heavens.js";
import { BLOCKS, createStrewn, evenly } from "./strewn.js";

const height = (x, z) => 6 * Math.sin(x / 90) * Math.cos(z / 70), DEAD = { air: 0.01, warmth: 0.3, water: 0.05, life: 0 }, GREEN = { air: 1, warmth: 1, water: 1, life: 1 }, said = (made, x, z) => Object.fromEntries(Object.entries(made.fields).map(([key, field]) => [key, field.round(x, z).map((one) => `${one.x},${one.z},${one.r}`).sort()]));
test("a place far out looks the same when he comes back to it, by whichever way", () => {
  const one = createStrewn({ height, bars: GREEN, sea: -40 }), two = createStrewn({ height, bars: GREEN, sea: -40 }); one.work(5000, -3000); const first = said(one, 5000, -3000); for (let n = 0; n < 6; n += 1) one.work(5000 + n * 2500, -3000); one.work(5000, -3000); assert.deepEqual(said(one, 5000, -3000), first);
  two.work(4900, -2950); two.work(5000, -3000); assert.deepEqual(said(two, 5000, -3000), first); assert.ok(first.trees.length > 100 && first.grass.length > 100 && first.middle.length > 10);
});
test("what lies far behind him is let go", () => { const one = createStrewn({ height, bars: DEAD }); let most = 0; for (let n = 0; n < 40; n += 1) { one.work(n * 400, 0); most = Math.max(most, Object.values(one.fields).reduce((sum, field) => sum + field.size, 0)); } one.work(16000, 0); assert.ok(most < 400, `${most} blocks`); });
test("it stops when its time is up, and goes on from there", () => { let now = 0; const one = createStrewn({ height, bars: GREEN }); let turns = 0; while (!one.work(0, 0, now + 3, () => (now += 1))) { turns += 1; assert.ok(turns < 2000); } assert.ok(turns > 5); });
test("nothing grows without life, or in the sea, and nothing lies where a city stands", () => {
  assert.deepEqual(Object.keys(createStrewn({ height, bars: DEAD }).fields), ["pebbles", "small", "middle", "big"]); const wet = createStrewn({ height, bars: GREEN, sea: 0, keepOff: (x) => x }); wet.work(100, 0); for (const key of ["trees", "bushes", "grass"]) for (const one of wet.fields[key].round(100, 0)) assert.ok(one.y > 0 && one.x > 0);
  for (const key of ["pebbles", "small", "middle", "big"]) for (const one of wet.fields[key].round(100, 0)) assert.ok(one.x > 0);
});
test("he can't stand in a stone he can't step over", () => { const one = createStrewn({ height, bars: DEAD }); one.work(0, 0); const big = one.fields.middle.round(0, 0).filter((it) => it.r > BLOCKS); assert.ok(big.length > 20); for (const it of big) { const to = one.clear(it.x + 0.05, it.z); assert.ok(Math.hypot(to.x - it.x, to.z - it.z) > it.r * 0.8); } });
test("every sky can be drawn: its bodies are up, its suns have a size, and it is the same each time", () => {
  for (const place of ["moon", "mars", "venus", "jupiter", "saturn", "neptune", "pluto", ...STARS.flatMap(({ key }) => worldsRound(key).map((one) => one.key))]) {
    const sky = heavensOf(place, DEAD); assert.deepEqual(heavensOf(place, DEAD), sky); assert.ok(sky.suns.length >= 1 && sky.suns.length <= 2 && sky.bodies.length <= 3, place); for (const one of sky.suns) assert.ok(one.wide > 0.003 && one.wide < 0.12, place); for (const one of sky.bodies) { assert.ok(one.dir[1] > Math.sin(one.wide), `${place} ${one.skin} is up`); assert.ok(Math.abs(Math.hypot(...one.dir) - 1) < 1e-9); } assert.ok(Math.abs(sky.band.pole.reduce((sum, v, n) => sum + v * sky.band.middle[n], 0)) < 1e-9);
  }
});
test("the Earth hangs over the Moon, a giant over its moon, and two suns where there are two", () => { assert.equal(heavensOf("moon", DEAD).bodies[0].skin, "earth"); assert.equal(heavensOf("jupiter", DEAD).bodies[0].skin, "jupiter"); assert.equal(heavensOf("p:alpha-centauri:3", DEAD).suns.length, 2); assert.ok(STARS.flatMap(({ key }) => worldsRound(key)).filter((one) => one.kind === "giant" && ringsOver(one.key)).length > 5); });
test("in a thick wood the far trees fit all round him, however he came there, and the near ones are all drawn", () => {
  const rows = []; let id = 1; for (let x = -940; x < 940; x += 10) for (let z = -940; z < 940; z += 10) if (Math.hypot(x, z) < 940) rows.push({ x, z, r: 4, id: id += 1 });
  assert.ok(rows.length > 20000); const its = evenly(rows, 0, 0, 9000), beyond = its.filter((one) => Math.hypot(one.x, one.z) >= 350), all = rows.filter((one) => Math.hypot(one.x, one.z) >= 350);
  assert.ok(its.length <= 9000 && its.length > 8500, `${its.length}`); assert.equal(its.length - beyond.length, rows.length - all.length);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const share = beyond.filter((one) => one.x * a > 0 && one.z * b > 0).length / beyond.length; assert.ok(Math.abs(share - 0.25) < 0.03, `${share}`); }
  const spread = (list) => list.reduce((sum, one) => sum + (one.r * (one.wide || 1)) ** 2, 0); assert.ok(Math.abs(spread(beyond) / spread(all) - 1) < 0.05, "as thick as before");
  const few = rows.slice(0, 100); assert.equal(evenly(few, 0, 0, 9000), few);
});
test("no two landing places have the same stones and trees, and one of them always its own", () => {
  const of = (seed) => { const one = createStrewn({ height, bars: GREEN, sea: -40, seed }); one.work(0, 0); return new Map(["big", "middle", "trees"].map((key) => [key, new Set(one.fields[key].round(0, 0).map(({ x, z }) => `${x.toFixed(2)} ${z.toFixed(2)}`))])); }, first = of(1234), again = of(1234), other = of(20011);
  for (const [key, all] of first) { assert.ok(all.size > 0, key); assert.deepEqual([...all], [...again.get(key)]); assert.equal([...all].filter((one) => other.get(key).has(one)).length, 0, key); }
});
