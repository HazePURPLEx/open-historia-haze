import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { METRES, SHIP_METRES } from "../../../../runtime/space/shipSizes.js";
import { SHIPS } from "../flight.js";
import { createBattle, frontOf, giveOrder, metShip, powerOf, pushPower, stepBattle, there } from "./battle.js";
import { FIGHT, KINDS } from "../../../../runtime/space/battleKinds.js";
import { ENGINES, FIRST_DESIGN, HULLS } from "../../../../runtime/space/age/design.js";
import { cruiserOf } from "./designed.js";
import { bake } from "./models.js";

const dt = 1 / 30, balls = [{ at: new THREE.Vector3(), r: 400, low: 20, km: 6 }], frame = { at: [0, 3000, 0], up: [0, 1, 0], ahead: [1, 0, 0] };
const OURS = { party: "you", name: "A", ships: { cruiser: 1, fighter: 4 }, mends: true }, THEIRS = { party: "other:x", name: "B", ships: { warship: 1, raider: 6 }, lead: "warship" };
const make = ({ sides = [OURS, THEIRS], you = null, seed = 7 } = {}) => createBattle({ seed, frame, balls, sides, you: you && { side: 0, craft: { key: you, row: SHIPS[you] } } });
const idle = (state) => ({ x: 0, y: 0, aim: { from: state.you.at.clone(), way: frontOf(state.you) }, muzzles: [new THREE.Vector3(0, 0, -1)] });
const run = (state, seconds, input = null) => { for (let n = 0; n < seconds / dt && !state.over; n += 1) stepBattle(state, state.you ? { ...idle(state), ...input } : null, dt); return state; };

