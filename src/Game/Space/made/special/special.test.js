/*! Open Historia — tests of the special made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { shapesOf } from "../kit.js";
import { createLand, SHAPES } from "../land.js";
import { placeAt } from "../../../../runtime/space/places.js";
import { madeOver } from "../join/heights.js";
import { madeOn } from "../join/which.js";
import { FORMS, forms, PLANES } from "./glassCut.js";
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
test("glass: every corner finds its way back into its form, between the planes a look through it is followed by", () => {
  const g = kitOf().blade0[0](1), at = g.attributes.position.array, { stuff, backA, backB, backC } = g.attributes; assert.equal(forms.length, FORMS); for (const one of forms) assert.equal(one.length, PLANES);
  for (let n = 0; n < g.attributes.position.count; n += 1) { const p = [at[n * 3], at[n * 3 + 1], at[n * 3 + 2]], q = [backA, backB, backC].map(({ array }) => p.reduce((sum, v, k) => sum + v * array[n * 4 + k], array[n * 4 + 3])), which = Math.floor(stuff.array[n * 4 + 2]); for (const [x, y, z, far] of forms[which]) assert.ok(x * q[0] + y * q[1] + z * q[2] < far + 2e-3, `corner ${n}`); }
});
test("a drowned land lies about at its water wherever the map has low land, is dry in a town, and leaves the deep sea as it is", () => {
  const radius = 6000000, sea = -500, place = "p:delta-pavonis:3", bars = Object.fromEntries(["air", "warmth", "water", "life"].map((name, n) => [name, placeAt(place).bars[n] / 100])), made = madeOn(place, bars, true), under = (over) => ({ sea, radius, at: () => ({ high: sea + over, water: -1e9, hue: [0, 0, 0], patch: [0, 0], dent: 0 }) });
  const wet = (heights) => { let some = 0; for (let n = 0; n < 900; n += 1) { const a = (n % 30) * 11 / radius, b = Math.floor(n / 30) * 11 / radius, l = Math.hypot(a, b, 1), it = heights.at(a / l, b / l, 1 / l, 2); if (it.high < it.water) some += 1; } return some / 900; };
  for (const over of [2, 12, 50]) { const much = wet(madeOver(under(over), made, { cuts: 16 })); assert.ok(much > 0.2 && much < 0.7, `${over}: ${much}`); } assert.equal(wet(madeOver(under(300), made, { cuts: 16 })), 0); assert.equal(madeOver(under(-400), made, { cuts: 16 }).at(0, 0, 1, 2).high, sea - 400);
  const town = { empty: false, here: (x, y) => ({ x: x * radius, z: y * radius }), beside: () => 0 }, heights = madeOver(under(12), made, { cuts: 16, towns: [town] }); assert.equal(wet(heights), 0); assert.ok(Math.abs(heights.level(0, 0, 1) - heights.at(0, 0, 1, 2).high) < 0.01);
});
