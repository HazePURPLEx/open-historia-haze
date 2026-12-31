/*! Open Historia — tests of a world's cannons and shield in a battle © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Space/fly/battle/defended.test.js
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { SHIPS } from "../flight.js";
import { battleBy, nearestTo, theirsAt } from "../defence/theirs.js";
import { createBattle, stepBattle, there } from "./battle.js";

const R = 1109.5, V = (...p) => new THREE.Vector3(...p), its = theirsAt(R), HIM = its.gates[0].at.map((v) => v * 1.2), RULES = { defence: { opens: 3, aims: 1.5, shieldMends: 150 }, posts: { cannon: { hull: 900, harm: 90, every: 6, reach: 940 }, sea: { hull: 600, harm: 60, every: 5, reach: 470 } } };
const fight = ({ ships = {}, cannons = 4, seas = [], shield = 12000, whole = false, key = "kestrel", ours = {}, seed = 3, rules = RULES } = {}) => {
  const { battle } = battleBy(HIM, R), start = battle.at.map((v, n) => v - battle.ahead[n] * 520), near = nearestTo(its.cannons, start).slice(0, cannons);
  return createBattle({ seed, frame: battle, balls: [{ at: V(), r: R, low: 30, km: 6.4 }], rules, ring: { axis: V(...battle.up), r: (1450 * R) / 1000 }, sides: [{ party: "you", name: "", ships: ours, mends: true }, { party: "other:liss", name: "The Liss", ships: { ...ships, ...(near.length ? { cannon: near.length } : {}), ...(seas.length ? { sea: seas.length } : {}) }, lead: ships.flagship ? "flagship" : "", defence: { cannons: near, seas, shield: shield ? { at: [0, 0, 0], r: its.shield, holds: shield } : null, whole } }], you: { side: 0, craft: { key, row: SHIPS[key] } } });
};
const idle = (state, more = {}) => ({ x: 0, y: 0, aim: { from: state.you.at.clone(), way: V(0, 0, -1).applyQuaternion(state.you.turn) }, muzzles: [V(0, 0, -1)], ...more }), run = (state, seconds, input = () => ({}), dt = 1 / 30) => { const seen = []; for (let t = 0; t < seconds && !state.over; t += dt) { stepBattle(state, idle(state, input(state)), dt); seen.push(...state.events.splice(0)); } return seen; };
const at = (state, one) => { const from = state.you.at.clone(); return { from, way: one.clone().sub(from).normalize() }; };

test("the plan of them: 28 cannons on both faces of the ring, seven gates, six sea cannons on the sea", () => {
  assert.equal(its.cannons.length, 28); assert.equal(its.gates.length, 7); assert.equal(its.seas.length, 6); for (const one of its.seas) assert.ok(Math.abs(V(...one.at).length() - R - 5) < 0.6, one.town);
  for (const one of its.cannons) { const off = V(...one.at).length(); assert.ok(off > its.shield && off < 1.6 * R); }
});
test("cannons open first, then show where they will hit, and only then fire", () => {
  const state = fight({ shield: 0 }), seen = run(state, 9), first = seen.find(({ kind }) => kind === "aims"), ray = seen.find(({ kind }) => kind === "ray"); assert.ok(first && ray); assert.ok(seen.indexOf(first) < seen.indexOf(ray));
  const early = fight({ shield: 0 }); assert.ok(!run(early, 2.9).some(({ kind }) => ["aims", "ray"].includes(kind)));
});
test("whoever stands still is hit for 90, whoever leaves the line isn't", () => {
  const still = fight({ shield: 0, cannons: 1 }), hits = run(still, 12).filter((one) => one.kind === "hit" && one.ship.you); assert.ok(hits.length >= 1); assert.equal(hits[0].much, 90);
  const quick = fight({ shield: 0, cannons: 1 }); let turn = 0; const got = run(quick, 20, (state) => { const mark = state.ships.find((one) => one.mark); turn = mark ? 1 : 0; return { ahead: true, boost: false, right: turn > 0, x: turn * 0.8 }; }).filter((one) => one.kind === "hit" && one.ship.you); assert.ok(got.length <= 1, `${got.length} hits`);
});
test("a cannon is broken after 900 of harm and shoots no more, and the battle says which", () => {
  const state = fight({ shield: 0, cannons: 1, key: "anvil" }), goal = state.ships.find((one) => one.kind === "cannon"); state.you.hull = 1e6; state.you.at.copy(goal.at).addScaledVector(goal.up, 160); state.you.k = { ...state.you.k, hull: 1e6 };
  run(state, 90, (now) => { now.you.at.copy(goal.at).addScaledVector(goal.up, 160); return { fire: true, aim: at(now, goal.at) }; }); assert.equal(there(goal), false); assert.deepEqual(state.over.broken, [{ what: "cannon", n: goal.n }]); assert.equal(state.over.won, "you"); assert.deepEqual(state.over.sides[1].downed, { cannon: 1 });
});
test("the shield stops his ship and his shots, mends when left alone, and once broken he comes through", () => {
  const state = fight({ cannons: 0, whole: true }), wall = state.ships.find((one) => one.k.wall), down = () => state.you.at.clone().normalize(); state.you.at.copy(down().multiplyScalar(its.shield + 60)); state.you.hull = 1e9;
  const heads = (now) => { now.you.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(now.you.at, V(), V(0, 1, 0.1).normalize())); return { ahead: true, fire: true, aim: at(now, V()) }; };
  run(state, 12, heads); assert.ok(state.you.at.length() > its.shield - 0.5, `${state.you.at.length()} of ${its.shield}`); assert.ok(wall.hull < 12000 && wall.hull > 11000, `the shield holds ${wall.hull}`); const had = wall.hull;
  run(state, 3); assert.ok(wall.hull > had + 200); wall.hull = 1; const seen = run(state, 6, heads); assert.ok(seen.some(({ kind }) => kind === "shieldBroken")); assert.ok(state.you.at.length() < its.shield - 5); run(state, 4); assert.deepEqual(state.over.broken, [{ what: "shield" }]); assert.equal(state.over.won, "you"); assert.deepEqual(state.over.sides[1].downed, {});
});
test("an attack is over when the fleet is beaten, though the shield still stands; in a war it has to be broken too", () => {
  for (const whole of [false, true]) { const state = fight({ ships: { flagship: 1, warship: 1 }, cannons: 0, whole }); for (const one of state.ships) if (one.side === 1 && !one.k.post) { one.gone = true; } run(state, 5); assert.equal(Boolean(state.over), !whole); }
});
test("a sea cannon shoots at whoever is over it, and not at one behind the world", () => {
  const sea = its.seas[0], state = fight({ cannons: 0, seas: [sea], shield: 0 }), up = V(...sea.up); state.you.hull = 1e6; const hold = (off) => (now) => { now.you.at.copy(V(...sea.at)).addScaledVector(up, off); now.you.way.set(0, 0, 0); return {}; };
  assert.ok(run(state, 14, hold(260)).some((one) => one.kind === "hit" && one.ship.you && one.much === 60)); const far = fight({ cannons: 0, seas: [sea], shield: 0 }); assert.ok(!run(far, 14, hold(-2 * R - 400)).some((one) => one.kind === "ray"));
});
test("a whole war for a minute: nobody flies into the ring or the world, and nothing breaks", () => {
  const state = fight({ ships: { flagship: 3, warship: 12, fighter: 30 }, cannons: 8, seas: its.seas, whole: true, ours: { cruiser: 4, fighter: 12 }, key: "bastion" }), axis = V(...battleBy(HIM, R).battle.up); let near = 1e9, low = 1e9, slowest = 0; state.you.hull = 1e6;
  for (let t = 0; t < 60; t += 1 / 30) { const from = performance.now(); stepBattle(state, idle(state, { ahead: true, x: 0.2 }), 1 / 30); slowest = Math.max(slowest, performance.now() - from); state.events.length = 0; if (t > 4) for (const one of state.ships) if (one.side === 1 && !one.k.post && there(one)) { const h = one.at.dot(axis), flat = one.at.clone().addScaledVector(axis, -h).length(); near = Math.min(near, Math.hypot(flat - 1.45 * R, h)); low = Math.min(low, one.at.length() - R); assert.ok(Number.isFinite(one.at.x)); } }
  assert.ok(near > 25, `nearest to the middle of the ring: ${near.toFixed(1)}`); assert.ok(low > 60, `lowest: ${low.toFixed(1)}`);
});
