// The rules of a battle that came with parts, a will of each side, aces, and leaving (battleKinds.js PARTS, WILL, ROLES, ACES).
import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { battleRules } from "../../../../runtime/space/age/battles.js";
import { ACES, FIGHT, KINDS, LAW, PARTS, ROLES, WILL } from "../../../../runtime/space/battleKinds.js";
import { SHIPS } from "../flight.js";
import { aceOf } from "./aces.js";
import { createBattle, foughtOn, frontOf, leave, playOut, stepBattle, there } from "./battle.js";
import { goes, gunWorks, partAt, partsOf, wear, works } from "./parts.js";
import { givesUp, lost } from "./will.js";

const dt = 1 / 30, balls = [{ at: new THREE.Vector3(), r: 400, low: 20, km: 6 }], frame = { at: [0, 3000, 0], up: [0, 1, 0], ahead: [1, 0, 0] };
const side = (party, ships, more) => ({ party, name: party, ships, lead: Object.keys(ships)[0], ...more });
const make = (sides, { seed = 7, you = null, rules = null } = {}) => createBattle({ seed, frame, balls, sides, rules, you: you && { side: 0, craft: { key: you, row: SHIPS[you] } } });
const still = (state) => (state.you ? { x: 0, y: 0, aim: { from: state.you.at.clone(), way: frontOf(state.you) }, muzzles: [new THREE.Vector3(0, 0, -1)] } : null);
const run = (state, seconds) => { for (let n = 0; n < seconds / dt && !state.over; n += 1) stepBattle(state, still(state), dt); return state; };
const large = { warship: 1, raider: 2 };

