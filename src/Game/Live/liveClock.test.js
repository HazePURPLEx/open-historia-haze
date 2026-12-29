/*! Open Historia — the clock's time of day: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Live/liveClock.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { DAY_MS, forgetLive, partOfDay, stillAgain, takeWay, tellLive, tellPart, tellWay } from "./liveClock.js";

test("the hour goes with the day at its speed, and stands where he paused", () => {
  const real = performance.now;
  let at = 1000;
  performance.now = () => at;
  try {
    forgetLive();
    assert.equal(Math.round(partOfDay() * 24), 11, "a game opens at eleven in the morning");
    tellLive({ speed: "slow", day: "2016-05-05" }); tellPart(11 / 24);
    at += 60000;
    assert.equal(Math.round(partOfDay() * 24), 12, "an hour of the day is a minute for whoever walks");
    stillAgain();
    at += 60000;
    assert.equal(Math.round(partOfDay() * 24), 12);
    tellLive({ speed: "slow", day: "2016-05-05", waits: "Time waits for the answer." }); tellPart(0.5); at += 1e6;
    assert.equal(partOfDay(), 0.5, "and while it waits");
    tellLive({ waits: "" }); tellPart(0.5); at += DAY_MS.slow;
    assert.ok(partOfDay() < 1, "never past the end of a day");
  } finally { performance.now = real; forgetLive(); }
});

test("on a way he steers himself the clock goes by what he has covered of it", () => {
  const real = performance.now;
  let at = 1000;
  performance.now = () => at;
  try {
    forgetLive(); tellWay(3); assert.equal(takeWay(), 0, "nothing while time stands still");
    tellLive({ speed: "way", day: "2030-05-05" }); tellPart(0.25);
    at += 60000;
    assert.equal(partOfDay(), 0.25, "it stands of itself");
    tellWay(0.25); assert.equal(partOfDay(), 0.5);
    tellWay(2.5); assert.equal(takeWay(), 2.75); assert.equal(partOfDay(), 0.25, "whoever runs time has taken them");
  } finally { performance.now = real; forgetLive(); }
});
