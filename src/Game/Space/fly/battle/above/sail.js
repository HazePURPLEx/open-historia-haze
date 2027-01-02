/*! Open Historia — a battle on one level: how the large ships sail, by hand and by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only. The large ships lie on the plane through the middle of the battle (`state.frame`), always, so that the fight is the same from above and from behind. Small ships think as they do in every battle (battle.js flySmall, wits.js) and may rise over that plane and dive under it a little (ABOVE.rises).
import * as THREE from "three";
import { goes, turns } from "../parts.js";
import { ABOVE } from "./numbers.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), want = V(), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), ease = (rate, dt) => 1 - Math.exp(-rate * dt);
/** On the plane: a way without what of it goes up, and a place brought down to it. (In a battle that isn't on one level both are left as they are.) */
export const flat = (state, way) => (!state.kit?.flat ? way : way.addScaledVector(state.frame.up, -way.dot(state.frame.up)));
export const level = (state, at) => (!state.kit?.flat ? at : at.addScaledVector(state.frame.up, -a.copy(at).sub(state.frame.at).dot(state.frame.up)));
/** How quickly a large ship goes at full burn, and turns. */
export const topOf = (one) => one.k.speed * ABOVE.quicker * goes(one);
export const turnOf = (one) => Math.min(ABOVE.turns, one.k.turn * ABOVE.nimbler) * turns(one);

// Turns it by so much (right is less than nothing), and lets it lean into the turn.
const steer = (state, one, rate, go, dt) => {
  const { up } = state.frame; one.rate = (one.rate || 0) + (rate - (one.rate || 0)) * ease(4.5, dt); one.front.applyAxisAngle(up, one.rate * dt); flat(state, one.front).normalize();
  one.lean = (one.lean || 0) + (clamp(-one.rate * 0.32, -0.34, 0.34) - (one.lean || 0)) * ease(2.2, dt); one.up.copy(up).applyAxisAngle(one.front, one.lean);
  one.way.lerp(b.copy(one.front).multiplyScalar(go * topOf(one)), ease(ABOVE.grip, dt)); one.speed = Math.max(0, one.way.dot(one.front)) / ABOVE.quicker; one.push = go;
};
/** The ship he flies. `turn`: 1 left to -1 right, `go`: 1 ahead to -1 back. */
export const sailByHand = (state, one, { turn = 0, go = 0 }, dt) => steer(state, one, turn * turnOf(one), go > 0 ? go : go * 0.4, dt);

