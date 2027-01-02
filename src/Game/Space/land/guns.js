/*! Open Historia — his ship's guns in the air of a world, and a ship that hits the ground © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same guns as in space (fly/flight.js SHIPS), here in metres round the place he is over. A shot goes from the gun to whatever lies under the pointer, which may be anywhere round him,
// and ends where it meets the ground, the water or a house. It leaves nothing behind it.
import * as THREE from "three";
import { createBeam } from "../fly/beam.js";
import { muzzleAt, trailOf } from "../fly/shots.js";
import { createSparks } from "../fly/sparks.js";
import { boltSeen } from "../fly/firstPerson.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), dice = Math.random, TINT = { bolt: [1, 0.62, 0.22], slug: [0.45, 0.72, 1], missile: [1, 0.7, 0.4] }, FAR = 9000, WIDE = { bolt: 1.6, slug: 15, missile: 9 };
const any = () => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize();
/** How far along `way` from `from` the ground or a house is met, or null within `far` metres. `lie`: lie.js lieOn. */
export const metGround = (lie, from, way, far = FAR) => {
  const p = V(), free = (t) => { p.copy(from).addScaledVector(way, t); const over = lie.over(p); return over - (over < 200 ? lie.stands(p.x, p.z) : 0); }; let t = 0, room = free(0); if (room <= 0) return 0;
  for (let n = 0; n < 90 && t < far; n += 1) { const by = Math.max(3, Math.min(Math.max(400, far / 20), room * (lie.stands(p.x, p.z) > 0 || room < 200 ? 0.4 : 0.6))), next = free(t + by); if (next <= 0) { let a = t, b = t + by; for (let k = 0; k < 12; k += 1) { const m = (a + b) / 2; if (free(m) <= 0) b = m; else a = m; } return b < far ? b : null; } t += by; room = next; } return null;
};
/** `hear(one, { side, far })`: told of each shot and where it ends, as fly/scene.js createFly tells it. */
export const createGuns = ({ row, hear = () => {} }) => {
  const scene = new THREE.Scene(), sparks = createSparks(1800), burns = createBeam(), { shot } = row, shots = []; let cool = 0, side = 0, open = 0, charge = 0, beam = null, seconds = 0; const eyes = new THREE.Matrix4(), ear = V(); scene.add(sparks.mesh, burns.mesh);
  const spray = (at, many, quick, tint, size, lives, up = null) => { for (let n = 0; n < many; n += 1) { const way = any().multiplyScalar(quick * (0.25 + dice())); if (up && way.dot(up) < 0) way.addScaledVector(up, -2 * way.dot(up)); sparks.add({ kind: 1, at: at.clone(), way, lives: lives * (0.4 + dice()), size, tint, streak: 0.06 }); } };
  const bang = (at, wide, up) => { sparks.add({ at: at.clone(), lives: 0.22, size: wide * 1.6, tint: [1, 0.75, 0.45] }); sparks.add({ kind: 2, at: at.clone().addScaledVector(up, wide * 0.15), way: up.clone().multiplyScalar(wide * 0.4), lives: 0.5 + wide * 0.05, size: wide * 0.2, to: wide * 0.8, tint: [1, 1, 1] }); spray(at, 6 + Math.round(wide), 8 + wide * 2.4, [1, 0.62, 0.28], 0.05 + wide * 0.008, 0.6, up); };
  const say = (kind, at, more = {}) => { ear.copy(at).applyMatrix4(eyes); const far = ear.length(); hear({ kind, at, ...more }, { side: far ? ear.x / far : 0, far: far / 6.4 }); };
  return {
    scene, /** For ships.js `set`: how far the big gun is out, and how full. */ get open() { return open; }, get charge() { return charge; }, get beam() { return Boolean(beam); },
    /** `fire`: held down; `aim`: { from, way }, the line under the pointer; `muzzles`: ships.js; `upAt(at)`: which way is up there; `eye`: the camera; `sits`: how far that has come to the bridge (fly/firstPerson.js). */
    step(dt, { state, fire, aim, muzzles, lie, upAt, eye, sits = 0 }) {
      eyes.copy(eye.matrixWorldInverse);
      const { scale } = state, reach = FAR * Math.max(1, scale / 6.4), goalAt = () => { const t = metGround(lie, aim.from, aim.way, reach); return aim.from.clone().addScaledVector(aim.way, t ?? reach); }, from = (n) => muzzleAt(muzzles[n % muzzles.length], state), wide = scale / 6.4; cool = Math.max(0, cool - dt); beam = null;
      if (shot.kind === "beam") { open = Math.max(0, Math.min(1, open + (fire ? 3.4 : -2) * dt)); charge += ((fire ? 0.35 + 0.65 * open : 0) - charge) * (1 - Math.exp(-7 * dt)); if (fire && open > 0.8) { const a = from(0), to = goalAt().sub(a).normalize(), t = metGround(lie, a, to, reach); beam = { a, b: a.clone().addScaledVector(to, t ?? reach), hit: t !== null }; if (beam.hit && dice() < dt * 14) bang(beam.b, 5 * wide, upAt(beam.b)); } }
      else { charge = shot.kind === "slug" ? 1 - cool / shot.every : 0; if (fire && cool <= 0) { const a = from(side), to = goalAt().sub(a).normalize(); side += 1; cool = shot.every; say("shot", a, { what: shot.kind }); const quick = Math.min(shot.quick * scale, 2600 * wide); shots.push({ kind: shot.kind, at: a, way: (shot.kind === "missile" ? to.clone().lerp(V(0, 0.35, -1).applyQuaternion(state.turn).normalize(), 0.75).normalize() : to.clone()).multiplyScalar(shot.kind === "missile" ? 70 * wide : quick), aim: goalAt(), quick, flown: 0, left: shot.kind === "missile" ? 9 : 4, wide }); /* (It has moved on by the time it is drawn: it is at the gun then.) */ sparks.add({ at: a.clone().addScaledVector(state.way, -dt), way: state.way.clone(), lives: shot.kind === "slug" ? 0.22 : 0.06, size: (shot.kind === "slug" ? 1.5 : 0.32) * scale, tint: TINT[shot.kind] }); } }
      sparks.begin(dt);
      for (const one of [...shots]) {
        if (one.kind === "missile") { const quick = one.way.length(), head = one.way.clone().divideScalar(quick); head.lerp(one.aim.clone().sub(one.at).normalize(), 1 - Math.exp(-5 * dt)).normalize(); one.way.copy(head).multiplyScalar(quick + (one.quick * 0.35 - quick) * (1 - Math.exp(-1.6 * dt))); }
        const long = one.way.length() * dt, to = one.way.clone().normalize(), t = metGround(lie, one.at, to, long); one.at.addScaledVector(to, t ?? long); one.flown += t ?? long; one.left -= dt; const ends = t !== null || one.left <= 0; if (ends) { shots.splice(shots.indexOf(one), 1); if (t !== null) { bang(one.at, WIDE[one.kind] * one.wide, upAt(one.at)); say(one.kind === "bolt" ? "hit" : "blast", one.at, { what: "ground", much: 1 }); } if (one.kind === "missile") continue; }
        const far = Math.max(1, one.at.distanceTo(aim.from) / 400), s = one.wide; if (one.kind === "missile") { sparks.show(one.at, 3.4 * s * far, TINT.missile); sparks.add({ kind: 1, at: one.at.clone().addScaledVector(one.way, -2.2 * dt), along: one.way.clone().multiplyScalar(2.2 * dt), lives: 0.8, size: 0.4 * s * far, to: 2 * s * far, tint: [0.42, 0.33, 0.27] }); } else { const l = trailOf((one.kind === "slug" ? 90 : 60) * s, one.quick, dt, one.flown); sparks.show(one.at.clone().addScaledVector(to, -l), (one.kind === "slug" ? 2 : 0.8 * (boltSeen(sits).wide / boltSeen(0).wide)) * s * far, TINT[one.kind], 1, to.clone().multiplyScalar(l)); }
      }
      seconds += dt; burns.set(beam && { from: beam.a, to: beam.b }, seconds, scale); if (beam?.hit) sparks.show(beam.b, 9 * wide, [1, 0.6, 0.25]);
      sparks.end(); return shots.length > 0 || Boolean(beam);
    },
    /** His ship is lost at `at`. */
    lost(at, up) { say("burst", at, { what: "ship" }); for (let n = 0; n < 5; n += 1) sparks.add({ kind: 2, at: at.clone().addScaledVector(any(), 6 + n * 5).addScaledVector(up, 3), way: any().multiplyScalar(5).addScaledVector(up, 6 + 8 * dice()), lives: 1.2 + 1.8 * dice(), size: 5, to: 16 + 16 * dice(), tint: [1, 1, 1] }); sparks.add({ at: at.clone(), lives: 0.35, size: 70, tint: [0.6, 0.45, 0.3] }); spray(at, 130, 75, [1, 0.6, 0.25], 0.3, 1.5, up); },
    clear() { shots.length = 0; beam = null; burns.set(null); sparks.clear(); }, dispose() { sparks.dispose(); burns.dispose(); },
  };
};
