/*! Open Historia — tests of the special made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { shapesOf } from "../kit.js";
import { createLand, SHAPES } from "../land.js";
import { placeAt } from "../../../../runtime/space/places.js";
import { madeOn } from "../join/which.js";
import { kitOf, SPECIAL, specialOf } from "./index.js";

const HEX = /^#[0-9a-f]{6}$/;
for (const place of Object.keys(SPECIAL)) test(`${place}: is the same every time, names only what there is, and he can stand where he arrives`, () => {
  const say = specialOf(place), shapes = { ...shapesOf(say.dyes), ...kitOf() }; assert.deepEqual(specialOf(place), say); assert.ok(say.name && say.night);
  for (const one of say.land) assert.ok(SHAPES[one.shape], one.shape); for (const one of say.ground) for (const hex of one.colours) assert.match(hex, HEX);
  for (const one of say.grows) { for (const name of one.kinds ? Array.from({ length: one.kinds }, (_, n) => one.shape + n) : [one.shape]) assert.ok(shapes[name], name); for (const hex of one.tints || []) assert.match(hex, HEX); }
  assert.ok(say.finds.length >= 3); for (const one of say.finds) { assert.ok(shapes[one.shape], one.shape); assert.ok(Number.isFinite(one.size) && one.size > 0 && Number.isFinite(one.y ?? 0), one.shape); }
  const land = createLand(say), { x, z } = say.start, y = land.height(x, z); assert.ok(y > (say.sea?.at ?? -1e9) + 0.1, "under water"); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) assert.ok(Math.abs(land.height(x + a, z + b) - y) < 1.6, "too steep");
});
test("the game has each in its place once the made worlds are open, whole, with its landmarks all over it, and not before", () => {
  for (const place of Object.keys(SPECIAL)) { const bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, (placeAt(place).bars?.[n] ?? 0) / 100])), say = madeOn(place, bars, true), own = specialOf(place); assert.equal(madeOn(place, bars), null); assert.ok(say.special && say.whole, place); assert.equal(say.name, own.name); assert.deepEqual(say.finds, []); assert.ok(say.grows.length > own.grows.length, place); }
});
test("their own shapes can be made, fine and plain", () => { for (const [name, [make]] of Object.entries(kitOf())) for (const fine of [1, 0.45, 0.2]) { const g = make(fine), at = g.attributes.position.array; assert.ok(at.length > 20 && at.every(Number.isFinite), name); } });
