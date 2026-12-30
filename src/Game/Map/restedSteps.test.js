import assert from "node:assert/strict";
import { test } from "node:test";
import { restedSteps } from "./restedSteps.js";

// A clock of our own: `slow` is how long the map takes to draw after each step.
const play = (slow, until) => {
  let clock = 0, next = null, free = 0;
  const steps = [];
  const stop = restedSteps(() => { steps.push(clock); free = clock + slow; }, 140, {
    now: () => clock, later: (run, ms) => { next = { run, at: clock + ms }; return next; }, drop: () => { next = null; },
  });
  while (next && next.at < until) {
    const { run, at } = next; next = null;
    clock = Math.max(at, free);
    run();
  }
  stop();
  return { steps, stopped: next === null };
};

test("on a computer that keeps up it steps at every turn", () => {
  const { steps, stopped } = play(10, 1500);
  assert.deepEqual(steps, [140, 280, 420, 560, 700, 840, 980, 1120, 1260, 1400]);
  assert.ok(stopped);
});

test("after a step that took long to draw there is a whole turn free before the next, and it goes on", () => {
  for (const slow of [220, 450, 1500]) {
    const { steps } = play(slow, slow * 10);
    assert.ok(steps.length >= 6, `it goes on at ${slow}`);
    for (let i = 1; i < steps.length; i += 1) assert.ok(steps[i] - steps[i - 1] - slow >= 140, `free time before ${steps[i]}, at ${slow}`);
  }
});
