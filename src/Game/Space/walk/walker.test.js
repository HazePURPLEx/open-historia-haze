import assert from "node:assert/strict";
import test from "node:test";
import { buildCity } from "./city.js";
import { ACROSS, cityOf, DOME, plotMiddle } from "./plan.js";
import { airIn, besideCity, createSolid, WIDE } from "./solid.js";
import { pullAt } from "../../../runtime/space/pull.js";
import { createWalker, HOP, RUN, WALK } from "./walker.js";

const KINDS = ["homes", "works", "homes", "farm", "water", "homes", "homes"], plots = KINDS.map((what, at) => ({ at, what }));
const YOUNG = cityOf({ plots, bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } }), OLD = cityOf({ plots: [...plots, { at: 7, what: "park" }], towers: true, bars: { air: 1, warmth: 1, water: 1, life: 1 } });
const solidOf = (city) => { const made = createSolid(), { parts, trees } = buildCity(city); for (const { shape } of parts) { made.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array }); for (const outline of shape.userData.holds) made.full(outline); } for (const one of trees) if (!one.bush && one.y < 1) made.post(one.x, one.z, one.r * 0.085); return made; };
const inHouse = (city, x, z, by = 0) => city.homes.some((h) => (h.kind === "bloom" || h.kind === "great" ? Math.hypot(h.x - x, h.z - z) < h.w * (h.kind === "great" ? 0.83 : 1) - by : Math.abs(h.x - x) < h.w - by && Math.abs(h.z - z) < h.d - by - (h.kind === "seat" ? 4 : 0))); // (Its wings stand back from its gate.)
const free = (city, solid) => { const mid = plotMiddle(0); for (let r = 1; r < 50; r += 1) for (let a = 0; a < 12; a += 1) { const x = mid.x + Math.cos(a / 2) * r, z = mid.z + Math.sin(a / 2) * r, to = solid.clear(x, z); if (!inHouse(city, x, z, -1) && Math.hypot(to.x - x, to.z - z) < 1e-9) return { x, z }; } throw new Error("nowhere to stand"); };
const wander = (city, solid, seconds, see) => { const air = airIn(city), walker = createWalker({ ...free(city, solid), solid, air }); for (let n = 0; n < seconds * 30; n += 1) { if (n % 40 === 0) walker.look(1.7 + n * 0.013, 0); walker.step(1 / 30, { ahead: true, fast: n % 300 > 150 }); see(walker.me); } return walker.me; };

