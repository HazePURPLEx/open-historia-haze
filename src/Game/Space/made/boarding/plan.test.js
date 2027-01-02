/*! Open Historia — tests: the deck one fights through © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { CHAIR, COVERS, DOORS, ENTRY, free, glimpsed, KEEPS, open, POSTS, roomAt, ROOMS, roomsSeen, THINGS, halfOf, way } from "./plan.js";

test("every post, entry and keep can be stood in, and one walks from the airlock to each of them", () => {
  for (const [x, z, room] of POSTS) { assert.ok(free(x, z), `${x}, ${z}`); assert.equal(roomAt(x, z), room); assert.ok(way(0, 34.6, x, z), `no way to ${x}, ${z}`); }
  for (const [x, z] of [...ENTRY, ...KEEPS]) { assert.ok(free(x, z), `${x}, ${z}`); assert.ok(way(x, z, CHAIR.x, CHAIR.z + 1.2)); }
});
test("a way never goes through what is solid, and through every door one can go", () => {
  let [x, z] = [0, 34.6]; for (const [a, b] of way(x, z, 7, -30)) { const many = Math.ceil(Math.hypot(a - x, b - z) / 0.1); for (let n = 0; n <= many; n += 1) { const px = x + ((a - x) * n) / many, pz = z + ((b - z) * n) / many; assert.ok(roomAt(px, pz)); for (const one of THINGS) { const [w, d] = halfOf(one); assert.ok(!(Math.abs(px - one.x) < w && Math.abs(pz - one.z) < d), `through ${one.kind}`); } } [x, z] = [a, b]; }
  for (const { line, at, mid } of DOORS) for (const s of [-1, 1]) { const [px, pz] = line === "z" ? [mid, at + s] : [at + s, mid]; assert.ok(way(px, pz, ...(line === "z" ? [mid, at - s] : [at - s, mid])).length === 1, `door ${line}${at} ${mid}`); }
});
test("walls hide, doors and low crates don't", () => {
  assert.ok(open(0, 1.6, 34, 0, 1.6, 22)); assert.ok(!open(-6, 1.6, 34, -6, 1.6, 20)); assert.ok(open(0, 1.6, 22.5, 0, 1.6, 18)); assert.ok(!open(0, 0.7, 22.5, 0, 0.7, 18)); assert.ok(!open(0, 2.8, 32, 0, 2.8, 28)); assert.ok(COVERS.length > 120); for (const id of Object.keys(ROOMS)) if (id !== "lock") assert.ok(COVERS.some((one) => one.room === id), id);
});
test("whatever no wall hides is drawn, and most of what walls hide isn't", () => {
  let k = 1; const luck = () => { k = (k * 16807) % 2147483647; return k / 2147483647; }, spot = () => { for (;;) { const x = -12 + 25 * luck(), z = -31.6 + 68 * luck(); if (free(x, z)) return [x, z]; } }; let hidden = 0;
  for (let n = 0; n < 1500; n += 1) { const [x, z] = spot(), [a, b] = spot(), seen = roomsSeen(x, z), turn = Math.atan2(a - x, -(b - z)); if (open(x, 1.66, z, a, 1.66, b)) { assert.ok(seen.has(roomAt(a, b)), `${x}, ${z} sees ${a}, ${b}`); assert.ok(roomsSeen(x, z, turn, 0.3).has(roomAt(a, b)), `${x}, ${z} looks at ${a}, ${b}`); assert.ok(glimpsed(x, z, a, b)); } else if (!glimpsed(x, z, a, b)) hidden += 1; }
  assert.ok(hidden > 500, String(hidden)); assert.deepEqual([...roomsSeen(0, 35, Math.PI, 0.9)], ["lock"]); assert.ok(!roomsSeen(0, -20).has("lock") || open(0, 1.66, -20, 0, 1.66, 33));
});
