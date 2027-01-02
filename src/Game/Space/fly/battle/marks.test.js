/*! Open Historia: tests for what is written over the picture of a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { markFlying } from "./marks.js";

test("the bar of a large ship lies close under it, however long the ship is", () => {
  const rects = [], pen = new Proxy({}, { get: (on, key) => (key in on ? on[key] : key === "measureText" ? () => ({ width: 40 }) : key === "fillRect" ? (...all) => rects.push(all) : () => {}) }), ship = { id: 1, kind: "cruiser", front: true, big: true, foe: false, hull: 0.3, shield: 0, x: 400, y: 300, far: 900, wide: 160, broad: 200, high: 30, to: [0, 0] };
  const barOf = (one) => { rects.length = 0; markFlying(pen, { marks: [one], ready: 1, hits: [], you: null }, { pointer: { x: 0, y: 0 }, w: 1280, h: 720 }); return rects.find(([x, y, wide, high]) => high === 3 && Math.abs(x + wide / 2 - one.x) < 20 && y > one.y)?.[1]; };
  assert.equal(barOf(ship), 300 + 33 + 7); assert.equal(barOf({ ...ship, foe: true }), 300 + 33 + 7);
});
