/*! Open Historia — the way down from space to the ground, and back up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, so a test can fly it. It takes over where fly/flight.js ends, at the top of the air, and gives him back to it there. Everything is in metres round the place he comes
// down at: x east, y up, z south (walk/plan.js), with the world's middle at y = -radius. High up his ship is drawn as large as fly/ draws it, thousands of times its real size;
// `scale` brings it down to its real one by the time he is low (metres for one length of ships.js), and as the camera goes with it nobody sees it change.
import * as THREE from "three";

// A length of ships.js on the ground, in metres: the Kestrel is 16 m long.
export const FOOT = 6.4;
// He may set down when he is no higher than this over the ground; a free place is flat for so far round him; and his ship keeps so far over whatever stands below it.
export const LAND = 260, ROOM = 11, PAD = 100, CLEAR = 9;
// Where he may go: so far from the middle of the place, and further the higher he is.
const NEAR = 2300, WIDER = 3.5;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt), turnBy = (x, y, z, by) => new THREE.Quaternion().setFromAxisAngle(V(x, y, z), by);
export const smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };

// --- Between the world as fly/ has it and the ground here
/** `lng`, `lat`: the place on its ball; `r`: how large the ball is there, `km` how long a length of it is, `low` how near its ground fly/ lets him come. */
export const siteOn = ({ lng, lat, r, km, low }) => {
  const a = (lng * Math.PI) / 180, b = (lat * Math.PI) / 180, up = V(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), east = V(Math.cos(a), 0, -Math.sin(a)), south = east.clone().cross(up);
  const turn = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(east, up, south)), back = turn.clone().invert(), unit = km * 1000, radius = r * unit;
  return {
    radius, unit, top: low * unit, turn,
    /** A place, a way and a turn of fly/, here; and back. */
    here: (at) => { const p = at.clone().applyQuaternion(back).multiplyScalar(unit); p.y -= radius; return p; }, wayHere: (way) => way.clone().applyQuaternion(back).multiplyScalar(unit), turnHere: (one) => back.clone().multiply(one),
    there: (at) => V(at.x, at.y + radius, at.z).divideScalar(unit).applyQuaternion(turn), wayThere: (way) => way.clone().divideScalar(unit).applyQuaternion(turn), turnThere: (one) => turn.clone().multiply(one),
  };
};
/** How high a place is over the round world, and which way is up there. */
export const highOf = (site, at) => Math.hypot(at.x, at.y + site.radius, at.z) - site.radius;
export const upAt = (site, at) => V(at.x, at.y + site.radius, at.z).normalize();
export const scaleAt = (site, high) => clamp((high / site.top) * site.unit, FOOT, site.unit);

/** `row`: the ship as flight.js has it; `stand`: how high its middle is over the ground when it stands there, in metres; `air`: how much air there is, 0 to 1. */
export const createWay = ({ site, row, at, turn, way, stand = 2.6, air = 0 }) => ({
  site, row, stand, air, stage: "air", at: at.clone(), turn: turn.clone(), way: way.clone(), yaw: 0, pitch: 0, bank: 0, burn: 0.6, boost: false, legs: 0, heat: 0, high: highOf(site, at), over: highOf(site, at), scale: scaleAt(site, highOf(site, at)), edge: false, came: Math.hypot(at.x, at.z), spot: null, seconds: 0,
});

const flat = (turn) => { const f = V(0, 0, -1).applyQuaternion(turn); if (Math.hypot(f.x, f.z) < 0.05) f.copy(V(0, 1, 0).applyQuaternion(turn)); return turnBy(0, 1, 0, Math.atan2(-f.x, -f.z)); };
/** Where he would set down now: { x, z, y, pad }, or null where there is no room. `lie`: { ground(x, z), roof(x, z), wet(x, z), pads: [{ x, z }] }. */
export const spotUnder = (state, lie) => {
  if (state.over > LAND) return null; const pad = lie.pads.find((one) => Math.hypot(one.x - state.at.x, one.z - state.at.z) < PAD), { x, z } = pad || state.at; let low = Infinity, high = -Infinity;
  for (let i = -ROOM; i <= ROOM; i += ROOM / 4) for (let j = -ROOM; j <= ROOM; j += ROOM / 4) { if (Math.hypot(i, j) > ROOM) continue; if (lie.wet(x + i, z + j) || lie.roof(x + i, z + j) - lie.ground(x + i, z + j) > 0.6) return null; const y = lie.ground(x + i, z + j); low = Math.min(low, y); high = Math.max(high, y); }
  return high - low > 1.8 ? null : { x, z, y: lie.ground(x, z), pad: Boolean(pad) };
};
/** He sets down where there is room below him. (Gives whether there is.) */
export const setDown = (state, lie) => { const spot = state.stage === "air" ? spotUnder(state, lie) : null; if (!spot) return false; state.stage = "landing"; state.spot = spot; return true; };
export const liftOff = (state) => { if (state.stage === "landed") state.stage = "rising"; };

