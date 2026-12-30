/*! Open Historia — moving and stretching the card on the map of space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { cardStretched, cardWithin, soundPlace } from "./cardPlace.js";

const SCREEN = [12, 40, 1586, 840];

test("all of the card stays on the screen, wherever he drags it and however much larger it opens", () => {
  assert.deepEqual(cardWithin({ x: 300, y: 200 }, { wide: 588, high: 358 }, SCREEN), { x: 300, y: 200 });
  assert.deepEqual(cardWithin({ x: -900, y: -50 }, { wide: 588, high: 358 }, SCREEN), { x: 12, y: 40 });
  assert.deepEqual(cardWithin({ x: 5000, y: 5000 }, { wide: 588, high: 358 }, SCREEN), { x: 998, y: 482 });
  // Larger than the room there is: its top, with the way to close it, is what shows.
  assert.equal(cardWithin({ x: 300, y: 200 }, { wide: 588, high: 2000 }, SCREEN).y, 40);
});

test("a corner makes it larger or smaller, the other side stays where it is", () => {
  const from = { x: 300, y: 100, w: 500, h: 300 };
  assert.deepEqual(cardStretched(from, 1, [100, 50], SCREEN), { x: 300, y: 100, w: 600, h: 350 });
  assert.deepEqual(cardStretched(from, -1, [-100, 50], SCREEN), { x: 200, y: 100, w: 600, h: 350 });
  const small = cardStretched(from, -1, [900, -900], SCREEN); assert.deepEqual(small, { x: 500, y: 100, w: 300, h: 180 }); assert.equal(small.x + small.w, from.x + from.w);
  assert.deepEqual(cardStretched(from, 1, [9000, 9000], SCREEN), { x: 300, y: 100, w: 1286, h: 740 });
});

test("a kept place that can't be read is no place", () => {
  assert.equal(soundPlace(null), null); assert.equal(soundPlace({ x: "a", y: 3 }), null);
  assert.deepEqual(soundPlace({ x: 10.4, y: 3 }), { x: 10, y: 3 }); assert.deepEqual(soundPlace({ x: 1, y: 2, w: 300, h: 200, more: 1 }), { x: 1, y: 2, w: 300, h: 200 });
});
