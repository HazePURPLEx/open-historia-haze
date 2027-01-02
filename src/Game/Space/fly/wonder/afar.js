/*! Open Historia — how the great creatures out there come from far off and go again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// None of them is ever made where he can see it: how much of one is seen is a matter of how far off it is and of nothing else (seenFrom), so it can't come out of nothing or go into nothing, whichever way he flies. The maw stays where
// it lives, and he goes to it. A swarm begins so far away that nothing of it is seen, drifts in, and is put aside only once it is as far away again. A world hides what is behind it, and none of them goes into one (clearOf).
// Only ways here, nothing that is drawn (maw.js, beasts.js, weaver.js draw them). Pure, but for the vectors.
import * as THREE from "three";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v)), soft = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** `none`: from this far on nothing of it is seen; `all`: from here on all of it. */
export const MAW = Object.freeze({ none: 14000, all: 4200, body: 420 }), SWARM = Object.freeze({ none: 8000, all: 3000, near: 1700, left: 2400, clear: 520 }), STORM = Object.freeze({ far: 0.62, near: 0.215, comes: 20 });
export const seenFrom = (far, { none, all }) => soft((none - far) / (none - all));
/** Puts `at` out of every world it is nearer to than `room`. Gives whether it was. */
export const clearOf = (at, balls, room) => { let was = false; for (const ball of balls || []) { if (ball.gone || !(ball.r > 0)) continue; const x = at.x - ball.at.x, y = at.y - ball.at.y, z = at.z - ball.at.z, far = Math.hypot(x, y, z), least = ball.r + room; if (far >= least) continue; was = true; if (far < 1e-3) { at.set(ball.at.x, ball.at.y + least, ball.at.z); continue; } const k = least / far; at.set(ball.at.x + x * k, ball.at.y + y * k, ball.at.z + z * k); } return was; };
// Something heavy that turns: `front` goes round towards `to`, no faster than `most` (radians a second), and it takes a while to begin and to stop.
const createTurning = (most) => { const axis = V(), q = new THREE.Quaternion(); let quick = 0; return (front, to, dt) => { const angle = front.angleTo(to); quick += (clamp(angle * 0.55, 0, most) - quick) * Math.min(1, dt * 0.7); if (angle < 1e-4) return; axis.crossVectors(front, to); if (axis.lengthSq() < 1e-8) axis.set(front.z, front.x, front.y).cross(front); front.applyQuaternion(q.setFromAxisAngle(axis.normalize(), Math.min(angle, quick * dt))).normalize(); }; };

/** The maw's. It lives in one place of the whole galaxy and is always there: in its cloud, far out from one world (`HOME`: which, and which way from it). From that world he sees a dim glow; it is as large as it is once he flies there. It goes round there on a way of its own, slowly, and doesn't
    come to him and doesn't follow him. Whoever comes near, it turns to, slowly. `step(dt, seconds, { at, balls })`: where he is. Gives itself: { at, front, up, heart (of the cloud), lit (the light in it), near (how near he is, 0 to 1), open, trail, seen }. */
