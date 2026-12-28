/*! Open Historia — flying a job: what goes on round the ship while it is done © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, as in flight.js: no picture and no key. It is given the flight's own state and moves what a job adds to it (things.js draws that). Who made the job, what it
// pays and what comes of it is runtime/space/age/jobs.js's: here it only ends "done" or "lost".
//
//   deliver   loads through a field of rocks: each hard knock costs one, and they are wanted by a time
//   smuggle   past patrols who look ahead of themselves: the faster the ship goes, the further off they see it. Behind a rock or a world nobody sees it
//   rescue    a ship that drifts and turns, its air running out, with rocks on their way to it: shoot those, and stay close till everybody is across
//   hunt      somebody who hides without engines, and runs once found. It doesn't shoot back here: fights are the battles' own part
import * as THREE from "three";
import { groundAt, metAt, nearest } from "../flight.js";

export const PLAY = Object.freeze({
  deliver: { far: 4300, seconds: 80, rocks: 44, near: 70, knock: 1 },
  smuggle: { far: 3900, patrols: 5, near: 70, sees: { still: 130, slow: 330, fast: 640 }, wide: 0.62, notice: 1.5, forget: 4, chase: 0.8, reach: 42, caught: 2, lost: 720 },
  rescue: { far: 1500, seconds: 170, near: 30, slow: 16, across: 7, every: 10, from: 330, quick: 30, knock: 0.2 },
  hunt: { far: 1900, finds: 420, runs: 1.5, holds: 42, lost: 1900, gone: 9 },
});
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), FRONT = V(0, 0, -1), ease = (rate, dt) => 1 - Math.exp(-rate * dt), looks = new THREE.Matrix4();
const towards = (turn, way, up, dt, rate) => { if (way.lengthSq() > 1e-6) turn.slerp(new THREE.Quaternion().setFromRotationMatrix(looks.lookAt(V(), way, up)), ease(rate, dt)); };

// `own`: how many `loads` there are, and any number of PLAY that is another here (jobs.js jobPlay).
export const createPlay = (kind, state, { loads: brought = 10, ...own } = {}) => {
  const its = { ...PLAY[kind], ...own }, { dice } = state, front = FRONT.clone().applyQuaternion(state.turn), { ball } = nearest(state, state.at), up = state.at.clone().sub(ball.at).normalize(), right = front.clone().cross(up).normalize();
  const toss = (much) => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(2 * much), clear = (at) => { const now = nearest(state, at), least = now.ball.low + 70; return now.high < least ? at.sub(now.ball.at).setLength(now.ball.r + least).add(now.ball.at) : at; };
  const start = state.at.clone(), goal = clear(start.clone().addScaledVector(front, its.far).addScaledVector(up, its.far * 0.2).addScaledVector(right, its.far * (dice() < 0.5 ? -0.22 : 0.22)));
  const play = { kind, things: [], goal, left: its.seconds ?? null, air: 1, loads: brought, brought, its, seen: 0, chased: false, across: 0, close: false, found: false, off: 0, over: "", why: "", ended: "", seconds: 0 };
  const rock = (at, way, r) => { const like = state.targets.find((one) => one.kind === "rock"), one = { ...like, id: (state.last += 1), at, way, r, holds: r * 1.5, shape: Math.floor(dice() * 5), tone: dice(), turn: new THREE.Quaternion().random(), age: 0, piece: false }; state.targets.push(one); return one; };
  const thing = (role, at, more = {}) => { const one = { role, at, way: V(), turn: new THREE.Quaternion(), burn: 0, ...more }; play.things.push(one); return one; };
  // (`ended`: what jobs.js makes of it. Too late, or got away, he can go out again for it.)
  const end = (over, why, ended = over) => { if (!play.over) Object.assign(play, { over, why, ended }); };
  // (The machines of the flying trial aren't part of any job.)
  state.targets = state.targets.filter((one) => one.kind === "rock"); state.waits = [];
  if (kind === "deliver" || kind === "smuggle") thing("dock", goal);
  if (kind === "deliver") for (let n = 0; n < its.rocks; n += 1) rock(start.clone().addScaledVector(front, 250 + 800 * dice()).add(toss(420)), toss(5), 5 + 15 * dice() ** 1.6);
  if (kind === "smuggle") {
    for (let n = 0; n < 14; n += 1) rock(start.clone().lerp(goal, 0.06 + 0.2 * dice()).add(toss(260)), toss(3), 9 + 12 * dice());
    for (let n = 0; n < its.patrols; n += 1) { const line = goal.clone().sub(start), middle = clear(start.clone().addScaledVector(line, 0.2 + (0.62 * n) / (its.patrols - 1)).add(toss(60))), round = V().copy(up).addScaledVector(right, dice() - 0.5).normalize(), side = line.normalize().cross(round).normalize(); thing("patrol", middle.clone(), { middle, side, ahead: round.clone().cross(side), beat: dice() * 6.3, wide: 170 + 90 * dice(), quick: (n % 2 ? -1 : 1) * (0.16 + 0.07 * dice()), after: false }); }
  }
  let wreck = null, next = 5, coming = [], raider = null, hides = null;
  if (kind === "rescue") { wreck = thing("wreck", clear(start.clone().addScaledVector(front, its.far).addScaledVector(up, 160)), { axis: toss(1).normalize() }); play.goal = wreck.at; }
  if (kind === "hunt") {
    const at = clear(start.clone().addScaledVector(front, its.far).addScaledVector(up, 260).addScaledVector(right, 300 * (dice() - 0.5)));
    raider = { id: (state.last += 1), kind: "raider", at: at.clone(), way: V(), r: 3.2, holds: its.holds, beat: dice() * 50, turn: new THREE.Quaternion(), age: 9, piece: true }; hides = thing("raider", raider.at, { beat: raider.beat, whole: its.holds }); play.goal = at;
    for (let n = 0; n < 12; n += 1) rock(at.clone().add(toss(260)), toss(2), 10 + 14 * dice()); state.targets.push(raider);
  }
  // Whether nothing stands between two places.
  const open = (from, to) => { const way = to.clone().sub(from), far = way.length(); way.divideScalar(far || 1); const ground = groundAt(state, from, way); if (ground !== null && ground < far) return false; return !state.targets.some((one) => { if (one.kind !== "rock" || one.r < 6) return false; const t = metAt(from, way, one.at, one.r); return t !== null && t > one.r && t < far; }); };

  const moves = {
    deliver: () => { if (play.loads <= 0) end("lost", "None of the loads is left."); if (play.left <= 0) end("lost", "You came too late.", "again"); if (state.at.distanceTo(goal) < its.near) end("done", play.loads < brought ? `You brought ${play.loads} of ${brought} loads.` : `You brought all ${brought} loads.`); },
    smuggle: (dt) => {
      const quick = state.way.length(), sees = state.boost ? its.sees.fast : quick > 12 ? its.sees.slow : its.sees.still; let most = 0; play.sees = sees; play.chased = false;
      for (const one of play.things) {
        if (one.role !== "patrol") continue; const to = state.at.clone().sub(one.at), far = to.length(), look = FRONT.clone().applyQuaternion(one.turn);
        if (one.after) {
          one.way.lerp(to.clone().divideScalar(far || 1).multiplyScalar(state.row.boost * its.chase), ease(1.4, dt)); one.hidden = open(one.at, state.at) ? 0 : (one.hidden || 0) + dt; one.held = far < its.reach ? (one.held || 0) + dt : Math.max(0, (one.held || 0) - dt);
          if (one.held > its.caught) end("lost", "They caught you, and took what you had aboard."); if (far > its.lost || one.hidden > 5) { one.after = false; one.middle = one.at.clone(); one.beat = 0; } else play.chased = true;
        } else {
          one.beat += one.quick * dt; const goes = one.middle.clone().addScaledVector(one.side, Math.cos(one.beat) * one.wide).addScaledVector(one.ahead, Math.sin(one.beat) * one.wide); one.way.lerp(goes.sub(one.at).multiplyScalar(0.8).clampLength(0, 60), ease(1.5, dt));
          if (far < sees && look.dot(to) / far > Math.cos(its.wide) && open(one.at, state.at)) { most = 1; one.eyes = 0.3; }
        }
        one.at.addScaledVector(one.way, dt); clear(one.at); towards(one.turn, one.way, up, dt, one.after ? 3 : 1.6); one.burn = one.after ? 1.1 : 0.45; one.eyes = Math.max(0, (one.eyes || 0) - dt);
      }
      play.seen = Math.max(0, Math.min(1, play.seen + (most ? dt / its.notice : -dt / its.forget)));
      if (play.seen >= 1 && !play.chased) { for (const one of play.things) if (one.role === "patrol" && one.at.distanceTo(state.at) < 700) one.after = true; play.seen = 0.5; }
      if (state.at.distanceTo(goal) < its.near) { if (play.chased) play.close = true; else end("done", "Nobody saw what you brought."); } else play.close = false;
    },
    rescue: (dt) => {
      wreck.turn.multiply(new THREE.Quaternion().setFromAxisAngle(wreck.axis, 0.32 * dt)); play.air = Math.max(0, play.air - dt / its.seconds); next -= dt;
      if (next <= 0 && play.across < its.across) { next = its.every; const off = toss(1).normalize(), from = wreck.at.clone().addScaledVector(off, its.from); if (nearest(state, from).high > 60) { const one = rock(from, off.clone().multiplyScalar(-its.quick), 6 + 4 * dice()); one.piece = true; one.tone = 0.9; coming.push(one.id); } }
      coming = coming.filter((id) => { const one = state.targets.find((each) => each.id === id); if (!one) return false; if (one.at.distanceTo(wreck.at) > one.r + 4) return true; state.targets.splice(state.targets.indexOf(one), 1); play.air = Math.max(0, play.air - its.knock); play.knocked = 1; return false; });
      play.knocked = Math.max(0, (play.knocked || 0) - dt); play.coming = coming; const far = state.at.distanceTo(wreck.at); play.close = far < its.near; play.across = play.close && state.way.length() < its.slow ? play.across + dt : Math.max(0, play.across - dt * 0.5);
      if (play.across >= its.across) end("done", "Everybody is aboard your ship."); else if (play.air <= 0) end("lost", "Their air ran out before you got there.");
    },
    hunt: (dt) => {
      const to = raider.at.clone().sub(state.at), far = to.length(); hides.whole = its.holds; if (!play.found && (far < its.finds || raider.holds < its.holds)) play.found = true;
      if (play.found) {
        // It runs from the ship, now this way and now that, and comes round the rocks when it can.
        const t = raider.beat + play.seconds, away = to.divideScalar(far || 1), aside = away.clone().cross(up).normalize(), over = nearest(state, raider.at), way = away.addScaledVector(aside, Math.sin(t * 0.9) * 1.1).addScaledVector(up, Math.sin(t * 0.63 + 1) * 0.7); if (over.high < over.ball.low + 110) way.addScaledVector(raider.at.clone().sub(over.ball.at).normalize(), 1.6);
        hides.way.lerp(way.normalize().multiplyScalar(state.row.speed * its.runs * (Math.sin(t * 0.37) > 0.55 ? 1.45 : 1)), ease(1.3, dt)); hides.burn = 1;
      }
      hides.at.addScaledVector(hides.way, dt); clear(hides.at); towards(hides.turn, hides.way, up, dt, 3.5); raider.at = hides.at.clone(); raider.way.copy(hides.way); play.hurt = 1 - Math.max(0, raider.holds) / its.holds;
      // (Whatever is far behind the ship is taken out of the flight: this one stays.)
      if (!state.targets.includes(raider) && !play.over) state.targets.push(raider); play.off = play.found && far > its.lost ? play.off + dt : 0; if (play.off > its.gone) end("lost", "It got away.", "again"); if (play.found) play.goal = hides.at;
    },
  };
  // Before each step of the flight.
  play.step = (dt) => { if (play.over) return; play.seconds += dt; if (play.left !== null && kind === "deliver") play.left = Math.max(0, play.left - dt); moves[kind](dt); };
  // What the flight tells of (flight.js `events`).
  play.heard = (one) => { if (one.kind === "bump" && kind === "deliver" && !play.over) { play.loads = Math.max(0, play.loads - its.knock); play.knocked = 1; } if (one.kind === "burst" && one.what === "raider") { hides.gone = true; end("done", "It won't trouble anybody again."); } };
  return play;
};
