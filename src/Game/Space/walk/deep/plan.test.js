/*! Open Historia — test that one can walk everywhere in the city of the Naiun © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { Matrix4 } from "three";
import { createSolid } from "../solid.js";
import { createBed } from "./bed.js";
import { cityParts, groundHome, lampStalk, smallTrees, STALKS } from "./parts.js";
import { at, COURT, groundOf, HOMES, kept, LAMPS, LOOKOUT, RIM, RING, silt, TREES, TURN } from "./plan.js";

test("trees and homes stand clear of each other and of the ways", () => {
  const all = [...TREES.map((one) => ({ ...one, r: 9 })), ...HOMES.map((one) => ({ ...one, r: 6 }))]; for (const [n, a] of all.entries()) { assert.ok(Math.min(Math.abs(a.x), Math.abs(a.z)) > a.r, "off the four ways"); for (const b of all.slice(n + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > a.r + b.r); } assert.ok(LAMPS.length > 80); assert.ok(kept(0, 60) && kept(...at(82, 1)) && !kept(...at(50, 0.8)));
});
test("nothing stands in the way in the court, between the roots, round the ring, down the four ways and to every door", () => {
  const { shapes, lamps } = cityParts(), solid = createSolid(), put = (made, one) => made.shapes.map((shape) => shape.clone().applyMatrix4(new Matrix4().makeRotationY(-one.turn).setPosition(one.x, 0, one.z))), trees = smallTrees(0.42), home = groundHome(0.24), stalk = lampStalk(false);
  for (const shape of [...shapes, ...TREES.flatMap((one) => put(trees[one.kind], one)), ...HOMES.flatMap((one) => put(home, one)), ...STALKS.flatMap((one) => put(stalk, one))]) solid.add({ position: shape.attributes.position.array, stuff: shape.attributes.stuff.array, index: shape.index.array });
  const free = (x, z, r = 0.34) => { const to = solid.clear(x, z, r); return Math.hypot(to.x - x, to.z - z) < 0.02; };
  for (const r of [34, COURT - 4, (RING[0] + RING[1]) / 2]) for (let n = 0; n < 540; n += 1) assert.ok(free(...at(r, (n / 540) * TURN)), `round at ${r}, ${Math.round((n / 540) * 360)} degrees`);
  for (let q = 0; q < 4; q += 1) for (let r = q ? 2 : 13; r < (q === 2 ? LOOKOUT.z + 5 : RIM); r += 0.5) { const [x, z] = at(r, (q / 4) * TURN); assert.ok(free(x, z), `way ${q} at ${r}`); }
  for (const { x, z, turn } of HOMES) for (let l = 7.2; l < 10; l += 0.4) { const [dx, dz] = at(l, turn); assert.ok(free(x + dx, z + dz), "before a door"); }
  assert.ok(!free(...at(LOOKOUT.r - 0.25, Math.PI).map((w, k) => w + (k ? LOOKOUT.z : 0))), "the rail over the trench holds"); assert.ok(lamps.length > 80);
});
test("the silt never lies over the city, and falls away behind the lookout", () => {
  for (let n = 0; n < 360; n += 1) for (const r of [10, 50, 100]) { const [x, z] = at(r, (n / 360) * TURN); assert.ok(silt(x, z) < 0); assert.equal(groundOf(x, z), 0); } assert.ok(silt(0, LOOKOUT.z + 60) < -40); assert.equal(groundOf(0, LOOKOUT.z), 0); assert.ok(createBed().index.count > 1000);
});