test("a battle nobody flies in ends by itself, and every ship is accounted for", () => {
  const { over, ships } = run(make(), 400); assert.ok(over, "it ended"); assert.ok(["you", "other:x"].includes(over.won)); assert.equal(over.hit.hard, 0);
  over.sides.forEach((side, n) => { const sent = Object.values(side.ships).reduce((a, b) => a + b), down = Object.values(side.downed).reduce((a, b) => a + (b || 0), 0); assert.equal(sent, down + side.fled + ships.filter((one) => one.side === n && there(one)).length); });
});
test("the same seed gives the same battle", () => assert.deepEqual(run(make({ seed: 3 }), 400).over, run(make({ seed: 3 }), 400).over));
test("the sides can be anybody: two others fight, three at once, and those who aren't enemies leave each other be", () => {
  const two = run(make({ sides: [{ ...THEIRS, party: "country:a" }, { ...THEIRS, party: "other:b" }] }), 400).over; assert.ok(two && two.won !== "you");
  const three = make({ sides: [{ ...OURS, against: [2] }, { ...THEIRS, party: "country:a", lead: "", against: [2] }, { ...THEIRS, against: [0, 1] }] }), names = new Map(three.ships.map((one) => [one.id, one])); run(three, 60);
  for (const one of three.ships) if (one.goal && names.get(one.goal)) assert.ok(one.side === 2 || names.get(one.goal).side === 2);
});
test("when the ship that leads falls, the rest of its side leave; a side that mends loses none for good", () => {
  const state = make(), lead = state.ships.find((one) => one.kind === "warship"); run(state, 5); lead.shield = 0; lead.hull = 1; run(state, 60);
  assert.ok(state.sides[1].routed); assert.equal(state.over.how, "fled"); assert.ok(state.over.sides[1].fled > 0); for (const one of state.ships) if (one.side === 0) assert.equal(one.dying, 0);
});
test("he can lose: his ship goes down, the battle ends, and it tells how hard he was hit", () => {
  const state = make({ you: "kestrel" }); run(state, 1); state.you.shield = 0; state.you.hull = 0.5; state.ships.filter((one) => one.kind === "raider").forEach((one) => { one.at.copy(state.you.at).addScaledVector(state.sides[0].face, 60); one.goal = state.you.id; one.next = 99; }); run(state, 120);
  assert.equal(state.over.how, "beaten"); assert.equal(state.over.won, ""); for (const side of state.over.sides) assert.deepEqual(Object.keys(side.downed).filter((kind) => !(kind in side.ships)), []); assert.ok(state.over.hit.where.length);
});
test("his orders: all of them, only some, and they reach the ships", () => {
  const state = make({ you: "anvil" }), mine = state.ships.filter((one) => one.side === 0 && !one.you), foe = state.ships.find((one) => one.kind === "warship"); run(state, 4);
  giveOrder(state, { do: "attack", on: foe.id }); run(state, 0.2); for (const one of mine) if (there(one)) assert.equal(one.goal, foe.id);
  giveOrder(state, { do: "go", at: state.you.at.clone() }, [mine[0].id]); assert.equal(mine[0].order.do, "go"); assert.equal(mine[1].order, null);
});
test("power: what he pushes it to does more, the others a little less, and the same key takes it back", () => {
  const state = make({ you: "kestrel" }); assert.equal(powerOf(state, "guns"), 1); pushPower(state, "guns"); assert.equal(powerOf(state, "guns"), FIGHT.power); assert.equal(powerOf(state, "engine"), FIGHT.less); pushPower(state, "guns"); assert.equal(powerOf(state, "engine"), 1);
});
test("a shot meets a ship where it is, and not beside it", () => {
  const state = make(), one = state.ships.find((it) => it.kind === "warship"), from = one.at.clone().add(new THREE.Vector3(0, 100, 0)), down = new THREE.Vector3(0, -1, 0);
  assert.ok(Math.abs(metShip(from, down, one) - (100 - one.k.half[1])) < 0.5); assert.equal(metShip(from.clone().add(new THREE.Vector3(0, 0, 60)), down, one), null);
});
test("every ship is drawn as long as it really is, and its guns stand on it", () => {
  for (const [kind, metres] of [["cruiser", SHIP_METRES.cruiser], ["flagship", SHIP_METRES.flagship], ["warship", 170], ["gunboat", 70]]) {
    const { shape } = bake(KINDS[kind].look); shape.computeBoundingBox(); const { min, max } = shape.boundingBox; assert.ok(Math.abs((max.z - min.z) * METRES - metres) < metres * 0.01, kind); assert.ok(Math.abs(KINDS[kind].half[2] * 2 * METRES - metres) < metres * 0.08, kind);
    for (const { at } of KINDS[kind].guns) for (const [x, y, z] of at) assert.ok(x >= min.x && x <= max.x && y >= min.y - 0.15 && y <= max.y && z >= min.z - 0.1 && z <= max.z, `${kind} gun`);
  }
});
test("an engineer aboard has his shield back sooner, and harms nothing else", () => {
  const back = (mend) => { const state = createBattle({ seed: 7, frame, balls, sides: [{ party: "you", name: "", ships: {}, mends: true }, { party: "other:x", name: "", ships: { gunboat: 1 }, lead: "gunboat" }], you: { side: 0, craft: { key: "kestrel", row: SHIPS.kestrel, ...(mend ? { mend } : {}) } }, rules: { waits: 999 } }); state.you.shield = 10; run(state, 2); return state.you; };
  const alone = back(0), helped = back(2); assert.ok(Math.abs((helped.shield - 10) / (alone.shield - 10) - 2) < 1e-6); assert.equal(helped.full, alone.full); assert.equal(helped.hull, alone.hull);
});
test("Cruisers of his own design are as strong as any, as long, and carry every gun on their plates", () => {
  for (const hull of Object.keys(HULLS)) for (const engine of Object.keys(ENGINES)) {
    const { k, how } = cruiserOf({ ...FIRST_DESIGN, hull, engine, gun: "missile" }), of = KINDS.cruiser; for (const word of ["hull", "shield", "speed", "turn", "worth", "big", "name"]) assert.equal(k[word], of[word]);
    assert.ok(Math.abs(k.half[2] * 2 * METRES - SHIP_METRES.cruiser) < 0.5); assert.deepEqual(k.guns.map(({ at, ...rest }) => [at.length, rest]), of.guns.map(({ at, ...rest }) => [at.length, rest])); assert.ok(bake(k.look, how).engines.length > 0);
    for (const { at } of k.guns) for (const [x, y, z, face] of at) { assert.ok(Math.abs(x) <= k.half[0] && Math.abs(z) <= k.half[2] && Math.abs(y) <= k.half[1], `${hull} ${engine}`); assert.ok(face); }
  }
  const state = make({ sides: [{ ...OURS, looks: { cruiser: cruiserOf(FIRST_DESIGN).k } }, THEIRS] }); assert.equal(state.ships[0].k.look.startsWith("design-"), true); assert.ok(run(state, 400).over);
});
