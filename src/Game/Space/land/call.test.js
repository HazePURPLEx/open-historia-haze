import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { SHIPS } from "../fly/flight.js";
import { BESIDE, call, comes, FURTHEST, placeFor, roomOf } from "./call.js";
import { createWay, headingOf, moveTo, placesOn, siteOn, standAt, upAt } from "./way.js";

const V = (...at) => new THREE.Vector3(...at), MOON = { lng: 23.9, lat: 1.1, r: 532, km: 1737 / 532, low: 20 }, open = { ground: () => 0, stands: () => 0, wet: () => false, pads: [] };
const stood = (x, z, { heading = 0, lie = open, site = siteOn(MOON), kind = "kestrel" } = {}) => { const state = createWay({ site, row: SHIPS[kind], at: V(), turn: new THREE.Quaternion(), way: V(), air: 0 }); standAt(state, { x, z, y: lie.ground(x, z), up: V(0, 1, 0) }, heading); return state; };
const until = (state, lie, how = {}, { dt = 1 / 60, most = 400, each = () => {} } = {}) => { let took = 0, down = 0; while (state.called && took < most) { if (comes(state, lie, dt, how) === "down") down += 1; took += dt; each(state, took); } return { took, down }; };

test("it comes from any side and any distance, and stands level just where it was to", () => {
  for (const far of [70, 400, 2500, 9000]) for (const heading of [0, 90, 200]) for (const kind of ["raptor", "bastion", "orionis"]) {
    const state = stood(far, -far * 0.4, { heading, kind }), me = { x: 0, z: 0, turn: 1 }, goal = placeFor(me, open); let low = Infinity, fast = 0; call(state, goal); assert.equal(state.stage, "rising");
    const { took, down } = until(state, open, { keeps: [{ x: 0, z: 0, r: 3 }] }, { each: ({ stage, over, way }) => { if (stage === "air") low = Math.min(low, over); fast = Math.max(fast, way.length()); } });
    assert.equal(down, 1); assert.equal(state.stage, "landed"); assert.equal(state.goal, null); assert.ok(Math.hypot(state.at.x - goal.x, state.at.z - goal.z) < 0.06); assert.equal(state.legs, 1); assert.ok(V(0, 1, 0).applyQuaternion(state.turn).y > 0.9999);
    assert.ok(took < 45 + far / 120, `${kind} ${far} m, ${heading} degrees: ${took.toFixed(0)} s`); assert.ok(low > 15, `${low}`); assert.ok(fast < 320);
  }
});
test("nothing jumps on its way: neither where it is nor which way it looks", () => {
  const state = stood(900, 300, { heading: 250 }), was = { at: state.at.clone(), turn: state.turn.clone() }; call(state, placeFor({ x: 0, z: 0, turn: 0 }, open));
  until(state, open, {}, { each: ({ at, turn, bank }) => { assert.ok(at.distanceTo(was.at) < 6, `${at.distanceTo(was.at)}`); assert.ok(turn.angleTo(was.turn) < 0.06, `${turn.angleTo(was.turn)}`); assert.ok(Math.abs(bank) < 0.6); was.at.copy(at); was.turn.copy(turn); } });
});
test("a place for it is near him and before him, level, dry and free, and never where he, somebody else or the rover is", () => {
  const at = placeFor({ x: 5, z: 7, turn: Math.PI / 2 }, open); assert.ok(at.far >= BESIDE[0] && at.far <= BESIDE[1]); assert.ok(at.x > 5 + 15, "he looks east");
  const keeps = [{ x: 25, z: 7, r: 3 }, { x: 5, z: -20, r: 2 }], beside = placeFor({ x: 5, z: 7, turn: Math.PI / 2 }, open, { keeps }); for (const one of keeps) assert.ok(Math.hypot(beside.x - one.x, beside.z - one.z) >= 11 + one.r);
  const housed = { ...open, stands: (x) => (x > -60 ? 9 : 0) }, off = placeFor({ x: 0, z: 0, turn: 0 }, housed); assert.ok(off.x < -60 - 10 && off.far > BESIDE[1]);
  const stones = placeFor({ x: 0, z: 0, turn: 0 }, open, { bare: (x, z) => z > 10 }); assert.ok(stones.z > 10, "without stones, if that is as near");
  assert.ok(placeFor({ x: 0, z: 0, turn: 0 }, open, { bare: () => false }).far <= BESIDE[1], "among stones rather than far away");
  assert.equal(placeFor({ x: 0, z: 0 }, { ...open, wet: () => true }), null); assert.ok(FURTHEST >= 5000);
});
test("a long ship needs more room, and stands further off", () => {
  const r = roomOf({ long: 5, half: 1.6 }); assert.ok(r > 16 && r < 18); assert.equal(roomOf({ long: 2.2, half: 1 }), 11); assert.ok(placeFor({ x: 0, z: 0 }, open, { r }).far >= r + 8);
});
test("it goes over hills and houses, not into them", () => {
  const hill = { ...open, ground: (x) => 140 * Math.exp(-(((x - 700) / 160) ** 2)), stands: (x) => (x > 200 && x < 330 ? 45 : 0) }, state = stood(1500, 0, { lie: hill, heading: 270 }); call(state, placeFor({ x: 0, z: 0, turn: 0 }, hill)); let least = Infinity;
  until(state, hill, {}, { each: ({ at, stage }) => { if (stage === "air") least = Math.min(least, at.y - hill.ground(at.x) - hill.stands(at.x)); } }); assert.equal(state.stage, "landed"); assert.ok(least > 5, `${least}`);
});
test("whoever steps under it is safe: it goes elsewhere, and low down it waits", () => {
  const me = { x: 0, z: 0, turn: 0, r: 3 }, early = stood(400, 0), first = placeFor(me, open), again = () => placeFor(me, open, { keeps: [me] }); call(early, first);
  until(early, open, { keeps: [me], again }, { each: ({ stage, at }) => { if (stage === "landing" && at.y < 24) { me.x = first.x; me.z = first.z; } } }); assert.equal(early.stage, "landed"); assert.ok(Math.hypot(early.at.x - me.x, early.at.z - me.z) > 14);
  Object.assign(me, { x: 0, z: 0 }); const late = stood(400, 0), its = placeFor(me, open); call(late, its); let under = 0; for (let n = 0; n < 60 * 90 && late.called; n += 1) { comes(late, open, 1 / 60, { keeps: [me], again: () => null }); if (late.stage === "landing" && late.at.y < 7 && !under) { under = n; me.x = its.x; me.z = its.z; } if (under && n < under + 600) assert.ok(late.at.y > 4, `${late.at.y}`); if (n === under + 600) me.x = 60; } assert.equal(late.stage, "landed");
});
test("few pictures a second, and everything counted from elsewhere on its way: it arrives all the same", () => {
  const slow = stood(700, 200), goal = placeFor({ x: 0, z: 0, turn: 0 }, open); call(slow, goal); until(slow, open, {}, { dt: 0.8 }); assert.equal(slow.stage, "landed"); assert.ok(Math.hypot(slow.at.x - goal.x, slow.at.z - goal.z) < 0.06);
  const placeAt = placesOn({ home: null, ball: MOON, levelAt: () => 0 }), one = placeAt(siteOn(MOON).up), state = stood(6000, 0, { site: one }); call(state, placeFor({ x: 7000, z: 3000, turn: 0 }, open)); let moved = 0;
  for (let n = 0; n < 9000 && state.called; n += 1) { comes(state, open, 1 / 60); if (n === 200) { const next = placeAt(upAt(one, V(12000, 0, 0)).applyQuaternion(one.turn)); assert.notEqual(next, one); moveTo(state, next); moved = 1; } } assert.ok(moved); assert.equal(state.stage, "landed"); assert.ok(Number.isFinite(headingOf(state)));
});
