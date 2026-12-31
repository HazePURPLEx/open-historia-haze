/*! Open Historia — tests: the signs of capitals and colonies on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { POWERS } from "../../../runtime/space/age/others.js";
import { apart, lift, signOf, stoneOf } from "./seatsOn.js";

const row = (rank, x, more = {}) => ({ rank, x, y: 0, seen: 1, ...more });

test("each owner has a stone of a colour of its own, and a sign can be drawn for any", () => {
  const all = ["his", "left", "other:young-3", ...Object.keys(POWERS).map((id) => `other:${id}`)], colours = all.map(stoneOf);
  for (const one of colours) assert.match(one, /^#[0-9a-f]{6}$/); assert.equal(new Set(colours).size, all.length);
  for (const owner of all) for (const rank of ["capital", "colony"]) { const made = signOf(rank, owner); assert.ok(made.startsWith('url("data:image/svg+xml,') && !/NaN|undefined/.test(decodeURIComponent(made.slice(24, -2)))); }
  assert.equal(stoneOf("other:nobody-known"), stoneOf("other:young-1"));
});

test("a sign goes out as it comes close to a greater one, and never takes its place", () => {
  assert.deepEqual(apart([row("capital", 0), row("colony", 10), row("colony", 60)]).map(({ x }) => x), [0, 60]);
  const [, half] = apart([row("capital", 0), row("colony", 23)]); assert.ok(half.seen > 0 && half.seen < 1);
  assert.equal(apart([row("capital", 0, { seen: 0 }), row("colony", 5)]).length, 1, "one that isn't seen hides nothing");
  assert.ok(apart(Array.from({ length: 400 }, (_, n) => row("colony", n * 100))).length <= 48);
});

test("a sign goes up a little to leave words free, and stays where it is for any further off", () => {
  const one = { x: 0, y: 0, rank: "capital" };
  assert.equal(lift(one, []), 0); assert.equal(lift(one, [[-5, 10, 60, 28]]), 7); assert.equal(lift(one, [[40, 10, 90, 28]]), 0); assert.equal(lift(one, [[-5, -30, 60, 28]]), 0);
  assert.equal(lift(one, [[-5, -4, 60, 14]]), 21, "over the red words above a star they fight over");
});
