/*! Open Historia — made worlds: plainer orders of a street's points © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { plainer } from "./plainer.js";

// A floor of 12 by 12 metres, a point every 5 centimetres.
const SIDE = 200, floor = (kind) => { const at = [], way = [], stuff = [], index = []; for (let i = 0; i <= SIDE; i += 1) for (let k = 0; k <= SIDE; k += 1) { at.push(Math.round((i / SIDE) * 65535), 0, Math.round((k / SIDE) * 65535)); way.push(0, 127, 0, 0); stuff.push(0, kind); if (i < SIDE && k < SIDE) { const a = i * (SIDE + 1) + k, b = a + SIDE + 1; index.push(a, b, a + 1, b, b + 1, a + 1); } } return plainer({ at: Uint16Array.from(at), way: Int8Array.from(way), stuff: Uint8Array.from(stuff), index: Uint16Array.from(index), size: [12, 1e-6, 12], low: [-6, 2, -6], wide: 9 }); };

test("the finest order is the whole shape, block by block, and every plainer one is smaller", () => {
  const { index, blocks } = floor(0); assert.ok(blocks.length >= 4); assert.equal(blocks.reduce((sum, { steps }) => sum + steps[0][1], 0), SIDE * SIDE * 6); let least = Infinity; const many = blocks[0].steps.length; assert.ok(many >= 3);
  for (let n = 0; n < many; n += 1) { const all = blocks.reduce((sum, { steps }) => sum + steps[n][1], 0); assert.ok(all < least); least = all; assert.ok(blocks.every(({ steps }) => steps[n][2] === blocks[0].steps[n][2])); }
  for (const { steps } of blocks) for (const [from, count] of steps) for (let i = from; i < from + count; i += 3) assert.equal(new Set(index.subarray(i, i + 3)).size, 3);
});
test("a block says where it is", () => { const { blocks } = floor(0); for (const { x, y, z, r, top } of blocks) { assert.ok(Math.abs(x) < 6 && Math.abs(z) < 6 && Math.abs(y - 2) < 0.01 && r > 1 && r < 6); assert.ok(top > 2 && top < 2.2); } });
test("leaves keep more of their points than stone does", () => { const of = (kind) => { const { blocks } = floor(kind); return blocks.reduce((sum, { steps }) => { const one = steps.find(([, , cube]) => cube >= 0.16); return sum + (one ? one[1] : steps[0][1]); }, 0); }; assert.ok(of(3) > of(0) * 2); });
