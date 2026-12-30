/*! Open Historia — tests for how fast a ship goes that flies by itself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/fly/pace.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { Quaternion, Vector3 } from "three";
import { SHIP_METRES, METRES } from "../../../runtime/space/shipSizes.js";
import { createGlide, hangs } from "../stations/near.js";
import { createPace } from "./pace.js";

// How long it takes until his ship lies in the harbour, by the clock, where `late(n)` is how long the nth picture took.
const docks = (late) => { const pace = createPace(), it = { size: "wheel", ...hangs(new Vector3(0.3, 0.4, 0.86).normalize(), 1088) }, glide = createGlide(it, { at: it.at.clone().add(new Vector3(40, 30, 20)), turn: new Quaternion(), way: new Vector3(), long: SHIP_METRES.kestrel / METRES }); let clock = 0, done = 0; for (let n = 0; done < 1 && n < 5000; n += 1) { const real = late(n); clock += real; done = glide(pace(real)).done; } return clock; };
test("docking takes seconds by the clock, on a slow computer too", () => {
  const quick = docks(() => 1 / 60); assert.ok(quick > 5 && quick < 12, `${quick}`);
  for (const each of [0.1, 0.5, 1]) assert.ok(docks(() => each) < quick + each * 3, `${each} seconds a picture`);
  assert.ok(docks((n) => [3.3, 0.8, 2.9, 0.1][n % 4]) < 45, "some late, some very late");
});
test("one late picture doesn't make the ship jump", () => { const pace = createPace(); for (let n = 0; n < 5; n += 1) assert.equal(pace(1 / 60), 1 / 60); assert.equal(pace(2), 0.05); assert.equal(pace(1 / 60), 1 / 60); assert.equal(pace(-1), 0); });
