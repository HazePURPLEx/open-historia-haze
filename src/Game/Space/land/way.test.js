import assert from "node:assert/strict";
import { test } from "node:test";
import * as THREE from "three";
import { createFlight, SHIPS, step as fly } from "../fly/flight.js";
import { between, byItself, CLEAR, createWay, FOOT, goesDown, hangOver, headingOf, highOf, liftOff, moveTo, placesOn, roomNear, scaleAt, setDown, siteOn, spotUnder, standAt, step, upAt } from "./way.js";

const V = (...at) => new THREE.Vector3(...at), dt = 1 / 60, MARS = { lng: -39.6, lat: 22.9, r: 532, km: 3390 / 532, low: 20 }, open = { ground: () => 0, stands: () => 0, wet: () => false, pads: [] };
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
test("setting down and taking off take seconds by the clock, however few pictures are drawn", () => {
  const site = siteOn(MARS), clock = (state, each, until) => { let took = 0; while (state.stage !== until && took < 600) { step(state, { x: 0, y: 0 }, open, Math.min(0.05, each)); byItself(state, open, each - Math.min(0.05, each)); took += each; } return took; };
  const begun = () => { const state = above(site, V(10, 220, -10)); assert.ok(setDown(state, open)); return state; }, smoothly = begun(), slowly = begun(), quick = clock(smoothly, 1 / 60, "landed"), slow = clock(slowly, 4, "landed");
  assert.ok(quick > 5 && quick < 60, `${quick}`); assert.ok(slow < quick + 8, `${slow} against ${quick}`); assert.ok(slowly.at.distanceTo(smoothly.at) < 0.1);
  liftOff(slowly); assert.ok(clock(slowly, 4, "air") < 30); assert.ok(slowly.over < 110, "and it stops there: from then on he flies it"); assert.equal(byItself(slowly, open, 5), 0);
});
test("no landing on roofs, in water, on a slope or from high up", () => {
  const site = siteOn(MARS), state = above(site, V(0, 100, 0)); assert.ok(spotUnder(state, open)); assert.equal(spotUnder(state, { ...open, stands: (x) => (x > -90 ? 20 : 0) }), null); { const beside = spotUnder(state, { ...open, stands: (x) => (x > 5 ? 20 : 0) }); assert.ok(beside.x < -5 && beside.x > -60, "a few steps off there is room"); } assert.equal(spotUnder(state, { ...open, wet: () => true }), null); assert.equal(spotUnder(state, { ...open, ground: (x) => x * 0.3 }), null); assert.ok(Math.abs(spotUnder(state, { ...open, ground: (x) => x * 0.2 }).up.x + 0.196) < 0.01, "he stands along with a gentle slope"); assert.equal(spotUnder(state, { ...open, ground: (x, z) => 2 * Math.sin(x / 3) * Math.cos(z / 3) }), null); assert.equal(spotUnder(above(site, V(0, 900, 0)), open), null);
});
test("a tower stops him, and a low roof lifts him over it", () => {
  const site = siteOn(MARS), tower = { ...open, stands: (x) => (x > 300 && x < 340 ? 130 : 0) }, at = V(0, 40, 0), state = above(site, at, { turn: headed(at, V(500, 40, 0)) }); run(state, { ahead: true }, 30, tower, 0, (now) => assert.ok(now.at.x < 301)); assert.ok(state.at.x > 250);
  const low = { ...open, stands: (x) => (x > 100 && x < 200 ? 20 : 0) }, over = above(site, V(0, 20, 0), { turn: headed(V(0, 20, 0), V(500, 20, 0)) }); run(over, { ahead: true }, 12, low); assert.ok(over.at.x > 200);
  const hill = { ...open, ground: (x) => (x > 400 ? Math.min(900, (x - 400) * 0.7) : 0) }, up = above(site, V(0, 60, 0), { turn: headed(V(0, 60, 0), V(500, 60, 0)) }); let least = 99; run(up, { ahead: true, boost: true }, 40, hill, 0, (now) => { least = Math.min(least, now.over); }); assert.ok(up.at.x > 1700 && least > 0, `${least}`);
});
test("a basin far lower than the land round it: he comes down to its ground and lands", () => {
  const site = siteOn(MARS), basin = { ...open, ground: () => -900 }, at = V(0, 600, 0), state = above(site, at, { turn: headed(at, V(200, -900, 0)) }), ready = undefined; for (let n = 0; n < 60 / dt && state.over > 100; n += 1) step(state, { x: 0, y: 0, ahead: true }, basin, dt, ready);
  assert.ok(state.over <= 100, `${state.over}`); assert.ok(setDown(state, basin)); for (let n = 0; n < 40 / dt; n += 1) step(state, { x: 0, y: 0 }, basin, dt, ready); assert.equal(state.stage, "landed"); assert.ok(Math.abs(state.at.y + 900) < 10, `${state.at.y}`);
});
test("he waits high up while the ground isn't ready", () => { const site = siteOn(MARS), state = above(site); run(state, { ahead: true }, 60, open, 50000, (now) => assert.ok(now.high > 49000)); });
test("out of space he goes down only where he points at the ground, wherever it is", () => {
  const site = siteOn(MARS), balls = [{ at: V(), r: MARS.r, low: MARS.low, km: MARS.km }], over = site.there(V(0, MARS.low * site.unit + 60000, 0)), state = createFlight({ at: over.toArray(), ahead: over.clone().negate().add(V(0.1, 40, 0)).toArray(), balls }); state.targets = [];
  const go = (input, seconds) => { for (let n = 0; n < seconds / dt; n += 1) { fly(state, { x: 0, y: 0, ...input, aim: { from: state.at.clone(), way: V(0, 0, -1).applyQuaternion(state.turn) }, muzzles: [V(0, 0, -1)] }, dt); if (goesDown(state, balls[0])) return true; } return false; };
  assert.equal(goesDown(state, balls[0]), false); assert.equal(go({ ahead: true }, 6), true); state.turn.premultiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI)); assert.equal(goesDown(state, balls[0]), false);
});
test("straight down he goes in too, however few pictures a second there are", () => {
  const balls = [{ at: V(), r: MARS.r, low: MARS.low, km: MARS.km }];
  for (const each of [1 / 60, 1 / 25, 0.05]) for (const boost of [false, true]) { const state = createFlight({ ship: "kestrel", at: [0, MARS.r + MARS.low + 40, 0], ahead: [0, -1, 1e-4], balls }); let down = false; for (let n = 0; n < 20 / each && !down; n += 1) { state.targets = []; fly(state, { x: 0, y: 0, ahead: true, boost, aim: { from: state.at.clone(), way: V(0, -1, 0) }, muzzles: [V(0, 0, -1)] }, each); down = goesDown(state, balls[0]); } assert.ok(down, `${each} ${boost}`); }
});
test("however fast and flat he comes in, he stays down and isn't thrown off the world again", () => {
  const site = siteOn(MARS), balls = [{ at: V(), r: MARS.r, low: MARS.low, km: MARS.km }], top = MARS.r + MARS.low;
  for (const ship of ["kestrel", "bastion"]) for (const side of [0, 60]) for (const deg of [45, 20, 12, 5]) {
    const a = side / MARS.r, up = V(Math.sin(a), Math.cos(a), 0), d = up.clone().multiplyScalar(-Math.sin((deg * Math.PI) / 180)).addScaledVector(V(up.y, -up.x, 0), Math.cos((deg * Math.PI) / 180)), from = up.clone().multiplyScalar(top).addScaledVector(d, -500), state = createFlight({ ship, at: from.applyQuaternion(site.turn).toArray(), ahead: d.clone().applyQuaternion(site.turn).toArray(), balls }); let down = null;
    for (let n = 0; n < 900 && !down; n += 1) { state.targets = []; fly(state, { x: 0, y: 0, ahead: true, boost: true, aim: { from: state.at.clone(), way: V(0, 0, -1) }, muzzles: [V(0, 0, -1)] }, dt); if (goesDown(state, balls[0])) down = createWay({ site, row: state.row, at: site.here(state.at), turn: site.turnHere(state.turn), way: site.wayHere(state.way), air: 1 }); }
    assert.ok(down, `${ship} ${side} ${deg} goes in`); run(down, { ahead: true, boost: true }, 45, open, 0, (now) => assert.notEqual(now.stage, "out", `${ship} ${side} ${deg}`)); assert.ok(down.high < 9000, `${ship} ${side} ${deg}: ${down.high}`);
  }
});
test("he goes all round the world, counted from the place he is over, and nothing jumps when that changes", () => {
  const radius = 3390000, levelAt = (up) => 3000 * up.y, home = { lng: 80.7, lat: 21.2, high: 400 }, placeFor = placesOn({ home, ball: MARS, levelAt }); let site = placeFor(siteOn({ ...MARS, ...home }).up, 0); assert.ok(site.home);
  // (The ground there is as high as `levelAt` says, everywhere.)
  const lie = () => ({ ...open, ground: (x, z) => { const up = upAt(site, V(x, 0, z)).applyQuaternion(site.turn); return levelAt(up) - site.high; }, over: (at) => highOf(site, at) + site.high - levelAt(upAt(site, at).applyQuaternion(site.turn)) }); let here = lie(), changes = 0;
  const state = above(site, V(0, 30000, 0), { turn: headed(V(0, 30000, 0), V(50000, 26000, -20000)) }); run(state, { ahead: true, boost: true }, 1, here); let was = site.there(state.at), wide = state.scale; for (let n = 0; n < 60 * 60; n += 1) {
    const up = state.at.clone().add(V(0, site.radius, 0)).normalize().applyQuaternion(site.turn), next = placeFor(up, state.over, site); if (next !== site) { const before = { over: state.over, high: state.high, way: state.way.length(), there: site.there(state.at) }; moveTo(state, next); site = next; here = lie(); changes += 1; assert.ok(site.there(state.at).distanceTo(before.there) < 1e-6); assert.ok(Math.abs(here.over(state.at) - before.over) < 0.01); assert.ok(Math.abs(state.way.length() - before.way) < 1e-6); }
    const front = V(0, 0, -1).applyQuaternion(state.turn).dot(upAt(site, state.at)); step(state, { x: 0, y: Math.max(-1, Math.min(1, ((30000 - state.over) / 40000 - front) * 3)), ahead: true, boost: true }, here, dt); const now = site.there(state.at); assert.ok(now.distanceTo(was) < 0.25 + state.way.length() / site.unit * 0.03, `${n} ${now.distanceTo(was)}`); was = now; assert.ok(Math.abs(state.scale / wide - 1) < 0.2); wide = state.scale; assert.ok(state.stage === "air");
  }
  assert.ok(changes > 3, `${changes}`); assert.ok(site.up.angleTo(siteOn({ ...MARS, ...home }).up) * radius > 200000);
  const back = placeFor(site.up, 0), again = placeFor(site.up.clone().applyAxisAngle(V(0, 1, 0), 0.0003), 0); assert.equal(back.lng, again.lng); const to = between(back, siteOn({ ...MARS, ...home })), at = V(300, 20, -40); assert.ok(between(siteOn({ ...MARS, ...home }), back).at(to.at(at)).distanceTo(at) < 1e-3);
});
test("he can be lost, but only by holding it into the ground, or a wall, at full speed for a while", () => {
  const site = siteOn(MARS), at = V(0, 400, 0), steep = () => above(site, at, { turn: headed(at, V(0, 0, -100)) }), flown = (input, lie = open, state = steep()) => { let took = 0; run(state, input, 25, lie, 0, (now) => { if (now.stage === "air") took += dt; }); return { state, took }; };
  assert.equal(flown({ ahead: true, boost: true }).state.stage, "air"); assert.equal(flown({ ahead: true, y: -1 }).state.stage, "air"); assert.equal(flown({ ahead: true, boost: true, y: -0.3 }).state.stage, "air");
  const lost = flown({ ahead: true, boost: true, y: -1 }); assert.equal(lost.state.stage, "crashed"); assert.ok(lost.took > 1.2, `${lost.took}`);
  const wall = { ...open, stands: (x) => (x > 300 && x < 340 ? 130 : 0) }, from = V(0, 40, 0), into = () => above(site, from, { turn: headed(from, V(500, 40, 0)) }); assert.equal(flown({ ahead: true }, wall, into()).state.stage, "air"); assert.equal(flown({ ahead: true, boost: true }, wall, into()).state.stage, "crashed");
  // (The same where he is low already, skimming along the ground, which holds him up.)
  const low = V(0, 30, 0); assert.equal(flown({ ahead: true, boost: true, y: -1 }, open, above(site, low, { turn: headed(low, V(500, 30, 0)) })).state.stage, "crashed");
  const saved = steep(); run(saved, { ahead: true, boost: true, y: -1 }, 1.2); run(saved, { ahead: true }, 20); assert.equal(saved.stage, "air", "he can still pull it up");
});
test("flying level he is never much faster than on his way down, and goes on into space no faster", () => {
  const site = siteOn(MARS), rates = []; for (let high = 400; high < site.top; high *= 1.12) { const at = V(0, high, 0), state = above(site, at, { turn: headed(at, V(0, high, -1e5)) }); for (let n = 0; n < 200; n += 1) { step(state, { x: 0, y: 0, ahead: true }, open, dt); state.at.setLength(1).multiplyScalar(high).set(0, high, 0); } rates.push([high, state.way.length()]); }
  for (let n = 1; n < rates.length; n += 1) assert.ok(rates[n][1] < rates[n - 1][1] * 1.4, `${rates[n]}`); assert.ok(Math.max(...rates.map(([, fast]) => fast)) < 110000, JSON.stringify(rates.map(([a, b]) => [Math.round(a), Math.round(b)])));
});
test("a ship that was left standing stands there again, its nose the same way", () => {
  const site = siteOn(MARS), state = above(site, V(40, 30, -20)); state.over = 30; const spot = spotUnder(state, open); standAt(state, spot, 125); assert.equal(state.stage, "landed"); assert.ok(Math.abs(headingOf(state) - 125) < 1e-6); const { x, z } = state.at; run(state, {}, 2); assert.deepEqual([state.at.x, state.at.z], [x, z]); liftOff(state); run(state, {}, 20); assert.ok(state.stage === "air" && state.over > 60);
});
test("where the land under a ship that was left standing has become a sea, the nearest dry place is found, or it hangs level", () => {
  const site = siteOn(MARS), state = above(site, V(40, 30, -20)), sea = { ...open, wet: (x) => x < 900 }; state.over = 30; assert.equal(spotUnder(state, sea), null); const spot = roomNear(state, sea); assert.ok(spot && spot.x > 900 && Math.hypot(spot.x - 40, spot.z + 20) < 1500, JSON.stringify(spot));
  assert.equal(roomNear(state, { ...open, wet: () => true }), null); hangOver(state, 70); assert.ok(Math.abs(headingOf(state) - 70) < 1e-6); const up = V(0, 1, 0).applyQuaternion(state.turn); assert.ok(up.y > 0.999999); assert.equal(state.stage, "air");
});
