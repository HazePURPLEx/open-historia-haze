// A fleet's line on the map goes by the stars its way goes by.
import assert from "node:assert/strict";
import test from "node:test";
import { lightYears } from "../../../runtime/space/age/stars.js";
import { routeOf } from "../../../runtime/space/map/lanes.js";
import { alongLanes, pointsOf } from "./alongLanes.js";

const at = new Map(), spot = (key) => { if (!at.has(key)) at.set(key, { x: at.size * 3, y: (at.size % 2) * 5 }); return at.get(key); };
test("it passes each star on its way, as far along as that star is, and ends where it goes", () => {
  const { stars, ly } = routeOf("sun", "tau-ceti"); assert.ok(stars.length > 2); const way = alongLanes("sun", "tau-ceti", { from: spot("sun"), to: spot("tau-ceti"), spot });
  assert.deepEqual(way(0), spot("sun")); assert.deepEqual(way(1), spot("tau-ceti")); assert.equal(way.bends.length, stars.length - 2);
  const first = way(way.bends[0]); assert.ok(Math.hypot(first.x - spot(stars[1]).x, first.y - spot(stars[1]).y) < 1e-9); assert.ok(Math.abs(way.bends[0] - lightYears(stars[0], stars[1]) / ly) < 1e-9);
  const points = pointsOf(way, 4); assert.equal(points.length, 5 + way.bends.length); assert.ok(points.every((one, n) => !n || one.share > points[n - 1].share));
});
test("between two stars with a lane it is that lane, and where a star on the way isn't on the map it is none", () => {
  assert.equal(alongLanes("sun", "proxima-centauri", { from: spot("sun"), to: spot("proxima-centauri"), spot }), null);
  assert.equal(alongLanes("sun", "tau-ceti", { from: spot("sun"), to: spot("tau-ceti"), spot: () => null }), null);
});