/** How high over the level it is (less than nothing: under it). */
export const highOf = (state, one) => a.copy(one.at).sub(state.frame.at).dot(state.frame.up);
/** His own small ship. `rise`: { to: the height it goes to } or { by: how steeply it points up, 1 straight up }. */
export const sailSmall = (state, one, { turn = 0, go = 0, rise = null }, dt) => {
  const { up } = state.frame, { speed, turn: turns_, grip } = ABOVE.own, ahead = flat(state, one.front); if (ahead.lengthSq() < 1e-6) ahead.copy(state.sides[one.side].face); ahead.normalize();
  one.rate = (one.rate || 0) + (turn * turns_ - (one.rate || 0)) * ease(7, dt); ahead.applyAxisAngle(up, one.rate * dt); const quick = (go > 0 ? go : go * 0.4) * speed, high = highOf(state, one), climb = clamp(rise?.to !== undefined ? (rise.to - high) * 1.6 : (rise?.by || 0) * Math.max(0, quick), -ABOVE.climbs, ABOVE.climbs);
  one.way.lerp(b.copy(ahead).multiplyScalar(quick).addScaledVector(up, climb), ease(grip, dt)); one.speed = one.way.length(); one.push = go; one.front.addScaledVector(up, one.way.dot(up) / Math.max(60, Math.abs(quick))).normalize();
  one.lean = (one.lean || 0) + (clamp(-one.rate * 0.45, -0.9, 0.9) - (one.lean || 0)) * ease(5, dt); one.up.copy(up).applyAxisAngle(one.front, one.lean);
};
/** (One that is jammed and only drifts is kept there as well.) */
export const within = (state, one) => { const high = highOf(state, one); if (Math.abs(high) > ABOVE.rises) one.at.addScaledVector(state.frame.up, Math.sign(high) * ABOVE.rises - high); };
// A small one is drawn back to the level, his own only slows down as it nears the most it may rise or dive; and none points steeply up or down.
const band = (state, one, dt) => {
  within(state, one); const { up } = state.frame, most = ABOVE.rises, high = highOf(state, one), quick = one.way.dot(up); if (!one.own) { one.at.addScaledVector(up, (-quick * 0.7 - high * 0.6) * dt); return lessSteep(state, one); } if (quick * high > 0) one.way.addScaledVector(up, -quick * clamp((Math.abs(high) / most - 0.5) * 2, 0, 1));
  lessSteep(state, one);
};
const lessSteep = (state, one) => {
  const { up } = state.frame, steep = one.front.dot(up); if (Math.abs(steep) > 0.5) { one.front.addScaledVector(up, -steep); if (one.front.lengthSq() < 1e-6) one.front.copy(state.sides[one.side].face); one.front.normalize().addScaledVector(up, Math.sign(steep) * 0.55); } one.front.normalize();
};
/** One that nobody flies. `order`: as battle.js giveOrder has it; `led`: the ship he flies, or null. */
export const sailItself = (state, one, { order, goal, led }, dt) => {
  const side = state.sides[one.side]; let go = 1, to = null; want.set(0, 0, 0);
  if (one.leaves && state.seconds > one.leaves) { want.copy(side.face).negate(); go = 1.5; }
  else if (order.do === "go") to = order.at; else if (order.do === "back") to = one.slot; else if (order.do === "hold") to = one.spot0 || one.slot;
  else if (order.do === "guard" && led && led !== one) { const n = (one.place ?? 0) % 2 ? 1 : -1; to = b.copy(led.front).cross(state.frame.up).multiplyScalar(n * (90 + led.k.half[2])).addScaledVector(led.front, -60 * (1 + Math.floor((one.place ?? 0) / 2))).add(led.at).clone(); }
  if (to) { want.copy(to).sub(one.at); const far = want.length(); if (far > 60) { want.divideScalar(far); go = clamp(far / 160, 0.25, 1); } else { want.copy(goal ? a.copy(goal.at).sub(one.at) : one.front).normalize(); go = 0; } }
  else if (goal && !want.lengthSq()) {
    // Round whom it fights, its side to them, and nearer or further until it is as far off as it likes.
    const keeps = (one.k.half[2] < 20 ? ABOVE.keeps.light : ABOVE.keeps.heavy) + goal.k.half[2] * 0.5; a.copy(goal.at).sub(one.at); const far = a.length() || 1; a.divideScalar(far); b.copy(state.frame.up).cross(a).multiplyScalar(one.turnTo);
    const off = clamp((far - keeps) / (keeps * 0.45), -1, 1); want.copy(b).multiplyScalar(1.05 - Math.abs(off) * 0.75).addScaledVector(a, off); go = far > keeps * 1.5 ? 1 : 0.7;
  } else if (!want.lengthSq()) { want.copy(state.frame.at).sub(one.at); go = want.length() > 200 ? 0.5 : 0.15; want.normalize(); }
  for (const it of state.large) { if (it === one || it.gone) continue; const room = one.k.half[2] + it.k.half[2] + 45, off = a.copy(one.at).sub(it.at).length(); if (off < room && off > 0) want.addScaledVector(a.divideScalar(off), ((room - off) / room) * 2.6); }
  a.copy(one.at).sub(state.frame.at); const out = a.length(); if (out > ABOVE.field * 0.85 && !one.leaves) want.addScaledVector(a, -1.5 / out);
  flat(state, want); if (want.lengthSq() < 1e-6) want.copy(one.front); want.normalize();
  const off = Math.atan2(a.copy(one.front).cross(want).dot(state.frame.up), one.front.dot(want)); steer(state, one, clamp(off * 1.8, -1, 1) * turnOf(one), go * Math.max(0.35, one.front.dot(want)), dt);
};

