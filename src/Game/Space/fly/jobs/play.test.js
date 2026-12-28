/*! Open Historia — flying a job: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { createFlight, step } from "../flight.js";
import { createPlay, PLAY } from "./play.js";

const fly = (kind, seed, steer, most = 240) => {
  const state = createFlight({ ship: "kestrel", seed, at: [0, 0, 480], ahead: [1, 0.05, 0], balls: [{ at: new THREE.Vector3(), r: 402, low: 23, km: 6.4 }, { at: new THREE.Vector3(6200, 0, 0), r: 1900, low: 66, km: 30 }] }), play = createPlay(kind, state), dt = 1 / 30;
  for (let t = 0; t < most && !play.over; t += dt) {
    const { goal, held = {}, fire = false, stop = false } = steer(play, state), to = goal.clone().sub(state.at), far = to.length(), local = to.clone().normalize().applyQuaternion(state.turn.clone().invert());
    play.step(dt); step(state, { x: Math.max(-1, Math.min(1, local.x * 3 + (local.z > 0 ? 1 : 0))), y: Math.max(-1, Math.min(1, local.y * 3)), ahead: !stop && local.z < 0.2, ...held, fire: fire && far < 700, aim: { from: state.at.clone(), way: to.normalize() }, muzzles: [new THREE.Vector3(0, 0, -1)] }, dt);
    for (const one of state.events.splice(0)) play.heard(one); assert.ok([state.at.x, state.at.y, state.at.z].every(Number.isFinite));
  }
  return play;
};
const seeds = [1, 2, 3, 4, 5], all = (kind, steer, most) => seeds.map((seed) => fly(kind, seed, steer, most));
test("a delivery can be done in time, and standing still is too late", () => {
  assert.ok(all("deliver", (play) => ({ goal: play.goal })).filter(({ over }) => over === "done").length >= 3);
  const late = fly("deliver", 1, (play) => ({ goal: play.goal, stop: true })); assert.equal(late.over, "lost"); assert.ok(Math.abs(late.seconds - PLAY.deliver.seconds) < 1);
});
test("a rescue can be done, and nobody coming is the end of their air", () => {
  assert.ok(all("rescue", (play, state) => ({ goal: play.goal, stop: state.at.distanceTo(play.goal) < 24 })).some(({ over }) => over === "done"));
  assert.equal(fly("rescue", 1, (play) => ({ goal: play.goal, stop: true })).over, "lost");
});
test("patrols see a fast ship from further off, and whoever is seen can still outrun them", () => {
  const slow = all("smuggle", (play) => ({ goal: play.goal })), runs = all("smuggle", (play) => ({ goal: play.goal, held: { ahead: true, boost: play.chased || play.seen > 0.3 } })), done = (many) => many.filter(({ over }) => over === "done").length;
  assert.ok(slow.some(({ over }) => over === "lost")); assert.ok(done(runs) > done(slow), `${done(runs)} of 5, not ${done(slow)}`); assert.ok(PLAY.smuggle.sees.fast > PLAY.smuggle.sees.slow && PLAY.smuggle.sees.slow > PLAY.smuggle.sees.still);
});
test("somebody who runs can be brought down, and gets away from whoever stands still", () => {
  assert.ok(all("hunt", (play, state) => { const far = play.goal.distanceTo(state.at); return { goal: play.goal.clone().addScaledVector(play.things[0].way, far / 820), fire: play.found, held: { ahead: true, boost: far > 220 } }; }).some(({ over }) => over === "done"));
  const seen = fly("hunt", 2, (play) => ({ goal: play.goal, stop: play.found })); assert.equal(seen.over, "lost");
});
test("a job has its rocks where nothing else drifts about", () => {
  for (const kind of Object.keys(PLAY)) {
    const state = createFlight({ ship: "kestrel", seed: 3 }); state.targets = []; const play = createPlay(kind, state); assert.ok(state.targets.every((one) => one.kind === "rock" || one.kind === "raider"));
    for (let n = 0; n < 30; n += 1) { play.step(0.03); step(state, { x: 0, y: 0, ahead: true, aim: { from: state.at.clone(), way: new THREE.Vector3(0, 0, -1) }, muzzles: [new THREE.Vector3()] }, 0.03); } assert.ok(state.targets.every(({ at }) => Number.isFinite(at.x)));
  }
});
