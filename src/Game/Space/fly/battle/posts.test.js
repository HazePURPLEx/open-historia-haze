/*! Open Historia — tests for turrets and guard drones © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import * as THREE from "three";
import { SHIPS } from "../flight.js";
import { battleRules, bySum, forceSaid, guardsOf, worthOf } from "../../../../runtime/space/age/battles.js";
import { KINDS } from "../../../../runtime/space/battleKinds.js";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { gunsOf, LOOKS, MAKES } from "../../guns/looks.js";
import { createBattle, frontOf, stepBattle, there } from "./battle.js";
import { postsOn, readRock } from "./lair.js";

const V = (...at) => new THREE.Vector3(...at), balls = [{ at: V(), r: 400, low: 20, km: 6 }], frame = { at: [0, 3000, 0], up: [0, 1, 0], ahead: [1, 0, 0] }, dt = 1 / 30;
const posts = [{ at: [450, 2990, 0], up: [-0.6, 0.8, 0] }, { at: [450, 2990, 60], up: [-0.6, 0.8, 0] }];
const make = ({ theirs = { turret: 2 }, ours = { fighter: 6 }, more = {}, rules = null, you = null } = {}) => createBattle({ seed: 5, frame, balls, rules, sides: [{ party: "you", ships: ours }, { party: "other:x", ships: theirs, posts, ...more }], you: you && { side: 0, craft: { key: you, row: SHIPS[you] } } });
const run = (state, seconds) => { for (let n = 0; n < seconds / dt && !state.over; n += 1) { state.events.length = 0; stepBattle(state, state.you ? { x: 0, y: 0, aim: { from: state.you.at.clone(), way: frontOf(state.you) }, muzzles: [V(0, 0, -1)] } : null, dt); } return state; };
const turretsOf = (state) => state.ships.filter(({ kind }) => kind === "turret");

test("a turret stands where it is put, turns to whoever is its enemy, and shoots them", () => {
  const state = make({ ours: { cruiser: 1, fighter: 6 } }), stood = turretsOf(state).map(({ at }) => at.clone()); let shots = 0, met = 0; assert.equal(stood.length, 2);
  for (let n = 0; n < 40 / dt; n += 1) { state.events.length = 0; stepBattle(state, null, dt); shots += state.events.filter(({ kind, ship }) => kind === "shot" && ship.kind === "turret").length; met += state.events.filter(({ kind, ship, from }) => kind === "hit" && ship.side === 0 && from === 1).length; }
  turretsOf(state).forEach((one, n) => assert.ok(one.at.equals(stood[n]))); assert.ok(shots > 10, `${shots}`); assert.ok(met > 0);
});
test("whoever isn't its enemy is never shot at, near as they come", () => {
  const state = make({ more: { against: [] } }); state.ships.filter(({ side }) => side === 0).forEach((one, n) => { one.at.set(440 + n * 6, 3040, n * 5); one.slot.copy(one.at); });
  for (let n = 0; n < 200; n += 1) { stepBattle(state, null, dt); for (const one of turretsOf(state)) assert.equal(one.goal, 0); } assert.ok(!state.shots.some(({ side }) => side === 1));
});
test("it can be shot to pieces, and with only turrets there the last one ends it", () => {
  const state = make({ ours: { cruiser: 4 } }); state.ships.filter(({ side }) => side === 0).forEach((one, n) => one.at.set(200, 3020, n * 60 - 90)); run(state, 300);
  assert.ok(turretsOf(state).every(({ gone }) => gone)); assert.equal(state.over.won, "you"); assert.equal(state.over.sides[1].downed.turret, 2);
});
test("where there were ships it is over once those are gone, whatever still stands, and nothing that stands there flees", () => {
  const state = make({ theirs: { raider: 2, turret: 2, drone: 2 } }); for (const one of state.ships) if (one.kind === "raider") one.gone = true; run(state, 6);
  assert.equal(state.over.won, "you"); assert.equal(state.over.sides[1].fled, 0); assert.ok(turretsOf(state).every(there));
});
test("a guard drone keeps near its place", () => {
  const state = make({ theirs: { drone: 4 }, ours: { fighter: 1 } }), far = state.ships.find(({ side }) => side === 0); far.at.set(-3000, 3000, 0); far.slot.copy(far.at); state.ships.forEach((one) => { if (one === far) one.k = { ...one.k, speed: 0 }; }); const drones = state.ships.filter(({ kind }) => kind === "drone");
  for (let n = 0; n < 60 / dt; n += 1) { stepBattle(state, null, dt); for (const one of drones) assert.ok(one.at.distanceTo(one.slot) < 260); }
});
test("how many, how far, how hard and how long are the numbers of the Rules & AI page", () => {
  const { turret, drone } = battleRules({}).posts; assert.deepEqual(guardsOf({}), { turret: 4, drone: 4 }); assert.ok(Math.abs(turret.reach * METRES - 4000) < 1); assert.equal(turret.hull, KINDS.turret.hull); assert.equal(turret.harm, KINDS.turret.guns[0].harm); assert.equal(drone.hull, KINDS.drone.hull); assert.equal(drone.harm, KINDS.drone.guns[0].harm); assert.ok(Math.abs(turret.reach - KINDS.turret.guns[0].reach) < 0.01 && Math.abs(drone.keeps - KINDS.drone.keeps) < 0.01);
  const [one] = turretsOf(make({ rules: { posts: { turret: { hull: 7, harm: 3, reach: 50 } } } })); assert.equal(one.hull, 7); assert.equal(one.guns[0].g.harm, 3); assert.equal(one.guns[0].g.reach, 50);
});
test("a battle nobody flies counts them too, and none of them gets away", () => {
  const alone = { party: "other:x", name: "", ships: { raider: 4 } }, guarded = { ...alone, ships: { raider: 4, turret: 3, drone: 2 } }; assert.ok(worthOf(guarded) > worthOf(alone)); assert.equal(forceSaid(guarded.ships), "4 raiders, 3 turrets and 2 guard drones");
  const { sides } = bySum({}, [{ party: "you", name: "", ships: { cruiser: 4 } }, guarded], "x"); assert.equal(sides[1].downed.turret, 3); assert.equal(sides[1].downed.drone, 2);
});
test("they stand on the pirates' rock, round the way in, and look out of it", () => {
  const file = fs.readFileSync(new URL("../../../../../public/space-age/pirates/rock.bin", import.meta.url)), spots = postsOn(readRock(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))); assert.equal(spots.length, 8);
  spots.forEach(({ at, up }, n) => { const round = Math.hypot(at.x, at.y); assert.ok(round > 0.19 && round < 0.28, `${round}`); assert.ok(at.length() > 0.9 && at.length() < 0.96); assert.ok(up.z > 0.7); spots.slice(n + 1).forEach((one) => assert.ok(one.at.distanceTo(at) > 0.09)); });
});
test("everybody's turrets have a look, and every look its pieces", () => {
  for (const party of ["other:pirates", "other:liss", "country:DEU", "you"]) for (const look of Object.values(gunsOf(party))) assert.ok(LOOKS[look], look);
  for (const { make: of } of Object.values(LOOKS)) { assert.ok(MAKES[of]); for (const end of [".bin", "-skin.webp", "-rough.webp", "-bumps.webp"]) assert.ok(fs.existsSync(new URL(`../../../../../public/space-age/parts/gun-${of}${end}`, import.meta.url))); }
});