test("every large ship has engines, a shield maker and its heavy guns to shoot out; raiders have none, an ace only engines", () => {
  const state = make([side("a", { warship: 1, raider: 1 }), side("b", { flagship: 1, ace: 1 })]), of = (kind) => state.ships.find((one) => one.kind === kind).parts.map((it) => it.key);
  for (const kind of ["warship", "flagship"]) { assert.ok(of(kind).includes("engines") && of(kind).includes("shield") && of(kind).includes("gun"), kind); } assert.deepEqual(of("raider"), []); assert.deepEqual(of("ace"), ["engines"]);
});
test("a part goes only by what hits near it, and then the ship has to do without", () => {
  const one = make([side("a", large), side("b", large)]).ships.find((it) => it.kind === "warship"), engines = one.parts.find((it) => it.key === "engines"), gun = one.parts.find((it) => it.key === "gun");
  assert.equal(wear(one, one.at.clone().addScaledVector(one.front, 500), 9999), null); assert.ok(works(one, "engines"));
  assert.equal(wear(one, partAt(one, engines), engines.holds / 2), null); assert.equal(wear(one, partAt(one, engines), engines.holds + 1), engines); assert.equal(works(one, "engines"), false); assert.equal(goes(one), PARTS.slows);
  assert.ok(gunWorks(one, gun.gun, gun.n)); gun.out = true; assert.equal(gunWorks(one, gun.gun, gun.n), false); assert.deepEqual(partsOf({ k: KINDS.raider }), []);
});
test("a side gives up at so much of its strength, not when one ship of many falls; one that stands never does", () => {
  const state = make([side("a", { warship: 10, raider: 10 }), side("b", { warship: 10, raider: 10 }, { stands: true })]);
  state.down.ships[0] = { warship: 1 }; assert.equal(givesUp(state, 0), false); state.down.ships[0] = { warship: 5 }; assert.equal(givesUp(state, 0), false); state.down.ships[0] = { warship: 7 }; assert.ok(lost(state, 0) >= WILL.gives); assert.ok(givesUp(state, 0));
  state.down.ships[1] = { warship: 10, raider: 9 }; assert.equal(givesUp(state, 1), false);
});
test("his own side doesn't give up over his head, and does once he has left", () => {
  const state = make([side("you", { warship: 2, raider: 2 }, { mends: true }), side("b", large)], { you: "kestrel" }); state.down.ships[0] = { warship: 2, raider: 1 }; assert.equal(givesUp(state, 0), false); leave(state); assert.ok(givesUp(state, 0));
});
test("a ship whose engines are gone can't flee with the rest", () => {
  const state = run(make([side("a", { cruiser: 4 }, { mends: true }), side("b", { warship: 2, raider: 4 })]), 1), [lame, falls] = state.ships.filter((one) => one.kind === "warship"); lame.parts.find((it) => it.key === "engines").out = true;
  state.down.ships[1] = { raider: 3 }; falls.parts = []; falls.shield = 0; falls.full = 0; falls.hull = 0.01; for (let n = 0; n < 60 / dt && !state.sides[1].routed && !state.over; n += 1) { falls.hull = Math.min(falls.hull, 0.01); stepBattle(state, null, dt); }
  assert.ok(state.sides[1].routed); assert.equal(lame.leaves, 0); assert.ok(state.ships.filter((one) => one.side === 1 && one.kind === "raider" && there(one)).every((one) => one.leaves > 0));
});
test("only so many small ships of a side fly at once, and the others come as there is room", () => {
  const state = make([side("a", { warship: 2, raider: 50 }), side("b", { warship: 2, raider: 50 })]), flying = (n) => state.ships.filter((one) => one.side === n && one.kind === "raider" && there(one) && !one.aboard).length; let came = 0;
  for (let n = 0; n < 60 / dt && !state.over; n += 1) { stepBattle(state, null, dt); came += state.events.filter((it) => it.kind === "launch").length; state.events.length = 0; for (const k of [0, 1]) assert.ok(flying(k) <= WILL.atOnce); } assert.ok(came > 0);
});
test("small ships have their jobs, and a torpedo goes only at a large ship", () => {
  const state = make([side("a", { warship: 2, raider: 10 }), side("b", { warship: 2, raider: 10 })]), jobs = new Set(state.ships.filter((one) => one.kind === "raider").map((one) => one.role)); assert.deepEqual([...jobs].sort(), [...new Set(ROLES.order)].sort()); let many = 0;
  for (let n = 0; n < 60 / dt && !state.over; n += 1) { stepBattle(state, null, dt); for (const shot of state.shots) if (shot.kind === "missile" && state.byId.get(shot.by)?.kind === "raider") { many += 1; assert.ok(state.byId.get(shot.after).k.big); } } assert.ok(many > 0);
  assert.ok(make([side("a", { raider: 10 }), side("b", { raider: 10 })]).ships.every((one) => one.role === "hunt"));
});
test("each ace has the gun and the habit it is said to have, and its shield doesn't come back", () => {
  const state = make([side("you", {}, { mends: true }), side("b", { ace: 3 }, { pilots: ["marksman", "hunter", "ambusher"] })], { you: "kestrel", rules: { waits: 999 } }), aces = state.ships.filter((one) => one.kind === "ace"); assert.deepEqual(aces.map((one) => one.habit), ["marksman", "hunter", "ambusher"]);
  assert.equal(aces[0].guns[0].g, ACES.marksman.gun); assert.equal(aceOf("hunter").guns, KINDS.ace.guns); aces.forEach((one) => { one.shield = 5; one.hitAt = -99; }); run(state, FIGHT.mendsAfter + 5); for (const one of aces) assert.ok(one.shield <= 5);
});
test("what is shot out of his own ship is mended by his crew after a while", () => {
  const state = run(make([side("you", {}, { mends: true }), side("b", { gunboat: 1 })], { you: "kestrel", rules: { waits: 999 } }), 0.5), { you } = state; you.worn = { engines: -1 }; you.mendsAt = { engines: state.seconds + 2 };
  run(state, 1); assert.equal(you.worn.engines, -1); run(state, 2); assert.equal(you.worn.engines, 0); assert.ok(state.events.some((it) => it.kind === "mended" && it.part === "engines"));
});
test("he leaves, and the battle is fought to its end without him: the same for the same start, every ship accounted for", () => {
  const go = () => playOut(run(make([side("you", { cruiser: 2, fighter: 8 }, { mends: true }), side("b", { warship: 3, raider: 8 })], { you: "kestrel", seed: 11 }), 10)), one = go(); assert.deepEqual(one, go()); assert.ok(one.won === "you" || one.won === "b"); assert.equal(one.hit.hard, 0);
  one.sides.forEach((its) => { const sent = Object.values(its.ships).reduce((a, b) => a + b, 0), down = Object.values(its.downed).reduce((a, b) => a + (b || 0), 0); assert.ok(down + its.fled <= sent); });
});
test("with his own ship down his side fights on to the end: he is beaten, and whoever is left has won", () => {
  const go = (ours) => { const state = run(make([side("you", ours, { mends: true }), side("b", { raider: 2 })], { you: "kestrel", seed: 11 }), 5); state.you.down = state.seconds; run(state, 5); assert.equal(state.over.how, "beaten"); assert.equal(state.over.won, ""); return foughtOn(state); };
  const helped = go({ cruiser: 3, fighter: 8 }); assert.equal(helped.how, "beaten"); assert.equal(helped.won, "you"); assert.ok((helped.sides[1].downed.raider || 0) + helped.sides[1].fled === 2); assert.equal(helped.left, undefined); assert.equal(go({}).won, "");
});
test("what the page of rules says is what a battle goes by, and a change there changes the battle", () => {
  const usual = battleRules({}); for (const [key, value] of Object.entries(LAW)) assert.ok(Math.abs(usual[key] - value) < 1e-9, `${key}: ${usual[key]}, ${value}`); for (const key of ["line", "his", "lance", "mendsAfter", "waits"]) assert.ok(Math.abs(usual[key] - FIGHT[key]) < 1e-9, key);
  const rules = battleRules({ builtInRules: { "b-gives": "", "b-at-once": "5" } }), state = make([side("a", { warship: 2, raider: 20 }), side("b", { warship: 2, raider: 20 })], { rules }); state.down.ships[0] = { warship: 2, raider: 15 }; assert.equal(givesUp(state, 0), false); assert.equal(state.ships.filter((one) => one.side === 0 && one.kind === "raider" && !one.aboard).length, 5);
});
test("of two equal sides neither is favoured by standing first", () => {
  let first = 0; for (let seed = 1; seed <= 40; seed += 1) if (playOut(make([side("a", { raider: 8 }), side("b", { raider: 8 })], { seed })).won === "a") first += 1; assert.ok(first >= 10 && first <= 30, `${first} of 40`);
});
test("of two ships that lead a winning fleet, losing the first changes nothing: the other fights on, and the guns of the rest stay as good", () => {
  const state = run(make([side("a", { cruiser: 2, raider: 10 }), side("b", { warship: 1, raider: 6 }, { stands: true })]), 1), [falls, other] = state.ships.filter((one) => one.kind === "cruiser"); falls.parts = []; falls.full = 0;
  for (let n = 0; n < 90 / dt && there(falls); n += 1) { falls.shield = 0; falls.hull = Math.min(falls.hull, 0.01); stepBattle(state, null, dt); } assert.ok(!there(falls)); run(state, 5);
  assert.ok(there(other)); assert.equal(state.sides[0].routed, 0); assert.ok(!state.sides[0].headless); assert.equal(state.sides[0].guns, 1); assert.equal(other.leaves, 0);
});
test("the same fight, seen from both sides: each hits as often and does as much harm as the other", () => {
  const hits = [0, 0], harm = [0, 0]; for (let seed = 1; seed <= 40; seed += 1) { const state = make([side("a", { raider: 6 }), side("b", { raider: 6 })], { seed }); for (let n = 0; n < 40 / dt && !state.over; n += 1) { stepBattle(state, null, dt); for (const it of state.events) if (it.kind === "hit" && it.from !== undefined) { hits[it.from] += 1; harm[it.from] += it.much; } state.events.length = 0; } }
  for (const [a, b] of [hits, harm]) { assert.ok(a > 100 || a + b > 100); assert.ok(a / b > 0.8 && a / b < 1.25, `${a} and ${b}`); }
});
test("no large ship stands still: whoever can move is always under way, and they come near each other again and again", () => {
  const state = make([side("a", { warship: 2, cruiser: 1, carrier: 1 }, { stands: true }), side("b", { warship: 2, gunboat: 1, carrier: 1 }, { stands: true })]); let slow = 0, all = 0;
  for (let n = 0; n < 90 / dt && !state.over; n += 1) { stepBattle(state, null, dt); state.events.length = 0; if (state.seconds > 8) for (const one of state.ships) if (there(one) && one.parts.every((it) => it.key !== "engines" || !it.out)) { all += 1; if (one.speed < one.k.speed * 0.5) slow += 1; } } assert.ok(all > 1000 && slow / all < 0.02, `${slow} of ${all}`);
});
test("a fleet carrier lets more fly, and they come out of its bays; without its bays none do, and what is still aboard when it falls is lost with it", () => {
  const start = () => make([side("a", { carrier: 1, raider: 60 }, { stands: true }), side("b", { warship: 1, raider: 40 }, { stands: true })]), state = start(), mother = state.ships.find((one) => one.k.bays), flying = (its) => its.ships.filter((one) => one.side === 0 && one.kind === "raider" && there(one) && !one.aboard).length;
  assert.equal(flying(state), WILL.atOnce + WILL.carried); state.ships.filter((one) => one.side === 0 && one.kind === "raider" && !one.aboard).slice(0, 5).forEach((one) => { one.gone = true; }); let out = null; for (let n = 0; n < 3 / dt && !out; n += 1) { stepBattle(state, null, dt); out = state.events.find((it) => it.kind === "launch" && it.ship.side === 0); state.events.length = 0; } assert.ok(out.at.distanceTo(mother.at) < mother.k.half[2] * 1.2);
  const shut = start(), its = shut.ships.find((one) => one.k.bays); its.parts.find((it) => it.key === "bays").out = true; for (let n = 0; n < 20 / dt; n += 1) { stepBattle(shut, null, dt); assert.ok(!shut.events.some((it) => it.kind === "launch" && it.ship.side === 0)); shut.events.length = 0; }
  const aboard = shut.ships.filter((one) => one.home === its.id && one.aboard && !one.gone).length; assert.ok(aboard > 0); its.parts = its.parts.filter((it) => it.key === "bays"); for (let n = 0; n < 200 / dt && there(its); n += 1) { its.full = 0; its.shield = 0; its.hull = Math.min(its.hull, 0.01); stepBattle(shut, null, dt); } assert.equal(shut.events.find((it) => it.kind === "hangar").many, aboard); assert.ok(shut.ships.every((one) => one.home !== its.id || !one.aboard || one.gone));
});
