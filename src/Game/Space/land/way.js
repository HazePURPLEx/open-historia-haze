/*! Open Historia — the way down from space to the ground, and back up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, so a test can fly it. It takes over where fly/flight.js ends, at the top of the air, and gives him back to it there. Everything is in metres round the place he comes
// down at: x east, y up, z south (walk/plan.js), with the world's middle at y = -radius. High up his ship is drawn as large as fly/ draws it, thousands of times its real size;
// `scale` brings it down to its real one by the time he is low (metres for one length of ships.js), and as the camera goes with it nobody sees it change.
import * as THREE from "three";
import { METRES } from "../../../runtime/space/shipSizes.js";

// A length of ships.js on the ground, in metres.
export const FOOT = METRES;
// He may set down when he is no higher than this over the ground; a free place is flat for so far round him; and his ship keeps so far over whatever stands below it.
export const LAND = 260, ROOM = 11, PAD = 100, CLEAR = 9;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt), turnBy = (x, y, z, by) => new THREE.Quaternion().setFromAxisAngle(V(x, y, z), by);
export const smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };

// --- Between the world as fly/ has it and the ground here
/** `lng`, `lat`: the place on its ball; `r`: how large the ball is there, `km` how long a length of it is, `low` how near its ground fly/ lets him come; `high`: how high the ground of the place lies over the
    world's own zero. The ball of fly/ is smooth. It stands for ground that lies `shown` high: that of the place he is over, so that as many kilometres are left to it as to the real one. */
export const siteOn = ({ lng, lat, r, km, low, high = 0, home = false }) => {
  const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180, up = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), east = V(Math.cos(a), 0, -Math.sin(a)), south = east.clone().cross(up);
  const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, up, south)), back = turn.clone().invert(), unit = km * 1000, radius = r * unit + high;
  const site = {
    lng, lat, home, high, shown: high, up, radius, unit, top: low * unit, turn,
    /** A place, a way and a turn of fly/, here; and back. */
    here: (at) => { const p = at.clone().applyQuaternion(back).multiplyScalar(unit), l = p.length(); p.setLength(l + site.shown); p.y -= radius; return p; }, wayHere: (way) => way.clone().applyQuaternion(back).multiplyScalar(unit), turnHere: (one) => back.clone().multiply(one),
    there: (at) => { const p = V(at.x, at.y + radius, at.z), l = p.length(); return p.setLength(l - site.shown).divideScalar(unit).applyQuaternion(turn); }, wayThere: (way) => way.clone().divideScalar(unit).applyQuaternion(turn), turnThere: (one) => turn.clone().multiply(one),
  }; return site;
};
// He can go all round a world, but a place far from where everything is counted from isn't exact any more, and up isn't up there. So that point goes along with him. Over his city it is the city's middle.
// Elsewhere it is one of a net of points laid over the globe, always the same ones, so that whatever lies round one of them (walk/strewn.js) is there again when he comes back.
const SPAN = 8000, HOME = 30000;
/** `home`: { lng, lat, high }, his city, or null where none stands; `ball`: { r, km, low }; `levelAt(up)`: how high the ground lies there on the whole. Gives which place to count from for somebody over `up` (a way from the globe's middle, one long, as fly/ has it), `high` metres up; `now`: the one he is counted from, which stays while it is near enough. */
export const placesOn = ({ home, ball, levelAt }) => {
  const around = ball.r * ball.km * 1000, span = Math.min(SPAN, around * 0.003), city = home && siteOn({ ...ball, ...home, home: true }), deg = 180 / Math.PI, rise = (span / around) * deg;
  return (up, high = 0, now = null) => {
    const off = (site) => site.up.angleTo(up) * around, more = 0.5 * Math.max(0, high), far = city ? off(city) : Infinity; if (far < HOME * (now?.home ? 1.35 : 1) + more) return now?.home ? now : city; if (now && !now.home && off(now) < span * 1.25 + more) return now;
    const lat = Math.max(-89.9, Math.min(89.9, Math.round((Math.asin(clamp(up.y, -1, 1)) * deg) / rise) * rise)), many = Math.max(1, Math.round((360 * Math.cos(lat / deg)) / rise)), lng = (Math.round((Math.atan2(up.x, up.z) * deg * many) / 360) * 360) / many, b = lat / deg, a = lng / deg;
    return siteOn({ ...ball, lng, lat, high: levelAt(V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))) });
  };
};
/** From one of those points to another: { turn, at(place), way(way) }. */
export const between = (from, to) => { const turn = to.turn.clone().invert().multiply(from.turn); return { turn, at: (at) => { const p = V(at.x, at.y + from.radius, at.z).applyQuaternion(turn); p.y -= to.radius; return p; }, way: (way) => way.clone().applyQuaternion(turn) }; };
/** How high a place is over the point everything is counted from, how high over the ball of fly/, and which way is up there. */
export const highOf = (site, at) => Math.hypot(at.x, at.y + site.radius, at.z) - site.radius;
export const shownHigh = (site, at) => highOf(site, at) + site.high - site.shown;
export const upAt = (site, at) => V(at.x, at.y + site.radius, at.z).normalize();
// (Lower than REAL it has its true size, so that it is right beside whatever stands there.)
const REAL = 350;
// (Above that it grows with how high he is three times over: hardly at all where he can still tell how large the land is, by the same part of itself for every part of his way down.)
export const scaleAt = (site, high) => { const q = clamp((high - REAL) / (site.top - REAL), 0, 1); return FOOT + (site.unit - FOOT) * q ** 3; };

