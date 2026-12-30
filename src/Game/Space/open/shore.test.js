/*! Open Historia — the shore of a coarse piece of ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict"; import test from "node:test";
import { levelAt, makePiece, shoreAt, SIDE } from "./tiles.js";

const RADIUS = 6e6, hilly = { radius: RADIUS, at: (x, y) => ({ high: Math.sin(x * 4000) * 40 + Math.sin(y * 3000) * 30, water: 0, level: 0, hue: [0.1, 0.2, 0.1], patch: [0, 0], wall: 0, free: 0 }) };

test("a point of the water knows how near it is to the shore", () => {
  const at = (over) => { const out = [0, 0, 0]; shoreAt(over, over.map(() => 0), 4, 3, 100, out, 0); return out; };
  assert.deepEqual(at([9, 9, 9, 9, 5, 9, 9, 9, 9]), [1, 0, 9], "only water round it");
  assert.deepEqual(at([-9, -9, -9, -9, -5, -9, -9, -9, -9]), [-1, 0, 0], "only land round it");
  const [even, rises, deep] = at([-6, 0, 6, -6, 0, 6, -6, 0, 6]); assert.ok(Math.abs(even) < 1e-9 && rises === 6 && deep === 6, "the shore itself runs through it");
  assert.ok(at([-6, 2, 6, -6, 2, 6, -6, 2, 6])[0] > 0 && at([-6, -2, 6, -6, -2, 6, -6, -2, 6])[0] < 0); assert.equal(at([-300, 1, 1, -300, 1, 1, -300, 1, 1])[1], 60, "a high cliff counts as 60 metres");
  assert.ok(at([9, 9, 9, 9, -11, 9, 9, 9, 9])[0] <= -0.8 && at([9, 9, 9, 9, -1, 9, 9, 9, 9])[0] > 0, "a rock in the sea stays, a low bank may go under");
});

test("two pieces side by side have the same shore along the edge they share", () => {
  const a = makePiece(hilly, "0/12/2100/2050").water.shore, b = makePiece(hilly, "0/12/2101/2050").water.shore, row = SIDE + 1; let wets = 0;
  for (let j = 0; j < row; j += 1) for (let k = 0; k < 4; k += 1) { const p = a[(j * row + SIDE) * 4 + k], q = b[j * row * 4 + k]; assert.ok(Math.abs(p - q) < 1e-3, `${p} ${q}`); if (!k && Math.abs(p) < 1) wets += 1; } assert.ok(wets > 0, "and there is a shore on it");
});
test("the water's sheet goes on level under a cliff that rises straight out of it, and lies deep down where no water is near", () => {
  const wide = 5, high = new Float64Array(25).fill(-36), water = new Float64Array(25).fill(0); for (const n of [2, 7, 12, 17, 22, 3, 8, 13, 18, 23]) { high[n] = 800; water[n] = n % 5 === 2 ? 0 : -1e9; }
  assert.equal(levelAt(water, high, 11, wide), 0); assert.equal(levelAt(water, high, 12, wide), 0); assert.equal(levelAt(water, high, 13, wide), 0);
  assert.equal(levelAt(new Float64Array(25).fill(-1e9), high, 12, wide), 740);
});
