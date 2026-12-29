/*! Open Historia — the hull of a design out of its file, tried © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { foundShape, readFound } from "./found.js";

const file = readFileSync(new URL("../../../../public/space-age/found-ships/kestrel.bin", import.meta.url)), one = readFound(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));

test("a design wears the Kestrel's body in its own two colours, and the bought one stays as it is", () => {
  const before = one.parts.rest.attributes.tone.array.slice(), red = [0.23, 0.02, 0.016], gold = [0.33, 0.185, 0.04], { tone } = foundShape(one, "rest", { paints: { main: red, second: gold } }).attributes, { whose } = one.parts.rest.userData, first = whose.findIndex((v) => (v & 3) === 1), dark = whose.indexOf(0);
  assert.ok(tone.getX(first) > tone.getY(first) * 5); assert.deepEqual([tone.getX(dark), tone.getY(dark)], [before[dark * 3], before[dark * 3 + 1]]);
  assert.deepEqual(one.parts.rest.attributes.tone.array, before);
});
test("without its guns nothing of them is left at the ends of its wings", () => {
  const widest = (how) => { const { index, attributes } = foundShape(one, "rest", how); let far = 0; for (const n of index.array) far = Math.max(far, Math.abs(attributes.position.getX(n))); return far; };
  assert.ok(widest({}) > 1.25); assert.ok(widest({ guns: false }) < 1.2);
  const count = (how) => foundShape(one, "rest", how).index.count; assert.ok(count({ guns: false, drive: false }) < count({ guns: false }));
});
test("the Anvil's gun alone goes onto another hull, smaller and where that one holds it", () => {
  const bin = readFileSync(new URL("../../../../public/space-age/found-ships/anvil.bin", import.meta.url)), anvil = readFound(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength));
  const reach = (how) => { const { index, attributes: { position } } = foundShape(anvil, "rest", how), ends = [9, -9, 0]; for (const n of index.array) { ends[0] = Math.min(ends[0], position.getZ(n)); ends[1] = Math.max(ends[1], position.getZ(n)); ends[2] = Math.max(ends[2], Math.abs(position.getX(n))); } return ends; };
  const [front, back, wide] = reach({ only: 1 }), [front2, back2, wide2] = reach({ only: 1, size: 0.5, move: [0, 0, 1] });
  assert.ok(wide < 0.3 && front < -2.1 && back < 0.5); assert.ok(Math.abs(front2 - (front / 2 + 1)) < 1e-4 && Math.abs(back2 - (back / 2 + 1)) < 1e-4 && Math.abs(wide2 - wide / 2) < 1e-4);
});
