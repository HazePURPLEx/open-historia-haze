/*! Open Historia — going about the whole solar system by himself: the hyperdrive, and what he moves with © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// flight.js moves his ship as ever. This stands before it in every picture and does three things:
//   the hyperdrive   he goes where his ship points, the faster the farther he is from any world, so he is slowed down by every world he comes near, and out of it close by
//   the time         an hour of the day takes a minute, as in the game; and the days a way takes with his engine go by as he covers it
//   the frame        what flight.js calls 0 is the middle of the world he is near, and turns with it: he stays over the same ground, and all else goes round him. In the hyperdrive
//                    it doesn't turn, so that he sees the world turn as the days go by; and between the worlds it is a point near him that is moved on as he goes, as no
//                    picture could hold a place that far out exactly.
// No picture, for the tests.
import * as THREE from "three";
import { ruleNumber } from "../../../../runtime/rules/numbers.js";
import { daysByHand } from "../../../../runtime/space/orbits.js";
import { KM, nearest } from "../flight.js";
import { createWorlds } from "./worlds.js";

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), ease = (rate, dt) => 1 - Math.exp(-rate * dt), clamp = (v, low, high) => Math.max(low, Math.min(high, v));
// Each is on the Rules & AI page (rules/numbers.js SPACE_WAY; inGame.js reads them there, a test and the page of the flight alone take the usual ones). How much of the way to the nearest world he covers in a second,
// how many times that straight away from it, and the most, lengths a second; how high over a world he comes out of it, in its own half widths, and never lower than, lengths.
const usual = (id) => ruleNumber({}, id);
export const dialsOf = (say = usual) => ({ rate: say("w-rate") / 100, away: say("w-away"), most: (say("w-most") * 1e6) / KM, out: say("w-stop") / 100, least: say("w-least") / KM, pull: (say("w-pull") * Math.PI) / 180 });
// Where all of a world can be seen he comes out; and, where he turns it on again from there, close over the ground or the clouds.
// (`room`: how far a ship as long as a superweapon reaches before its middle: so much farther out, or its bow would be in the ground.)
const deepAt = (ball, { least, room = 0 }) => Math.max(least, ball.whole * 0.04, ball.low * 1.5) + room, outAt = (ball, dials) => ball.one.out || Math.max(deepAt(ball, dials), ball.whole * dials.out + (dials.room || 0));
// How near he counts as by a world, and how far as gone from it: always farther than where he comes out.
const NEAR = (ball, dials) => Math.max(ball.whole * 1.5 + 500, outAt(ball, dials) * 1.2), GONE = (ball, dials) => Math.max(ball.whole * 2.4 + 900, NEAR(ball, dials) * 1.6), FAR = 2500, HOUR = 1 / 24 / 60;
// How quickly he comes to a stop out of it: a second at speed v takes him v / SLOWS farther.
const SLOWS = 5;
// How quickly the world he points at draws the nose onto it, in the hyperdrive: quicker than a small miss grows as the way gets shorter, and slower than any ship turns by itself.
const DRAWS = 3;
// So near to where he points, or as near as the hyperdrive draws him onto it, the one he is bound for among the stars (`meant`) is the one he points at, however near another stands beside it.
const MEANT = (3 * Math.PI) / 180;

/** How many days so many km take a ship that was on its way already when he sat down in it, with `pace` { days, km } still before it then: no more than at the speed it had. `rest`: from a standstill. */
export const keepsPace = (rest, km, pace) => (pace ? Math.min(rest, (km * pace.days) / pace.km) : rest);

/** `date`, `part`: the day it begins and how much of it has gone; `engine`: of orbits.js, or `across(km)`: how many days so far takes him; `now()`: how many days since `date` it is by the game's clock, which holds but in
    the hyperdrive; `without`: places that are gone; `worlds`: other ones than those round the Sun (amongStars.js); `dials()`: dialsOf the numbers of his game, asked for whenever he turns it on. */
