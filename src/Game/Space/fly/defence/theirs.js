/*! Open Historia — where the cannons, gates and sea cannons round the Liss' world stand in a flight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Out of the one plan of their ring (made/planet/ring/plan.js) and of their islands (made/planet/guard.js, liss.js), in a flight's lengths from the middle of the world. The ring's drawing (ring/defences.js) numbers its cannons
// and gates as here, so a number means the same one everywhere. Pure.
import { METRES } from "../../../../runtime/space/shipSizes.js";
import { GUARDED, sleepAt } from "../../made/planet/guard.js";
import { placeOf } from "../../made/planet/liss.js";
import { AXIS, FLEETS, frameOf, OUT, PLAN, pointOf, SHIELD, UNIT, wayOf } from "../../made/planet/ring/plan.js";

const add = (a, b, k = 1) => a.map((v, n) => v + b[n] * k), less = (a, b) => a.map((v, n) => v - b[n]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], long = (a) => Math.hypot(...a), unit = (a) => { const l = long(a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const E1 = pointOf(0, 1), E2 = pointOf(Math.PI / 2, 1), TURN = Math.PI * 2, round = (a) => ((((a + Math.PI) % TURN) + TURN) % TURN) - Math.PI;
/** How far round the ring a place is, in radians, and how far from the middle line of the ring, in the same lengths as `at`; `r`: half the world's width in them. */
export const byRing = (at, r) => { const k = r / 1000, a = Math.atan2(dot(E2, at), dot(E1, at)), flat = Math.hypot(dot(E1, at), dot(E2, at)); return { a, off: Math.hypot(flat - OUT * k, dot(AXIS, at)) }; };
/** All of it for a world so large: { cannons: [{ n, at (the middle of it, open), up }], gates: [{ n, a, at, along }], seas: [{ n, at, up, town }], shield (how far from the middle), fleets: how many there are to be seen at the most }. */
export const theirsAt = (r) => {
  const k = r / 1000, mil = (p) => p.map((v) => v * k);
  return {
    shield: SHIELD * k, fleets: FLEETS.length,
    cannons: PLAN.filter(({ kind }) => kind === "light").flatMap(({ a }) => [1, -1].map((s) => { const { y } = frameOf(a), up = y.map((v) => v * s); return { at: mil(add(pointOf(a), up, 21 * UNIT)), up }; })).map((one, n) => ({ n, ...one })),
    gates: PLAN.filter(({ kind }) => kind === "gate").map(({ a }, n) => ({ n, a, at: mil(pointOf(a)), along: frameOf(a).x })),
    // (Two off each of three towns; metres there are x east and z south.)
    seas: GUARDED.flatMap((town) => { const [lng, lat] = placeOf(town).at, up = wayOf(lng, lat), east = unit(cross([0, 1, 0], up)), south = cross(east, up); return sleepAt(town).map(([x, z]) => { const at = add(add(mil(up.map((v) => v * 1000)), east, x / METRES), south, z / METRES); return { town, up: unit(at), at: add(at, unit(at), 5) }; }); }).map((one, n) => ({ n, ...one })),
  };
};
/** The rows of `all` from the nearest to `at` to the furthest. */
export const nearestTo = (all, at) => [...all].sort((a, b) => long(less(a.at, at)) - long(less(b.at, at)));
// (How far before the gate the middle of it is, in radians round the ring, and how far outside of it, in mil.)
const APART = 0.27, BESIDE = 230, /* (And how far from that he begins, about: battle.js.) */ START = 520;
/**
 * Where a battle with them lies: `at`: where he is, `r`: half the world's width. He comes along the outside of the ring, and what comes for him out of the nearest gate ahead of him; two of their houses of light lie between.
 * { battle: { at, up, ahead } as where.js gives it, gate: the number of that gate }.
 */
export const battleBy = (at, r) => {
  const { gates } = theirsAt(r), { a } = byRing(at, r), gate = [...gates].sort((x, y) => Math.abs(round(x.a - a)) - Math.abs(round(y.a - a)))[0], s = Math.sign(round(gate.a - a)) || 1, mid = gate.a - s * APART, k = r / 1000, { x, y } = frameOf(mid);
  return { battle: { at: pointOf(mid, OUT + BESIDE).map((v) => v * k), up: [...y], ahead: x.map((v) => v * s) }, gate: gate.n };
};
/** Such a battle with the numbers of their cannons and sea cannons, the nearest to where he begins first: age/defences.js attackOf takes them. */
export const fightBy = (at, r) => { const its = theirsAt(r), by = battleBy(at, r), start = add(by.battle.at, by.battle.ahead, -START); return { ...by, cannons: nearestTo(its.cannons, start).map(({ n }) => n), seas: nearestTo(its.seas, start).map(({ n }) => n) }; };
/** What battle/defended.js takes, out of that and the fight itself (`fight`: age/defences.js attackOf). */
export const defenceFor = (fight, { gate }, r) => { const its = theirsAt(r), { cannons, seas, shield } = fight.defends; return { cannons: cannons.map((n) => its.cannons[n]), seas: seas.map((n) => its.seas[n]), shield: shield > 0 ? { at: [0, 0, 0], r: its.shield, holds: shield } : null, whole: fight.war, gate: { n: gate, at: its.gates[gate].at } }; };
