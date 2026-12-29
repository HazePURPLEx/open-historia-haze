/*! Open Historia — the robot's tracks lie still on the ground while it goes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { LONG, plateAt } from "./patrol.js";

test("a plate on the ground stays where it is, and none jumps", () => {
  let still = 0, was = plateAt(0); for (let far = 0.005; far <= LONG * 2; far += 0.005) { const now = plateAt(far); assert.ok(Math.hypot(now.z - was.z, now.y - was.y) < 0.0052); if (now.y < 0.0021 && was.y < 0.0021) { assert.ok(Math.abs(now.z + 0.005 - was.z) < 1e-6); still += 1; } was = now; } assert.ok(still > 100);
});
