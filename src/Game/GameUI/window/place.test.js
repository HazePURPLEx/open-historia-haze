/*! Open Historia — tests: a window moved by its title © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { placeWithin } from "./place.js";

const usual = { left: 400, right: 1520, top: 12, bottom: 1010 };
test("a window goes where it is put", () => assert.deepEqual(placeWithin({ x: -120, y: 60 }, usual, 1920), { x: -120, y: 60 }));
test("some of its bar stays on the screen, whichever way it is thrown", () => {
  const left = placeWithin({ x: -5000, y: -5000 }, usual, 1920), right = placeWithin({ x: 5000, y: 5000 }, usual, 1920);
  assert.equal(usual.right + left.x, 160); assert.equal(usual.left + right.x, 1920 - 160);
  assert.equal(usual.top + left.y, 0); assert.equal(usual.bottom - (usual.top + right.y), 260);
});
test("one with nothing kept, or something broken, stands in its usual place", () => { assert.deepEqual(placeWithin({}, usual, 1920), { x: 0, y: 0 }); assert.deepEqual(placeWithin({ x: "no", y: null }, usual, 1920), { x: 0, y: 0 }); });
