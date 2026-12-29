/*! Open Historia — checks on the superweapons seen from a ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../runtime/space/shipSizes.js";
import { createArms } from "./arms.js";
import { armsAt } from "../weapons/onMap.js";

const begin = { at: [0, 0, 614], ahead: [0, 1, 0] }, one = (kind, more = {}) => ({ id: kind, kind, name: kind, aimed: false, works: false, ...more });
test("each that hangs over a world is as long as it is said to be, and towers over the largest ship of a fleet", () => {
  for (const kind of ["sunderer", "rookery", "legion", "comets", "stone", "flare", "dark", "thief", "seed"]) {
    const arms = createArms([one(kind)], { r: 532, begin }), [it] = arms.all;
    assert.ok(Math.abs(it.size * it.long * METRES - SHIP_METRES[kind]) < 1, kind); assert.ok(SHIP_METRES[kind] > SHIP_METRES.flagship * 7, kind); arms.dispose();
  }
});
test("none of them reaches into the ground, whatever the size of the world", () => {
  for (const r of [130, 272, 532, 1000]) { const arms = createArms([one("sunderer"), one("rookery"), one("thief")], { r, begin: { at: [0, 0, r + 60], ahead: [0, 1, 0] } }); for (const it of arms.all) assert.ok(it.middle.length() - it.low * it.size > r, `${it.kind} over ${r}`); arms.dispose(); }
});
test("a ship that flies into one is put outside it and goes no further in", () => {
  const arms = createArms([one("sunderer")], { r: 532, begin }), [it] = arms.all, at = it.middle.clone().add(new THREE.Vector3(3, 2, 1)), way = it.middle.clone().sub(at).setLength(30); arms.stop(at, way);
  assert.ok(at.distanceTo(it.middle) > it.size * 0.2); { const off = at.clone().sub(it.middle); off.addScaledVector(it.out, -off.dot(it.out)); assert.ok(way.dot(off) > -1e-3); } const far = new THREE.Vector3(0, 0, -614), was = far.clone(); arms.stop(far, way); assert.deepEqual(far, was); arms.dispose();
});
test("no asteroid floats in the dish of the Listening Dark, or before it", () => {
  const arms = createArms([one("dark")], { r: 532, begin }), [it] = arms.all, spot = (x, y, z) => new THREE.Vector3(x, y, z).multiplyScalar(it.size).applyQuaternion(it.facing).add(it.at), back = it.facing.clone().invert();
  for (const at of [[0, 0, 0], [0.3, -0.2, 0.3], [0.9, 0, 0.1], [0, 0, 0.78], [-0.5, 0.6, -0.2], [0.2, 0.1, 2.4]]) { const rock = { at: spot(...at), way: spot(0, 0, 0).sub(spot(...at)), r: 12 }; arms.clear(rock); const own = rock.at.clone().sub(it.at).applyQuaternion(back).divideScalar(it.size), way = rock.way.clone().applyQuaternion(back); assert.ok(Math.hypot(own.x, own.y) > 1.2, `${at}`); assert.ok(own.x * way.x + own.y * way.y > -1e-6, `${at}`); }
  for (const at of [[3, 0, 0], [0, 0, -2], [0, 0, 4]]) { const far = { at: spot(...at), way: new THREE.Vector3(1, 0, 0), r: 12 }, was = far.at.clone(); arms.clear(far); assert.deepEqual(far.at, was); } arms.dispose();
});
test("those at a world are the ones that stand there, and none on its way or unfinished", () => {
  const day = "2070-01-01", row = (id, more) => ({ id, kind: "sunderer", name: id, at: "sun", since: day, price: 0, months: 0, on: day, ...more });
  const world = { hisSpace: { on: day, age: { on: day, weapons: [row("a", { by: "mars" }), row("b", {}), row("c", { by: "orbit" }), row("d", { by: "mars", on: "" })] } } };
  assert.deepEqual(armsAt(world, "mars", day).map(({ id }) => id), ["a"]); assert.deepEqual(armsAt(world, "earth", day).map(({ id }) => id), ["c"]);
});
