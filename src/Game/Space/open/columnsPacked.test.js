/*! Open Historia — packing the columns of a piece © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { packed } from "./columnsPacked.js";
import { makeColumns } from "./columnShapes.js";

const made = (step) => makeColumns({ top: (i, j) => ((i * 7 + j * 3) % 5) * 9, x: 400, y: -300, step, side: 4, has: () => true, level: () => 3, range: 90, put: (u, v, up, out) => { out[0] = u - 400; out[1] = v + 300; out[2] = up; }, spot: { x: 9990, y: 20 } });

test("packed small, every corner still lies where it was, to a few millimetres", () => {
  const it = made(4), small = packed(it, 90), { scale, base } = small, close = (a, b, what) => assert.ok(Math.abs(a - b) <= scale / 32767, `${what}: ${a} and ${b}`);
  assert.ok(scale / 32767 < 0.005); assert.equal(base[2], 90); assert.equal(small.place.length / 4, it.position.length / 3);
  for (let n = 0; n < it.position.length / 3; n += 1) { for (let a = 0; a < 3; a += 1) { close((small.place[n * 4 + a] / 32767) * scale, it.position[n * 3 + a], "place"); assert.equal(small.normal[n * 4 + a], it.normal[n * 3 + a]); } close((small.place[n * 4 + 3] / 32767) * scale, it.low[n * 2], "sinks"); for (let a = 0; a < 2; a += 1) close(base[a] + (small.spot[n * 2 + a] / 32767) * scale, it.spot[n * 2 + a], "grain"); }
});
test("and it is less than two thirds of what it was", () => {
  const bytes = (one) => Object.values(one).reduce((sum, each) => sum + (each.byteLength || 0), 0) - one.index.byteLength; const it = made(4); assert.ok(bytes(packed(it, 90)) < bytes(it) * 0.65); assert.equal(packed(null, 90), null);
});
