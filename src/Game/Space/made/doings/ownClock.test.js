/*! Open Historia — tests: the time of day of a city without a game round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ownClock } from "./ownClock.js";

test("an hour is a minute, it stands at a counter, and after midnight comes the morning", () => {
  let now = 0; const clock = ownClock(23, () => now), near = (hour) => assert.ok(Math.abs(clock.hour() - hour) < 1e-9, `${clock.hour()}`);
  near(23); now += 30000; near(23.5); clock.stands(true); clock.stands(true); now += 600000; near(23.5); clock.stands(false); near(23.5); now += 90000; near(1);
});
