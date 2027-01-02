/*! Open Historia: how the small ships of a battle think, and how he slips away from them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For battle.js: sums only. A side's small ships don't all go for him at once: so many do, and the others wait round him for their turn (`part`: "run" or "wait"), coming from beside and behind and
// not into his guns. One he has in his sights swerves; while he is after one, another comes for his back; and one that is badly hit goes back to its own for a while. Every side has the same wits.
// Those who shoot at him aim by how they last saw him go (`you.seen`): so whoever keeps changing his way is hard to hit, and a dodge (C, or a side key twice) more so.
import * as THREE from "three";
import { WITS } from "../../../../runtime/space/battleKinds.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, low, high) => Math.max(low, Math.min(high, v)), a = V(), b = V(), side = V();
const here = (state, one) => !one.gone && !one.dying && !one.out && state.seconds >= one.comes, small = (one) => !one.k.big && !one.k.post && !one.you && !one.k.ace;
const foes = (state, one) => state.sides[state.you.side].against.includes(one.side);

/** How a ship goes, as somebody who shoots at it sees it. */
export const seenWay = (one) => one.seen || one.way;

// --- What he does -----------------------------------------------------------------------------------------------------------------------------------------
/** He throws his ship to one side (`to`: 1 right, -1 left), and whatever flies after him loses him. False while he can't yet again. */
export const dodge = (state, to) => {
  const { you } = state; if (!you || you.down || you.out || state.seconds < (you.dodges || 0)) return false;
  you.dodges = state.seconds + WITS.dodgeEvery; you.rolls = { at: state.seconds, to }; you.way.addScaledVector(a.set(to, 0, 0).applyQuaternion(you.turn), WITS.dodge);
  for (const shot of state.shots) if (shot.after === you.id) shot.after = 0;
  state.events.push({ kind: "dodge", ship: you, at: you.at.clone(), to }); return true;
};
/** How ready he is to do that again, 0 to 1; and how far round he has rolled by now. */
export const dodgeReady = (state) => (state.you ? clamp(1 - ((state.you.dodges || 0) - state.seconds) / WITS.dodgeEvery, 0, 1) : 1);
export const rolled = (state) => { const { rolls } = state.you || {}; if (!rolls) return 0; const t = (state.seconds - rolls.at) / WITS.rolls; return t >= 1 ? 0 : -rolls.to * Math.PI * 2 * t * t * (3 - 2 * t); };

const open = (state) => state.ships.filter((one) => !one.you && here(state, one) && foes(state, one) && !one.leaves);
/** The one he has chosen, or null. */
export const chosenOf = (state) => { const one = state.chosen ? state.byId.get(state.chosen) : null; return one && here(state, one) ? one : null; };
/** He chooses another: the one he aims at, or else the next one by how far off it is. */
export const chooseNext = (state) => {
  const all = open(state).sort((x, y) => x.at.distanceToSquared(state.you.at) - y.at.distanceToSquared(state.you.at)); if (!all.length) { state.chosen = 0; return null; }
  // (Pressed again soon, it goes on to one he hasn't had yet, and not back to the one under his pointer.)
  if (state.seconds - (state.triedAt ?? -99) > 4) state.tried = new Set(); state.triedAt = state.seconds; const { aimed, tried } = state; if (aimed && !tried.has(aimed.id) && all.includes(aimed)) { tried.add(aimed.id); state.chosen = state.byHand = aimed.id; return aimed; }
  if (state.chosen) tried.add(state.chosen); let next = all.find((one) => !tried.has(one.id)); if (!next) { tried.clear(); next = all.find((one) => one.id !== state.chosen) || all[0]; } tried.add(next.id); state.chosen = state.byHand = next.id; return next;
};
// (He always has one, so that he knows where to go: whoever is nearest to where he points. One he chose himself stays it until it is gone.)
const keepChosen = (state, aim) => {
  const had = chosenOf(state); if (had && !had.leaves && (had.id === state.byHand || state.seconds < (state.keeps || 0))) return; state.keeps = state.seconds + 0.5; const { you } = state; if (aim) b.copy(aim.way); else b.set(0, 0, -1).applyQuaternion(you.turn); let best = null, least = Infinity;
  for (const one of open(state)) { a.copy(one.at).sub(you.at); const far = a.length(), off = (far + 60) * (0.12 + a.angleTo(b)) * (one.k.post ? 3 : one.k.big ? 1.6 : 1) * (one === had ? 0.5 : 1); if (off < least) { least = off; best = one; } }
  state.chosen = best?.id || had?.id || 0;
};

