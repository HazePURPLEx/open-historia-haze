/*! Open Historia — tests of going out of a dome and in again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCity } from "./city.js";
import { createLocks, DOOR } from "./locks.js";
import { cityOf, plotMiddle } from "./plan.js";
import { createSolid } from "./solid.js";
import { createWalker } from "./walker.js";

const CITY = cityOf({ plots: [[0, "homes"], [1, "works"], [2, "homes"], [3, "farm"], [4, "power"], [5, "homes"], [6, "port"]].map(([at, what]) => ({ at, what })), bars: { air: 0.03, warmth: 0.32, water: 0.07, life: 0 } });
const solid = createSolid(); for (const { shape } of buildCity(CITY).parts) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array });
const spotOf = (one, l, w = 0) => ({ x: one.x + Math.cos(one.turn) * l - Math.sin(one.turn) * w, z: one.z + Math.sin(one.turn) * l + Math.cos(one.turn) * w });
/** He goes straight for a place, and stops there; `see` looks at every step. */
const goTo = (walker, locks, to, seconds, see = () => {}) => { for (let n = 0; n < seconds * 30; n += 1) { const { me } = walker, dx = to.x - me.x, dz = to.z - me.z, far = Math.hypot(dx, dz); me.turn = Math.atan2(dx, -dz); locks.step(1 / 30, me); walker.step(1 / 30, { ahead: far > 0.12 }); see(me); } return Math.hypot(to.x - walker.me.x, to.z - walker.me.z); };
const stands = (at) => { const locks = createLocks(CITY, at); return { locks, walker: createWalker({ ...at, solid, air: locks.air }) }; };

test("he can go out of every lock and in again, and never are both its doors open", () => {
  assert.ok(CITY.locks.length > 2); for (const lock of CITY.locks) {
    const { locks, walker } = stands(spotOf(lock, -5)), own = locks.locks.find((one) => one.at === lock.at && one.to === lock.to), see = () => assert.ok(own.open[0] === 0 || own.open[1] === 0); assert.equal(locks.now, "in"); assert.equal(locks.suit, 0);
    assert.ok(goTo(walker, locks, spotOf(lock, 5), 12, see) < 0.4, `out of ${lock.at} to ${lock.to}`); assert.equal(locks.now, "out"); assert.equal(locks.suit, 1); assert.ok(goTo(walker, locks, spotOf(lock, -5), 12, see) < 0.4, `into ${lock.at}`); assert.equal(locks.now, "in"); assert.equal(locks.suit, 0);
  }
});
test("he is never without a suit where there is no air", () => { const lock = CITY.locks[0], { locks, walker } = stands(spotOf(lock, -5)), own = locks.locks[0], see = () => { if (locks.now === "out" || own.open[1] > 0) assert.equal(locks.suit, 1); }; goTo(walker, locks, spotOf(lock, 5), 12, see); });
test("he can turn round in the lock", () => { const lock = CITY.locks[0], { locks, walker } = stands(spotOf(lock, -5)); goTo(walker, locks, spotOf(lock, 1.5), 9); assert.equal(locks.now, "lock"); assert.ok(goTo(walker, locks, spotOf(lock, -5), 12) < 0.4); assert.equal(locks.now, "in"); assert.equal(locks.suit, 0); });
test("the doors shut when nobody is there", () => { const lock = CITY.locks[0], { locks } = stands(spotOf(lock, -5)), far = plotMiddle(lock.at); for (let n = 0; n < 60; n += 1) locks.step(1 / 30, spotOf(lock, -5)); assert.equal(locks.locks[0].open[0], 1); for (let n = 0; n < 60; n += 1) locks.step(1 / 30, far); assert.deepEqual(locks.locks[0].open, [0, 0]); });
test("from outside he gets through no dome, wherever he pushes against one", () => {
  const dome = CITY.domes[0]; for (let k = 0; k < 24; k += 1) { const a = (k / 24) * Math.PI * 2 + 0.05, at = { x: dome.x + Math.cos(a) * 59, z: dome.z + Math.sin(a) * 59 }; if (CITY.locks.some((one) => Math.hypot(one.x - at.x, one.z - at.z) < 5) || CITY.domes.some((one) => Math.hypot(one.x - at.x, one.z - at.z) < 57) || CITY.ways.some((one) => Math.hypot(one.x - at.x, one.z - at.z) < 8)) continue;
    const { locks, walker } = stands({ x: at.x, z: at.z }); assert.equal(locks.now, "out"); goTo(walker, locks, dome, 6); assert.ok(Math.hypot(walker.me.x - dome.x, walker.me.z - dome.z) > 56.4); assert.equal(locks.now, "out"); }
});
test("where no domes stand there are no locks", () => assert.equal(createLocks({ domes: [], ways: [], locks: [] }, { x: 0, z: 0 }), null));
test("before the first dome stands on a world without air, he has his suit on wherever he goes", () => {
  const bare = cityOf({ plots: [{ at: 6, what: "port" }], bars: CITY.bars }), locks = createLocks(bare, { x: 0, z: 0 }); assert.equal(bare.domes.length, 0); assert.equal(locks.suit, 1); assert.equal(locks.now, "out"); assert.deepEqual(locks.air(3, 4), { x: 3, z: 4 }); assert.equal(locks.step(0.1, { x: 3, z: 4 }), false);
  assert.equal(createLocks(cityOf({ plots: [{ at: 0, what: "homes" }], bars: { air: 1, warmth: 1, water: 1, life: 1 } }), { x: 0, z: 0 }), null);
});
test("the doors stand within the passage they shut", () => assert.ok(DOOR < 3.2));
