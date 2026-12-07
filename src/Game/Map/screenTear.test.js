/*! Open Historia — a reality tear breaking the screen: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Map/screenTear.test.js
//
// The screen's break (screenTear.js): its cracks run from where it struck to
// the screen's edges, the tear runs across the whole screen the way it lies,
// it is the same every time, and drawing it draws what it is told to.

import test from "node:test";
import assert from "node:assert/strict";

import { SCREEN_TEAR, breakPoint, createScreenTear, drawScreenTear, screenCracks, screenRift } from "./screenTear.js";

const SCREEN = { width: 1280, height: 720 };

test("the cracks run out from where it struck toward the screen's edges, and are the same every time", () => {
  const origin = { x: 400, y: 300 };
  const cracks = screenCracks("strike:1|0", origin, SCREEN);
  assert.ok(cracks.length >= SCREEN_TEAR.cracks);
  for (const points of cracks.slice(0, 1)) assert.deepEqual(points[0], [origin.x, origin.y]);
  // The main ones reach well out from it.
  const far = cracks.map((points) => Math.hypot(points.at(-1)[0] - origin.x, points.at(-1)[1] - origin.y));
  assert.ok(Math.max(...far) > 150);
  // and stop well short of the far side of the screen.
  assert.ok(Math.max(...far) < Math.min(SCREEN.width, SCREEN.height) * SCREEN_TEAR.crackReach + 40);
  assert.deepEqual(screenCracks("strike:1|0", origin, SCREEN), cracks);
  assert.notDeepEqual(screenCracks("strike:2|0", origin, SCREEN), cracks);
});

test("the tear runs out across the screen the way it lies, narrow where it struck so the rift on the map is seen, wider part way out, closing at its ends", () => {
  const origin = { x: 640, y: 360 };
  const { spine } = screenRift("strike:1|0", origin, { dx: 1, dy: 0 }, SCREEN);
  const most = Math.min(SCREEN.width, SCREEN.height) * SCREEN_TEAR.tearReach;
  assert.ok(Math.abs(spine[0][0] - (origin.x - most)) < 1 && Math.abs(spine.at(-1)[0] - (origin.x + most)) < 1, "as far as it reaches each way");
  assert.ok(spine[0][2] < 0.01 && spine.at(-1)[2] < 0.01, "closed at its ends");
  const middle = spine.reduce((best, point) => (Math.abs(point[0] - origin.x) < Math.abs(best[0] - origin.x) ? point : best));
  const widest = Math.max(...spine.map((point) => point[2]));
  assert.ok(middle[2] < widest * 0.6);
  // Through where it struck.
  assert.ok(Math.abs(middle[1] - origin.y) < SCREEN_TEAR.jag);
});

test("a break off the map's view is still seen: it is kept on the screen", () => {
  assert.deepEqual(breakPoint({ x: -500, y: 9000 }, SCREEN), { x: SCREEN_TEAR.margin, y: SCREEN.height - SCREEN_TEAR.margin });
});

test("drawing it clears the screen, then glitches, tears and cracks it as it is told", () => {
  const calls = [];
  const context = new Proxy({}, {
    get: (target, name) => (name in target ? target[name] : (...args) => calls.push([name, ...args])),
    set: (target, name, value) => {
      target[name] = value;
      return true;
    },
  });
  drawScreenTear(context, [], SCREEN);
  assert.deepEqual(calls.map((call) => call[0]), ["clearRect"]);
  calls.length = 0;
  drawScreenTear(context, [{ x: 600, y: 300, dx: 1, dy: 0.2, crack: 1, gape: 1, glitch: 1, shake: 1, beat: 3, seed: "strike:1|0" }], SCREEN);
  const names = new Set(calls.map((call) => call[0]));
  for (const name of ["clearRect", "fillRect", "fill", "stroke"]) assert.ok(names.has(name), `it calls ${name}`);
  // Nothing at all to draw is only a clear.
  calls.length = 0;
  drawScreenTear(context, [{ x: 600, y: 300, dx: 1, dy: 0, crack: 0, gape: 0, glitch: 0, shake: 0, beat: 0, seed: "s" }], SCREEN);
  assert.deepEqual(calls.map((call) => call[0]), ["clearRect"]);
});

test("away from a page it draws nothing and breaks nothing", () => {
  const screen = createScreenTear();
  assert.doesNotThrow(() => {
    screen.draw([{ at: [0, 0], toward: [1, 0], crack: 1 }], () => ({ x: 0, y: 0 }));
    screen.clear();
    screen.destroy();
  });
});
