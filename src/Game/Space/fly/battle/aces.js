/*! Open Historia: pilots who are a match for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. An ace fights by one habit, and each has a moment in which it can be had: the hunter stays on his tail and overshoots when he throws himself aside or brakes; the marksman keeps far
// off and must hold still to aim; the ambusher comes in once, very fast, and is gone again before he can turn. All of them throw themselves aside when he has them in his sights, as he can, and not again at once.
import * as THREE from "three";
import { ACES, KINDS } from "../../../../runtime/space/battleKinds.js";

const V = () => new THREE.Vector3(), a = V(), b = V(), side = V(), HABITS = ["hunter", "marksman", "ambusher"];
/** One of them as a kind of ship, with the gun of its habit. */
export const aceOf = (habit) => { const { gun, name, holds = 1 } = ACES[habit] || ACES.hunter; return { ...KINDS.ace, name, hull: KINDS.ace.hull * holds, shield: KINDS.ace.shield * holds, guns: gun ? [gun] : KINDS.ace.guns }; };
export const habitOf = (side_, n) => side_.pilots?.[n] || HABITS[n % HABITS.length];

/** It throws itself aside when he shoots at it, `slip` is how fast it still goes that way. */
export const slips = (state, one, dt) => {
  const now = state.seconds, { dice } = state; one.slip ||= V();
  if (((one.eyed || 0) > ACES.sees || now - one.hitAt < dt * 1.5) && now > (one.dodges || 0)) { one.dodges = now + ACES.dodgeEvery * (0.8 + 0.4 * dice()); const round = dice() * Math.PI * 2; side.copy(one.front).cross(one.up).normalize(); one.slip.copy(side).multiplyScalar(Math.cos(round)).addScaledVector(one.up, Math.sin(round)).multiplyScalar(ACES.dodge); state.events.push({ kind: "dodge", ship: one, at: one.at.clone(), to: Math.cos(round) > 0 ? 1 : -1 }); for (const shot of state.shots) if (shot.after === one.id) shot.after = 0; }
  one.at.addScaledVector(one.slip, dt); one.slip.multiplyScalar(Math.exp(-dt / 0.35));
};
/** Where it wants to go now, into `want` (length one), and how fast. `lead`: where it must aim to hit him. */
export const aceWay = (state, one, goal, lead, want) => {
  const now = state.seconds, up = state.frame.up, speed = one.k.speed, his = goal.way.length(), far = a.copy(goal.at).sub(one.at).length(), t = now * 1.7 + one.sway; a.divideScalar(far || 1); b.set(0, 0, -1).applyQuaternion(goal.turn); side.copy(one.front).cross(up).normalize();
  const weave = (much) => want.addScaledVector(side, Math.sin(t) * much).addScaledVector(up, Math.cos(t * 0.83) * much);
  if (one.habit === "marksman") {
    const { near, far: most, aims, moves } = ACES.marksman; if (now > (one.until || 0)) { one.aims = !one.aims && far > near * 0.7 && far < most * 1.25; one.until = now + (one.aims ? aims : moves * (0.7 + 0.6 * state.dice())); if (!one.aims) one.turnTo = state.dice() < 0.5 ? 1 : -1; }
    if (one.aims) { want.copy(lead).sub(one.at).normalize(); return speed * 0.2; }
    want.copy(a).cross(up).normalize().multiplyScalar(one.turnTo).addScaledVector(a, far < near ? -1.3 : far > most ? 1.6 : 0).addScaledVector(up, 0.35 * Math.sin(one.sway)).normalize(); weave(0.25); return far < near ? speed * 2 : far > most ? speed * 1.9 : speed * 1.15;
  }
  if (one.habit === "ambusher") {
    const { most, away, off, round } = ACES.ambusher;
    if (one.mode === "off") { want.copy(one.off); if (now > one.until || far > off) { one.mode = "run"; one.turns = now; } return far < 240 ? speed * 1.05 : most; }
    // (It comes from where he doesn't look: round him first, as long as it is before him.)
    if (-a.dot(b) > 0.1 && far > 190 && now < (one.turns || 0) + round) { side.copy(b).cross(up).normalize().multiplyScalar(one.turnTo); want.copy(goal.at).addScaledVector(side, 300).addScaledVector(b, -220).addScaledVector(up, 90 * Math.sin(one.sway)).sub(one.at).normalize(); return most; }
    if (far < 38 || (far < 95 && one.front.dot(a) < 0.2)) { one.mode = "off"; one.until = now + away * (0.8 + 0.4 * state.dice()); one.turnTo = -one.turnTo; one.off = V().copy(one.front).addScaledVector(up, state.dice() - 0.5).addScaledVector(side, state.dice() - 0.5).normalize(); }
    want.copy(lead).sub(one.at).normalize(); return far < 230 ? Math.max(70, his * 0.7 + 25) : most;
  }
  // The hunter: behind him and a little aside, then on him from there. After a while on his tail it comes too near, shoots past him, and is before his guns for a moment.
  const { back, most, stays, past } = ACES.hunter, behind = a.dot(b);
  if (one.mode === "past") { if (now > one.until) { one.mode = "run"; one.tail = 0; } else { side.copy(b).cross(up).normalize(); want.copy(goal.at).addScaledVector(b, 190).addScaledVector(side, 45 * Math.sin(now * 0.9 + one.sway)).addScaledVector(up, 30 * Math.cos(now * 0.7)).sub(one.at).normalize(); return Math.min(most, a.dot(b) < 0 && far > 130 ? his * 0.8 + 25 : his + 75); } }
  if (now - one.hitAt < 0.9) { want.copy(one.front); weave(0.9); return speed * 1.5; }
  if (behind > 0.1 && far < 200) { one.tail = (one.tail || 0) + state.step; if (one.tail > stays) { one.mode = "past"; one.until = now + past; } }
  if (behind < -0.15 && far > 60) { side.copy(b).cross(up).normalize(); want.copy(goal.at).addScaledVector(b, -back).addScaledVector(side, one.turnTo * (behind < -0.5 ? 110 : 30)).sub(one.at).normalize(); return Math.min(most, Math.max(speed * 1.3, his + far * 0.4)); }
  want.copy(lead).sub(one.at).normalize(); if (far < 24) want.addScaledVector(up, 0.9).normalize(); return Math.min(most, Math.max(speed * 0.45, his + (far - back) * 0.9));
};
