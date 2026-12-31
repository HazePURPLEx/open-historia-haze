/*! Open Historia — the watch over the Liss' ring, in the flight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Between the sums (watch.js), the picture (drawn.js) and the flight (fly/scene.js), which takes a step of it with every picture: it sees where he shoots and what he hits, and slows his ship where their light is on it.
// createPatrol({ docks, ball, rules, at, tell }): `docks`: the ring as it hangs there; `ball`: its world; `rules`, `at`: age/defences.js watchRules and defenceAt; `tell(what)`: what has happened, by the words of watch.js; `had`: the watch that was there before, where only something of the place is another.
import { Matrix4, Vector3 } from "three";
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { PLACES } from "../../made/planet/liss.js";
import { wayOf } from "../../made/planet/ring/plan.js";
import { createGuard } from "./drawn.js";
import { byRing } from "./theirs.js";
import { createWatch } from "./watch.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
// How far apart the places are that a shot is looked at on its way, how near to something is a hit, from where the ring is looked at closely, and how wide a cannon and a sea cannon are, in lengths. How long he has to have been off the shield, in seconds, before it answers him again.
const STEP = 1.8, HIT = 0.5, RING = 190, CANNON = 15, SEA = 6, TOUCH = 2, TOWNS = PLACES.filter(({ kind }) => kind !== "wild").map(({ at: [lng, lat], wide }) => ({ up: V(...wayOf(lng, lat)), wide }));
export const createPatrol = ({ docks, ball, rules, at: known, tell, had = null }) => {
  const { r } = ball, watch = had || createWatch({ r, rules }), front = V(), on = V(), probe = { at: V(), way: V() }, back = (p) => V(...p).add(ball.at), from = (p) => [p.x - ball.at.x, p.y - ball.at.y, p.z - ball.at.z]; let at = known, guard = createGuard({ docks, r, at: ball.at, seen: at }), seen = null, begun = 0, outside = false, touched = -9; watch.now(at);
  // (The cannons' leaves are no part of the ring's solid: they move. A sea cannon is a small thing.)
  const posts = [...watch.its.cannons.map((one) => ({ at: back(one.at), wide: CANNON })), ...watch.its.seas.map((one) => ({ at: back(one.at), wide: SEA }))];
  // At war nobody comes down there while the shield stands: it is where he would go through it, and one sees it then. (Whoever comes to that world begins outside of it.)
  const stands = (state) => { if (!at?.war || at.open) { outside = false; return; } const wall = watch.its.shield + 3, out = on.copy(state.at).sub(ball.at), far = out.length(); if (far >= wall && outside) return; out.divideScalar(far || 1); state.at.copy(ball.at).addScaledVector(out, outside ? wall : Math.max(far, wall + 60)); if (outside) { const into = state.way.dot(out); if (into < 0) state.way.addScaledVector(out, -into); if (state.seconds - touched > TOUCH) { guard.struck(state.at); tell("wall"); } touched = state.seconds; } outside = true; };
  // Whether a place is in something of theirs: the ring, a station, a ship, or a town on the ground. `there`: { seconds, solids: [what goes out of the way (one, r)] }.
  const meets = (p, { seconds, solids }, fleets) => {
    if (byRing(from(p), r).off < RING && docks.solid?.ready && docks.solid.off(...from(p).map((v) => v * METRES)) < HIT * METRES) return true;
    if (posts.some(({ at: its, wide }) => its.distanceToSquared(p) < wide * wide)) return true;
    for (const one of fleets) if (one.at.distanceToSquared(p) < one.r * one.r) return true; for (const one of watch.ships) if (on.copy(p).sub(ball.at).distanceTo(probe.way.set(...one.at)) < 4) return true;
    const high = on.copy(p).sub(ball.at).length(); if (high < r + 1.5) { on.divideScalar(high); if (TOWNS.some(({ up, wide }) => on.distanceTo(up) < wide)) return true; }
    return solids.some((keeps) => { probe.at.copy(p); probe.way.set(0, 0, 0); keeps(probe, HIT, seconds); return probe.at.distanceToSquared(p) > 1e-8; });
  };
  // The first of his shots that is about to hit something of theirs, and where.
  const strikes = (state, dt, there) => {
    const beam = state.beam && { from: state.beam.from, to: state.beam.to }, rows = [...state.shots.map((shot) => ({ shot, from: shot.at, to: V().copy(shot.at).addScaledVector(shot.way, dt) })), ...(beam ? [beam] : [])]; if (!rows.length) return null;
    const k = r / 1000, fleets = docks.fleetAt ? Array.from({ length: Math.min(6, at?.fleets ?? 6) }, (_, f) => docks.fleetAt(f, there.seconds)).flat().map(({ at: p, r: wide }) => ({ at: back(p.map((v) => v * k)), r: wide * k })) : [];
    for (const row of rows) { const long = row.from.distanceTo(row.to), steps = Math.max(1, Math.ceil(long / STEP)); for (let n = 0; n <= steps; n += 1) { const p = V().copy(row.from).lerp(row.to, n / steps); if (meets(p, there, fleets)) return { at: p, shot: row.shot || null }; } } return null;
  };
  return {
    watch, get told() { const { step, why, left, held } = watch; return step ? { step, why, left: Math.ceil(left), held: step === 2 && held > 0 } : null; },
    now: (next) => { if (JSON.stringify(next?.broken) !== JSON.stringify(at?.broken) || next?.fleets !== at?.fleets) guard = createGuard({ docks, r, at: ball.at, seen: next }); at = next; watch.now(next); },
    /** His ship is brought in: it lies still beside the gate next to it, on its own side of it, and looks through it. */
    quay: (state) => {
      const { a } = byRing(from(state.at), r), off = (gate) => Math.atan2(Math.sin(gate.a - a), Math.cos(gate.a - a)), gate = [...watch.its.gates].sort((x, y) => Math.abs(off(x)) - Math.abs(off(y)))[0], mid = V(...gate.at), out = mid.clone().normalize(), along = V(...gate.along);
      if (along.dot(on.set(...from(state.at)).sub(mid)) < 0) along.negate();
      const p = mid.clone().addScaledVector(along, 0.16 * r).addScaledVector(out, 0.16 * r).addScaledVector(V(...gate.along).cross(out), 0.02 * r); state.at.copy(p).add(ball.at); state.way.set(0, 0, 0); state.shots.length = 0; state.turn.setFromRotationMatrix(new Matrix4().lookAt(p, mid, V(...gate.along).cross(out)));
    },
    /** `state`: the flight's own (flight.js), after it has moved. `there`: see above. */
    step: (dt, state, there) => {
      const shot = Boolean(state.beam) || state.events.some(({ kind }) => kind === "shot"), hit = at && watch.step < 3 ? strikes(state, dt, there) : null; front.set(0, 0, -1).applyQuaternion(state.turn);
      if (hit) { state.events.push({ kind: "hit", at: hit.at.clone(), what: "ship", much: 9 }); if (hit.shot) state.shots.splice(state.shots.indexOf(hit.shot), 1); }
      for (const what of watch.turn(dt, { at: from(state.at), way: state.way.toArray(), front: front.toArray() }, { shot, hit: Boolean(hit) })) { if (what === "attack" && at && !at.broken.shield) begun = 0.35; tell(what); }
      // (The shield is there from the first moment of an attack: one sees it go up over him.)
      if (begun > 0 && (begun -= dt) <= 0) guard.struck(V().copy(state.at));
      if (watch.slows > 0) state.at.addScaledVector(state.way, -dt * watch.slows); stands(state);
      const { cannons, ships, light } = watch.seen(); seen = ships.map((one) => ({ look: "wing", at: back(one.at), ahead: one.ahead, up: V(...one.at).normalize().toArray() }));
      guard.show(dt, { cannons: cannons.map((one) => { const p = back(one.at); return { n: one.n, at: p, open: one.open, aim: V().copy(state.at).sub(p).normalize() }; }), ships: seen, light: light > 0.02 ? seen.map((one) => [one.at, state.at.clone().addScaledVector(state.way, -dt * 0.5), light]) : null });
    },
  };
};
