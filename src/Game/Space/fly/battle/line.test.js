/*! Open Historia: tests, how large fleets stand in a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { LINE, PLANS } from "../../../../runtime/space/battleKinds.js";
import { createBattle, stepBattle, there } from "./battle.js";
import { cellOf, wallOf } from "./line.js";
import { withBattle } from "./where.js";

const MOON = 5600, dt = 1 / 30, fleet = (party, ships) => ({ party, name: party, ships, lead: "flagship" });
const fight = (seed) => createBattle({ seed, frame: { at: [0, 0, MOON + 2600], up: [0, 0, 1], ahead: [1, 0, 0] }, balls: [{ at: new THREE.Vector3(), r: MOON, low: 126, km: 6 }], sides: [fleet("a", { flagship: 1, battleship: 2, carrier: 1, warship: 8, raider: 50 }), fleet("b", { flagship: 1, battleship: 2, carrier: 1, warship: 8, raider: 50 })] });

test("a wall has a place for each, and none near another", () => {
  for (const many of [1, 4, 12, 46]) { const wall = wallOf(many); assert.equal(wall.length, many); for (let n = 0; n < many; n += 1) for (let k = 0; k < n; k += 1) assert.ok(Math.hypot(cellOf(n, wall).x - cellOf(k, wall).x, cellOf(n, wall).y - cellOf(k, wall).y) >= LINE.high); }
});
test("large ships never go into one another or near the moon, whatever their fleets set out to do, and keep their distance from the others", () => {
  const plans = new Set();
  for (let seed = 1; seed <= 5; seed += 1) {
    const state = fight(seed); state.sides.forEach(({ plan }) => plans.add(plan));
    while (!state.over && state.seconds < 100) {
      stepBattle(state, null, dt); state.events.length = 0; if (Math.round(state.seconds / dt) % 15) continue; const large = state.large.filter((one) => there(one) && !one.leaves);
      for (const one of large) { assert.ok(one.at.length() > MOON + 1000); for (const it of large) if (it !== one) assert.ok(one.at.distanceTo(it.at) > one.k.half[2] + it.k.half[2], `${one.kind} and ${it.kind} at ${Math.round(state.seconds)} s, ${seed}`); }
      for (const one of state.ships) if (there(one) && !one.aboard && state.seconds > one.comes) assert.ok(one.at.length() > MOON + 200);
    }
  }
  assert.ok(plans.size >= 3); for (const plan of plans) assert.ok(["hold", "flank", "focus", "screen"].includes(plan));
});
test("a few large ships alone have no plan", () => { const state = createBattle({ seed: 3, frame: { at: [0, 0, 9000], up: [0, 0, 1], ahead: [1, 0, 0] }, balls: [], sides: [{ party: "a", ships: { warship: PLANS.least - 1 } }, { party: "b", ships: { warship: PLANS.least - 1 } }] }); assert.deepEqual(state.sides.map(({ plan }) => plan), ["", ""]); });
test("the moon under a battle is large beside its ships, and the giant stands where it stood in the sky", () => {
  const place = { begin: { at: [0, 0, 440], ahead: [1, 0, 0] }, giant: {}, balls: [{ r: 400, low: 9, km: 6 }, { at: [6000, 0, 1500], r: 1900, low: 60, km: 30 }] }, its = withBattle(place), way = (from, at) => new THREE.Vector3(...at).sub(new THREE.Vector3(...from)).normalize();
  assert.ok(its.balls[0].r > 5000); assert.ok(way([0, 0, 1000], place.balls[1].at).angleTo(way(its.battle.at, its.balls[1].at)) < 1e-6);
});
