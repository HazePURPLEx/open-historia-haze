/*! Open Historia — the superweapons on the map: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { falling, HANGS, weaponsSeen } from "./onMap.js";

const DAY = "2070-01-01", one = (kind, more = {}) => ({ id: kind, kind, name: kind, at: "sun", since: "2060-01-01", on: "2061-01-01", ...more });
test("each superweapon is drawn over the world it is at work on, and beside its star when it isn't", () => {
  const seen = weaponsSeen({ hisSpace: { on: DAY, age: { on: DAY, holes: { sirius: DAY }, craters: { moon: { copernicus: DAY, nowhere: DAY } }, weapons: [one("comets", { work: { place: "mars", since: DAY, ends: DAY } }), one("legion", { drop: { country: "India", on: DAY } }), one("flare", { flared: DAY }), one("thief"), one("winter", { over: "venus" }), one("seed", { leg: { from: "sun", to: "sirius", left: DAY, due: "2071-01-01" } }), { ...one("dark"), on: undefined }] } } }, DAY);
  // (The Earth's own place on the map is "orbit".)
  assert.deepEqual(seen.ships.map(({ kind, place, flared }) => [kind, place, flared]), [["comets", "mars", false], ["legion", "orbit", false], ["flare", "", true], ["thief", "", false], ["winter", "venus", false]]);
  assert.deepEqual(seen.roads.map(({ kind }) => kind), ["seed"]); assert.deepEqual(Object.keys(seen.holes), ["sirius"]); assert.equal(seen.craters.moon.length, 1); assert.ok(Number.isFinite(seen.craters.moon[0].lng));
});

test("those over a world lie clear of it, and the comets come down onto it", () => {
  for (const [kind, { size, high, way }] of Object.entries(HANGS)) { assert.ok(high > 1 + 0.4 * size, kind); assert.ok(Math.abs(Math.hypot(...way) - 1) < 1e-9, kind); }
  const all = Array.from({ length: 260 }, (_, n) => falling(n / 10)); assert.ok(all.every(({ high, much }) => high >= 1 && high < 2.5 && much >= 0 && much <= 1)); assert.ok(falling(0).much > 0.9);
});
