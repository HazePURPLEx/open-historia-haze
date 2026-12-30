/*! Open Historia — tests of the towers of salt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Quaternion } from "three";
import { createBrine } from "../open/brine.js";
import { ripple } from "../open/height.js";
import { createTowers } from "./saltTowers.js";

const R = 7698658, made = createBrine({ ripple, radius: R }), heights = { radius: R, sea: 0, level: () => 0, at: () => ({ free: 1, patch: [0, 0], water: 0 }), towers: (n, x, y, z, far) => made.round(n, x * R, y * R, z * R, far) }, towers = createTowers({}, heights); towers.from({ site: { turn: new Quaternion(), radius: R } }); towers.near(0, 0);

test("they stay light enough for an ordinary computer, wherever he stands", () => {
  let most = 0; for (let k = 0; k < 9; k += 1) { towers.near(k * 3100, k * -1700); let all = 0; for (const mesh of towers.group.children) all += mesh.count * (mesh.geometry.index.count / 3); most = Math.max(most, all); } assert.ok(most > 2000 && most < 800000, `${most}`); towers.near(0, 0);
});
test("nobody walks through one, and a ship sees how high it is", () => {
  const one = towers.rows[0][0] || towers.rows[1][0]; assert.ok(one); const out = towers.clear(one.x + 0.5, one.z, 0.4); assert.ok(Math.hypot(out.x - one.x, out.z - one.z) >= one.wide); assert.ok(towers.stands(one.x, one.z) >= one.high); assert.deepEqual(towers.clear(one.x + 1e6, one.z, 1), { x: one.x + 1e6, z: one.z });
});
