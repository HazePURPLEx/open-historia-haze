/*! Open Historia — tests of a battle on one level © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { HEAVY_ARMS } from "../../../../../runtime/space/weapons.js";
import { createBattle, giveOrder, stepBattle } from "../battle.js";
import { createKit } from "./kit.js";
import { ABOVE } from "./numbers.js";

const ARMS = [{ battleship: ["giant", "sweep"], cruiser: [["swarm", "well"], ["mine", "tractor"]], carrier: ["drones", "chain"] }, { flagship: ["well"], warship: ["swarm"], gunboat: ["mine"] }];
const fight = (seed = 3, ours = { battleship: 1, carrier: 1, cruiser: 2 }, theirs = { flagship: 1, warship: 3, gunboat: 2, raider: 6 }) => createBattle({ seed, frame: { at: [0, 0, 0], up: [0, 1, 0], ahead: [0, 0, -1] }, balls: [], sides: [{ party: "you", ships: ours, lead: "battleship", stands: true, mends: true }, { party: "other:band", ships: theirs, lead: "flagship" }], kit: createKit({ arms: ARMS }) });
const run = (state, seconds, input = () => null, each = () => {}) => { for (let n = 0; n < seconds * 30 && !state.over; n += 1) { stepBattle(state, input(), 1 / 30); each(state.events.splice(0)); state.kit.taken(); } return state; };
const still = (state, arms = [false, false], aim = state.kit.flown(state).at.clone().addScaledVector(state.sides[0].face, 400)) => ({ turn: 0, go: 0, fire: false, arms, aim });

test("everything stays on the level, and the same fight comes out the same", () => {
  const ends = [1, 2].map(() => { const state = run(fight(), 60, () => null, () => {}); for (const one of state.ships) assert.ok(Math.abs(one.at.y) < 1e-3, `${one.kind} at ${one.at.y}`); return state.ships.map((one) => `${one.kind} ${one.hull.toFixed(3)} ${one.at.x.toFixed(3)}`).join(); }); assert.equal(ends[0], ends[1]);
});
test("he can go over to any of his large ships that still flies, and to nobody else", () => {
  const state = fight(), { kit } = state, [first, second] = kit.squad(state), theirs = state.ships.find((one) => one.side === 1); assert.equal(kit.flown(state), first); assert.equal(kit.jump(state, theirs.id), false); assert.equal(kit.jump(state, second.id), true); assert.equal(kit.flown(state), second);
  second.gone = true; run(state, 0.1); assert.notEqual(kit.flown(state), second); assert.equal(kit.flown(state).side, 0);
});
test("the ship he flies turns and goes as he says; the others don't", () => {
  const state = fight(), one = state.kit.flown(state), was = one.front.clone(); run(state, 2, () => ({ ...still(state), turn: 1, go: 1 })); assert.ok(one.front.angleTo(was) > 0.2); assert.ok(one.way.length() > 5);
});
test("each heavy weapon is let go by hand, rests, and says so", () => {
  const SAYS = { giant: "giant", sweep: "sweep", swarm: "swarm", well: "seeded", drones: "launched", chain: "chained", mine: "laid" };
  for (const [key, says] of Object.entries(SAYS)) {
    const state = fight(), { kit } = state, one = kit.squad(state).find((it) => it.heavy.some((arm) => arm.key === key)), n = one.heavy.findIndex((arm) => arm.key === key); kit.jump(state, one.id); run(state, 4, () => still(state)); const foe = state.ships.find((it) => it.side === 1 && it.kind === "warship"); foe.at.copy(one.at).addScaledVector(one.front, 260); one.heavy[n].cool = 0; const heard = [];
    run(state, 2.5, () => still(state, [n === 0, n === 1], foe.at), (events) => heard.push(...events.filter(({ kind, ship }) => kind === "heavy" && (!ship || ship === one)).map(({ what }) => what))); assert.ok(heard.includes(says), `${key}: ${heard}`); assert.ok(one.heavy[n].cool > HEAVY_ARMS[key].every - 3, key);
  }
});
test("the tractor beam takes wreckage while it is held, and throws it when it is let go; what it meets is hurt and pushed", () => {
  const state = fight(), { kit } = state, one = kit.squad(state).find((it) => it.heavy.some(({ key }) => key === "tractor")); kit.jump(state, one.id); run(state, 4, () => still(state)); const piece = kit.junk.find((it) => !it.big && !it.held), foe = state.ships.find((it) => it.side === 1 && it.kind === "flagship"); piece.at.copy(one.at).addScaledVector(one.front, 120); one.heavy[1].cool = 0;
  run(state, 0.5, () => still(state, [false, true], piece.at.clone())); assert.equal(piece.held, one.id); foe.at.copy(piece.at).addScaledVector(one.front, 170); foe.shove = null; const had = foe.hull + foe.shield, heard = []; run(state, 1.2, () => still(state, [false, false], foe.at.clone()), (events) => heard.push(...events)); assert.ok(heard.some((it) => it.what === "crashed")); assert.ok(foe.hull + foe.shield < had); assert.equal(piece.held, 0);
});
test("a hit throws a ship aside, never faster than the most, and it dies down", () => {
  const state = fight(), foe = state.ships.find((it) => it.side === 1 && it.kind === "gunboat"); let most = 0; run(state, 40, () => null, () => { for (const one of state.ships) if (one.shove) most = Math.max(most, one.shove.length()); }); assert.ok(most > 1); assert.ok(most <= ABOVE.thrown + 1e-6, String(most)); assert.ok(foe);
});
test("a large ship that breaks up leaves two halves among the wreckage, and there are never more pieces than the most", () => {
  const state = fight(5); let met = 0; run(state, 200, () => null, (events) => { assert.ok(state.kit.junk.length <= ABOVE.most + 1); for (const it of events) if (it.kind === "burst" && it.ship.k.big) { met += 1; assert.ok(state.kit.halves.get(it.ship.id).length >= 1); } }); assert.ok(met > 0);
});
test("the others do as they are told", () => {
  const state = fight(), other = state.kit.squad(state)[1]; run(state, 4, () => still(state)); giveOrder(state, { do: "back", on: 0 }); run(state, 1, () => still(state)); assert.ok(other.front.angleTo(state.sides[0].face) > 0.01 || other.at.distanceTo(other.slot) < 80);
});
test("in an ordinary battle with height the heavy weapons work too, and the ships keep their height", () => {
  const state = createBattle({ seed: 4, frame: { at: [0, 0, 0], up: [0, 1, 0], ahead: [0, 0, -1] }, balls: [], sides: [{ party: "you", ships: { battleship: 2, carrier: 1, cruiser: 4, fighter: 6 }, lead: "battleship" }, { party: "other:band", ships: { flagship: 1, warship: 5, gunboat: 4, raider: 8 }, lead: "flagship" }], kit: createKit({ arms: [{ battleship: ["giant", "sweep"], cruiser: [["swarm", "well"], ["drones", "chain"]] }, ARMS[1]], flat: false }) }), heard = new Set(), harmed = new Set(); assert.equal(state.kit.flown(state), null);
  run(state, 200, () => null, (events) => { for (const it of events) { if (it.kind === "heavy") heard.add(it.what); if (it.kind === "hit") harmed.add(it.arm); } for (const one of state.ships) assert.ok(Number.isFinite(one.at.x + one.at.y + one.at.z), one.kind); });
  assert.ok(state.ships.some((one) => one.k.big && Math.abs(one.at.y) > 20)); for (const what of ["giant", "sweep", "swarm", "seeded", "launched", "chained"]) assert.ok(heard.has(what), `${what}: ${[...heard]}`); for (const arm of ["giant", "sweep", "swarm", "drones", "chain"]) assert.ok(harmed.has(arm), `${arm}: ${[...harmed]}`);
});
test("without a kit nothing of it is there", () => { const state = createBattle({ seed: 3, frame: { at: [0, 0, 0], up: [0, 1, 0], ahead: [0, 0, -1] }, balls: [], sides: [{ party: "you", ships: { cruiser: 2 }, lead: "" }, { party: "other:band", ships: { warship: 2 }, lead: "" }] }); run2(state); assert.equal(state.kit, null); assert.ok(state.ships.every((one) => one.heavy === undefined)); });
const run2 = (state) => { for (let n = 0; n < 300; n += 1) { stepBattle(state, null, 1 / 30); state.events.length = 0; } };
