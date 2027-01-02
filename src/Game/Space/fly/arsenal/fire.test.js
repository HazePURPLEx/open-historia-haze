/*! Open Historia — tests: the weapons and the armor of a ship he flies himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { armorNow, ARMORS, fittedOf, gearByChance, gearOf, gearPrice, gearSaid, GRADES, isFitted, slotsOf, weaponNow, WEAPONS, withGear, withGearFitted, withGearOff, withoutGear } from "../../../../runtime/space/age/gear.js";
import { SHIPS } from "../flight.js";
import { createBattle, gunOfHis, stepBattle, there } from "../battle/battle.js";
import { choose, createTrigger } from "./fire.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), STEP = 1 / 60;
// A battle with nothing round it, that no one else shoots in: he looks at whatever he puts before himself.
const make = (keys, { theirs = { raider: 1 }, armor = null, grade = "common" } = {}) => {
  const state = createBattle({ seed: 3, frame: { at: V(0, 0, 0), up: V(0, 1, 0), ahead: V(0, 0, -1) }, balls: [{ at: V(0, -9000, 0), r: 400, low: 20, km: 6 }], rules: { waits: 1e9 }, sides: [{ party: "you", ships: {} }, { party: "other:x", ships: theirs }], you: { side: 0, craft: { key: "kestrel", row: SHIPS.kestrel, weapons: keys.map((item) => weaponNow({ item, grade })), armor: armor && armorNow({ item: armor, grade }) } } });
  const foes = state.ships.filter((one) => !one.you); for (const one of foes) one.comes = 0; state.seconds = 1; return { state, foes, you: state.you };
};
const ahead = (you, far, side = 0) => you.at.clone().add(V(side, 0, -far).applyQuaternion(you.turn));
// (They stay where they are put: `held` is what he holds down, `seconds` how long.)
const go = (state, seconds, second = false, at = null, still = true) => { const places = new Map(state.ships.map((one) => [one.id, one.at.clone()])); for (let t = 0; t < seconds; t += STEP) { const way = V(0, 0, -1).applyQuaternion(state.you.turn), aim = { from: state.you.at.clone(), way: at ? at.at.clone().sub(state.you.at).normalize() : way }; stepBattle(state, { x: 0, y: 0, aim, muzzles: [V(0, 0, -1)], second }, STEP); if (still) for (const one of state.ships) if (!one.you) { one.at.copy(places.get(one.id)); one.way.set(0, 0, 0); } } };
const lost = (one) => one.k.hull - one.hull + (one.full - one.shield);

test("the rail gun goes through everything in its line, and only once it has charged", () => {
  const { state, foes, you } = make(["rail"], { theirs: { raider: 3 } }); foes.forEach((one, n) => one.at.copy(ahead(you, 200 + n * 150)));
  go(state, 0.2, true, foes[0]); go(state, 0.1, false, foes[0]); assert.equal(state.down.his, 0, "a short press does nothing");
  go(state, 1.4, true, foes[0]); assert.equal(state.down.his, 0, "nothing leaves while it is held"); go(state, 0.05, false, foes[0]); assert.equal(state.down.his, 3);
});
test("the swarm marks many and each gets one", () => {
  const { state, foes, you } = make(["swarm"], { theirs: { raider: 8 } }); foes.forEach((one, n) => one.at.copy(ahead(you, 260, (n - 3.5) * 14)));
  go(state, 1.6, true); assert.equal(new Set(state.arsenal.marks).size, 8); go(state, 5, false); assert.ok(foes.filter((one) => one.hull < one.k.hull || !there(one)).length >= 7);
});
test("the scatter gun is deadly close and nothing far off", () => {
  const near = make(["scatter"], { theirs: { gunboat: 1 } }), far = make(["scatter"], { theirs: { gunboat: 1 } }); near.foes[0].at.copy(ahead(near.you, 30)); far.foes[0].at.copy(ahead(far.you, 320)); go(near.state, 1.2, true); go(far.state, 1.2, true); assert.ok(lost(near.foes[0]) > 120, String(lost(near.foes[0]))); assert.equal(lost(far.foes[0]), 0);
});
test("mines wait behind him for whoever comes near", () => {
  const { state, foes, you } = make(["mines"]); foes[0].at.copy(ahead(you, -40)); go(state, 0.05, true); assert.equal(state.arsenal.things[0].kind, "mine"); go(state, 0.5); assert.ok(there(foes[0]), "it isn't live yet"); go(state, 4); assert.ok(!there(foes[0]));
  const many = make(["mines"], { theirs: { warship: 1 } }); go(many.state, 14, true); assert.ok(many.state.arsenal.things.filter(({ kind }) => kind === "mine").length <= WEAPONS.mines.most);
});
test("the engine breaker takes shields off, leaps on, and shuts ships down for a while", () => {
  const { state, foes, you } = make(["breaker"], { theirs: { warship: 1, raider: 2 } }), [ship, ...small] = foes; ship.at.copy(ahead(you, 200)); small.forEach((one, n) => one.at.copy(ahead(you, 210, 40 * (n ? 1 : -1)))); const hull = ship.hull; go(state, 1.2, true, ship);
  assert.ok(ship.full - ship.shield > 100); assert.ok(hull - ship.hull < 20); assert.ok(foes.every((one) => !there(one) || one.stalled > state.seconds)); const { front } = ship, was = front.clone(); go(state, 0.5); assert.ok(front.angleTo(was) < 1e-6, "it doesn't turn"); go(state, 6); assert.ok(ship.stalled < state.seconds);
});
test("the torpedo breaks a gunboat, and is no use close by", () => {
  const { state, foes, you } = make(["torpedo"], { theirs: { gunboat: 1 } }); foes[0].at.copy(ahead(you, 320)); go(state, 0.05, true, foes[0]); go(state, 5, false, foes[0]); assert.ok(!there(foes[0]));
  const near = make(["torpedo"], { theirs: { gunboat: 1 } }); near.foes[0].at.copy(ahead(near.you, 22)); go(near.state, 0.05, true, near.foes[0]); go(near.state, 1, false, near.foes[0]); assert.ok(there(near.foes[0]));
});
test("the gravity well drags small ships together and hardly moves a large one", () => {
  const { state, foes, you } = make(["well"], { theirs: { raider: 4, warship: 1 } }), large = foes.find((one) => one.k.big), small = foes.filter((one) => one !== large); large.k = { ...large.k, speed: 0 }; large.speed = 0; large.at.copy(ahead(you, 320, 60)); small.forEach((one, n) => { one.at.copy(ahead(you, 250, (n - 1.5) * 50)); one.hull = 1e4; }); const middle = ahead(you, 250), was = small.map((one) => one.at.distanceTo(middle)), from = large.at.clone();
  go(state, 0.05, true, small[1], false); go(state, 3.4, false, small[1], false); const hole = state.arsenal.things.find(({ kind }) => kind === "hole"); assert.ok(hole || small.every((one) => one.hull < 1e4)); const gap = (one) => Math.min(...small.filter((it) => it !== one).map((it) => it.at.distanceTo(one.at))); assert.ok(small.filter((one) => gap(one) < 40).length >= 3, small.map(gap).join(" ")); assert.ok(large.at.distanceTo(from) < 40); assert.ok(was.length);
});
test("each loads again by itself, and another can be chosen meanwhile", () => { const { state, foes, you } = make(["scatter", "mines"]); foes[0].at.copy(ahead(you, 900)); go(state, 0.05, true); choose(state.arsenal, 1); assert.ok(state.arsenal.rows[0].cool > 0); go(state, 0.05, true); assert.ok(state.arsenal.rows[1].cool > 2); go(state, 1); assert.equal(state.arsenal.rows[0].cool, 0); choose(state.arsenal, 2); assert.equal(state.arsenal.at, 0); });
test("armor: more hull, more shield, less of what it is made against, and mending", () => {
  const bare = make([]).you, plate = make([], { armor: "plate" }), charged = make([], { armor: "charged" }).you; assert.equal(plate.you.hull, bare.hull * 1.5); assert.ok(plate.state.row.turn < SHIPS.kestrel.turn); assert.equal(charged.full, bare.full * 1.5);
  assert.equal(armorNow({ item: "mirror", grade: "common" }).takes.lance, 0.5); assert.ok(armorNow({ item: "mirror", grade: "fabled" }).takes.lance < 0.2); const { state, you, foes } = make([], { armor: "mending" }); foes[0].at.copy(ahead(you, 900)); you.hull = 50; go(state, 5); assert.ok(you.hull > 58 && you.hull < 65, String(you.hull));
});
test("what he finds is kept, fitted, taken off and sold", () => {
  const when = { date: "2030-01-01" }, start = { hisSpace: { age: { pilot: { ships: [{ id: "own-1", kind: "kestrel", on: "2029-01-01" }], flies: "own-1" } } } }; let world = start; assert.ok(withGear({ hisSpace: { age: {} } }, { item: "rail" }, when).problem);
  const had = []; for (const item of ["rail", "swarm", "mines", "torpedo", "plate"]) { const next = withGear(world, { item, grade: "rare", from: "a pirate" }, when); assert.ok(!next.problem); ({ world } = next); had.push(next.one); } assert.equal(gearOf(world).length, 5); assert.equal(gearSaid(had[0]), "Rare rail gun"); assert.equal(fittedOf(world).weapons.length, slotsOf(world)); assert.equal(slotsOf(world), 3); assert.equal(fittedOf(world).armor.id, had[4].id);
  assert.ok(withGearFitted(world, had[3].id, when).problem); world = withGearFitted(world, had[3].id, when, had[0].id).world; assert.ok(isFitted(world, had[3].id) && !isFitted(world, had[0].id)); world = withGearOff(world, had[4].id, when).world; assert.equal(fittedOf(world).armor, null); world = withoutGear(world, had[3].id, when).world; assert.equal(gearOf(world).length, 4); assert.equal(fittedOf(world).weapons.length, 2);
  world = withoutGear(world, had[4].id, when).world; assert.notEqual(withGear(world, { item: "well" }, when).one.id, had[4].id); assert.ok(gearPrice(had[0]) > gearPrice({ item: "rail", grade: "common" }));
});
test("chance gives mostly common ones, and every item and grade in time", () => { let n = 1; const dice = () => (n = (n * 16807) % 2147483647) / 2147483647, all = Array.from({ length: 4000 }, () => gearByChance(dice)), many = (grade) => all.filter((one) => one.grade === grade).length; assert.ok(many("common") > 2200 && many("fabled") > 60 && many("fabled") < 200); assert.equal(new Set(all.map(({ item }) => item)).size, Object.keys(WEAPONS).length + Object.keys(ARMORS).length); assert.equal(Object.keys(GRADES).length, 4); });

test("a press shorter than one picture still fires", () => {
  const held = {}, trigger = createTrigger(); trigger.down(held); trigger.up(held); assert.equal(held.second, true); trigger.seen(held); assert.equal(held.second, false);
  trigger.down(held); trigger.seen(held); assert.equal(held.second, true); trigger.up(held); assert.equal(held.second, false);
});
test("everything he fires leaves the gun he sees, also while the ship leans and flies on", () => {
  for (const key of ["rail", "scatter", "swarm", "breaker", "well"]) {
    const { state, foes, you } = make([key], { theirs: { warship: 1 } }), side = V(1.2, 0, -1); foes[0].at.copy(ahead(you, 300)); you.way.set(0, 0, -120); state.flight.bank = 0.8; let from = null, was = null;
    for (let t = 0; t < 2.4 && !from; t += STEP) {
      stepBattle(state, { x: 0, y: 0, aim: { from: you.at.clone(), way: V(0, 0, -1).applyQuaternion(you.turn) }, muzzles: [side], second: key === "rail" || key === "swarm" ? t < 1.5 : true }, STEP); was = gunOfHis(state, side);
      from = state.arsenal.things[0]?.gun || state.events.find(({ kind, what }) => kind === "arms" && what === "rail")?.at || null; state.events.length = 0;
    }
    assert.ok(from, key); assert.ok(from.distanceTo(was) < 1e-6, `${key}: ${from.distanceTo(was)} away from its gun`); if (key !== "rail") assert.ok(state.arsenal.things[0].carry.distanceTo(you.way) < 8, key);
  }
});
test("a ship at full burn never overtakes what it has sent off", () => {
  for (const key of ["swarm", "breaker", "torpedo", "well"]) {
    const { state, foes, you } = make([key], { theirs: { warship: 1 } }); let gap = Infinity, seen = 0;
    for (let t = 0; t < 4.5; t += STEP) {
      foes[0].at.copy(ahead(you, 600)); foes[0].way.copy(you.way); const fires = t > 2 && (key === "swarm" ? t < 2.6 : !seen);
      stepBattle(state, { x: 0, y: 0, ahead: true, boost: true, aim: { from: you.at.clone(), way: V(0, 0, -1).applyQuaternion(you.turn) }, muzzles: [V(1.2, 0, -1)], second: fires }, STEP);
      for (const one of state.arsenal.things) if (one.kind !== "hole" && one.age > 0.6) { seen += 1; gap = Math.min(gap, one.at.clone().sub(you.at).dot(V(0, 0, -1).applyQuaternion(you.turn))); }
    }
    assert.ok(seen, key); assert.ok(gap > 4, `${key}: ${gap}`);
  }
});
