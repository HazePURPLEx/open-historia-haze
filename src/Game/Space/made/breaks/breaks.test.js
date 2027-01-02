/*! Open Historia — the Fate Engine: tests for what breaks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { allShapes } from "../shapeAsked.js";
import say from "../worlds/liss-city.js";
import { breakNumbers, netOfPiece, piecesOf, standsAs } from "./breakAsked.js";
import { createDents } from "./dents.js";
import { KINDS, kindOf, manyOf } from "./kinds.js";
import { createTumble } from "./tumble.js";

// A plain block, each side with its own corners.
const block = (wide, tall) => {
  const position = [], normal = [], index = []; for (let axis = 0; axis < 3; axis += 1) for (const s of [-1, 1]) { const u = (axis + 1) % 3, v = (axis + 2) % 3, at = position.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[axis] = s; p[u] = a; p[v] = b; n[axis] = s; position.push(p[0] * wide, p[1] * tall + tall, p[2] * wide); normal.push(...n); } index.push(...(s > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => at + k)); }
  const many = position.length / 3; return { position: Float32Array.from(position), normal: Float32Array.from(normal), dye: new Float32Array(many * 3).fill(0.5), on: new Float32Array(many * 2), stuff: new Float32Array(many * 4), skin: new Float32Array(many), index: Uint32Array.from(index) };
};
const cut = (more = {}) => breakNumbers({}, { net: block(1, 1), many: 20, seed: 0.3, ...more }).rows;

test("cut up, all of it is still there, and every piece touches another", () => {
  const rows = cut(), all = piecesOf(rows), much = all.reduce((sum, one) => sum + one.much, 0);
  assert.ok(all.length >= 12); assert.ok(Math.abs(much - 8) < 0.2, `${much} of 8`); for (const one of all) { assert.ok(one.touches.length > 0); assert.ok(one.much > 0); } for (const list of [rows.position, rows.normal, rows.rim]) assert.ok(list.every(Number.isFinite));
});
test("the same blow gives the same pieces, and another blow others", () => { assert.deepEqual(cut().position, cut().position); assert.notDeepEqual(cut().position, cut({ seed: 0.7 }).position); });
test("a piece breaks again", () => { const rows = cut(), big = piecesOf(rows).sort((a, b) => b.much - a.much)[0], again = piecesOf(breakNumbers({}, { net: netOfPiece(rows, big), many: 6, seed: 0.2 }).rows); assert.ok(again.length > 2); assert.ok(Math.abs(again.reduce((sum, one) => sum + one.much, 0) - big.much) < big.much * 0.08); });
test("everything that is said to break stands in the kit and can be cut", () => {
  const shapes = allShapes(say); for (const name of Object.keys(shapes)) { const own = kindOf(name); if (!own) continue; assert.ok(manyOf(own, 10) >= 1, name); }
  for (const name of ["crate", "barrel", "palm0"]) { const own = kindOf(name); assert.ok(own, name); const all = piecesOf(breakNumbers(shapes, { name, wide: 1, tall: 1, many: manyOf(own, 1), seed: 0.4, shell: own.shell || 0, grain: own.grain, skin: own.skin }).rows); assert.ok(all.length > 3, name); }
  assert.equal(kindOf("pillar"), null); assert.ok(KINDS);
});
test("pieces fall, lie on the ground and come to rest", () => {
  const all = piecesOf(cut()), tumble = createTumble({ ground: () => 0 }), bodies = all.map((one) => tumble.add({ ...one, mid: [one.mid[0], one.mid[1] + 2, one.mid[2]] })); for (let n = 0; n < 60 * 14; n += 1) tumble.step(1 / 60);
  assert.ok(tumble.awake.size <= 2, `${tumble.awake.size} still move`); for (const b of bodies) { assert.ok(b.at.every(Number.isFinite)); assert.ok(b.at[1] > -0.15 && b.at[1] < 4, `${b.at[1]}`); }
});
test("a crater is deep in its middle, has a rim, and ends", () => { const dents = createDents(); dents.add({ x: 10, z: 10, wide: 2, deep: 0.6 }); assert.ok(dents.off(10, 10) < -0.4); let high = 0; for (let d = 1.5; d < 4; d += 0.1) high = Math.max(high, dents.off(10 + d, 10)); assert.ok(high > 0.02); assert.equal(dents.off(20, 10), 0); });
test("a shape that a world brought itself is cut as one of the kit is", () => { const shapes = allShapes(say), how = { many: 9, seed: 0.3, shell: 0.035, skin: true }; assert.deepEqual(breakNumbers({}, { net: standsAs(shapes.crate[0](1), 1, 2), ...how }).rows.position, breakNumbers(shapes, { name: "crate", wide: 1, tall: 2, ...how }).rows.position); });
