/*! Open Historia — tests for how fast a ship goes that flies by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/fly/pace.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { Quaternion, Vector3 } from "three";
import { SHIP_METRES, METRES } from "../../../runtime/space/shipSizes.js";
import { createGlide, hangs } from "../stations/near.js";
import { createWalker, WALK } from "../walk/walker.js";
import { createPace, inShort, inSteps } from "./pace.js";

// How long it takes until his ship lies in the harbour, by the clock, where `late(n)` is how long the nth picture took.
const docks = (late) => { const pace = createPace(), it = { size: "wheel", ...hangs(new Vector3(0.3, 0.4, 0.86).normalize(), 1088) }, glide = createGlide(it, { at: it.at.clone().add(new Vector3(40, 30, 20)), turn: new Quaternion(), way: new Vector3(), long: SHIP_METRES.kestrel / METRES }); let clock = 0, done = 0; for (let n = 0; done < 1 && n < 5000; n += 1) { const real = late(n); clock += real; done = glide(pace(real)).done; } return clock; };
test("docking takes seconds by the clock, on a slow computer too", () => {
  const quick = docks(() => 1 / 60); assert.ok(quick > 5 && quick < 12, `${quick}`);
  for (const each of [0.1, 0.5, 1]) assert.ok(docks(() => each) < quick + each * 3, `${each} seconds a picture`);
  assert.ok(docks((n) => [3.3, 0.8, 2.9, 0.1][n % 4]) < 45, "some late, some very late");
});
test("one late picture doesn't make the ship jump", () => { const pace = createPace(); for (let n = 0; n < 5; n += 1) assert.equal(pace(1 / 60), 1 / 60); assert.equal(pace(2), 0.05); assert.equal(pace(1 / 60), 1 / 60); assert.equal(pace(-1), 0); });

// How far he walks straight on in ten seconds by the clock, where every picture takes `each`; and the longest single step on the way.
const walks = (each, clear = (x, z) => ({ x, z })) => {
  const pace = createPace(), walker = createWalker({ x: 0, z: 0, turn: 0, solid: { clear, over: () => false }, ground: () => 0, sea: -Infinity, edge: 1e6, gravity: 9.8 }); let most = 0;
  for (let t = 0; t < 10; t += each) inSteps(pace(each), (dt) => { most = Math.max(most, dt); walker.step(dt, { ahead: true }); }); return { far: Math.hypot(walker.me.x, walker.me.z), most };
};
test("he walks as far in ten seconds on a slow computer as on a quick one", () => {
  const { far } = walks(1 / 60); assert.ok(far > WALK * 9 && far < WALK * 10.2, `${far}`);
  for (const each of [0.05, 0.1, 0.25, 0.5]) { const slow = walks(each); assert.ok(Math.abs(slow.far - far) < WALK * (each + 0.2), `${each}: ${slow.far} and ${far}`); assert.ok(slow.most <= 0.05 + 1e-9); }
});
test("where a picture takes seconds he goes half a second on, and never none", () => { let went = 0, times = 0; inSteps(6, (dt) => { went += dt; }); assert.ok(Math.abs(went - 0.5) < 1e-6); inSteps(0, () => { times += 1; }); assert.equal(times, 1); });
test("the map of space goes by the clock on a slow computer, in the steps of a quick one (report 298)", () => {
  // (As zoomView.js does it: where he looks from comes nearer by a share of what is left, step by step.)
  const flies = (each) => { const clock = createPace(); let left = 1, took = 0, longest = 0; while (left > 0.002 && took < 600) { took += each; inShort(clock(each) * 1000, 60, (by) => { longest = Math.max(longest, by); left *= Math.exp(-by / 260); }); } return { took, longest }; };
  const quick = flies(1 / 60); assert.ok(quick.took > 1 && quick.took < 3, `${quick.took}`);
  for (const each of [0.25, 1, 4]) { const { took, longest } = flies(each); assert.ok(took <= quick.took + each * 2, `${each} seconds a picture: ${took}`); assert.ok(longest <= 60); }
});
