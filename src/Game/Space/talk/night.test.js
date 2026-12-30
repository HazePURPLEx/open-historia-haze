/*! Open Historia — the lamps that go along with him by night © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { Scene, Vector3 } from "three";
import { createNight } from "./night.js";

const LAMP = { x: 3, y: 4, z: 0 }, walkOf = () => ({ scene: new Scene(), all: { grain: { value: null }, sunTint: { value: new Vector3() } } });
test("by night the lamps nearest to him shine, by day none, and where there is no lamp none is lit either", () => {
  const some = createNight(walkOf(), { lamps: [LAMP], own: false }), none = createNight(walkOf(), { lamps: [], own: false });
  for (const night of [some, none]) { night.follow(0, 0); assert.ok(night.lights.every((one) => !one.visible)); night.dark(0.8); night.follow(0, 0); }
  assert.ok(some.lights.every((one) => one.visible)); assert.ok(some.lights[0].intensity > 0); assert.deepEqual(some.lights[0].position.toArray(), [3, 4, 0]); assert.ok(none.lights.every((one) => !one.visible));
  // (A lamp that is set up later counts from then on.)
  none.add([{ ...LAMP, tint: "#ffffff", power: 40, reach: 12 }]); none.follow(0, 0); assert.ok(none.lights.every((one) => one.visible) && none.lights[0].intensity > 0);
  for (const night of [some, none]) { night.dark(0); night.follow(0, 0); assert.ok(night.lights.every((one) => !one.visible)); night.dispose(); }
});
test("whoever lets the lamps shine is asked as soon as it is dark, and once", () => {
  const asked = [], night = createNight(walkOf(), { lamps: [LAMP], own: false, turn: (lamps, on) => asked.push([lamps.length, on]) }); night.dark(1); night.follow(0, 0); night.dark(0.5); night.follow(1, 0); assert.deepEqual(asked, [[night.lights.length, true]]);
});
