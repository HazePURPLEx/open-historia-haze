/*! Open Historia — tests: people with steps in a street that was lit beforehand © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { HURN_FOLK } from "./hurnFolk.js";
import { createWalks, ROOM } from "./walkers.js";

const run = (walks, seconds, him = null, seen = () => {}) => { for (let n = 0; n < seconds * 20; n += 1) { walks.step(0.05, typeof him === "function" ? him() : him); seen(); } };

test("whoever walks goes to the end of the way, rests, and comes back", () => {
  const walks = createWalks([{ does: "walk", way: [[0, 0], [0, -10]], rest: 1 }]), [one] = walks.list; let most = 0;
  run(walks, 14, null, () => { most = Math.min(most, one.z); }); assert.ok(most < -9.9); run(walks, 8); assert.ok(one.z > -6);
});
test("a walker stops for him and looks at him, and goes on when he has gone", () => {
  const walks = createWalks([{ does: "walk", way: [[0, 0], [0, -10]] }]), [one] = walks.list, him = { x: 0, z: -4 };
  run(walks, 12, him); assert.ok(one.z > -4 + ROOM && one.z < -2); assert.equal(one.pace, 0); assert.ok(one.seen > 0.9); run(walks, 6); assert.ok(one.z < -6);
});
test("nobody can be walked through", () => {
  const walks = createWalks([{ does: "stand", at: [1, 1] }]), free = walks.clear(1.1, 1); assert.ok(Math.hypot(free.x - 1, free.z - 1) >= ROOM); assert.deepEqual(walks.clear(4, 4), { x: 4, z: 4 });
});
test("in the Hurn's street nobody walks into anybody in ten minutes, and everybody who walks gets on", () => {
  const walks = createWalks(HURN_FOLK), far = new Map(walks.list.map((one) => [one.n, 0])); let least = 9;
  run(walks, 600, null, () => { for (const one of walks.list) { far.set(one.n, far.get(one.n) + one.pace * 0.05); for (const two of walks.list) if (two.n > one.n) least = Math.min(least, Math.hypot(one.x - two.x, one.z - two.z)); } });
  assert.ok(least > 0.7, `as near as ${least.toFixed(2)} m`); for (const one of walks.list) if (one.long) assert.ok(far.get(one.n) > 150, `${one.n}: ${far.get(one.n).toFixed(0)} m`);
});
