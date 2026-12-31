/*! Open Historia — that nothing great out there comes out of nothing, and that the maw lives in one place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { starsIn } from "../../../../runtime/space/age/farStars.js";
import { REGION_COUNT } from "../../../../runtime/space/age/galaxyShape.js";
import { homeWorlds } from "../../../../runtime/space/age/homes.js";
import { STARS, starOf, starNamed, worldsRound } from "../../../../runtime/space/age/stars.js";
import { clearOf, createMawWay, createSwarmWay, HOME, MAW, seenFrom, STORM, stormOff, SWARM } from "./afar.js";
import { gasAt, livesAt } from "./index.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), WORLD = [{ at: V(), r: 1300 }], DT = 1 / 30, UP = V(0, 1);
test("the maw lives at one world of one star, and that star is nobody's home", () => {
  const all = [...STARS.map(({ key }) => key), ...Array.from({ length: REGION_COUNT }, (_, n) => starsIn(n + 1).map(({ key }) => key)).flat(), HOME.star]; const places = all.flatMap((star) => worldsRound(star).filter(({ key }) => livesAt(star, key) === "maw").map(({ key }) => key));
  assert.deepEqual(places, [HOME.place]); assert.ok(starNamed(HOME.star)); assert.equal(starOf(HOME.place), HOME.star); assert.ok(!homeWorlds().map(starOf).includes(HOME.star)); assert.ok(gasAt(HOME.star));
});
test("how much is seen goes up and down with how far off it is, and never jumps", () => {
  for (const its of [MAW, SWARM]) { assert.equal(seenFrom(its.none, its), 0); assert.equal(seenFrom(its.all, its), 1); let was = 0; for (let far = its.none; far > 0; far -= 10) { const now = seenFrom(far, its); assert.ok(now >= was && now - was < 0.01); was = now; } }
});
test("the maw is there at every hour, clear of its world, slow, and turns to whoever comes near", () => {
  const way = createMawWay(), him = V(1500, 0, 0), was = V(), front = V(); let quick = 0, turns = 0; for (let t = 0; t < 900; t += DT) { was.copy(way.at); front.copy(way.front); way.step(DT, t, { at: him, balls: WORLD }); if (t) { quick = Math.max(quick, was.distanceTo(way.at) / DT); turns = Math.max(turns, front.angleTo(way.front) / DT); } assert.ok(way.at.length() > 1300 + 3000); if (t > 9) assert.ok(way.seen > 0.2 && way.seen < 0.9); }
  assert.ok(quick < 15, `${quick} a second`); assert.ok(turns < 0.125);
  him.copy(way.at).add(V(0, 900, 0)); for (let t = 900; t < 960; t += DT) way.step(DT, t, { at: him, balls: WORLD }); assert.ok(way.front.angleTo(him.clone().sub(way.at)) < 0.2);
  // (It stays: whoever flies off leaves it behind.)
  him.set(1500, 0, 0); const stands = way.at.clone(); for (let t = 960; t < 990; t += DT) way.step(DT, t, { at: him, balls: WORLD }); assert.ok(way.at.distanceTo(stands) < 500);
});
test("nobody flies through the maw", () => { const way = createMawWay(); way.step(DT, 0, { at: V(1500), balls: WORLD }); const one = { at: way.at.clone().add(V(MAW.body + 50)), way: V(-200) }; for (let n = 0; n < 60; n += 1) { one.at.addScaledVector(one.way, DT); way.keepOff(one, 3); } assert.ok(one.at.distanceTo(way.at) >= MAW.body + 2.9); assert.ok(one.way.x > -1); });
// `flies(t)`: how quickly he goes ahead.
const swarmed = (flies, seconds = 300) => { const way = createSwarmWay(), at = V(0, 0, 1500), ahead = V(1, 0, 0), rows = []; let was = null; for (let t = 0; t < seconds; t += DT) { at.addScaledVector(ahead, flies(t) * DT); const { on } = way.step(DT, { at, ahead, up: UP, balls: WORLD }), far = way.at.distanceTo(at), seen = on ? seenFrom(far, SWARM) : 0; if (was) assert.ok(Math.abs(seen - was.seen) < 0.02, `${was.seen} to ${seen} at ${t}`); assert.ok(!on || way.at.length() > 1300 + SWARM.clear - 1); was = { t, on, far, seen }; rows.push(was); } return rows; };
test("a swarm drifts in from where nothing of it is seen, once, and goes the same way", () => {
  const stays = swarmed(() => 0); assert.ok(stays[0].seen < 0.001); const here = stays.find(({ far }) => far < SWARM.near); assert.ok(here && here.t > 12 && here.t < 45, `${here?.t} s`); assert.ok(stays.at(-1).on);
  const flies = swarmed((t) => (t < 40 ? 0 : 230)), gone = flies.findIndex(({ on }) => !on); assert.ok(gone > 0); assert.equal(flies[gone - 1].seen, 0); assert.ok(flies.slice(gone).every(({ on }) => !on));
});
test("the storm comes up over the edge of the sky and goes down there again", () => { const long = 87; assert.equal(stormOff(0, long), STORM.far); assert.equal(stormOff(long, long), STORM.far); assert.ok(Math.abs(stormOff(long / 2, long) - STORM.near) < 1e-9); for (let t = 0; t < long; t += DT) assert.ok(Math.abs(stormOff(t + DT, long) - stormOff(t, long)) < 0.0015); });
test("what is put out of a world stands on the same side of it", () => { const at = V(0, 100, 0); assert.ok(clearOf(at, WORLD, 500)); assert.deepEqual(at.toArray(), [0, 1800, 0]); assert.ok(!clearOf(at, WORLD, 400)); assert.ok(!clearOf(V(), [{ at: V(), r: 1300, gone: true }], 400)); });
