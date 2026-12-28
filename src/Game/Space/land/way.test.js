import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { createFlight, SHIPS, step as fly } from "../fly/flight.js";
import { CLEAR, createWay, FOOT, goesDown, highOf, liftOff, scaleAt, setDown, siteOn, spotUnder, step, upAt } from "./way.js";

const V = (...at) => new THREE.Vector3(...at), dt = 1 / 60, MARS = { lng: -39.6, lat: 22.9, r: 532, km: 3390 / 532, low: 20 }, open = { ground: () => 0, roof: () => 0, wet: () => false, pads: [] };
const headed = (from, to) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(from, to, V(0, 1, 0)));
const above = (site, at = V(20000, 127000, 60000), more = {}) => createWay({ site, row: SHIPS.kestrel, at, turn: headed(at, V()), way: V(), air: 1, ...more });
const run = (state, input, seconds, lie = open, least = 0, each = () => {}) => { for (let n = 0; n < seconds / dt; n += 1) { step(state, { x: 0, y: 0, ...input }, lie, dt, least); each(state); } return state; };

test("a place in space is the same place here, and back", () => {
  const site = siteOn(MARS), at = V(100, 300, 500), there = site.there(site.here(at)); assert.ok(there.distanceTo(at) < 1e-9);
  assert.ok(site.there(V()).length() - MARS.r < 1e-9); assert.ok(site.turnThere(site.turnHere(new THREE.Quaternion(0.5, 0.5, 0.5, 0.5))).angleTo(new THREE.Quaternion(0.5, 0.5, 0.5, 0.5)) < 1e-6);
  const north = site.there(V(0, 0, -50000)); assert.ok(north.y > site.there(V()).y, "z goes south"); assert.ok(Math.abs(highOf(site, V(0, 5000, 0)) - 5000) < 1e-6);
});
test("he comes down from the top of the air in under a minute, slower and slower, and never into the ground", () => {
  const site = siteOn(MARS), state = above(site); let before = Infinity, took = 0; run(state, { ahead: true }, 60, open, 0, (now) => { assert.ok(now.high >= CLEAR - 0.01); if (now.high > 300) { took = now.seconds; assert.ok(now.high <= before + 1); before = now.high; } });
  assert.ok(took > 12 && took < 50, `${took}`); assert.ok(state.over < 60);
});
test("the ship gets its real size on the way, without a jump", () => {
  const site = siteOn(MARS); assert.equal(scaleAt(site, site.top), site.unit); assert.equal(scaleAt(site, 20), FOOT); const state = above(site); let was = state.scale; run(state, { ahead: true, boost: true }, 40, open, 0, (now) => { assert.ok(Math.abs(now.scale / was - 1) < 0.05); was = now.scale; }); assert.equal(state.scale, FOOT);
});
test("the air glows on the way down where there is some, and not on a world without", () => {
  for (const [air, hot] of [[1, true], [0, false]]) { const state = above(siteOn(MARS), undefined, { air }); let most = 0; run(state, { ahead: true }, 40, open, 0, (now) => { most = Math.max(most, now.heat); }); assert.equal(most > 0.6, hot); assert.ok(state.heat < 0.02); }
});
test("he lands on the pad he is near, gets off again and comes out into space", () => {
  const site = siteOn(MARS), lie = { ...open, pads: [{ x: 315, z: -182 }] }, state = above(site, V(340, 150, -150)); assert.ok(spotUnder(state, lie).pad); assert.ok(setDown(state, lie)); run(state, {}, 40, lie); assert.equal(state.stage, "landed"); assert.deepEqual([state.at.x, state.at.y, state.at.z], [315, 2.6, -182]); assert.equal(state.legs, 1);
  assert.ok(V(0, 1, 0).applyQuaternion(state.turn).y > 0.9999); run(state, { ahead: true }, 1, lie); assert.equal(state.stage, "landed"); liftOff(state); run(state, {}, 20, lie); assert.equal(state.stage, "air"); assert.equal(state.legs, 0);
  let seconds = 0; while (state.stage === "air" && seconds < 90) { const front = V(0, 0, -1).applyQuaternion(state.turn).dot(upAt(site, state.at)); step(state, { x: 0, y: front < 0.8 ? 0.6 : 0, ahead: true, boost: true }, lie, dt); seconds += dt; } assert.equal(state.stage, "out"); assert.ok(seconds < 60, `${seconds}`);
});
test("no landing on roofs, in water, on a slope or from high up", () => {
  const site = siteOn(MARS), state = above(site, V(0, 100, 0)); assert.ok(spotUnder(state, open)); assert.equal(spotUnder(state, { ...open, roof: (x) => (x > 5 ? 20 : 0) }), null); assert.equal(spotUnder(state, { ...open, wet: () => true }), null); assert.equal(spotUnder(state, { ...open, ground: (x) => x * 0.3 }), null); assert.equal(spotUnder(above(site, V(0, 900, 0)), open), null);
});
test("a tower stops him, a low roof lifts him over it, and he can't go off sideways", () => {
  const site = siteOn(MARS), tower = { ...open, roof: (x) => (x > 300 && x < 340 ? 130 : 0) }, at = V(0, 40, 0), state = above(site, at, { turn: headed(at, V(500, 40, 0)) }); run(state, { ahead: true }, 30, tower, 0, (now) => assert.ok(now.at.x < 301)); assert.ok(state.at.x > 250);
  const low = { ...open, roof: (x) => (x > 100 && x < 200 ? 20 : 0) }, over = above(site, V(0, 20, 0), { turn: headed(V(0, 20, 0), V(500, 20, 0)) }); run(over, { ahead: true }, 12, low); assert.ok(over.at.x > 200);
  const far = above(site, V(0, 60, 0), { turn: headed(V(0, 60, 0), V(500, 60, 0)) }); run(far, { ahead: true, boost: true }, 120); assert.ok(Math.hypot(far.at.x, far.at.z) < 2600); assert.ok(far.edge);
});
test("he waits high up while the ground isn't ready", () => { const site = siteOn(MARS), state = above(site); run(state, { ahead: true }, 60, open, 50000, (now) => assert.ok(now.high > 49000)); });
test("out of space he goes down only where he points at the ground, near the place", () => {
  const site = siteOn(MARS), balls = [{ at: V(), r: MARS.r, low: MARS.low, km: MARS.km }], over = site.there(V(0, MARS.low * site.unit + 60000, 0)), state = createFlight({ at: over.toArray(), ahead: over.clone().negate().add(V(0.1, 40, 0)).toArray(), balls }); state.targets = [];
  const go = (input, seconds) => { for (let n = 0; n < seconds / dt; n += 1) { fly(state, { x: 0, y: 0, ...input, aim: { from: state.at.clone(), way: V(0, 0, -1).applyQuaternion(state.turn) }, muzzles: [V(0, 0, -1)] }, dt); if (goesDown(state, site)) return true; } return false; };
  assert.equal(goesDown(state, site), false); assert.equal(go({ ahead: true }, 6), true); assert.equal(goesDown(state, siteOn({ ...MARS, lng: 100 })), false);
});
test("however fast and flat he comes in, he stays down and isn't thrown off the world again", () => {
  const site = siteOn(MARS), balls = [{ at: V(), r: MARS.r, low: MARS.low, km: MARS.km }], top = MARS.r + MARS.low;
  for (const ship of ["kestrel", "bastion"]) for (const side of [0, 60]) for (const deg of [45, 20, 12, 5]) {
    const a = side / MARS.r, up = V(Math.sin(a), Math.cos(a), 0), d = up.clone().multiplyScalar(-Math.sin((deg * Math.PI) / 180)).addScaledVector(V(up.y, -up.x, 0), Math.cos((deg * Math.PI) / 180)), from = up.clone().multiplyScalar(top).addScaledVector(d, -500), state = createFlight({ ship, at: from.applyQuaternion(site.turn).toArray(), ahead: d.clone().applyQuaternion(site.turn).toArray(), balls }); let down = null;
    for (let n = 0; n < 900 && !down; n += 1) { state.targets = []; fly(state, { x: 0, y: 0, ahead: true, boost: true, aim: { from: state.at.clone(), way: V(0, 0, -1) }, muzzles: [V(0, 0, -1)] }, dt); if (goesDown(state, site)) down = createWay({ site, row: state.row, at: site.here(state.at), turn: site.turnHere(state.turn), way: site.wayHere(state.way), air: 1 }); }
    assert.ok(down, `${ship} ${side} ${deg} goes in`); run(down, { ahead: true, boost: true }, 45, open, 0, (now) => assert.notEqual(now.stage, "out", `${ship} ${side} ${deg}`)); assert.ok(down.high < 3000, `${ship} ${side} ${deg}: ${down.high}`);
  }
});
