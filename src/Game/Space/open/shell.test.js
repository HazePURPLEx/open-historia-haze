/*! Open Historia — tests for the shell round a star that nobody finished © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { createHeights } from "./height.js";
import { hubAt, hubOn, sameOne } from "./shell.js";
import { cutsOf, longOf, makePiece, SIDE, spotOn } from "./tiles.js";
import { curve, FOOT, KINDS, ribsRound } from "../walk/masts.js";

const radius = 5.6e6, map = (fill) => ({ w: 8, h: 4, data: Uint8Array.from({ length: 128 }, (_, n) => fill[n % 4]) }), maps = { heights: map([140, 60, 0, 255]), rivers: map([0, 0, 0, 255]), base: map([90, 90, 90, 255]) };
const heights = createHeights({ maps, look: { bars: { air: 0, warmth: 0.4, water: 0, life: 0 }, sea: -9000, shell: { deep: 70 } }, radius, airless: true });
const at = (along, across, fine = 1.3, face = 0) => { const p = [0, 0, 0]; spotOn(face, along, across, radius, p); const it = heights.at(...p, fine, false); return { high: it.high, water: it.water, built: it.patch[0] }; };

test("a ship can stand on the plates and on the inner deck: both are level, and dry", () => {
  let high = 0, low = 0, many = 0;
  for (let i = 0; i < 40; i += 1) for (let j = 0; j < 40; j += 1) {
    const x = i * 137 - 2600, z = j * 149 - 2900, here = at(x, z), near = [[11, 0], [-11, 0], [0, 11], [0, -11]].map(([a, b]) => at(x + a, z + b).high); many += 1;
    assert.ok(here.high >= -70.01 && here.high <= 8.01, `${here.high}`); assert.ok(here.water < here.high - 1000); if (near.every((one) => Math.abs(one - here.high) < 0.01)) { if (Math.abs(here.high) < 0.01) high += 1; else if (here.high < -69.9) low += 1; }
  }
  assert.ok((high + low) / many > 0.3, `${high} ${low} of ${many}`);
});
test("nowhere is it so steep that the ground tears", () => { let most = 0, last = at(-3000, 40).high; for (let x = -2999; x < 3000; x += 1) { const now = at(x, 40).high; most = Math.max(most, Math.abs(now - last)); last = now; } assert.ok(most < 3.2, `${most}`); });
test("the net meets itself where the ground's grain begins anew", () => { for (const [i, j] of [[0, 0], [23, 27], [5, 13]]) for (const k of [1, 2]) { const n = 28 / k, m = 24 / k; assert.deepEqual(sameOne(i, j, k), sameOne(i + m, j, k)); assert.deepEqual(sameOne(i, j, k), sameOne(i - n / 2, j + n, k)); } });
test("a hub is found again from the place it lies at", () => { for (const [i, j] of [[0, 0], [7, -12], [-300, 41], [55, 200]]) { const p = [0, 0, 0]; spotOn(2, ...hubOn(i, j), radius, p); assert.deepEqual(hubAt(...p, radius), [2, i, j]); } });
test("the ribs stand on hubs, wherever he looks from, and those that meet stand across from one another", () => {
  const p = [0, 0, 0], q = [0, 0, 0]; let from = null; for (let n = 0; n < 60 && !from; n += 1) { spotOn(0, n * 60000 - 1.8e6, n * 41000 - 1.2e6, radius, p); if (heights.built(...p) < -0.1) from = [...p]; } assert.ok(from, "there is a part nobody finished");
  const first = ribsRound(from, radius, heights.built, 6000), [face, i, j] = hubAt(...from, radius); assert.ok(first.length > 20, `${first.length}`); spotOn(face, ...hubOn(i + 2, j + 1), radius, q); const second = ribsRound(q, radius, heights.built, 6000), key = (one) => one.at.map((v) => v.toFixed(8)).join(), kinds = new Map(second.map((one) => [key(one), one.kind])); let same = 0;
  for (const one of first) { const own = hubAt(...one.at, radius); assert.equal(own[2] % 2 === 0, true); assert.ok(heights.at(...one.at, 1.3, false).high > 7.99); if (kinds.has(key(one))) { same += 1; assert.equal(kinds.get(key(one)), one.kind); } } assert.ok(same > first.length / 2);
});
test("a whole rib ends straight over the middle between two rows, and its foot is wider than what stands in it", () => { const [out, up] = curve(KINDS[0], 700); assert.ok(Math.abs(out - 700) < 1e-6 && Math.abs(up - 700) < 1e-6); assert.ok(FOOT > 19); });
// How high a piece's net of points lies at a point of the face, along the straight line between two of its points.
const between = (rows, x) => { for (let n = 1; n < rows.length; n += 1) if (x <= rows[n][0] + 1e-6 && x >= rows[n - 1][0] - 1e-6) { const [a, h] = rows[n - 1], [b, k] = rows[n]; return b - a < 1e-6 ? h : h + ((k - h) * (x - a)) / (b - a); } return null; };
const heightIn = (piece, n) => Math.hypot(...piece.middle.map((v, a) => v + piece.position[n * 3 + a])) - radius, row = SIDE + 1;
test("the ground's points lie on the edges of girders and pits: between two of them it is as the ground is, and a coarser piece meets a finer one", () => {
  const cuts = cutsOf(radius), long = longOf(cuts - 1, radius), half = 2 ** (cuts - 2); let far = 0, many = 0, seam = 0, moved = 0;
  for (const [i, j] of [[3, 5], [11, 2], [20, 31], [44, 17]]) {
    const coarse = makePiece(heights, `0/${cuts - 1}/${half + i}/${half + j}`), fine = [0, 1].map((n) => makePiece(heights, `0/${cuts}/${(half + i) * 2 + n}/${(half + j) * 2 - 1}`)), x0 = i * long, z0 = j * long, step = long / SIDE;
    // (In the middle between two points beside each other, all over the piece.)
    const [x1, z1] = [coarse.spot[0], coarse.spot[1]]; for (let n = 0; n < SIDE; n += 1) for (let m = 0; m < SIDE; m += 1) { const a = n * row + m, b = a + 1, put = (k) => [x0 + coarse.spot[k * 2] - x1, z0 + coarse.spot[k * 2 + 1] - z1], [p, q] = [put(a), put(b)]; if (Math.abs(p[0] - x0 - m * step) > 0.01) moved += 1; many += 1; if (Math.abs((heightIn(coarse, a) + heightIn(coarse, b)) / 2 - at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, step).high) > 0.6) far += 1; }
    // (Where the two finer ones lie beside it, once they have sunk to what it is: `low`.)
    const line = (piece, from, sink) => Array.from({ length: row }, (_, n) => [piece.spot[(from + n) * 2], heightIn(piece, from + n) - (sink ? piece.low[(from + n) * 2] : 0)]); const its = line(coarse, 0, false); for (const piece of fine) for (const [x, high] of line(piece, SIDE * row, true)) { const own = between(its, x); if (own !== null) seam = Math.max(seam, Math.abs(own - high)); }
  }
  assert.ok(moved > 20, `${moved}`); assert.ok(far / many < 0.02, `${far} of ${many}`); assert.ok(seam < 2.5, `${seam}`);
});
