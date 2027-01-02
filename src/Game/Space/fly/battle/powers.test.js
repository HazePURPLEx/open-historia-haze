import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { SHIPS } from "../flight.js";
import { createBattle, frontOf, power, stepBattle, there } from "./battle.js";
import { battlePowers } from "../../../../runtime/powerSpace.js";
import { battleRules } from "../../../../runtime/space/age/battles.js";
import { inBubble, paceOf, POWERS, powersTold } from "./powers.js";

const dt = 1 / 30, balls = [{ at: new THREE.Vector3(), r: 400, low: 20, km: 6 }], frame = { at: [0, 3000, 0], up: [0, 1, 0], ahead: [1, 0, 0] }, ALL = ["bubble", "leaps", "slows"];
const make = ({ powers = ALL, theirs = { raider: 8 }, ours = {}, seed = 7, rules } = {}) => createBattle({ seed, rules, frame, balls, sides: [{ party: "you", name: "A", ships: ours }, { party: "other:x", name: "B", ships: theirs, stands: true }], you: { side: 0, craft: { key: "kestrel", row: SHIPS.kestrel, powers } } });
const idle = (state) => ({ x: 0, y: 0, aim: { from: state.you.at.clone(), way: frontOf(state.you) }, muzzles: [new THREE.Vector3(0, 0, -1)] });
const run = (state, seconds, each = () => {}) => { for (let n = 0; n < seconds / dt && !state.over; n += 1) { stepBattle(state, idle(state), dt); each(state); state.events.length = 0; } return state; };
const near = (state, far = 120) => { const { you } = state, foes = state.ships.filter((one) => one.side === 1); foes.forEach((one, n) => { one.comes = 0; one.at.copy(you.at).addScaledVector(frontOf(you), far + n * 40); }); return foes; };
const sumOf = (state) => state.ships.map(({ at, hull, shield }) => [...at.toArray(), hull, shield]);