/** `row`: the ship as flight.js has it; `stand`: how high its middle is over the ground when it stands there, in metres; `air`: how much air there is, 0 to 1. */
export const createWay = ({ site, row, at, turn, way, stand = 2.6, air = 0 }) => ({
  site, row, stand, air, stage: "air", at: at.clone(), turn: turn.clone(), way: way.clone(), yaw: 0, pitch: 0, bank: 0, burn: 0.6, boost: false, legs: 0, heat: 0, high: shownHigh(site, at), over: shownHigh(site, at), scale: scaleAt(site, shownHigh(site, at)), spot: null, forced: 0, seconds: 0,
});
/** Everything is counted from another place now. */
export const moveTo = (state, site) => {
  const to = between(state.site, site); site.shown = state.site.shown; state.site = site; state.at.copy(to.at(state.at)); state.turn.premultiply(to.turn); state.way.applyQuaternion(to.turn);
  for (const key of ["spot", "goal"]) if (state[key]) { const { x, y, z } = to.at(state[key]); state[key] = { ...state[key], x, y, z, up: to.way(state[key].up) }; } return to;
};

const mix = (a, b, t) => a + (b - a) * t; export const overOf = (site, lie, at) => (lie.over ? lie.over(at) : highOf(site, at) - lie.ground(at.x, at.z));
const flat = (turn) => { const f = V(0, 0, -1).applyQuaternion(turn); if (Math.hypot(f.x, f.z) < 0.05) f.copy(V(0, 1, 0).applyQuaternion(turn)); return turnBy(0, 1, 0, Math.atan2(-f.x, -f.z)); };
const DOWN = V(0, 1, 0), STEEP = 0.25, ROUGH = 0.9, TRIES = [[0, 0], ...[24, 52].flatMap((far) => Array.from({ length: 8 }, (_, n) => [Math.cos(n * 0.785398) * far, Math.sin(n * 0.785398) * far]))];
// Whether there is room at x, z: nothing built, no water, and the ground as flat as his three legs can do with. He stands along with the slope.
export const roomAt = (x, z, lie, room = ROOM) => {
  const rows = [], by = room / Math.round(room / (ROOM / 3)); for (let i = -room; i <= room + 1e-6; i += by) for (let j = -room; j <= room + 1e-6; j += by) { if (Math.hypot(i, j) > room) continue; if (lie.stands(x + i, z + j) > 0.6 || lie.wet(x + i, z + j)) return null; rows.push([i, j, lie.ground(x + i, z + j)]); }
  let y = 0, a = 0, b = 0, w = 0; for (const [i, j, h] of rows) { y += h / rows.length; a += i * h; b += j * h; w += i * i; } a /= w; b /= w; if (Math.hypot(a, b) > STEEP) return null; let most = 0; for (const [i, j, h] of rows) { const by = h - y - a * i - b * j; if (Math.abs(by) > ROUGH) return null; if (Math.hypot(i, j) < room * 0.7) most = Math.max(most, by); }
  return { x, z, y: y + most * 0.6, up: V(-a, 1, -b).normalize() };
};
/** Where he would set down now: { x, z, y, up, pad }, right below him or a few steps off, or null where there is no room. `lie`: lie.js lieOn. */
export const spotUnder = (state, lie) => {
  if (state.over > LAND) return null; const pad = lie.pads.find((one) => Math.hypot(one.x - state.at.x, one.z - state.at.z) < PAD); if (pad) { const spot = roomAt(pad.x, pad.z, lie); return spot && { ...spot, pad: true }; }
  for (const [x, z] of TRIES) { const spot = roomAt(state.at.x + x, state.at.z + z, lie); if (spot) return { ...spot, pad: false }; } return null;
};
/** The nearest place with room within six kilometres, as spotUnder gives it, or null. (In rings, each a quarter wider than the one before.) */
export const roomNear = (state, lie) => { for (let far = 80, n = 0; far < 6000; far *= 1.25, n += 1) for (let k = 0; k < 12; k += 1) { const a = (k + (n % 2) / 2) * (Math.PI / 6), spot = roomAt(state.at.x + Math.cos(a) * far, state.at.z + Math.sin(a) * far, lie); if (spot) return { ...spot, pad: false }; } return null; };
/** He sets down where there is room below him. (Gives whether there is.) */
export const setDown = (state, lie) => { const spot = state.stage === "air" ? spotUnder(state, lie) : null; if (!spot) return false; state.stage = "landing"; state.spot = spot; return true; };
/** Which way its nose points, as a compass has it, in degrees; and it stands on `spot` (spotUnder) already, its nose that way. */
export const headingOf = (state) => { const f = V(0, 0, -1).applyQuaternion(flat(state.turn)); return (Math.atan2(f.x, -f.z) * 180) / Math.PI; };
export const standAt = (state, spot, heading) => { state.spot = spot; state.at.set(spot.x, spot.y + state.stand, spot.z); state.turn.setFromUnitVectors(DOWN, spot.up).multiply(turnBy(0, 1, 0, (-heading * Math.PI) / 180)); state.way.set(0, 0, 0); Object.assign(state, { stage: "landed", legs: 1, yaw: 0, pitch: 0, bank: 0, burn: 0, over: state.stand, scale: FOOT }); };
/** It hangs where it is, level, its nose that way. */
export const hangOver = (state, heading) => { state.turn.copy(turnBy(0, 1, 0, (-heading * Math.PI) / 180)); state.way.set(0, 0, 0); Object.assign(state, { yaw: 0, pitch: 0, bank: 0, burn: 0 }); };
export const liftOff = (state) => { if (state.stage === "landed") state.stage = "rising"; };

