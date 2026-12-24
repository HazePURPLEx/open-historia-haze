/*! Open Historia © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The bars by their old names: the night's own (sceneNight.test.js has the sums).
import test from "node:test";
import assert from "node:assert/strict";
import { barsAhead, barsText, depthCap, withBarsHeld, withBarsPushed } from "./sceneBars.js";
import { nightAhead, withNight } from "./sceneNight.js";

const HER = "Isabella", MOVE = "Doggy (pace: intense; protection: none)";
const household = { bedroom: { body: "As it is.", practices: [{ name: "Doggy", label: "Sex" }, { name: "Inside her", finish: true }] }, settings: { tiers: "First 0 x3, Second 5 x4", tiersBy: "scenes" }, profiles: [{ name: HER, attraction: 6, ease: 50 }] };
const scene = { id: "s", with: [HER], started: "2016-01-01", beats: [{ asked: "Begin the scene", text: "x", him: 5, women: [{ name: HER, pct: 10 }] }, { asked: MOVE, text: "x", him: 30, women: [{ name: HER, pct: 30 }], came: [] }] };
const answer = (asked, more = {}) => ({ asked, text: "t", him: 0, women: [{ name: HER, pct: 0 }], came: [], acts: [], ...more });
const push = (asked, more) => withBarsPushed(answer(asked, more), barsAhead(scene, household, {}, { asked }), { scene, household, character: {}, asked });

test("the old names give the night's own numbers, told and saved alike", () => {
  const world = { household, character: {} }, ahead = nightAhead(world, scene, { asked: MOVE });
  assert.deepEqual(barsAhead(scene, household, {}, { asked: MOVE }), ahead);
  assert.equal(barsText(ahead), ahead.line);
  assert.match(barsText(ahead), /^The game sets the bars: his \d+, Isabella's \d+\./);
  assert.deepEqual(push(MOVE), withNight(answer(MOVE), ahead, { world, scene }));
  assert.deepEqual([push(MOVE).him, push(MOVE).women[0].pct], [ahead.him.at, ahead.women[0].at]);
  assert.deepEqual(push(MOVE, { him: 99 }), push(MOVE), "a number the answer gives for a bar is not read");
});

test("pressing where he finishes is finishing; before any beat there is nothing to reach", () => {
  const done = push("Finish: Inside her");
  assert.deepEqual([done.him, done.came, done.how.where], [100, ["Him"], "inside"]);
  assert.equal(barsAhead({ ...scene, beats: [] }, household, {}, { asked: "" }), null);
  assert.equal(barsText(null), "");
});

test("a beat without contact leaves every bar where it was", () => {
  const held = withBarsHeld(answer("Stop", { him: 80, women: [{ name: HER, pct: 2 }] }), scene);
  assert.deepEqual([held.him, held.women[0].pct], [30, 30]);
  const after = withBarsHeld(answer("Stop"), { ...scene, beats: [{ ...scene.beats[1], him: 100, women: [{ name: HER, pct: 100 }], came: ["Him", HER] }] });
  assert.deepEqual([after.him, after.women[0].pct], [20, 15]);
});

test("how far she is used to going, and all of it where no body is written", () => {
  assert.ok(depthCap(household, HER) < 100);
  assert.equal(depthCap({ profiles: [] }, HER), 100);
});
