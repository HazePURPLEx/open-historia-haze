/*! Open Historia — the galaxy's shape: its regions, its arms and where the great places are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { ARMS, EDGE, GREAT_PLACES, REGIONS, REGION_COUNT, SUN, armAt, armBy, besideRegion, onArm, regionAt, roundTheSky, starsOf } from "./galaxyShape.js";
import { trialIn } from "../trial.js";

test("480 regions, each with a name of its own, the Sun in the middle of its own", () => {
  assert.equal(REGIONS.length, REGION_COUNT);
  assert.equal(new Set(REGIONS.map((one) => one.name)).size, REGION_COUNT);
  assert.deepEqual(REGIONS.map((one) => one.n), REGIONS.map((_, index) => index + 1));
  const own = regionAt(SUN.x, SUN.y);
  assert.equal(own.name, "The Sun's own region");
  assert.equal(own.fromSun, 0);
  assert.equal(besideRegion(own).length, 6);
});

test("a spot in a region is that region's, and past the edge nobody's", () => {
  for (const one of REGIONS) assert.equal(regionAt(one.x + 900, one.y - 1200), one);
  assert.equal(regionAt(EDGE * 2, 0), null);
});

test("the great places are where the sky has them", () => {
  // The Crab Nebula at 184.6 degrees round and 5.8 below, as published; the middle of the galaxy at nought.
  const crab = roundTheSky(5.5756, 22.014), middle = roundTheSky(17.7611, -29.0078);
  assert.ok(Math.abs(crab.way - 184.56) < 0.1 && Math.abs(crab.up + 5.78) < 0.1);
  assert.ok(Math.min(middle.way, 360 - middle.way) < 0.2 && Math.abs(middle.up) < 0.2);
  for (const one of GREAT_PLACES) assert.ok(regionAt(one.x, one.y), one.name);
});

test("an arm is where it was measured, and a spot on it is known for its own", () => {
  const perseus = ARMS.find((one) => one.key === "perseus");
  assert.ok(Math.abs(armAt(perseus, 40) - 8.87) < 1e-9);
  const spot = onArm(perseus, 40);
  assert.equal(armBy(spot.x, spot.y).arm, perseus);
});

test("the same stars each time", () => {
  assert.deepEqual(starsOf(300), starsOf(300));
  assert.ok(starsOf(300).at.every(Number.isFinite));
});

test("only the address opens a trial", () => {
  assert.equal(trialIn("?spaceTrial=galaxy"), "galaxy");
  assert.equal(trialIn("?updateNotice=x"), "");
  assert.equal(trialIn(), "");
});
