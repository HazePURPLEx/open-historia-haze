/*! Open Historia — he calls his ship to where he is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It lifts off where it stands, flies over by itself and sets down on level, free ground near him. Lifting off and setting down are way.js's own; the way between the two, and where it goes, are here. Sums only, so a test can fly it.
//   state.goal: where it goes, a place with room as way.js roomAt gives it, or null. While there is one, `called` is true, until it stands and its engine is out.
import * as THREE from "three";
import { byItself, CLEAR, FOOT, liftOff, overOf, ROOM, roomAt, shownHigh, step, upAt } from "./way.js";

// Nearer than this it needn't come. It comes down so far from him, in metres, if there is room; else as near as there is, no further off than the last.
export const CLOSE = 60, BESIDE = [20, 40], FURTHEST = 6000;
// So high it flies, over the ground and whatever stands there; it turns from lifting off to flying so high up; from so near it begins to come down; and lower than this it doesn't go elsewhere any more when somebody steps under it, but waits.
const LOW = 38, HIGH = 260, OFF = 26, NEAR = 34, WAITS = 7;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt), Y = V(0, 1, 0), turnBy = (axis, by) => new THREE.Quaternion().setFromAxisAngle(axis, by);
const NONE = [], among = (keeps, x, z, r) => keeps.some((one) => Math.hypot(one.x - x, one.z - z) < r + one.r);

/** How far round its middle a ship needs room, in metres: `long`, `half` as ship.js has them. */
export const roomOf = ({ long, half }) => Math.max(ROOM, Math.max(half, long / 2) * FOOT + 1);
/** Where it comes down for him: the nearest level, free place that is not too near, or null where there is none for kilometres. `me`: { x, z, turn }; `r`: roomOf; `keeps`: [{ x, z, r }] nothing may come down on (he himself needn't be in it); `bare(x, z, r)`: whether no large stone lies there. Those before him come first, and those without stones. */
export const placeFor = (me, lie, { r = ROOM, keeps = NONE, bare = () => true } = {}) => {
  const from = Math.max(BESIDE[0], r + 9), to = Math.max(BESIDE[1], from + 10); let stony = null;
  for (let far = from; far < FURTHEST; far = far < to ? far + 5 : far * 1.2) {
    if (stony && far > to) return stony;
    for (let n = 0; n < 16; n += 1) {
      const way = (me.turn || 0) + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * (Math.PI / 8), x = me.x + Math.sin(way) * far, z = me.z - Math.cos(way) * far; if (among(keeps, x, z, r)) continue;
      const spot = (stony && !bare(x, z, r)) ? null : roomAt(x, z, lie, r); if (!spot) continue; if (bare(x, z, r)) return { ...spot, pad: false, far }; stony ||= { ...spot, pad: false, far };
    }
  }
  return stony;
};

/** It is to come to `goal`: from where it stands, or from its way to another. */
export const call = (state, goal) => { state.goal = goal; state.called = true; if (state.stage === "landed") liftOff(state); else if (state.stage === "landing") { state.stage = "air"; state.spot = null; } };

// How high the ground, and whatever stands on it, comes up to him within the next seconds.
const ahead = (state, lie) => { let least = overOf(state.site, lie, state.at) - lie.stands(state.at.x, state.at.z); const at = V(); for (const by of [0.7, 1.5, 2.5, 4]) { at.copy(state.at).addScaledVector(state.way, by); least = Math.min(least, overOf(state.site, lie, at) - lie.stands(at.x, at.z)); } return least; };
// From one place to the other: its nose goes round to where it is bound for, and it slows down in time.
const flies = (state, lie, dt) => {
  const { site, at, turn, way, goal, row } = state, dx = goal.x - at.x, dz = goal.z - at.z, off = Math.hypot(dx, dz), front = V(0, 0, -1).applyQuaternion(turn), had = Math.atan2(front.x, -front.z), by = Math.atan2(dx, -dz) - had, round = Math.atan2(Math.sin(by), Math.cos(by)), up = upAt(site, at);
  // (Before it has turned it doesn't fly off: it would go round him in a wide bow.)
  const over = ahead(state, lie), wants = clamp(off * 0.12, LOW, HIGH), quick = clamp(off * 0.4, 6, 300) * clamp(Math.cos(round), 0.08, 1) * clamp(over / (LOW * 0.6), 0.15, 1), rises = clamp((wants - over) * 0.7, -22, 34), nose = V(Math.sin(had), 0, -Math.cos(had));
  way.lerp(nose.multiplyScalar(quick).addScaledVector(up, rises), ease(1.3, dt)); at.addScaledVector(way, dt); if (over < CLEAR) at.addScaledVector(up, (CLEAR - over) * ease(4, dt));
  state.yaw += (-clamp(round * 1.4, -1, 1) * row.turn * 0.75 - state.yaw) * ease(3, dt); state.bank += (clamp(state.yaw / row.turn, -1, 1) * 0.5 - state.bank) * ease(3, dt); const flat = Math.hypot(way.x, way.z), pitch = clamp(Math.atan2(way.dot(up), Math.max(12, flat)) * 0.45, -0.3, 0.35);
  turn.premultiply(turnBy(up, state.yaw * dt)).slerp(new THREE.Quaternion().setFromUnitVectors(Y, up).multiply(turnBy(Y, -had + state.yaw * dt)).multiply(turnBy(V(1, 0, 0), pitch)), ease(3, dt));
  state.pitch = 0; state.boost = false; state.legs = Math.max(0, state.legs - dt / 1.6); state.burn += (clamp(0.3 + quick / 260 + rises / 90, 0.2, 1) - state.burn) * ease(2.5, dt); state.seconds += dt; state.high = shownHigh(site, at); state.over = overOf(site, lie, at); state.scale = FOOT;
  if (off < NEAR) { state.stage = "landing"; state.spot = goal; }
};
/** Its next moment, while it is `called`. `keeps`: as placeFor's, with him in it, who may walk about meanwhile; `again()`: another place for it, or null. Gives "down" as it touches the ground, else "". */
export const comes = (state, lie, dt, { keeps = NONE, r = ROOM, again = () => null } = {}) => {
  for (let left = dt; left > 1e-6;) {
    const by = Math.min(0.05, left); left -= by;
    if (state.stage === "landed") { step(state, {}, lie, by); if (state.burn < 0.02) { state.called = false; return ""; } continue; }
    if (state.stage === "rising" && state.at.y - state.spot.y > OFF) { state.stage = "air"; state.spot = null; }
    if (state.stage === "air") { flies(state, lie, by); continue; }
    // (Whoever steps under it is safe: it goes elsewhere, or low down it waits until they are out of the way.)
    if (state.stage === "landing" && among(keeps, state.spot.x, state.spot.z, r)) {
      if (state.at.y - state.spot.y - state.stand > WAITS) { const other = again(); if (other) { call(state, other); continue; } }
      state.way.multiplyScalar(1 - ease(5, by)); state.at.addScaledVector(state.way, by); state.at.y = Math.max(state.at.y, state.spot.y + state.stand + 2.5); state.burn += (0.6 - state.burn) * ease(3, by); state.over = overOf(state.site, lie, state.at); continue;
    }
    byItself(state, lie, by); if (state.stage === "landed") { state.goal = null; if (left > 1e-6) comes(state, lie, left); return "down"; }
  }
  return "";
};
