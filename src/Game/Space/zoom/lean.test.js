import assert from "node:assert/strict";
import test from "node:test";
import { askLean, isLeant, leanAfter, onLean, switchLean, wantedLean } from "./lean.js";
import * as levels from "./levels.js";

const { leanTo, seenAt, spotUnder, STEEPEST } = levels, view = { x: 12, y: -7, far: 30 };

test("the map opens straight down, one press leans it all the way and the next lays it flat again", () => {
  assert.equal(levels.SLANT, 0); assert.equal(isLeant(), false); let told = 0; const off = onLean(() => { told += 1; });
  switchLean(); assert.equal(wantedLean(), STEEPEST); switchLean(); assert.equal(wantedLean(), 0);
  askLean(0.3); switchLean(); assert.equal(wantedLean(), 0, "from half way the button makes it flat"); assert.equal(told, 4); askLean(0); assert.equal(told, 4); off();
});

test("it is never leant farther than it was drawn for, and nearly flat is flat", () => {
  askLean(9); assert.equal(wantedLean(), STEEPEST); askLean(-3); assert.equal(wantedLean(), 0); askLean(0.01); assert.equal(isLeant(), false); askLean("x"); assert.equal(wantedLean(), 0);
});

test("it gets where he wants it, and stands still there", () => {
  askLean(STEEPEST); let is = 0; for (let n = 0; n < 90; n += 1) { const next = leanAfter(is, 16); assert.ok(next >= is && next <= STEEPEST); is = next; } assert.equal(is, STEEPEST); askLean(0);
});

test("a spot of the ground is found again where it is seen, at every angle, and the middle stays in the middle", () => {
  for (const angle of [0, 0.2, 0.4, STEEPEST]) {
    leanTo(angle); const mid = seenAt(view, 1600, 900, view.x, view.y); assert.deepEqual([mid.x, mid.y], [800, 450]);
    for (const [x, y] of [[14, -2], [5, -11], [12, 0]]) { const at = seenAt(view, 1600, 900, x, y), back = spotUnder(view, 1600, 900, at.x, at.y); assert.ok(Math.hypot(back.x - x, back.y - y) < 1e-9, `${angle}: ${back.x}, ${back.y}`); }
  }
  leanTo(0); const up = seenAt(view, 1600, 900, 12, -2), aside = seenAt(view, 1600, 900, 17, -7); assert.ok(Math.abs((450 - up.y) - (aside.x - 800)) < 1e-9, "flat, as far is as far whichever way");
});
