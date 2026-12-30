import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { WITS } from "../../../../runtime/space/battleKinds.js";
import { SHIPS } from "../flight.js";
import { aimAhead, chooseNext, chosenOf, createBattle, dodge, dodgeReady, frontOf, stepBattle, there } from "./battle.js";

const dt = 1 / 30, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const make = ({ ours = {}, theirs = { raider: 8 }, lead = "raider", seed = 4, ship = "kestrel" } = {}) => createBattle({ seed, frame: { at: [0, 3000, 0], up: [0, 1, 0], ahead: [1, 0, 0] }, balls: [{ at: V(), r: 400, low: 20, km: 6 }], sides: [{ party: "you", name: "", ships: ours, mends: true }, { party: "p", name: "P", ships: theirs, lead }], you: { side: 0, craft: { key: ship, row: SHIPS[ship] } } });
const go = (state, seconds, each = null, more = {}) => { for (let n = 0; n < seconds / dt && !state.over; n += 1) { const way = frontOf(state.you), one = chosenOf(state); stepBattle(state, { x: 0, y: 0, ahead: true, aim: { from: state.you.at.clone(), way }, muzzles: [V(0, 0, -1)], ...more, ...(more.at && one ? { aim: { from: state.you.at.clone(), way: one.at.clone().sub(state.you.at).normalize() } } : {}) }, dt); each?.(state); } return state; };
const raiders = (state) => state.ships.filter((one) => one.kind === "raider" && there(one));

test("never more than so many of them go for him at once, but for the one that covers another", () => {
  let most = 0; go(make(), 40, (state) => { most = Math.max(most, raiders(state).filter((one) => one.part === "run" && one.mode !== "away").length); }); assert.ok(most >= 2 && most <= WITS.atOnce + 1, String(most));
});
test("where only small ships came, the first one down doesn't end it: the rest run once enough are gone", () => {
  const state = make(); go(state, 3); const kill = () => { const one = raiders(state)[0]; one.hull = 0.01; while (there(one)) { state.shots.push({ kind: "bolt", by: state.you.id, side: 0, at: one.at.clone().add(V(-30, 0, 0)), way: V(1800, 0, 0).add(one.way), harm: 5, left: 1, lives: 1, wide: 0, after: 0 }); go(state, dt); } };
  for (let n = 1; n <= 5; n += 1) { assert.equal(state.sides[1].routed, 0, `after ${n - 1}`); kill(); } assert.ok(state.sides[1].routed > 0);
});
test("one he has in his sights and shoots at swerves, and one that is badly hit goes back for a while", () => {
  const state = make({ theirs: { raider: 2 } }); go(state, 8); const [one] = raiders(state); one.eyed = 1; go(state, 0.2, () => { one.eyed = 1; }); assert.ok(one.jinkTo > 0); one.hull = one.k.hull * WITS.breaks * 0.9; go(state, 0.1); assert.equal(one.mode, "away"); assert.equal(one.part, "wait"); go(state, WITS.away + 1); assert.notEqual(one.mode, "away");
});
test("a dodge throws him aside, missiles lose him, and he must wait before the next", () => {
  const state = make(); go(state, 1); state.shots.push({ kind: "missile", by: 0, side: 1, at: state.you.at.clone().add(V(300, 0, 0)), way: V(1, 0, 0), quick: 100, harm: 5, left: 5, lives: 5, wide: 0, after: state.you.id }); const right = V(1, 0, 0).applyQuaternion(state.you.turn), was = state.you.way.dot(right);
  assert.equal(dodge(state, 1), true); assert.ok(state.you.way.dot(right) - was > WITS.dodge * 0.9); assert.equal(state.shots.at(-1).after, 0); assert.equal(dodge(state, -1), false); assert.ok(dodgeReady(state) < 0.1); go(state, WITS.dodgeEvery + 0.1); assert.equal(dodgeReady(state), 1); assert.equal(dodge(state, -1), true);
});
test("he always has somebody chosen, takes the next one by himself, and it stays that one until it is gone", () => {
  const state = make(); go(state, 3); assert.ok(chosenOf(state)); const seen = new Set(); for (let n = 0; n < 16; n += 1) seen.add(chooseNext(state).id); assert.equal(seen.size, 8); const { chosen } = state; go(state, 4); assert.equal(state.chosen, chosen); state.byId.get(chosen).gone = true; go(state, 0.1); assert.notEqual(state.chosen, chosen); assert.ok(chosenOf(state));
});
test("where he must aim lies ahead of one that flies across, and aiming there is aiming at it", () => {
  const state = make(); go(state, 3); const one = chooseNext(state); one.at.copy(state.you.at).add(V(200, 0, 0)); one.way.set(0, 0, 90); const at = aimAhead(state); assert.ok(Math.abs(at.z - one.at.z - (90 * 200) / SHIPS.kestrel.shot.quick) < 0.5);
  for (const it of raiders(state)) if (it !== one) it.at.set(9000, 3000, 9000); stepBattle(state, { x: 0, y: 0, aim: { from: state.you.at.clone(), way: at.sub(state.you.at).normalize() }, muzzles: [V(0, 0, -1)] }, 0.0001); assert.equal(state.aimed, one);
});
test("whoever stays where he is has them all at him, and flying straight on doesn't leave them behind", () => {
  const still = make(); go(still, 12, null, { ahead: false }); assert.ok(raiders(still).filter((one) => one.part === "run" && one.mode !== "away").length > WITS.atOnce + 1 || still.you.shield < still.you.full); const on = make(); go(on, 60); assert.ok(on.you.down || on.you.shield < on.you.full || on.you.hull < on.you.k.hull);
});
test("his fighters go for whoever is after him, far more often than chance would have it", () => {
  let on = 0, all = 0, chance = 0; for (const seed of [9, 10, 11]) go(make({ ours: { fighter: 4 }, seed }), 25, (state) => { const foes = raiders(state), after = new Set(foes.filter((one) => one.goal === state.you.id && one.part === "run").map((one) => one.id)); if (!after.size) return; for (const one of state.ships) if (one.kind === "fighter" && there(one) && one.goal) { all += 1; chance += after.size / foes.length; if (after.has(one.goal)) on += 1; } }); assert.ok(on > chance * 1.35, `${on / all} beside ${chance / all}`);
});
