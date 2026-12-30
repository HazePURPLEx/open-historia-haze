/*! Open Historia — the rocks with ore round where he landed © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { oresAt } from "../../../../runtime/space/age/ores.js";
import { DIG, rocksRound } from "./dig.js";

const round = (more = {}) => rocksRound({ place: "mars", at: { x: 100, z: -40, turn: 0 }, free: () => true, ground: (x) => x * 0.01, dice: sameDice(9), ...more });
test("five rocks lie round him, the same each time, with what that world has", () => {
  const rocks = round(), kinds = oresAt("mars").map(([good]) => good); assert.equal(rocks.length, DIG.many); assert.deepEqual(rocks.map(({ good, x, z, left }) => [good, x, z, left]), round().map(({ good, x, z, left }) => [good, x, z, left])); assert.ok(rocks.every((one) => kinds.includes(one.good) && one.left >= 2));
  const off = rocks.map((one) => Math.hypot(one.x - 100, one.z + 40)); assert.ok(off[0] < 30); assert.ok(off.every((far) => far >= DIG.first && far < 260)); for (const [n, a] of rocks.entries()) for (const b of rocks.slice(n + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) >= 14);
});
test("none lies where there is no room, and nothing goes wrong where there is none at all", () => { assert.ok(round({ free: (x) => x > 120 }).every((one) => one.x > 120)); assert.deepEqual(round({ free: () => false }), []); });