export const createDrive = ({ date, part = 0.5, engine = "torch", across = null, now = null, without = [], worlds = createWorlds(date, without), low = () => 9, dials = () => dialsOf() }) => {
  const balls = worlds.all.map((one) => ({ at: V(), r: one.r, whole: one.r, low: one === worlds.all[0] || one.look ? one.r * 0.4 : low(one), km: KM, name: one.name, one })), sun = V(), O = V(), turn = Q(), back = Q(), front = V(), spot = V(), move = V(), level = V(), roll = Q(), UP = new THREE.Vector3(0, 1, 0);
  const own = { worlds, balls, sun, turn, back, engine, on: false, quick: 0, by: V(), high: 0, days: now ? now() : part, went: 0, near: null, anchor: null, held: false, ahead: null, came: "", meant: null, there: null, brake: 1 }; let gone = 0, high = 0, deep = null, dial = dials();
  const takes = (km) => (across ? across(km) : daysByHand(own.engine, km));
  worlds.at(own.days); worlds.at(own.days);
  const ballOf = (key) => balls.find(({ one }) => one.key === key);
  const holdTo = (ball) => { own.anchor = ball; own.held = true; O.copy(ball.one.at); turn.copy(ball.one.turn); };
  // Everything as it stands from the frame. (Among the stars he has light from all of them, the most from the nearest.)
  const settle = (at) => { if (own.anchor) O.copy(own.anchor.one.at); if (own.held) turn.copy(own.anchor.one.turn); back.copy(turn).invert(); for (const ball of balls) { if (ball === own.anchor) ball.at.set(0, 0, 0); else ball.at.copy(ball.one.at).sub(O).applyQuaternion(back); } if (balls[0].one.look) { sun.set(0, 0, 0); for (const ball of balls) { spot.copy(ball.at).sub(at); const off = spot.length() || 1; sun.addScaledVector(spot, 1e30 / off ** 3); } sun.normalize(); } else sun.copy(balls[0].at).sub(at).normalize(); };
  { const first = ballOf("earth") || balls[0]; holdTo(first); settle(V().set(0, 0, first.r)); }
  Object.assign(own, {
    // How high over a world he comes out of it.
    out: (ball) => outAt(ball, dial),
    // From the maps of a world to the frame.
    turned: (ball, out) => out.copy(back).multiply(ball.one.turn),
    start: () => { if (own.on) return; own.on = true; own.came = ""; gone = 0; dial = dials(); deep = own.near && own.high < outAt(own.near, dial) * 1.3 ? own.near : null; },
    stop: (came = "") => { own.on = false; own.came = came; },
    // How many days the way to a world takes from here.
    daysTo: (ball, at) => takes(Math.max(0, ball.at.distanceTo(at) - ball.r) * KM), ballOf,
    // He is by another world from one picture to the next; and time goes on while he is down on the ground of this one.
    put: (ball) => { own.stop(); own.quick = 0; own.near = ball; if (now) own.days = now(); worlds.at(own.days); worlds.at(own.days); holdTo(ball); settle(V().set(0, 0, ball.r)); },
    // He is out between the worlds, `share` of the way from one of them to another: at `at`, from the Sun's middle, or on the straight line between the two. Never so near to any world that he would be by it: then that far
    // outside it, towards where he is going. `off`: how far from `to` he is, as offFrom had it, where that is known. Gives which way that lies.
    between: ({ from, to, share, at = null, off = null }) => {
      own.stop(); own.quick = 0; if (now) own.days = now(); worlds.at(own.days); worlds.at(own.days); own.anchor = null; own.held = false; turn.identity(); const a = from.one.at, b = to.one.at; if (off) O.set(...off).add(b); else O.copy(at || move.copy(a).lerp(b, share));
      for (const ball of balls) { const room = ball.r + GONE(ball, dial) * 1.05, off = O.distanceTo(ball.one.at); if (off >= room) continue; if (ball === to) spot.copy(a).sub(b); else spot.copy(b).sub(ball.one.at); O.copy(ball.one.at).addScaledVector(spot.normalize(), room); }
      settle(V()); own.near = nearest({ balls }, V()).ball; own.high = nearest({ balls }, V()).high; return to.at.clone().normalize();
    },
    // How far he is from a world, in a frame that doesn't turn: for the save.
    offFrom: (ball, at) => spot.copy(at).sub(ball.at).applyQuaternion(turn).toArray().map(Math.round),
    stay: (at) => { if (!now) return; own.days = now(); worlds.at(own.days); worlds.at(own.days); settle(at); },
    // `state`: flight.js's; `shift(turn, by)`: all that flies about there is turned by `turn` and then moved by `by`.
    step: (dt, state, shift) => {
      front.set(0, 0, -1).applyQuaternion(state.turn);
      // (A moon that is still seen close beside its planet doesn't draw him away from it: that one is meant.)
      if (own.on && own.ahead) { const offTo = (one) => front.angleTo(move.copy(one.at).sub(state.at).normalize()), of = own.ahead.one.of && ballOf(own.ahead.one.of), off = of && offTo(of) < dial.pull ? offTo(of) : offTo(own.ahead); if (off > 1e-5 && off < dial.pull) { roll.setFromAxisAngle(level.copy(front).cross(move).normalize(), off * ease(DRAWS, dt)); state.turn.premultiply(roll).normalize(); front.applyQuaternion(roll); } }
      let { ball } = nearest(state, state.at); high = nearest(state, state.at).high; if (deep && (deep !== ball || high > outAt(ball, dial) * 1.5)) deep = null; spot.copy(state.at).sub(ball.at).normalize(); const climbs = front.dot(spot);
      // (Where his way goes by beside a world it goes on, only slower.)
      const beside = (high + ball.r) * Math.sqrt(Math.max(0, 1 - climbs * climbs)); if (own.on && climbs < -0.05 && high - own.quick / SLOWS < (deep ? deepAt : outAt)(ball, dial) && beside < ball.r + Math.min(120, high * 0.5)) own.stop(ball.name);
      const want = own.on ? Math.min(dial.most, Math.max(300, dial.rate * high * (1 + (dial.away - 1) * Math.max(0, climbs)))) * own.brake : 0; own.quick = own.quick < want ? own.quick + (want - own.quick) * ease(1.8, dt) : own.on ? want : own.quick * Math.exp(-SLOWS * dt); if (own.quick < 1) own.quick = 0;
      // (The Sun's north comes to be above him by itself, as the ground comes to be below him near a world: so the planets stand upright as he comes.)
      if (own.on) { level.copy(front).cross(move.copy(UP).applyQuaternion(back)); const sure = level.length(); if (sure > 0.12) { spot.set(1, 0, 0).applyQuaternion(state.turn); level.divideScalar(sure); const off = Math.atan2(move.copy(spot).cross(level).dot(front), spot.dot(level)); state.turn.premultiply(roll.setFromAxisAngle(front, off * ease(0.9 * sure, dt))).normalize(); } }
      // (Never through the ground, however long a picture took.)
      const least = high - ball.low, by = climbs < 0 ? Math.min(own.quick * dt, Math.max(0, least * 0.5)) : own.quick * dt; state.at.addScaledVector(front, by); own.by.copy(front).multiplyScalar(by);
      const before = takes(gone * KM); gone += by; own.went = (by ? takes(gone * KM) - before : 0) + dt * HOUR; if (now && !own.on && !own.quick) own.days = now(); else own.days += own.went; worlds.at(own.days);
      // (Between the worlds the point he is by goes along with the one he is still near, and with the one he points at: a planet does not run away from him while the days go by.)
      let most = 0.9; own.ahead = null; for (const one of balls) { spot.copy(one.at).sub(state.at).normalize(); const c = spot.dot(front); if (c > most) { most = c; own.ahead = one; } if (one === own.meant && c > Math.cos(Math.max(MEANT, dial.pull))) { most = 2; own.ahead = one; } }
      if (!own.anchor) { const k = 1 - clamp((high / ball.r - 60) / 540, 0, 1); O.addScaledVector(move.copy(ball.one.at).sub(ball.one.was), k); if (own.ahead) O.addScaledVector(move.copy(own.ahead.one.at).sub(own.ahead.one.was), 1 - k); }
      settle(state.at); ({ ball, high } = nearest(state, state.at));
      if (own.on) own.held = false; if (own.anchor && own.anchor.at.distanceTo(state.at) - own.anchor.r > GONE(own.anchor, dial)) { own.anchor = null; own.held = false; }
      // (A star is so far across from where he stops that nothing near him could be drawn exactly from its middle: he is `there`, and the point he is by stays the one.)
      own.there = ball.one.out && !own.on && !own.quick && high < NEAR(ball, dial) ? ball : null; if (ball.one.out) { /* (Nothing turns.) */ }
      else if ((own.anchor !== ball || !own.held) && !own.on && !own.quick && high < NEAR(ball, dial)) { const from = turn.clone(), o = O.clone(); holdTo(ball); settle(state.at); shift(back.clone().multiply(from), o.sub(O).applyQuaternion(back)); settle(state.at); }
      // (In the hyperdrive the world he comes near is the middle too, but nothing turns.)
      else if (own.anchor !== ball && high < NEAR(ball, dial)) { const o = O.clone(); own.anchor = ball; settle(state.at); shift(Q(), o.sub(O).applyQuaternion(back)); settle(state.at); }
      if (!own.anchor && state.at.length() > FAR) { const off = state.at.clone(); O.add(move.copy(off).applyQuaternion(turn)); shift(Q(), off.negate()); settle(state.at); }
      own.near = ball; own.high = high; return own;
    },
  });
  return own;
};