/** What throws it aside comes on top of how it sails, and dies down; and a large one stays on the plane, a small one near it. */
export const settle = (state, one, dt) => {
  if (one.shove) { one.at.addScaledVector(one.shove, dt); one.shove.multiplyScalar(Math.exp(-ABOVE.slows * dt)); if (one.shove.lengthSq() < 0.04) one.shove = null; }
  if (one.twist) { one.front.applyAxisAngle(state.frame.up, one.twist * dt); one.twist *= Math.exp(-1.5 * dt); if (Math.abs(one.twist) < 0.004) one.twist = 0; }
  if (!state.kit.flat) { one.front.normalize(); return; } if (!one.k.big) band(state, one, dt); else { level(state, one.at); flat(state, one.front); if (one.front.lengthSq() < 1e-6) one.front.copy(state.sides[one.side].face); one.front.normalize(); flat(state, one.way); }
  a.copy(one.at).sub(state.frame.at); const out = a.length(); if (out > ABOVE.field && !one.leaves) one.at.addScaledVector(a, -((out - ABOVE.field) / out) * ease(1.6, dt));
};
/** Something throws it: `way` times what it is, at most so quick. `at`: where it was hit, or nothing: then it isn't turned. */
export const shove = (state, one, way, at = null) => {
  if (one.k.still || one.you) return; (one.shove ||= V()).add(flat(state, a.copy(way))); const quick = one.shove.length(); if (quick > ABOVE.thrown) one.shove.multiplyScalar(ABOVE.thrown / quick);
  if (at && one.k.big) { b.copy(at).sub(one.at); one.twist = clamp((one.twist || 0) + b.cross(way).dot(state.frame.up) / (one.k.half[2] ** 2 * 1.6), -1.4, 1.4); }
};
/** Large ships are solid: two that meet are pushed apart, and two of different sides that meet hard are hurt. */
export const meet = (state, { harm, isFoe, tell }) => {
  const large = state.large.filter((one) => !one.gone && !one.dying && !one.out);
  // (Each as three balls along its length.)
  for (let n = 0; n < large.length; n += 1) for (let k = n + 1; k < large.length; k += 1) {
    const x = large[n], y = large[k], reach = x.k.half[2] + y.k.half[2]; if (x.at.distanceToSquared(y.at) > reach * reach * 1.2) continue; const rx = Math.max(x.k.half[0] * 1.15, x.k.half[2] * 0.3), ry = Math.max(y.k.half[0] * 1.15, y.k.half[2] * 0.3); let deep = 0, way = null, spot = null;
    for (const i of [-0.68, 0, 0.68]) for (const j of [-0.68, 0, 0.68]) { a.copy(x.at).addScaledVector(x.front, i * x.k.half[2]); b.copy(y.at).addScaledVector(y.front, j * y.k.half[2]); const into = rx + ry - a.distanceTo(b); if (into > deep) { deep = into; spot = a.clone().lerp(b, rx / (rx + ry)); way = a.clone().sub(b); } }
    if (!way) continue; if (flat(state, way).lengthSq() < 1e-6) way.set(1, 0, 0); way.normalize(); const mx = x.k.half[2] ** 2, my = y.k.half[2] ** 2, all = mx + my; x.at.addScaledVector(way, (deep * my) / all); y.at.addScaledVector(way, (-deep * mx) / all);
    const into = a.copy(x.way).add(x.shove || want.set(0, 0, 0)).sub(y.way).sub(y.shove || want.set(0, 0, 0)).dot(way); if (into >= 0) continue; x.way.addScaledVector(way, (-into * my * 1.2) / all); y.way.addScaledVector(way, (into * mx * 1.2) / all); if (x.shove) x.shove.multiplyScalar(0.5); if (y.shove) y.shove.multiplyScalar(0.5);
    if (!isFoe(state, x.side, y.side) || -into < ABOVE.bump || state.seconds < (x.bumps || 0)) continue; x.bumps = state.seconds + 0.7; const much = (-into - ABOVE.bump) * ABOVE.bumps; harm(state, x, (much * my * 2) / all, spot, y.id, "tractor", "tractor", y.side); harm(state, y, (much * mx * 2) / all, spot, x.id, "tractor", "tractor", x.side); tell(state, "bump", { at: spot });
  }
};