// --- Whose turn it is -----------------------------------------------------------------------------------------------------------------------------------------
const takeTurns = (state) => {
  const { you } = state, all = state.ships.filter((one) => small(one) && here(state, one) && foes(state, one) && !one.leaves && one.goal === you.id), runs = all.filter((one) => one.part === "run" && one.mode !== "away"), waits = all.filter((one) => one.part !== "run" && one.mode !== "away");
  const back = b.set(0, 0, 1).applyQuaternion(you.turn), good = (one) => { a.copy(one.at).sub(you.at); const far = a.length(); return far * (1.35 - a.dot(back) / (far || 1)); }, next = () => { waits.sort((x, y) => good(x) - good(y)); return waits.shift(); };
  // (Whoever stays where he is for some seconds has them all at him.)
  const most = (you.still || 0) > WITS.still ? all.length : WITS.atOnce; while (runs.length < most && waits.length) { const one = next(); one.part = "run"; one.mode = "run"; one.turns = state.seconds; runs.push(one); }
  // (Somebody he is after is covered: one more comes for his back.)
  const hunted = state.aimed && small(state.aimed) && (state.aimed.eyed || 0) > 0.15 ? state.aimed : null; if (hunted && waits.length && state.seconds > (state.covered || 0)) { state.covered = state.seconds + WITS.coversEvery; const one = next(); one.part = "run"; one.mode = "run"; one.covers = state.seconds + 5; one.turns = state.seconds; }
};
/** Once each step, before anybody moves. */
export const think = (state, dt, { fire: fires, aim } = {}) => {
  const { you } = state; if (!you || you.down) return; you.seen = (you.seen || you.way.clone()).lerp(you.way, 1 - Math.exp(-dt / WITS.late)); keepChosen(state, aim); you.still = you.way.lengthSq() < 400 ? (you.still || 0) + dt : 0;
  for (const one of state.ships) if (small(one) || one.k.ace) one.eyed = state.aimed === one && fires ? (one.eyed || 0) + dt : Math.max(0, (one.eyed || 0) - dt * 2);
  if (state.seconds >= (state.asks || 0)) { state.asks = state.seconds + 0.35; takeTurns(state); state.behind = state.ships.filter((one) => small(one) && here(state, one) && foes(state, one) && !one.leaves && one.goal === you.id && one.part === "run" && one.mode === "run" && (a.copy(one.at).sub(you.at), a.length() < 260 && a.dot(b.set(0, 0, -1).applyQuaternion(you.turn)) < -0.3 * a.length())).length; }
};
/** One that has had its turn lets another have his. */
export const turnOver = (one) => { if (one.goal && one.part === "run") one.part = "wait"; };

/** Where a small ship that has somebody to fight wants to go now, into `want` (length one), and how much faster than usual; or 0 where it simply goes for him, as battle.js has it. */
export const wayOf = (state, one, goal, want) => {
  const { seconds: now, dice } = state, up = state.frame.up;
  // Badly hit, it goes back to its own once.
  if (!one.broke && !one.k.post && one.hull < one.k.hull * WITS.breaks) { one.broke = true; one.mode = "away"; one.until = now + WITS.away; turnOver(one); }
  if (one.mode === "away") {
    if (now > one.until) one.mode = "run"; else {
      const home = state.large.filter((it) => it.side === one.side && !it.dying && !it.out).sort((x, y) => x.at.distanceToSquared(one.at) - y.at.distanceToSquared(one.at))[0], t = now * 2.6 + one.sway;
      if (home && home.at.distanceTo(one.at) > home.k.half[2] + 90) want.copy(home.at).sub(one.at).normalize(); else want.copy(one.at).sub(goal.at).normalize(); side.copy(one.front).cross(up).normalize(); want.addScaledVector(side, Math.sin(t) * 0.5).addScaledVector(up, Math.cos(t * 0.8) * 0.4); return 1.3;
    }
  }
  // In his sights and shot at, it swerves: hard, to one side, and not again at once.
  if ((one.eyed || 0) > WITS.sees && now > (one.jinks || 0)) { one.jinks = now + WITS.jinksEvery * (0.7 + 0.6 * dice()); one.jinkTo = now + WITS.jink; const round = dice() * Math.PI * 2; one.jinkWay = side.copy(one.front).cross(up).normalize().multiplyScalar(Math.cos(round)).addScaledVector(up, Math.sin(round)).clone(); }
  if (now < (one.jinkTo || 0)) { want.copy(one.front).multiplyScalar(0.5).add(one.jinkWay); return 1.35; }
  if (!goal.you) return 0;
  const far = a.copy(one.at).sub(goal.at).length(); a.divideScalar(far || 1);
  // Not its turn: it flies on before him, the way he goes, swinging from side to side: there he sees it, and can go for it.
  if (one.part === "wait") {
    b.set(0, 0, -1).applyQuaternion(goal.turn); side.copy(b).cross(up).normalize(); const t = now * 0.9 + one.sway, close = a.dot(b) < 0.3 && far < 120;
    want.copy(goal.at).addScaledVector(b, WITS.waits).addScaledVector(side, one.turnTo * (close ? 150 : 45) + 35 * Math.sin(t)).addScaledVector(up, 40 * Math.cos(t * 0.8)).sub(one.at); const off = want.length(); want.divideScalar(Math.max(60, off)).add(b.multiplyScalar(off < 160 ? 1 : 0.2)); return off > 200 ? 1.4 : clamp(goal.way.length() / one.k.speed, 0.7, 1.3);
  }
  // Its turn: never straight into his guns, but round to his side first. (One who stands still is no danger to come at.)
  const ahead = a.dot(b.set(0, 0, -1).applyQuaternion(goal.turn)); if (one.mode === "run" && ahead > 0.55 && far > 110 && goal.way.lengthSq() > 625 && now < one.turns + 4.5) {
    side.copy(b).cross(up).normalize().multiplyScalar(one.turnTo); want.copy(goal.at).addScaledVector(side, 130).addScaledVector(up, 40 * Math.sin(one.sway)).addScaledVector(b, 10).sub(one.at).normalize(); return 1.25;
  }
  return one.covers > now ? -1.2 : 0;
};