// How fast he goes that high up: as he comes near the ground it gets slow by itself, so that he is there in half a minute and never hits it.
// Along the ground, and away from it, he goes faster than towards it. `down`: 1 straight down, 0 along it.
// (A few kilometres up and flying nearly level he is far from what he flies to, and goes as fast as that way is long. Low down he goes slower, and near the top of the air as well, so that he comes to space at the speed he goes on with there.)
const quickAt = (state, down) => { const { over, site } = state, level = mix(0.32 - 0.2 * smooth(500, 2500, over) * (1 - smooth(0.1 * site.top, 0.5 * site.top, over)), 0.6, smooth(0.5 * site.top, site.top, over)); return Math.min(state.row.speed * site.unit, 26 + (0.28 * over) / Math.max(level, down)); };

// The ship looks after itself: it won't dive into the ground or fly into a wall. Only who holds it there, at full speed and pushed down (or against what stands in his way) for `FORCED` seconds, gets it to let go, and then it can be lost.
export const FORCED = 1.6; const PUSHED = -0.5, LOW = 900;
const BOOST = 2.6;
/** One step. `input`: { x, y (the pointer, -1 to 1, y up), ahead, back, left, right, boost }; `least`: he can't go below this yet (the ground isn't ready). Once it is, only the ground stops him: a basin may lie far lower than the land round it. */
export const step = (state, input, lie, dt, least = -Infinity) => {
  const { site, row, at, turn, way } = state, was = upAt(site, at); state.seconds += dt; const lift = (by) => at.addScaledVector(upAt(site, at), by);
  if (state.stage === "crashed") return state;
  if (state.stage === "landed") { way.set(0, 0, 0); state.burn += (0 - state.burn) * ease(1.6, dt); return state; }
  if (state.stage === "landing") {
    // First over the spot and level, then down on it.
    const { spot } = state, stands = ({ up }) => new THREE.Quaternion().setFromUnitVectors(DOWN, up).multiply(flat(turn)), dx = spot.x - at.x, dz = spot.z - at.z, off = Math.hypot(dx, dz), down = at.y - spot.y - state.stand, quick = Math.min(26, off * 0.9 + 0.5), fall = off > 6 ? clamp(down - 40, -4, 14) * 0.5 : clamp(down * 0.55, 0.7, 16);
    way.lerp(V(off > 1e-3 ? (dx / off) * quick : 0, -fall, off > 1e-3 ? (dz / off) * quick : 0), ease(1.8, dt)); const long = Math.hypot(way.x, way.z) * dt; at.x += long > off ? dx : way.x * dt; at.z += long > off ? dz : way.z * dt; at.y = Math.max(spot.y + state.stand, at.y + way.y * dt);
    turn.slerp(stands(spot), ease(1.5, dt)); state.yaw = state.pitch = 0; state.bank += (0 - state.bank) * ease(3, dt); state.legs = Math.min(1, state.legs + dt / 2.2); state.burn += (0.4 - state.burn) * ease(2, dt); state.boost = false;
    if (down < 0.03 && off < 0.05) { at.set(spot.x, spot.y + state.stand, spot.z); turn.copy(stands(spot)); way.set(0, 0, 0); state.bank = 0; state.legs = 1; state.stage = "landed"; }
  } else if (state.stage === "rising") {
    const risen = at.y - state.spot.y; way.lerp(V(0, 4 + Math.min(20, risen * 0.5), 0).addScaledVector(V(0, 0, -1).applyQuaternion(turn), risen > 25 ? 10 : 0), ease(1.2, dt)); at.addScaledVector(way, dt); state.burn += (0.75 - state.burn) * ease(2, dt); if (risen > 12) state.legs = Math.max(0, state.legs - dt / 1.6);
    if (risen > 18) turn.multiply(turnBy(1, 0, 0, 0.09 * dt)); if (risen > 70) { state.stage = "air"; state.legs = 0; }
  } else {
    // Turning, as in space.
    const lets = smooth(0.75, 1, state.forced / FORCED);
    state.yaw += (-input.x * row.turn - state.yaw) * ease(5, dt); state.pitch += (input.y * row.turn * 0.8 - state.pitch) * ease(5, dt); turn.multiply(turnBy(0, 1, 0, state.yaw * dt)).multiply(turnBy(1, 0, 0, state.pitch * dt));
    const up = upAt(site, at), front = V(0, 0, -1).applyQuaternion(turn), right = V(1, 0, 0).applyQuaternion(turn), level = front.clone().cross(up), sure = level.length();
    if (sure > 0.12) { level.divideScalar(sure); turn.premultiply(new THREE.Quaternion().setFromAxisAngle(front, Math.atan2(right.clone().cross(level).dot(front), right.dot(level)) * ease(1.1 * sure, dt)));
      // (Near the ground its nose comes up by itself: the lower he is, the less he can dive.)
      const most = mix(clamp(state.over / 190, 0.06, 1), 1, lets), dive = -front.dot(up); if (dive > most) turn.premultiply(new THREE.Quaternion().setFromAxisAngle(level, (Math.asin(clamp(dive, -1, 1)) - Math.asin(most)) * ease(3.2, dt))); }
    turn.normalize(); state.bank += (clamp(state.yaw / row.turn, -1, 1) * 0.6 - state.bank) * ease(4, dt); front.set(0, 0, -1).applyQuaternion(turn); right.set(1, 0, 0).applyQuaternion(turn);
    state.boost = Boolean(input.boost && input.ahead); const quick = quickAt(state, -front.dot(up)), want = front.clone().multiplyScalar((input.ahead ? quick * (state.boost ? BOOST : 1) : 0) - (input.back ? quick * 0.45 : 0)).addScaledVector(right, ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * quick * 0.5);
    way.lerp(want, ease(1.7 * (row.starts || 1), dt)); state.burn += ((state.boost ? 1.2 : input.ahead ? 0.62 : 0.12) - state.burn) * ease(5, dt); state.legs = Math.max(0, state.legs - dt);
    // (He brakes harder than he speeds up: he comes out of space a hundred times too fast for the air, and may never fall faster than the height he has left allows.)
    const most_ = quick * (state.boost ? BOOST : 1.1), going = way.length(); if (going > most_) way.multiplyScalar(1 - (1 - most_ / going) * ease(4, dt)); const sink = -way.dot(up), let_ = 14 + state.over * 0.62 + 400 * lets; if (sink > let_) way.addScaledVector(up, sink - let_);
    // What stands in his way he goes round, or stops at.
    let stopped = false; const dx = way.x * dt, dz = way.z * dt, free = (x, z) => { const top = lie.stands(x, z); return top < 2 || top + CLEAR < state.over + 14; }; if (state.over > 1500 || free(at.x + dx + Math.sign(dx) * 8, at.z + dz + Math.sign(dz) * 8)) at.add(way.clone().multiplyScalar(dt)); else { stopped = true; if (lets >= 1) { state.stage = "crashed"; return state; } at.y += way.y * dt; if (free(at.x + dx + Math.sign(dx) * 8, at.z)) { at.x += dx; way.z = 0; } else if (free(at.x, at.z + dz + Math.sign(dz) * 8)) { at.z += dz; way.x = 0; } else { way.x = way.z = 0; } }
    // The world is round: he goes on along it, and his way and his nose with him. (He may come out of space so fast that going straight on would throw him off it again.)
    { const round = new THREE.Quaternion().setFromUnitVectors(was, upAt(site, at)); way.applyQuaternion(round); turn.premultiply(round); }
    // The ground, the roofs, and how low he may be yet. (He looks a little ahead, so that he goes over a hill and not into it.)
    const now = overOf(site, lie, at), soon = now < 1500 ? Math.min(now, overOf(site, lie, at.clone().addScaledVector(way, 0.4))) : now, floor = CLEAR + (now < 1500 ? lie.stands(at.x, at.z) : 0), pushes = Boolean(state.boost) && now < LOW && (stopped || (input.y < PUSHED && (soon < now || now < floor + 4 || lets > 0))); state.forced = clamp(state.forced + (pushes ? dt : -1.5 * dt), 0, FORCED); if (lets >= 1 && now < 2.5 + (now < 1500 ? lie.stands(at.x, at.z) : 0)) { state.stage = "crashed"; return state; }
    const short = lets > 0 ? least - shownHigh(site, at) : Math.max(floor - now, (floor - soon) * 0.8, least - shownHigh(site, at));
    if (short > 0) { const up_ = upAt(site, at), fall = way.dot(up_); if (fall < 0) way.addScaledVector(up_, -fall); lift(short > 3 && now > 2 ? short * ease(9, dt) : short); }
  }
  // (The smooth ball far below becomes the ground he is over, a little at a time.)
  site.shown += (site.high - site.shown) * ease(0.5, dt); state.high = shownHigh(site, at); state.over = overOf(site, lie, at); const size = scaleAt(site, mix(state.over, state.high, smooth(0.08, 0.3, state.high / site.top))); state.scale = Math.abs(size / state.scale - 1) < 1e-3 ? size : state.scale * clamp((size / state.scale) ** ease(state.over < 500 ? 9 : 4, dt), Math.exp(-2.8 * dt), Math.exp(2.8 * dt));
  // How hot the air gets round him: where there is any, high up, and most while he falls.
  const q = state.high / site.top, sinks = -way.dot(upAt(site, at)) / Math.max(1, state.high), hot = state.air > 0 ? smooth(0, 0.02, state.air) * smooth(1.02, 0.8, q) * smooth(0.07, 0.26, q) * smooth(0.02, 0.2, sinks) : 0; state.heat += (hot - state.heat) * ease(hot > state.heat ? 1.4 : 1, dt);
  if (state.stage === "air" && state.high > site.top * 1.05 && way.dot(upAt(site, at)) > 0 && V(0, 0, -1).applyQuaternion(turn).dot(upAt(site, at)) > 0) state.stage = "out";
  return state;
};
/** Setting down and taking off it flies by itself, and goes on with that for `seconds` more, in small steps, as long as that lasts: otherwise it takes minutes where few pictures are drawn (fly/pace.js). Gives how many it took. */
export const byItself = (state, lie, seconds) => { let went = 0; while (seconds - went > 1e-6 && (state.stage === "landing" || state.stage === "rising")) { const by = Math.min(0.05, seconds - went); step(state, { x: 0, y: 0 }, lie, by); went += by; } return went; };
/** From fly/'s flight into this one: whether he is on his way down into the air of `ball` now, however flat he comes in and wherever it is. (Straight down fly/ has stopped him there, so that his engine counts too.) */
export const goesDown = (flight, ball) => { if (!flight.low) return false; const at = V(...(ball.at || [0, 0, 0])), up = flight.at.clone().sub(at), front = V(0, 0, -1).applyQuaternion(flight.turn); return up.length() < ball.r + ball.low + 1 && front.dot(up.normalize()) < 0 && (flight.way.dot(front) > 1 || flight.burn > 0.3); };