test("without powers, and with powers he doesn't use, a battle is the same", () => { assert.deepEqual(sumOf(run(make({ powers: null }), 30)), sumOf(run(make(), 30))); assert.equal(make({ powers: null }).powers, null); assert.equal(make({ powers: ["fly", "toString"] }).powers, null); assert.equal(power(make({ powers: ["slows"] }), "bubble"), "none"); });
test("in the bubble nothing hurts him, for ten seconds, and then not again for sixty", () => {
  const state = make({ theirs: { raider: 20 } }); run(state, 12); const { you } = state; you.shield = 0; you.hull = 1; you.down = 0; if (state.ends) return assert.fail("already over"); assert.equal(power(state, "bubble"), ""); assert.ok(inBubble(state)); let hits = 0;
  for (let n = 0; n < 9.9 / dt; n += 1) { stepBattle(state, idle(state), dt); hits += state.events.filter((one) => one.kind === "hit" && one.ship === you).length; state.events.length = 0; assert.equal(you.hull, 1); } assert.ok(hits > 0, "they did hit it"); assert.equal(power(state, "bubble"), "rests");
  state.ships.forEach((one) => { if (one.side === 1) one.comes = 1e9; }); run(state, 0.3); assert.ok(!inBubble(state)); run(state, 58); assert.equal(power(state, "bubble"), "rests"); run(state, 3); assert.equal(power(state, "bubble"), "");
});
test("lightning leaps to five at the most, spares his own, and needs somebody to strike", () => {
  const state = make({ ours: { fighter: 6 } }); run(state, 1); for (const one of state.ships) if (one.side === 1) one.comes = 1e9; assert.equal(power(state, "leaps"), "nobody"); assert.equal(powersTold(state).leaps.ready, 1);
  near(state); const ours = state.ships.filter((one) => one.side === 0).map(({ hull, shield }) => [hull, shield]); assert.equal(power(state, "leaps"), ""); assert.equal(state.ships.filter((one) => one.side === 1 && !there(one)).length, POWERS.leaps.most, "an ordinary small ship doesn't survive it"); assert.deepEqual(state.ships.filter((one) => one.side === 0).map(({ hull, shield }) => [hull, shield]), ours);
  assert.equal(state.events.find((one) => one.kind === "leapt").points.length, 6); assert.equal(power(state, "leaps"), "rests");
});
test("slow time: the others go five times slower, he and his shots don't", () => {
  const state = make(), { you } = state; run(state, 4); assert.equal(power(state, "slows"), ""); assert.equal(paceOf(state), 1 / 5); const was = state.seconds, from = you.at.clone(), foe = state.ships.find((one) => one.side === 1 && there(one)), its = foe.at.clone(), quick = foe.way.length();
  const input = { ...idle(state), ahead: true, fire: true }; you.way.copy(frontOf(you)).multiplyScalar(60); let shot = null, at = null; for (let n = 0; n < 1 / dt; n += 1) { stepBattle(state, input, dt); if (!shot) { shot = state.shots.find((one) => one.his); at = shot?.at.clone(); } else if (at) { assert.ok(Math.abs(shot.at.distanceTo(at) - shot.way.length() * dt) < 1, "his shot keeps its speed"); at = null; } }
  assert.ok(Math.abs(state.seconds - was - 0.2) < 0.01); assert.ok(foe.at.distanceTo(its) < quick * 0.2 * 1.6, "it crawls"); assert.ok(you.at.distanceTo(from) > 30, "he doesn't"); run(state, 9.5); assert.equal(paceOf(state), 1); assert.equal(power(state, "slows"), "rests"); assert.ok(powersTold(state).slows.wait >= 29);
});
test("the Rules & AI page has every number of them, and a deleted one holds nothing back", () => {
  const same = (one, other) => { for (const [key, value] of Object.entries(other)) if (typeof value === "object") same(one[key], value); else assert.ok(Math.abs(one[key] - value) < 1e-9, `${key}: ${one[key]}, ${value}`); }; same(battleRules({}).powers, POWERS); same(POWERS, battleRules({}).powers);
  const off = Object.fromEntries(["bubble", "bubble-rests", "leaps", "leaps-rests", "leaps-reach", "leaps-next", "leaps-beside", "leaps-harm", "leaps-large", "slows", "slows-lasts", "slows-rests"].map((id) => [`h-${id}`, ""])), state = make({ theirs: { raider: 8, warship: 1 }, rules: battleRules({ builtInRules: off }) }); run(state, 4);
  near(state, 900); assert.equal(power(state, "leaps"), ""); assert.equal(state.ships.filter((one) => one.side === 1 && there(one)).length, 0, "all of them"); assert.notEqual(power(state, "leaps"), "rests");
  const long = make({ theirs: { raider: 8 }, rules: battleRules({ builtInRules: off }) }); run(long, 4); assert.equal(power(long, "bubble"), ""); assert.equal(power(long, "slows"), ""); run(long, 90); assert.ok(inBubble(long) && paceOf(long) === 1 / 1000); for (const one of long.ships) assert.ok([...one.at.toArray(), one.hull].every(Number.isFinite)); assert.ok(Object.values(powersTold(long)).every(({ on, ready }) => Number.isFinite(on) && Number.isFinite(ready)));
  const few = make({ rules: battleRules({ builtInRules: { "h-leaps": "2" } }) }); run(few, 4); near(few); power(few, "leaps"); assert.equal(few.events.find((one) => one.kind === "leapt").ships.length, 2);
});
test("whoever has such a power has it in a battle, whatever it is called, and not while it is switched off", () => {
  const world = (setting) => ({ character: { powers: [{ name: "Glass Hour", space: "slows", settings: "Off, On", setting }, { name: "Shield" }] } }); assert.deepEqual(battlePowers(world("On")), [{ does: "slows", name: "Glass Hour" }]); assert.deepEqual(battlePowers(world("Off")), []); assert.deepEqual(battlePowers({}), []);
});
