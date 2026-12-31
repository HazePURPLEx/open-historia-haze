/*! Open Historia — the clock's time of day: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Live/liveClock.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { DAY_MS, boxGoes, forgetLive, holdLive, liveNow, partGone, partOfDay, runOver, seeBoxes, stillAgain, takeWay, tellLive, tellNews, tellPart, tellWay } from "./liveClock.js";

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

test("what he has covered counts once, also where the clock is held or begins its next stretch", () => {
  forgetLive(); tellLive({ speed: "way", day: "2030-05-05" }); tellPart(0.25); tellWay(0.5);
  let part = partGone(); tellPart(part); assert.equal(part, 0.25, "whoever runs time begins without what it hasn't taken yet"); assert.equal(partOfDay(), 0.75); assert.equal(part + takeWay(), 0.75);
  tellPart(0.25); tellWay(0.5); holdLive(1); assert.equal(partOfDay(), 0.75, "held, the hour stands where it was"); tellWay(4); holdLive(-1); assert.equal(partOfDay(), 0.75); part = partGone(); assert.equal(part + takeWay(), 0.75);
  forgetLive();
});

test("what goes beyond a stretch is kept to the hour", () => {
  forgetLive(); tellLive({ speed: "way", day: "2030-05-05" });
  const part = runOver(5.25, 3, "way"); tellPart(part); assert.equal(part, 0.25); assert.equal(part + takeWay(), 2.25);
  assert.equal(runOver(5.25, 3, "fast"), 0.999); assert.equal(takeWay(), 0); assert.equal(runOver(0.5, 0, "way"), 0.5);
  forgetLive();
});

test("the boxes go one at a time, the oldest first and why time stopped last, and each has its own time on the screen", () => {
  forgetLive(); tellLive({ speed: "fast", day: "2016-06-01" });
  tellNews([{ id: "a", date: "2016-05-01", title: "First" }, { id: "b", date: "2016-05-20", title: "Second" }]);
  stillAgain("Time stopped: a vote.");
  const there = () => [...(liveNow().read ? [] : ["why"]), ...liveNow().news.map((one) => one.id)], went = [];
  assert.deepEqual(there(), ["why", "b", "a"]);
  for (let ms = 250; ms <= 30000; ms += 250) { const goes = seeBoxes(there(), 250); if (goes) { went.push([goes, ms / 1000]); boxGoes(goes); } }
  assert.deepEqual(went, [["a", 10], ["b", 11], ["why", 20]]);
  assert.equal(liveNow().why, "Time stopped: a vote.", "whoever asks why time stands still finds it");
  // The next stop is said again.
  tellLive({ speed: "fast", day: "2016-06-02", why: "", news: [] }); stillAgain("Time stopped: another vote.");
  assert.equal(liveNow().read, false);
  assert.equal(seeBoxes(["why"], 250), "", "and has its whole time again");
  forgetLive();
});
