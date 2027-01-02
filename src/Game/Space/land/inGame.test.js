/*! Open Historia — tests of the way down as the game has it. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { goesOn } from "./inGame.js";
import { sunAt, sunWay } from "../talk/night.js";
import { siteOn } from "./way.js";

const high = (hour) => (Math.asin(sunWay(hour).y) * 180) / Math.PI;

test("from space the Sun stands over a place as it does for whoever walks there, at every hour of the day", () => {
  for (const hour of [6.6, 8.2, 11.5, 14, 16.6, 19, 21]) {
    const [up, way] = sunAt(hour), a = (up * Math.PI) / 180, b = (way * Math.PI) / 180, sun = sunWay(hour);
    assert.ok(Math.hypot(sun.x - Math.cos(a) * Math.sin(b), sun.y - Math.sin(a), sun.z + Math.cos(a) * Math.cos(b)) < 1e-9, `at ${hour}`);
  }
});

test("by night it is below the edge of the world, and it never jumps", () => {
  for (const hour of [23, 0, 2, 4.5]) assert.ok(high(hour) < -5, `at ${hour}`);
  for (let hour = 0; hour < 24; hour += 0.05) assert.ok(sunWay(hour).angleTo(sunWay((hour + 0.05) % 24)) < 0.06, `at ${hour.toFixed(2)}`);
});

test("turned as his place lies on its world, it is noon there and night on the other side", () => {
  const place = siteOn({ lng: 90.9, lat: 15.4, r: 1000, km: 3.39, low: 10 }), sun = sunWay(12.4).applyQuaternion(place.turn), other = siteOn({ lng: 90.9 - 180, lat: -15.4, r: 1000, km: 3.39, low: 10 });
  assert.ok(sun.dot(place.up) > 0.6); assert.ok(sun.dot(other.up) < -0.6);
});

test("the Sun goes on in steps so small that no shadow is seen to jump, and never oftener than nine times in a second", () => {
  const A = Math.PI / 180;
  for (let from = 5.7; from < 21.9; from += 0.4) {
    let stood = sunWay(from), passed = 0, times = 0; const picture = 1 / 100;
    for (let t = picture; t <= 2; t += picture) {
      const to = sunWay(from + t / 60), by = to.angleTo(stood); passed += picture; if (!goesOn(by, passed)) continue;
      // (The shadow of a man, two metres tall, once the Sun is high enough to throw one that ends somewhere near.)
      const up = Math.asin(to.y); if (up > 6 * A) assert.ok(2 / Math.tan(up - by) - 2 / Math.tan(up) < 0.08, `at ${from.toFixed(1)}`); stood = to; passed = 0; times += 1;
    }
    assert.ok(times >= 12 && times <= 18, `at ${from.toFixed(1)}: ${times} times in two seconds`);
  }
  assert.ok(goesOn(0.3, 0.01) && !goesOn(0, 5));
});
