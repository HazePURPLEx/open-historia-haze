/*! Open Historia — flying your own ship: how it moves, shoots and hits © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only: no picture and no key is known here, so a test can fly. scene.js draws what stands in the state, and tells of each `events` once.
// What he flies round is `balls`: [{ at, r, low, km }], the first with its middle at 0, `low` how near its ground he can come, `km` how long a length of one is there, and `slow`, if it is given, how far over it he begins to get slower. The Earth is `EARTH`
// across half of it, so there it is 6.4 km. Ships point along -z of their own turn (shapes.js).
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { OWN_SHIPS } from "../../../runtime/space/age/ownShips.js";

export const EARTH = 1000, KM = 6371 / EARTH, LOWEST = EARTH + 28;
const V = () => new THREE.Vector3(), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);

// What each can do. `speed`, `boost`: lengths a second; `turn`: radians a second. Of a gun: `every` so many seconds, `quick` its shot, `harm` what it does,
// `wide` how far round the hit it does half of that; a beam's `harm` is for a second of it. `starts`: how many times as quickly it is at its speed.
const BOLT = Object.freeze({ kind: "bolt", every: 0.075, quick: 820, harm: 1.3, wide: 0, lives: 1 });
export const SHIPS = Object.freeze({
  // (The two he found fly by numbers there were already: the Orionis moves as the Splinter does, the Raptor as the Kestrel, and both have the Kestrel's guns.)
  orionis: { ...OWN_SHIPS.orionis, speed: 78, boost: 230, turn: 1.35, long: 5, shot: BOLT },
  raptor: { ...OWN_SHIPS.raptor, speed: 95, boost: 270, turn: 1.7, long: 2.1875, shot: BOLT },
  kestrel: { ...OWN_SHIPS.kestrel, speed: 95, boost: 270, turn: 1.7, long: 2.5, shot: BOLT },
  anvil: { ...OWN_SHIPS.anvil, speed: 62, boost: 180, turn: 1, long: 3.6, shot: { kind: "slug", every: 0.95, quick: 640, harm: 34, wide: 16, lives: 1.4 } },
  splinter: { ...OWN_SHIPS.splinter, speed: 78, boost: 230, turn: 1.35, long: 3.8, shot: { kind: "beam", harm: 24, reach: 620 } },
  bastion: { ...OWN_SHIPS.bastion, speed: 50, boost: 160, turn: 0.8, long: 4.8, shot: { kind: "missile", every: 0.3, quick: 260, harm: 13, wide: 9, lives: 5 } },
});
export const ROCKS = 26, DRONES = 6, MOST_ROCKS = 70;
const THE_EARTH = Object.freeze({ at: new THREE.Vector3(), r: EARTH, low: LOWEST - EARTH, km: KM });
const NEAR = 130, FAR = 620, GONE = 1150, FRONT = new THREE.Vector3(0, 0, -1);

// The ball whose ground is nearest to a place, and how high that is over it.
export const nearest = (state, at) => { let ball = null, high = Infinity; for (const one of state.balls) { const h = at.distanceTo(one.at) - one.r; if (h < high) { high = h; ball = one; } } return { ball, high }; };
// How much of its speed a ship has left near a world: all of it a good way off and on the way out, `LEAST` of it at the top of the air. `climbs`: 1 straight up, -1 straight down.
// (Along the ground it is slow as well, though not so far up; only who points away from the world gets his speed back at once.)
const LEAST = 0.07;
export const slowBy = (ball, high, climbs) => { const room = Math.max(0, high - ball.low), wide = ball.slow || ball.r * 0.3, left = LEAST + (1 - LEAST) * Math.min(1, room / wide), much = Math.max(clamp(0.15 - climbs * 1.6, 0, 1), 1 - Math.min(1, room / 40)); const along = LEAST + (1 - LEAST) * Math.min(1, room / (wide / 1.5)); return Math.min(1 - (1 - left) * much, 1 - (1 - along) * clamp(1 - climbs / 0.6, 0, 1)); };
const upFrom = (ball, at) => at.clone().sub(ball.at).normalize();
// Where along a line the first of them is met, or null.
export const groundAt = (state, from, way) => { let best = null; for (const one of state.balls) { const t = metAt(from, way, one.at, one.r); if (t !== null && (best === null || t < best)) best = t; } return best; };

const spotNear = (state, from, to, ahead) => {
  const { dice, at, turn } = state, way = V(), front = FRONT.clone().applyQuaternion(turn);
  for (let tries = 0; tries < 30; tries += 1) { way.set(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(); if (ahead) way.addScaledVector(front, 1.1).normalize(); const spot = at.clone().addScaledVector(way, from + (to - from) * dice()); const { ball, high } = nearest(state, spot); if (high > ball.low + 40) return spot; }
  return at.clone().addScaledVector(upFrom(nearest(state, at).ball, at), from);
};
export const rockAt = (state, at, r, way) => ({ id: (state.last += 1), kind: "rock", at, way, r, holds: r * 1.5, shape: Math.floor(state.dice() * 5), tone: state.dice(), turn: new THREE.Quaternion(), axis: V().set(state.dice() - 0.5, state.dice() - 0.5, state.dice() - 0.5).normalize(), spin: (0.1 + 0.5 * state.dice()) * (4 / r), age: 0 });
const newRock = (state, from, to, ahead) => { const { dice } = state; return rockAt(state, spotNear(state, from, to, ahead), 3 + 13 * dice() ** 2.2, V().set(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(5)); };
const newDrone = (state, from, to, ahead) => { const { dice } = state, at = spotNear(state, from, to, ahead); return { id: (state.last += 1), kind: "drone", at, way: V().set(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().multiplyScalar(30), r: 1.9, holds: 7, beat: dice() * 50, turn: new THREE.Quaternion(), age: 0 }; };

// (`level`: which way is up as he begins, where that isn't away from the ground. Then nothing turns him level as long as he is far from it.)
export const createFlight = ({ ship = "kestrel", row = SHIPS[ship], seed = 5, at = [0, 0, EARTH + 230], ahead = [1, 0, 0], level = null, hits = { rock: 0, drone: 0 }, balls = [THE_EARTH] } = {}) => {
  const state = { ship, row, seed, balls, dice: sameDice(seed), last: 0, seconds: 0, at: V().set(...at), turn: new THREE.Quaternion(), way: V(), yaw: 0, pitch: 0, bank: 0, burn: 0, boost: false, low: false, cool: 0, side: 0, open: 0, charge: 0, beam: null, aimed: null, shots: [], targets: [], waits: [], events: [], hits: { ...hits } };
  const up = level ? V().set(...level) : upFrom(nearest(state, state.at).ball, state.at); state.turn.setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), V().set(...ahead), up)); state.free = Boolean(level);
  for (let n = 0; n < ROCKS; n += 1) state.targets.push(newRock(state, NEAR, FAR, n % 2 === 0));
  for (let n = 0; n < DRONES; n += 1) state.targets.push(newDrone(state, 70, 220, true));
  return state;
};
// Another ship, at the same place with the same things round it.
export const changeShip = (state, ship, row = SHIPS[ship]) => { Object.assign(state, { ship, row, cool: 0, side: 0, open: 0, charge: 0, beam: null, shots: [] }); state.way.set(0, 0, 0); };

// Where along a line (from `from`, along `way`, both in the world) a ball is met, or null.
export const metAt = (from, way, middle, r) => { const x = middle.x - from.x, y = middle.y - from.y, z = middle.z - from.z, along = x * way.x + y * way.y + z * way.z, off = x * x + y * y + z * z - along * along; if (off > r * r) return null; const t = along - Math.sqrt(r * r - off); return t > 0 ? t : along > 0 && x * x + y * y + z * z < r * r ? 0 : null; };

// What the pointer is on: the nearest thing the line goes through, each a little larger than it looks the further off it is, and never one behind the ground.
const lookFor = (state, { from, way }) => {
  const ground = groundAt(state, from, way) ?? Infinity; let best = null, off = ground;
  for (const one of state.targets) { const far = one.at.distanceTo(from), t = metAt(from, way, one.at, one.r + far * 0.014); if (t !== null && t < off) { off = t; best = one; } }
  return { on: best, off: Math.min(off, 520) };
};
// The one nearest to the pointer, for a missile to go after.
const nearestTo = (state, { from, way }) => { let best = null, most = 0.94; for (const one of state.targets) { const to = one.at.clone().sub(from), far = to.length(), c = to.dot(way) / far; if (far < 900 && c > most && groundAt(state, from, to.divideScalar(far)) === null) { most = c; best = one; } } return best; };

const broken = (state, one) => {
  state.targets.splice(state.targets.indexOf(one), 1); state.hits[one.kind] += 1; state.events.push({ kind: "burst", what: one.kind, at: one.at.clone(), way: one.way.clone(), r: one.r, tone: one.tone });
  if (one.kind === "rock" && one.r > 5 && state.targets.length < MOST_ROCKS) for (let n = 0; n < 3; n += 1) { const { dice } = state, off = V().set(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), piece = rockAt(state, one.at.clone().addScaledVector(off, one.r * 0.55), one.r * (0.36 + 0.18 * dice()), one.way.clone().addScaledVector(off, 7 + 9 * dice())); piece.age = 9; piece.piece = true; piece.tone = one.tone; state.targets.push(piece); }
  if (!one.piece) state.waits.push({ kind: one.kind, at: state.seconds + 4 });
};
const harm = (state, one, much, at) => { if (!state.targets.includes(one)) return; one.holds -= much; if (one.holds <= 0) broken(state, one); else if (at) state.events.push({ kind: "hit", at: at.clone(), what: one.kind, much }); };
const blast = (state, at, much, wide, but) => { state.events.push({ kind: "blast", at: at.clone(), wide }); for (const one of [...state.targets]) if (one !== but && one.at.distanceTo(at) < one.r + wide) harm(state, one, much / 2, null); };

// One step of `dt` seconds. `input`: { x, y (where the pointer is from the middle, -1 to 1, y up), ahead, back, left, right, boost, fire, aim: { from, way } (the
// line of the pointer into the world), muzzles: [Vector3 in the ship's own frame] }.
export const step = (state, input, dt) => {
  const ship = state.row, { shot } = ship, { turn, at, way } = state; state.seconds += dt;
  // Turning: towards the pointer, the faster the further it is from the middle.
  state.yaw += (-input.x * ship.turn - state.yaw) * ease(5, dt); state.pitch += (input.y * ship.turn * 0.8 - state.pitch) * ease(5, dt);
  turn.multiply(new THREE.Quaternion().setFromAxisAngle(V().set(0, 1, 0), state.yaw * dt)).multiply(new THREE.Quaternion().setFromAxisAngle(V().set(1, 0, 0), state.pitch * dt));
  // The world nearest to him comes back below by itself, but not while it lies straight ahead or behind: there is no "up" there. (Far from any of them there is none either.)
  const { ball: under, high: above } = nearest(state, at), front = FRONT.clone().applyQuaternion(turn), up = upFrom(under, at), level = front.clone().cross(up), right = V().set(1, 0, 0).applyQuaternion(turn), sure = level.length();
  if (sure > 0.12 && ((state.balls.length === 1 && !state.free) || above < under.r * 1.6)) { level.divideScalar(sure); const off = Math.atan2(right.clone().cross(level).dot(front), right.dot(level)); turn.premultiply(new THREE.Quaternion().setFromAxisAngle(front, off * ease(1.1 * sure, dt))); }
  turn.normalize(); state.bank += (clamp(state.yaw / ship.turn, -1, 1) * 0.6 - state.bank) * ease(4, dt);
  // Going: it takes a moment to be at its speed, and to stop when nothing is held. Towards a world it gets slower the nearer that is, so that he comes into its air at the speed he goes on with there.
  const slow = slowBy(under, above, front.dot(up));
  state.boost = Boolean(input.boost && input.ahead); const want = front.clone().multiplyScalar((input.ahead ? (state.boost ? ship.boost : ship.speed) * slow : 0) - (input.back ? ship.speed * 0.45 * slow : 0)).addScaledVector(right, ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * ship.speed * 0.5 * slow);
  way.lerp(want, ease(1.7 * (ship.starts || 1), dt)); if (slow < 1) { const most = (state.boost ? ship.boost : ship.speed) * slow * 1.05, going = way.length(); if (going > most) way.multiplyScalar(1 - (1 - most / going) * ease(4, dt)); } state.burn += ((state.boost ? 1.2 : input.ahead ? 0.62 : 0.07) - state.burn) * ease(5, dt); const was = upFrom(under, at); at.addScaledVector(way, dt);
  // (Near a world he goes on round it, as he does in its air: straight on would carry him off from it.)
  { const near = clamp(2 - (above - under.low) / (under.r * 0.12), 0, 1); if (near > 0) { const round = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(was, upFrom(under, at)), near); way.applyQuaternion(round); turn.premultiply(round); } }
  // It can't go lower than the top of the air: it slides along it.
  const { ball, high } = nearest(state, at); state.low = high < ball.low + 0.5; if (high < ball.low) { up.copy(upFrom(ball, at)); at.copy(ball.at).addScaledVector(up, ball.r + ball.low); const down = way.dot(up); if (down < 0) way.addScaledVector(up, -down); }

  // What is out there.
  for (const one of state.targets) {
    one.age += dt;
    if (one.kind === "rock") one.turn.multiply(new THREE.Quaternion().setFromAxisAngle(one.axis, one.spin * dt));
    else {
      // (A drone wanders about, comes back when it has gone far from him, and turns away from him close to.)
      const to = at.clone().sub(one.at), far = to.length(), t = one.beat + state.seconds, want_ = V().set(Math.sin(t * 0.7) + Math.sin(t * 0.31 + 2), Math.sin(t * 0.53 + 1) * 0.9, Math.cos(t * 0.61) + Math.sin(t * 0.23 + 4)).multiplyScalar(0.6); if (far > 170) want_.addScaledVector(to, 1.6 / far); if (far < 45) want_.addScaledVector(to, -2 / far);
      const over = nearest(state, one.at); if (over.high < over.ball.low + 60) want_.addScaledVector(upFrom(over.ball, one.at), 2); one.way.lerp(want_.normalize().multiplyScalar(34), ease(0.9, dt)); one.turn.slerp(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(V(), one.way, one.at)), ease(4, dt));
    }
    one.at.addScaledVector(one.way, dt);
    // A rock in his way: he bounces off it, and nothing breaks.
    const off = at.clone().sub(one.at), far = off.length(), room = one.r * 0.95 + ship.long * 0.3; if (one.kind === "rock" && far < room && far > 0) { off.divideScalar(far); at.copy(one.at).addScaledVector(off, room); const into = way.clone().sub(one.way).dot(off); if (into < 0) { way.addScaledVector(off, -1.5 * into); one.way.addScaledVector(off, into * Math.min(0.5, 2 / one.r)); if (into < -8) state.events.push({ kind: "bump", at: at.clone().addScaledVector(off, -ship.long * 0.3) }); } }
  }
  // Whatever is left far behind is put somewhere ahead, and what was shot is made up for.
  for (const one of [...state.targets]) if (one.at.distanceTo(at) > GONE || nearest(state, one.at).high < 6) { state.targets.splice(state.targets.indexOf(one), 1); if (!one.piece) state.targets.push(one.kind === "rock" ? newRock(state, 420, 850, true) : newDrone(state, 220, 380, true)); }
  while (state.waits.length && state.waits[0].at <= state.seconds) { const { kind } = state.waits.shift(); state.targets.push(kind === "rock" ? newRock(state, 420, 850, true) : newDrone(state, 220, 380, true)); }

  // Shooting. What leaves the ship goes to what the pointer is on, and to where that will be.
  const { on, off } = lookFor(state, input.aim), spot = input.aim.from.clone().addScaledVector(input.aim.way, off); state.aimed = shot.kind === "missile" ? nearestTo(state, input.aim) : on; state.cool = Math.max(0, state.cool - dt); state.beam = null;
  const muzzle = (n) => input.muzzles[n % input.muzzles.length].clone().applyQuaternion(turn).add(at);
  if (shot.kind === "beam") {
    state.open = clamp(state.open + (input.fire ? 3.4 : -2) * dt, 0, 1); state.charge += ((input.fire ? 0.35 + 0.65 * state.open : 0) - state.charge) * ease(7, dt);
    if (input.fire && state.open > 0.8) {
      const from = muzzle(0), to = (on ? on.at.clone() : spot).sub(from).normalize(); let end = groundAt(state, from, to) ?? shot.reach, hit = null; end = Math.min(end, shot.reach);
      for (const one of state.targets) { const t = metAt(from, to, one.at, one.r); if (t !== null && t < end) { end = t; hit = one; } }
      state.beam = { from, to: from.clone().addScaledVector(to, end), hit: Boolean(hit) }; if (hit) harm(state, hit, shot.harm * dt, state.beam.to);
    }
  } else {
    state.charge = shot.kind === "slug" ? 1 - state.cool / shot.every : 0;
    if (input.fire && state.cool <= 0) {
      const from = muzzle(state.side); state.side += 1; state.cool = shot.every; let to;
      if (shot.kind === "missile") to = V().set(0, 0.35, -1).applyQuaternion(turn).normalize(); else { const goal = on ? on.at.clone().addScaledVector(on.way, on.at.distanceTo(from) / shot.quick) : spot; to = goal.sub(from).normalize(); }
      state.shots.push({ kind: shot.kind, at: from, way: to.clone().multiplyScalar(shot.kind === "missile" ? 45 : shot.quick).add(shot.kind === "missile" ? way : V()), left: shot.lives, after: state.aimed?.id ?? null }); state.events.push({ kind: "shot", what: shot.kind, at: from.clone(), way: to }); if (shot.kind === "slug") way.addScaledVector(to, -14);
    }
  }
  for (const one of [...state.shots]) {
    if (one.kind === "missile") { const goal = state.targets.find(({ id }) => id === one.after), quick = one.way.length(), head = one.way.clone().divideScalar(quick || 1); if (goal && one.left < 4.75) { const to = goal.at.clone().addScaledVector(goal.way, goal.at.distanceTo(one.at) / shot.quick).sub(one.at).normalize(); head.lerp(to, ease(7, dt)).normalize(); } one.way.copy(head).multiplyScalar(quick + (shot.quick - quick) * ease(1.8, dt)); }
    const long = one.way.length() * dt, to = one.way.clone().normalize(); let end = long, hit = null;
    for (const it of state.targets) { const t = metAt(one.at, to, it.at, it.r + (it.kind === "drone" ? 0.6 : 0)); if (t !== null && t <= end) { end = t; hit = it; } }
    // (A missile goes off as it passes close by what it is after.)
    if (one.kind === "missile" && !hit) { const goal = state.targets.find(({ id }) => id === one.after), t = goal && metAt(one.at, to, goal.at, goal.r + 5); if (goal && t !== null && t <= long) { end = t; hit = goal; } }
    one.at.addScaledVector(to, end); one.left -= dt; const ground = nearest(state, one.at).high < 4;
    if (hit || one.left <= 0 || ground) { state.shots.splice(state.shots.indexOf(one), 1); if (hit) { if (shot.wide) blast(state, one.at, shot.harm, shot.wide, hit); harm(state, hit, shot.harm, one.at); } }
  }
  return state;
};
