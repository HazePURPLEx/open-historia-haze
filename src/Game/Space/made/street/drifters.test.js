/*! Open Historia — tests: those who float along a street © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createDrift, going, GIVES, GOES, STANDS } from "./drifters.js";
import folk from "./ouranthFolk.js";

const run = (drift, from, seconds, him = null, each = () => {}) => { for (let t = from; t < from + seconds; t += 1 / 30) { drift.step(1 / 30, t, him); each(t); } };

test("they stop together, and go on together", () => {
  assert.equal(going(GOES / 2), 1); assert.equal(going(GOES + STANDS / 2), 0);
  const drift = createDrift(folk.rows), goers = drift.list.filter((one) => one.long); run(drift, 0, 15); assert.ok(goers.every((one) => one.pace > 0.3));
  run(drift, 15, GOES + STANDS - 16); assert.ok(goers.every((one) => one.pace < 0.02)); run(drift, GOES + STANDS, 12); assert.ok(goers.every((one) => one.pace > 0.3));
});

test("nobody leaves his line, and no two of them touch in ten minutes", () => {
  const drift = createDrift(folk.rows), wide = (one) => (folk.kinds[one.kind].wide * (one.tall ?? 1)) / 2; let least = 9;
  run(drift, 0, 600, null, () => { for (const a of drift.list) { if (a.long) assert.ok(Math.min(a.from[1], a.to[1]) - 0.01 <= a.z && a.z <= Math.max(a.from[1], a.to[1]) + 0.01); for (const b of drift.list) if (b.n > a.n) least = Math.min(least, Math.hypot(a.x - b.x, a.z - b.z) - wide(a) - wide(b)); } }); assert.ok(least > 0, `${least}`);
});

test("whoever he comes near to turns to him and gives way", () => {
  const drift = createDrift(folk.rows), one = drift.list[0]; run(drift, 0, 5); const him = { x: one.x + 1.2, z: one.z + 0.4 }; run(drift, 5, 8, him);
  assert.ok(Math.hypot(one.x - him.x, one.z - him.z) > GIVES * 0.93); assert.ok(Math.cos(one.turn - Math.atan2(him.x - one.x, him.z - one.z)) > 0.99); assert.ok(one.pace < 0.02);
});