// How fast he goes that high up: as he comes near the ground it gets slow by itself, so that he is there in half a minute and never hits it.
const quickAt = (state) => Math.min(state.row.speed * state.site.unit, 24 + 0.27 * state.over + 0.06 * Math.max(0, Math.hypot(state.at.x, state.at.z) - 2500));

/** One step. `input`: { x, y (the pointer, -1 to 1, y up), ahead, back, left, right, boost }; `least`: he can't go below this yet (the ground isn't ready). */
export const step = (state, input, lie, dt, least = 0) => {
  const { site, row, at, turn, way } = state, was = upAt(site, at); state.seconds += dt; const lift = (by) => at.addScaledVector(upAt(site, at), by);
  if (state.stage === "landed") { way.set(0, 0, 0); state.burn += (0 - state.burn) * ease(1.6, dt); return state; }
  if (state.stage === "landing") {
    // First over the spot and level, then down on it.
    const { spot } = state, dx = spot.x - at.x, dz = spot.z - at.z, off = Math.hypot(dx, dz), down = at.y - spot.y - state.stand, quick = Math.min(26, off * 0.9 + 0.5), fall = off > 6 ? clamp(down - 40, -4, 14) * 0.5 : clamp(down * 0.55, 0.7, 16);
    way.lerp(V(off > 1e-3 ? (dx / off) * quick : 0, -fall, off > 1e-3 ? (dz / off) * quick : 0), ease(1.8, dt)); const long = Math.hypot(way.x, way.z) * dt; at.x += long > off ? dx : way.x * dt; at.z += long > off ? dz : way.z * dt; at.y = Math.max(spot.y + state.stand, at.y + way.y * dt);
    turn.slerp(flat(turn), ease(1.5, dt)); state.yaw = state.pitch = 0; state.bank += (0 - state.bank) * ease(3, dt); state.legs = Math.min(1, state.legs + dt / 2.2); state.burn += (0.4 - state.burn) * ease(2, dt); state.boost = false;
    if (down < 0.03 && off < 0.05) { at.set(spot.x, spot.y + state.stand, spot.z); turn.copy(flat(turn)); way.set(0, 0, 0); state.bank = 0; state.legs = 1; state.stage = "landed"; }
  } else if (state.stage === "rising") {
    const risen = at.y - state.spot.y; way.lerp(V(0, 4 + Math.min(20, risen * 0.5), 0).addScaledVector(V(0, 0, -1).applyQuaternion(turn), risen > 25 ? 10 : 0), ease(1.2, dt)); at.addScaledVector(way, dt); state.burn += (0.75 - state.burn) * ease(2, dt); if (risen > 12) state.legs = Math.max(0, state.legs - dt / 1.6);
    if (risen > 18) turn.multiply(turnBy(1, 0, 0, 0.09 * dt)); if (risen > 70) { state.stage = "air"; state.legs = 0; }
  } else {
    // Turning, as in space.
    state.yaw += (-input.x * row.turn - state.yaw) * ease(5, dt); state.pitch += (input.y * row.turn * 0.8 - state.pitch) * ease(5, dt); turn.multiply(turnBy(0, 1, 0, state.yaw * dt)).multiply(turnBy(1, 0, 0, state.pitch * dt));
    const up = upAt(site, at), front = V(0, 0, -1).applyQuaternion(turn), right = V(1, 0, 0).applyQuaternion(turn), level = front.clone().cross(up), sure = level.length();
    if (sure > 0.12) { level.divideScalar(sure); turn.premultiply(new THREE.Quaternion().setFromAxisAngle(front, Math.atan2(right.clone().cross(level).dot(front), right.dot(level)) * ease(1.1 * sure, dt)));
      // (Near the ground its nose comes up by itself: the lower he is, the less he can dive.)
      const most = clamp(state.over / 190, 0.06, 1), dive = -front.dot(up); if (dive > most) turn.premultiply(new THREE.Quaternion().setFromAxisAngle(level, (Math.asin(clamp(dive, -1, 1)) - Math.asin(most)) * ease(3.2, dt))); }
    turn.normalize(); state.bank += (clamp(state.yaw / row.turn, -1, 1) * 0.6 - state.bank) * ease(4, dt); front.set(0, 0, -1).applyQuaternion(turn); right.set(1, 0, 0).applyQuaternion(turn);
    state.boost = Boolean(input.boost && input.ahead); const quick = quickAt(state) * (1 + 1.4 * Math.max(0, front.dot(up))), want = front.clone().multiplyScalar((input.ahead ? quick * (state.boost ? 2.1 : 1) : 0) - (input.back ? quick * 0.45 : 0)).addScaledVector(right, ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * quick * 0.5);
    way.lerp(want, ease(1.7 * (row.starts || 1), dt)); state.burn += ((state.boost ? 1.2 : input.ahead ? 0.62 : 0.12) - state.burn) * ease(5, dt); state.legs = Math.max(0, state.legs - dt);
    // (He brakes harder than he speeds up: he comes out of space a hundred times too fast for the air, and may never fall faster than the height he has left allows.)
    const most_ = quick * (state.boost ? 2 : 1.1), going = way.length(); if (going > most_) way.multiplyScalar(1 - (1 - most_ / going) * ease(4, dt)); const sink = -way.dot(up), let_ = 14 + state.over * 0.62; if (sink > let_) way.addScaledVector(up, sink - let_);
    // What stands in his way he goes round, or stops at.
    const dx = way.x * dt, dz = way.z * dt, free = (x, z) => lie.roof(x, z) + CLEAR < at.y + 14; if (state.high > 700 || free(at.x + dx + Math.sign(dx) * 8, at.z + dz + Math.sign(dz) * 8)) at.add(way.clone().multiplyScalar(dt)); else { at.y += way.y * dt; if (free(at.x + dx + Math.sign(dx) * 8, at.z)) { at.x += dx; way.z = 0; } else if (free(at.x, at.z + dz + Math.sign(dz) * 8)) { at.z += dz; way.x = 0; } else { way.x = way.z = 0; } }
    // The world is round: he goes on along it, and his way and his nose with him. (He may come out of space so fast that going straight on would throw him off it again.)
    { const round = new THREE.Quaternion().setFromUnitVectors(was, upAt(site, at)); way.applyQuaternion(round); turn.premultiply(round); }
    // He can't leave the place sideways but by going up again.
    const high = highOf(site, at), off = Math.hypot(at.x, at.z), reach = Math.max(NEAR + Math.max(0, high) * WIDER, state.came * Math.min(1, high / site.top)); state.edge = off > reach * 0.985; if (off > reach) { const x = at.x / off, z = at.z / off, out = way.x * x + way.z * z, by = off - reach; at.x -= x * by; at.z -= z * by; if (out > 0) { way.x -= x * out; way.z -= z * out; } lift(high - highOf(site, at)); }
    // The ground, the roofs, and how low he may be yet.
    const floor = Math.max(least, state.high < 1500 || high < 1500 ? lie.roof(at.x, at.z) + CLEAR : CLEAR), now = highOf(site, at); if (now < floor) { const up_ = upAt(site, at), fall = way.dot(up_); if (fall < 0) way.addScaledVector(up_, -fall); lift(now < floor - 3 ? (floor - now) * ease(9, dt) : floor - now); }
  }
  state.high = highOf(site, at); state.over = state.high < 3000 ? state.high - lie.ground(at.x, at.z) : state.high; state.scale = scaleAt(site, state.high);
  // How hot the air gets round him: where there is any, high up, and most while he falls.
  const q = state.high / site.top, sinks = -way.dot(upAt(site, at)) / Math.max(1, state.high), hot = state.air > 0 ? smooth(0, 0.02, state.air) * smooth(1.02, 0.8, q) * smooth(0.07, 0.26, q) * smooth(0.02, 0.2, sinks) : 0; state.heat += (hot - state.heat) * ease(hot > state.heat ? 1.4 : 1, dt);
  if (state.stage === "air" && state.high > site.top * 1.05 && way.dot(upAt(site, at)) > 0 && V(0, 0, -1).applyQuaternion(turn).dot(upAt(site, at)) > 0) state.stage = "out";
  return state;
};
/** From fly/'s flight into this one: whether he is on his way down there now, however flat he comes in. `reach`: how far off the place he may be, in lengths of fly/. */
export const goesDown = (flight, site, reach = 75) => { if (!flight.low) return false; const at = site.here(flight.at), front = V(0, 0, -1).applyQuaternion(site.turnHere(flight.turn)); return front.dot(upAt(site, at)) < 0 && flight.way.dot(V(0, 0, -1).applyQuaternion(flight.turn)) > 1 && Math.hypot(at.x, at.z) < reach * site.unit; };
