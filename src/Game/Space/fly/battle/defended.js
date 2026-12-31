/*! Open Historia — what guards a people's whole world in a battle: its cannons of light and its shield © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Sums only, as battle.js, which takes a step of it here. A side that has them says so with `defence`: { cannons: [{ n, at, up }], seas: [the same], shield: { at, r, holds } or null, whole: whether the fight goes on till the shield is broken }.
// Where they stand and look like: fly/defence/theirs.js and made/planet/ring/defences.js; their numbers: the Rules & AI page (age/defences.js defenceRules).
//
//   A cannon opens as the battle begins. Then it takes whoever is nearest, shows with a thin line where it will hit, a little before he is there, and fires along that line: whoever has left it isn't hit.
//   The shield is a ball round the world. Nobody but its owners comes through it, neither ships nor shots, till it is broken. It mends while nobody hits it.
import * as THREE from "three";
import { groundAt } from "../flight.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), way = V(), to = V();
// How long its beam stands in the air, how thick it is, how far before its middle it comes out of the crystal, how soon after a hit the shield mends again, and how far under its own floor it can shoot (as the sine of it).
export const BEAM = Object.freeze({ lasts: 0.5, wide: 0.9, before: 20, rests: 1, low: -0.1 });
export const WALL = Object.freeze({ name: "Shield", many: "shields", post: true, still: true, big: true, wall: true, speed: 0, turn: 0, shield: 0, worth: 0, guns: [] });

/** Its cannons and its shield, as ships of that side. `newShip(kind, at, k)`: battle.js makes one. */
export const setDefence = (side, { rules, seconds = 0 }, newShip) => {
  const { cannons = [], seas = [], shield = null } = side.defence || {}, all = [], opens = rules.defence?.opens ?? 3;
  for (const [kind, rows] of [["cannon", cannons], ["sea", seas]]) rows.forEach(({ n, at, up }, k) => { const one = newShip(kind, V(...at)); one.n = n; one.up.set(...up).normalize(); one.aim = one.up.clone(); one.comes = 0; one.opens = seconds + opens; one.mark = null; one.fired = null; one.guns[0].cool = [k * 0.8]; all.push(one); });
  if (shield?.holds > 0) { const one = newShip("shield", V(...shield.at), { ...WALL, half: [shield.r, shield.r, shield.r], hull: shield.holds }); one.comes = 0; one.speed = 0; all.push(one); }
  return all;
};
/** How far a cannon is open, 0 to 1. */
export const openOf = (state, one) => Math.max(0, Math.min(1, 1 - (one.opens - state.seconds) / Math.max(0.1, state.rules.defence?.opens ?? 3)));
const muzzle = (one) => one.at.clone().addScaledVector(one.aim, one.kind === "sea" ? 4 : BEAM.before);
/** `does`: what battle.js gives: { goal (whom it goes for, or null), foes(): all it can hit, met(from, way, ship, grow), harm(ship, much, at, by, what), tell(kind, more), seen(ship): how he flies }. */
export const cannonStep = (state, one, dt, does) => {
  const [{ g, cool }] = one.guns, aims = Math.max(0, state.rules.defence?.aims ?? g.aims), now = state.seconds; cool[0] -= dt; if (one.fired && now > one.fired.till) one.fired = null; if (now < one.opens || now < state.rules.waits || !(g.harm > 0)) return;
  if (!one.mark) {
    const { goal } = does; if (cool[0] > 0 || one.fired || !goal || goal.at.distanceTo(one.at) > g.reach || !(g.every < 1e6)) return;
    const at = goal.at.clone().addScaledVector(does.seen(goal), aims); if (way.copy(at).sub(one.at).normalize().dot(one.up) < BEAM.low) return; one.mark = { at, until: now + aims }; does.tell("aims", { ship: one, at });
  }
  // (Its crystal turns there meanwhile.)
  way.copy(one.mark.at).sub(one.at).normalize(); one.aim.lerp(way, Math.min(1, dt * 5)).normalize(); if (now < one.mark.until) return;
  one.aim.copy(way); const from = muzzle(one), reach = g.reach * 1.15; let end = Math.min(reach, groundAt(state, from, way) ?? Infinity), hit = null; for (const it of does.foes()) { const t = does.met(from, way, it, BEAM.wide); if (t !== null && t < end) { end = t; hit = it; } }
  const last = from.clone().addScaledVector(way, end); one.mark = null; one.fired = { from, to: last, since: now, till: now + BEAM.lasts, hit: Boolean(hit) }; cool[0] = Math.max(BEAM.lasts, g.every - aims); does.tell("ray", { ship: one, at: from.clone(), to: last, hit: Boolean(hit) }); if (hit) does.harm(hit, g.harm * state.sides[one.side].guns, last, one.id, "ray");
};
/** The shield mends. */
export const wallStep = (state, one, dt) => { if (state.seconds - one.hitAt > BEAM.rests) one.hull = Math.min(one.k.hull, one.hull + (state.rules.defence?.shieldMends || 0) * dt); };
/** What of it is broken, as age/defences.js keeps it: [{ what, n }]. */
export const brokenIn = (state) => state.ships.filter((one) => (one.k.fixed || one.k.wall) && one.gone).map((one) => ({ what: one.kind, ...(one.k.wall ? {} : { n: one.n }) }));
/** Whoever flies by himself keeps clear of the ring (`ring`: { axis, r }: its middle line), `room` away. */
export const offRing = (ring, at, room, want) => { const h = at.dot(ring.axis); to.copy(at).addScaledVector(ring.axis, -h); const flat = to.length() || 1; to.multiplyScalar(ring.r / flat); way.copy(at).sub(to); const far = way.length(); if (far < room && far > 1e-3) want.addScaledVector(way.divideScalar(far), 14 * (1 - far / room) + 0.6); };