test("he walks and runs as fast as they say, and stands still when nothing is held", () => {
  const walker = createWalker({ x: 0, z: 0, solid: createSolid() }); for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true }); const from = walker.me.z; for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true }); assert.ok(Math.abs(from - walker.me.z - WALK) < 0.05);
  for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true, fast: true }); const then = walker.me.z; for (let n = 0; n < 60; n += 1) walker.step(1 / 60, { ahead: true, fast: true }); assert.ok(Math.abs(then - walker.me.z - RUN) < 0.05);
  for (let n = 0; n < 120; n += 1) walker.step(1 / 60, {}); const at = walker.me.z; walker.step(1 / 60, {}); assert.equal(walker.me.z, at);
});
test("he never gets into a house, young city or old", () => { for (const city of [YOUNG, OLD]) { const solid = solidOf(city); let far = 0; const start = free(city, solid); wander(city, solid, 400, (me) => { far = Math.max(far, Math.hypot(me.x - start.x, me.z - start.z)); assert.ok(!inHouse(city, me.x, me.z, city === OLD ? 2.8 : 1.2), `in a house at ${me.x}, ${me.z}`); }); assert.ok(far > 15, `only ${far} metres`); } });
test("the great tower lets nobody through from any side, and the way to each of its four gates is free", () => {
  const solid = solidOf(OLD), it = OLD.homes.find((one) => one.kind === "great"); assert.ok(it);
  for (let k = 0; k < 24; k += 1) { const a = (k / 24) * Math.PI * 2, walker = createWalker({ x: it.x + Math.cos(a) * 52, z: it.z + Math.sin(a) * 52, turn: Math.atan2(-Math.cos(a), Math.sin(a)), solid }); let least = 99; for (let n = 0; n < 60 * 20; n += 1) { walker.step(1 / 60, { ahead: true }); least = Math.min(least, Math.hypot(walker.me.x - it.x, walker.me.z - it.z)); } assert.ok(least > 29, `${k}: ${least}`); if (k % 6 === 0) assert.ok(least < 38, `gate ${k}: ${least}`); }
});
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
const jump = (walker, held = {}) => { let top = -Infinity, time = 0; const from = walker.me.y; walker.step(1 / 60, { ...held, jump: true }); while (walker.me.air && time < 60) { walker.step(1 / 60, held); top = Math.max(top, walker.me.y - from); time += 1 / 60; } return { top, time }; };
test("he jumps, and higher where a world pulls less", () => {
  const high = Object.fromEntries(["", "mars", "moon"].map((place) => [place, jump(createWalker({ x: 0, z: 0, solid: createSolid(), gravity: pullAt(place) }))])); assert.ok(Math.abs(high[""].top - HOP) < 0.02, String(high[""].top)); assert.ok(high.mars.top > 1.5 && high.mars.top < 1.7); assert.ok(high.moon.top > 3.5 && high.moon.top < 3.8 && high.moon.time > high.mars.time);
  const walker = createWalker({ x: 0, z: 0, solid: createSolid() }); walker.step(1 / 60, { jump: true }); for (let n = 0; n < 10; n += 1) walker.step(1 / 60, { jump: true }); assert.ok(walker.me.y < 0.7); for (let n = 0; n < 60; n += 1) walker.step(1 / 60); assert.equal(walker.me.y, 0); assert.equal(walker.me.air, false);
});
test("he jumps over what is low, stands on it, and comes off it again; a wall stays a wall", () => {
  const box = (high) => { const solid = createSolid(), q = (...p) => solid.add({ position: p.flat(), stuff: Array(16).fill(0), index: [0, 1, 2, 0, 2, 3] }); q([-3, high, -2], [3, high, -2], [3, high, -4], [-3, high, -4]); for (const [a, b] of [[[-3, -2], [3, -2]], [[3, -2], [3, -4]], [[3, -4], [-3, -4]], [[-3, -4], [-3, -2]]]) q([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], high, b[1]], [a[0], high, a[1]]); return solid; };
  const go = (high, gravity) => { const walker = createWalker({ x: 0, z: 0, solid: box(high), gravity }); for (let n = 0; n < 120; n += 1) walker.step(1 / 60, { ahead: true }); assert.ok(walker.me.z > -2 && walker.me.y === 0, "it stops him while he walks"); jump(walker, { ahead: true }); return walker; };
  const onto = go(0.5, 9.81); assert.ok(Math.abs(onto.me.y - 0.5) < 0.02 && onto.me.z < -2 + 0.15, JSON.stringify(onto.me)); for (let n = 0; n < 240; n += 1) onto.step(1 / 60, { ahead: true }); assert.ok(onto.me.y < 0.01 && onto.me.z < -4.2, "and he walks off its far side");
  const wall = go(3, 9.81); assert.ok(wall.me.y === 0 && wall.me.z > -2); const mars = go(1.25, 3.71); assert.ok(Math.abs(mars.me.y - 1.25) < 0.02, String(mars.me.y));
});
test("jumping about, he never leaves the domes' air, falls into nothing and always lands", () => {
  const solid = solidOf(YOUNG), air = airIn(YOUNG), walker = createWalker({ ...free(YOUNG, solid), solid, air, gravity: 3.71 }); let aloft = 0;
  for (let n = 0; n < 300 * 30; n += 1) { if (n % 40 === 0) walker.look(1.7 + n * 0.013, 0); walker.step(1 / 30, { ahead: true, fast: n % 300 < 150, jump: n % 90 < 3 }); const { me } = walker, to = air(me.x, me.z); assert.ok(Math.hypot(to.x - me.x, to.z - me.z) < 0.05); assert.ok(me.y >= 0 && me.y < 9, String(me.y)); aloft = me.air ? aloft + 1 : 0; assert.ok(aloft < 30 * 9); }
});
test("a second press carries him higher on every world, once for each jump, and only where he has a pack", () => {
  const fly = (gravity, boost) => { const walker = createWalker({ x: 0, z: 0, solid: createSolid(), gravity, boost }); let top = 0, burns = 0, was = 0; walker.step(1 / 60, { jump: true }); for (let n = 0; n < 60 * 90 && walker.me.air; n += 1) { walker.step(1 / 60, { jump: n % 20 === 10 }); top = Math.max(top, walker.me.y); if (walker.me.burn > was) burns += 1; was = walker.me.burn; } return { top, burns, air: walker.me.air }; };
  for (const pull of [1.62, 3.71, 9.81, 22]) { const plain = fly(pull, 0), more = fly(pull, 4); assert.equal(plain.burns, 0); assert.equal(more.burns, 1); assert.ok(more.top > plain.top + 2.5, `${pull}: ${plain.top} and ${more.top}`); assert.ok(!more.air); }
  const held = createWalker({ x: 0, z: 0, solid: createSolid(), boost: 4 }); let burns = 0; for (let n = 0; n < 20; n += 1) { held.step(1 / 60, { jump: true }); if (held.me.burn) burns += 1; } assert.equal(burns, 0, "holding the key is one press");
});
test("he is put back where he stood, looking the same way, but never into a wall, into water or beyond the edge", () => {
  const solid = solidOf(YOUNG), air = airIn(YOUNG), start = free(YOUNG, solid), one = createWalker({ ...start, solid, air }); for (let n = 0; n < 60; n += 1) one.step(1 / 30, { ahead: true }); one.look(0.4, 0.2); const at = one.where();
  const two = createWalker({ ...start, solid, air }); assert.equal(two.stands(at), true); assert.deepEqual(two.where(), at); assert.equal(two.stands(null), false); assert.equal(two.stands({ x: 1 }), false); assert.deepEqual(two.where(), at);
  const shore = createWalker({ x: 0, z: 0, solid: createSolid(), ground: (x) => -x, sea: 0, edge: 50 }); assert.equal(shore.stands({ x: 5, y: -5, z: 0, turn: 0, up: 0 }), false); assert.equal(shore.stands({ x: -60, y: 60, z: 0, turn: 0, up: 0 }), false); assert.equal(shore.stands({ x: -5, y: 5, z: 0, turn: 1, up: 0 }), true);
});
