// Run: node --test src/SceneMaker/js/stage/pace.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { createPace } from "./pace.js";

const run = (pace, n, ms, every) => { for (let i = 0; i < n; i += 1) pace.took(ms, every); return pace.step; };
test("it goes down while the pictures are late and comes back up once they aren't", () => { const pace = createPace(4, 3); assert.equal(run(pace, 16, 40), 2); run(pace, 200, 40); assert.equal(pace.step, 0); run(pace, 1200, 16.7); assert.equal(pace.step, 4); });
test("thirty a second is not late where only thirty are wanted", () => { const pace = createPace(4, 3); assert.equal(run(pace, 600, 33.4, 1000 / 30), 4); });
test("a step that proved too much is tried again less and less often", () => {
  const pace = createPace(4, 2); let tries = 0, was = 2; for (let i = 0; i < 6000; i += 1) { pace.took(pace.step > 2 ? 45 : 16.7); if (pace.step > was) tries += 1; was = pace.step; } assert.ok(tries >= 2 && tries < 9, String(tries));
});
test("one long wait (a window put away, a file coming in) changes nothing", () => { const pace = createPace(4, 3); pace.took(5000); pace.took(0); pace.took(120); assert.equal(pace.step, 3); });