export const HOME = Object.freeze({ star: "wr-104", place: "p:wr-104:5", way: Object.freeze([0.2342, 0.5392, 0.8089]), far: 9000 });
export const createMawWay = () => {
  const out = V(...HOME.way).normalize(), side = V(0, 1).cross(out).normalize(), over = out.clone().cross(side), its = { at: V(), front: V(), up: over.clone(), heart: V(), lit: V(), side, near: 0, open: 0, trail: 0.7, seen: 0 }, turning = createTurning(0.12), dragged = createTurning(0.1), behind = V(), out_ = V(), to = V(), go = V(), spot = (seconds, into) => { const a = seconds * 0.017; return into.copy(out).multiplyScalar(HOME.far + 260 * Math.sin(a * 0.7)).addScaledVector(side, 520 * Math.cos(a)).addScaledVector(over, 300 * Math.sin(a)); }; let begun = false, grown = 0;
  its.step = (dt, seconds, { at, balls = [] }) => {
    spot(seconds, its.at); go.copy(spot(seconds + 4, to)).sub(its.at).normalize(); if (balls[0]) its.at.add(balls[0].at); 
    // (By itself it looks the way it goes, and a little towards its world.)
    to.copy(at).sub(its.at); const far = to.length();
    // (Its cloud lies behind it: it is dragged round slowly, as he goes round it.)
    out_.copy(to).multiplyScalar(-1 / (far || 1)); if (!begun) behind.copy(out_); dragged(behind, out_, dt); its.heart.copy(its.at).addScaledVector(behind, 1180); its.lit.copy(its.at).addScaledVector(behind, 860).addScaledVector(over, 150).addScaledVector(side, -200);
    its.near = clamp((2900 - far) / 1500); to.divideScalar(far || 1).multiplyScalar(soft(its.near * 1.6)).addScaledVector(go, 1 - soft(its.near * 1.6)).addScaledVector(out, -0.5 * (1 - soft(its.near * 1.6))).addScaledVector(side, 0.05 * Math.sin(seconds * 0.3)).normalize();
    if (!begun) { its.front.copy(to); begun = true; } turning(its.front, to, dt); its.open += clamp(soft((1700 - far) / 700) - its.open, -dt / 12, dt / 12);
    // (Its cloud isn't there from one moment to the next, not even as he arrives.)
    grown = Math.min(1, grown + dt / 8); its.seen = seenFrom(its.heart.distanceTo(at), MAW) * soft(grown); return its;
  };
  // (Whoever flies into it goes round it: it is heavier than his ship.)
  its.keepOff = (one, r) => { if (!begun) return; go.copy(one.at).sub(its.at); const far = go.length(), least = MAW.body + r; if (far >= least || far < 1e-3) return; go.divideScalar(far); one.at.copy(its.at).addScaledVector(go, least); const into = one.way?.dot(go); if (into < 0) one.way.addScaledVector(go, -into); };
  return its;
};

/** A swarm's: `step(dt, { at, ahead, up, balls })` gives { at, up, since }: where its middle is, and how long it has been on its way (beasts.js). It drifts in from far off till it lies before him; there it stays, and he flies through it. Once he has left it behind it draws away, and that was all for this visit: `on` is then false. */
export const createSwarmWay = () => {
  const its = { at: V(), up: V(0, 1), since: 8, stage: "", quick: 0, on: true }, go = V(), to = V(), side = V(); 
  its.step = (dt, { at, ahead, up, balls }) => {
    if (!its.on) return its; if (its.stage && its.stage !== "comes" && its.at.distanceTo(at) >= SWARM.none) { its.on = false; return its; }
    if (!its.stage) { its.stage = "comes"; its.up.copy(up).normalize(); side.copy(ahead).cross(up).normalize(); its.at.copy(ahead).addScaledVector(side, 0.42).addScaledVector(its.up, 0.16).setLength(SWARM.none).add(at); }
    go.copy(its.at).sub(at); const far = go.length(), before = go.dot(ahead) > far * 0.25;
    if (its.stage === "comes") { to.copy(at).addScaledVector(ahead, 1500).addScaledVector(its.up, 60); clearOf(to, balls, SWARM.clear); to.sub(its.at); const left = to.length(), fast = clamp(left * 0.22, 14, 430); its.quick += (fast - its.quick) * Math.min(1, dt * 1.5); its.at.addScaledVector(to, Math.min(1, (its.quick * dt) / Math.max(left, 1e-3))); if (far < SWARM.near) its.stage = "here"; }
    else { const fast = its.stage === "here" ? 0 : before ? 0 : 430; if (far > SWARM.left && !before) its.stage = "goes"; its.quick += (fast - its.quick) * Math.min(1, dt * 0.8); if (its.quick > 0.1) its.at.addScaledVector(go, (its.quick * dt) / Math.max(far, 1e-3)); }
    clearOf(its.at, balls, SWARM.clear); its.since += dt * (far > SWARM.all ? 0.35 : 1); return its;
  };
  return its;
};

/** How far ahead of him over the clouds of a giant its storm stands (radians round it), so many seconds after it began: over the edge of the sky at first, and there again as it ends (`long`: how long all of it takes). */
export const stormOff = (t, long) => STORM.near + (STORM.far - STORM.near) * (1 - soft(t / STORM.comes) * soft((long - t) / STORM.comes));
