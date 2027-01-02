/*! Open Historia: tests of the weapons of a battle, the shields and who counts as stronger © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { KINDS, MIX, SHIELD } from "../../../../runtime/space/battleKinds.js";
import { above, aboveSaid, classOf, WEAPONS, WEIGHT } from "../../../../runtime/space/weapons.js";
import { createBattle, stepBattle } from "./battle.js";
import { broken, mendSides, shieldAt, sideAt, wearSide } from "./shields.js";

const make = (a, b, { ages = [1, 1], stands = true, seed = 3 } = {}) => createBattle({ seed, frame: { at: [0, 0, 8000], up: [0, 0, 1], ahead: [1, 0, 0] }, balls: [], sides: [{ party: "a", ships: a, age: ages[0], stands }, { party: "b", ships: b, age: ages[1], stands }] });
const run = (state, seconds, see = () => {}) => { while (!state.over && state.seconds < seconds) { stepBattle(state, null, 1 / 20); state.events.forEach((one) => see(one, state)); state.events.length = 0; } return state; };

test("a large ship's shield holds on each side by itself, and grows back slowly", () => {
  const [one] = make({ warship: 1 }, { warship: 1 }).ships, on = (x, z) => new THREE.Vector3(x, 0, z).applyQuaternion(one.turn).add(one.at), right = on(one.k.half[0], 0), left = on(-one.k.half[0], 0);
  assert.equal(sideAt(one, right), 2); assert.equal(sideAt(one, left), 3); assert.equal(sideAt(one, on(0, -one.k.half[2])), 0); assert.equal(sideAt(one, on(0, one.k.half[2])), 1);
  const met = wearSide(one, right, one.full, 10); assert.ok(met.broke && met.left > 0); assert.ok(broken(one, right)); assert.equal(shieldAt(one, left), 1);
  mendSides(one, 10 + SHIELD.back - 1, 1, 4); assert.ok(broken(one, right)); mendSides(one, 11 + SHIELD.back, 10, 4); assert.ok(Math.abs(shieldAt(one, right) - 10 * SHIELD.mends) < 1e-9);
});
test("rail guns wait for a shield to go, and then do most of the harm", () => {
  let rails = 0, held = 0; run(make({ battleship: 2 }, { battleship: 2 }), 200, (one, state) => { if (one.kind === "shot" && one.arm === "rail") { rails += 1; const goal = state.byId.get(one.ship.goal); if (goal && !goal.sides.some((v) => v <= 0.02)) held += 1; } }); assert.ok(rails > 5); assert.ok(held <= rails * 0.1, `${held} of ${rails}`);
});
test("every weapon on a mount is a row of the list", () => { for (const key of [...MIX, ...Object.values(KINDS).flatMap(({ mix = [] }) => mix)]) assert.ok(WEAPONS[key]?.harm > 0, key); for (const key of Object.values(KINDS).flatMap(({ guns }) => guns.map(({ kind }) => kind))) assert.ok(WEAPONS[key], key); for (const key of Object.keys(KINDS)) assert.ok(WEIGHT[key], key); });
test("a light shot does little to a heavy ship, a heavy one much to a light ship, and an older one next to nothing", () => {
  const big = { weight: 5 }; assert.ok(classOf({ load: 1 }, big) < 0.05); assert.ok(classOf({ load: 1 }, big, true) > classOf({ load: 1 }, big)); assert.ok(classOf({ load: 5 }, { weight: 1 }) > 4); assert.equal(classOf({ load: 3, age: 2 }, { weight: 3, age: 2 }), 1); assert.ok(classOf({ load: 3, age: 1 }, { weight: 3, age: 3 }) < 0.01); assert.ok(classOf({ load: 3, age: 3 }, { weight: 3, age: 1 }) > 10);
  assert.equal(aboveSaid(above({ weight: 4 }, { weight: 1 })), "far stronger than you"); assert.equal(aboveSaid(above({ weight: 1 }, { weight: 1 })), "");
});
test("fifty ships lose to one that is two ages ahead, and hardly scratch it", () => { const state = run(make({ gunboat: 50 }, { warship: 1 }, { ages: [1, 3] }), 900), one = state.ships.find(({ side }) => side === 1); assert.equal(state.over.won, "b"); assert.ok(one.hull > one.k.hull * 0.9); });
test("whoever never had a chance runs at once, unless they stand", () => { let said = 0; const state = run(make({ warship: 2 }, { warship: 2 }, { ages: [1, 3], stands: false }), 20, (one) => { said += one.kind === "hopeless" && one.side === 0; }); assert.equal(said, 1); assert.ok(state.sides[0].routed < 10); assert.equal(run(make({ warship: 2 }, { warship: 2 }, { ages: [1, 3] }), 12).sides[0].routed, 0); });
test("an ion cannon slows the guns of whom it hits", () => { const state = run(make({ flagship: 2 }, { flagship: 2 }), 90); assert.ok(state.ships.some((one) => one.jammed > 0)); });
test("small guns shoot missiles down, and the fleet that has the sky goes for the large ships", () => { let stopped = 0, rules = 0; run(make({ warship: 3, fighter: 40 }, { warship: 3, fighter: 6 }), 120, (one) => { stopped += one.kind === "stopped"; rules += one.kind === "rules" && one.side === 0; }); assert.ok(stopped > 3); assert.equal(rules, 1); });
