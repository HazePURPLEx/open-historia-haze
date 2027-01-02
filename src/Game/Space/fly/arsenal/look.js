/*! Open Historia — what the weapons fitted beside a ship's own gun look like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Draws what stands in an arsenal's `things` (fire.js) and tells of its events: { kind: "arms", what }. The lights, bursts, rings, flames and hulls are those of whoever draws the rest (battle/scene.js); and the shapes of what is fired,
// lines, lightning and holes are the Fate Engine's (made/battle: armShapes.js, lines.js, holes.js).
import * as THREE from "three";
import { ARM_SHAPES } from "../../made/battle/armShapes.js";
import { createBalls } from "../../made/battle/holes.js";
import { createLines } from "../../made/battle/lines.js";
import { trailOf } from "../shots.js";
import { chosen, frontOf } from "./fire.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ICE = [0.5, 0.78, 1], HOT = [1, 0.62, 0.28], AMBER = [1, 0.72, 0.34], ARC = [0.55, 0.85, 1], RED = [1, 0.14, 0.05];

/** For createHulls: what each is made from (the engine's, made/battle/armShapes.js), and how many of it there can be. */
export const SHAPES = Object.freeze({ mine: ARM_SHAPES.mine, torpedo: ARM_SHAPES.torpedo, dart: ARM_SHAPES.dart });
export const ROOMS = Object.freeze({ mine: 44, torpedo: 4, dart: 32 });

/**
 * `with_`: what whoever draws the rest lends: { all (what every shader of its shares), sparks, bursts, rings, flames, hulls, light(at, strong, lives, tint), jolt(at, much), spray(at, many, quick, tint, how), far(at) (1 close by, more the further off), and where it has them burning(at, many, quick, wide, way, lives) and grit(at, many, quick, way, wide) }.
 * `heard(event)`: something happened. `draw(dt, { arsenal, ship, muzzle, still(one), foes })`: one picture, between begin and end of the lists it was lent.
 */
export const createArmsLook = ({ all, sparks, bursts, rings, flames, hulls, light, jolt, spray, far, burning = null, grit = null }) => {
  const lines = createLines(all), balls = createBalls(all), group = new THREE.Group(); group.add(lines.mesh, balls.mesh); let kept = [], seconds = 0;
  const dice = Math.random, any = () => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), one1 = V(1, 1, 1), spot = V(), way = V(), AHEAD = V(0, 0, -1);
  // (`ship`: a line that comes out of its gun goes on doing so while it fades, however fast the ship flies on; `both`: its far end goes along too.)
  const line = (from, to, wide, tint, bright, kind, lives, ship = null, both = false) => { if (kept.length > 40) kept.shift(); kept.push({ from: from.clone(), to: to.clone(), ship, on: ship && from.clone().sub(ship.at), end: both && to.clone().sub(ship.at), wide, tint, bright, kind, lives, age: 0, seed: dice() * 90 }); };
  const flash = (at, size, lives, tint, way_ = null) => sparks.add({ at: at.clone(), way: way_ && way_.clone(), lives, size: size * far(at) ** 0.6, tint });
  const HEARD = {
    rail: ({ at, to, way: along, hits, much, ship }) => {
      line(at, to, 1.5, ICE, 1.5 * much, 0, 1.7, ship); flash(at, 1.5, 0.14, ICE, ship?.way); light(at, 6 * much, 0.25, ICE); jolt(at, 1.1 * much); spray(at, 26, 30, ICE, { way: along.clone().multiplyScalar(40).add(ship?.way || V()), size: 0.03, lives: 0.35 });
      for (const hit of hits) { flash(hit, 2.6, 0.2, [0.8, 0.9, 1]); light(hit, 6, 0.3, ICE); spray(hit, 34, 46, AMBER, { way: along.clone().multiplyScalar(46), size: 0.055, lives: 0.8 }); rings.run({ at: hit.clone(), flat: along.clone(), r: 9, lives: 0.5, bright: 0.8 }); bursts.burn({ at: hit.clone(), r: 1.8, lives: 0.5 }); }
    },
    scatter: ({ at, way: along, ship }) => { flash(at, 3.4, 0.09, AMBER, ship?.way); light(at, 3.4, 0.12, HOT); jolt(at, 0.45); for (let n = 0; n < 5; n += 1) sparks.add({ at: at.clone().addScaledVector(along, 0.5 + n * 0.7), way: along.clone().multiplyScalar(16).add(ship?.way || V()), lives: 0.08 + 0.015 * n, size: 0.8 - n * 0.12, to: 1, tint: [0.7, 0.34, 0.1] }); spray(at, 16, 14, HOT, { way: along.clone().multiplyScalar(38).add(ship?.way || V()), size: 0.025, lives: 0.3 }); },
    swarm: ({ at, way: along, ship }) => { flash(at, 1.4, 0.12, [1, 0.9, 0.7], ship?.way); light(at, 1.6, 0.12, HOT); for (let n = 0; n < 3; n += 1) sparks.add({ at: at.clone(), way: along.clone().multiplyScalar(5 + 9 * dice()).add(ship?.way || V()), lives: 0.35, size: 0.2, to: 0.7, tint: [0.2, 0.15, 0.11] }); },
    popped: ({ at, hit }) => { bursts.burn({ at: at.clone(), r: hit ? 2.6 : 1.4, lives: 0.5 }); flash(at, 4, 0.12, [1, 0.85, 0.6]); light(at, 3.2, 0.18); spray(at, 9, 30, HOT, { size: 0.05, lives: 0.5 }); },
    dropped: ({ at }) => { flash(at, 0.8, 0.12, RED); }, marked: () => {},
    mined: ({ at, wide }) => { big(at, wide, 1); shock(at, wide * 1.6, 0.8, 0.8, 1); },
    sparked: ({ at, ship }) => { flash(at, 1.8, 0.16, ARC, ship?.way); light(at, 4, 0.2, ARC); jolt(at, 0.3); for (let n = 0; n < 3; n += 1) line(at, at.clone().addScaledVector(any(), 3), 0.7, ARC, 0.9, 1, 0.18, ship, Boolean(ship)); },
    leapt: ({ points }) => { points.slice(1).forEach((to, n) => { for (let k = 0; k < 2; k += 1) line(points[n], to, 4.2 + k * 2, ARC, 1.1, 1, 0.55 + 0.2 * dice()); flash(to, 7, 0.3, ARC); light(to, 7, 0.45, ARC); spray(to, 16, 26, ARC, { size: 0.045, lives: 0.6 }); }); },
    fizzled: ({ at }) => { flash(at, 5, 0.25, ARC); }, torpedo: ({ at, ship }) => { flash(at, 1.2, 0.12, [0.7, 0.75, 0.8], ship?.way); jolt(at, 0.35); }, dud: ({ at }) => { spray(at, 14, 16, AMBER, { size: 0.04 }); },
    wrecked: ({ at, wide }) => { big(at, wide, 2.4); jolt(at, 3); shock(at, wide * 2, 1.3, 1, 3); for (let n = 0; n < 9; n += 1) { const out = any(); bursts.burn({ at: at.clone().addScaledVector(out, wide * 0.32), way: out.multiplyScalar(9), r: wide * (0.16 + 0.16 * dice()), lives: 1.3 + 1.1 * dice(), bright: 1.2 }); } spray(at, 120, 110, HOT, { size: 0.12, lives: 1.8, streak: 0.09 }); },
    seeded: ({ at, ship }) => { flash(at, 2.4, 0.14, AMBER, ship?.way); jolt(at, 0.4); }, opened: ({ at }) => { flash(at, 26, 0.3, [1, 0.86, 0.66]); light(at, 16, 0.5, AMBER); rings.run({ at: at.clone(), flat: V(0, 1, 0), r: 60, lives: 0.7, bright: 0.7 }); jolt(at, 1); },
    closed: ({ at, wide }) => { flash(at, wide * 1.5, 0.5, [1, 0.92, 0.8]); big(at, wide * 0.8, 1.6); jolt(at, 1.8); shock(at, wide * 3, 1.1, 1.1, 2); spray(at, 90, 150, [1, 0.8, 0.5], { size: 0.07, lives: 1.1, streak: 0.12 }); },
  };
  // What a great blast drives outwards: `many` rings, each its own way round, or one where whoever draws the rest has whole shells of it (they have burning pieces too).
  const shock = (at, wide, lives, bright, many) => { for (let n = 0; n < (burning ? 1 : many); n += 1) rings.run({ at: at.clone(), flat: any(), r: wide * (1 + n * 0.35), lives: lives * (1 + n * 0.2), bright }); };
  // (A great fire is many smaller ones, each begun a little later and further out than the last, so that there is something behind what is in front.)
  const big = (at, wide, much) => { bursts.burn({ at: at.clone(), r: wide * 0.24, lives: 0.7 + 0.4 * much, bright: 1.15 }); for (let n = 0; n < 8; n += 1) { const out = any(), r = wide * (0.09 + 0.13 * dice()); bursts.burn({ at: at.clone().addScaledVector(out, wide * (0.1 + 0.2 * dice())), way: out.clone().multiplyScalar(wide * (0.15 + 0.25 * dice())), r, lives: (0.6 + 0.9 * dice()) * (0.8 + 0.3 * much), bright: 0.8 + 0.4 * dice() }); } burning?.(at, Math.round(10 * much ** 0.7), wide * 1.5, 0.004 * wide + 0.05, V(), 1.2); grit?.(at, 26, wide * 0.5, V(), wide * 0.2); flash(at, wide * 1.2 * much ** 0.5, 0.3 + 0.12 * much, [1, 0.88, 0.7]); light(at, wide * 0.8 * much, 0.5 + 0.3 * much); spray(at, 30, 60, HOT, { size: 0.08, lives: 1 }); };
  // A trail is the way a thing has come, kept as points that grow old: { lives, thin, wide (at its start and its end), tint }. It goes on fading when the thing itself is gone.
  // `gun`: it begins there and not where the thing was first seen; `carry`: what is left behind goes on the way the ship went, as the thing did before it had a way of its own.
  const ways = new Map(), trail = (one, how_) => { let mine = ways.get(one.id); if (!mine) ways.set(one.id, (mine = { ...how_, seed: dice() * 9, points: [{ at: how_.gun ? one.gun.clone().addScaledVector(one.carry, one.age) : one.at.clone(), age: 0 }] })); mine.now = one.at; const last = mine.points.at(-1); if (last.at.distanceToSquared(one.at) > 2.2 && last.age * mine.lives > 0.03) mine.points.push({ at: one.at.clone(), age: 0 }); };
  const older = (dt) => { for (const mine of ways.values()) for (const one of mine.points) { one.age += dt / mine.lives; if (mine.carry) one.at.addScaledVector(mine.carry, dt); } };
  // (A trail turns in a curve, also when only few pictures a second are drawn: wherever it bends, a step of it is laid in four.)
  const p = V(), was = V(), bends = (a, b, c) => { p.copy(b).sub(a).normalize(); was.copy(c).sub(b).normalize(); return p.dot(was) < 0.99; };
  const between = (into, z, a, b, c, t) => { const t2 = t * t, t3 = t2 * t; return into.copy(a).multiplyScalar(1 - 2.5 * t2 + 1.5 * t3).addScaledVector(z, (-t + 2 * t2 - t3) / 2).addScaledVector(b, (t + 4 * t2 - 3 * t3) / 2).addScaledVector(c, (t3 - t2) / 2); };
  const trails = () => { for (const [id, mine] of ways) { while (mine.points.length && mine.points[0].age >= 1) mine.points.shift(); if (!mine.points.length) { ways.delete(id); continue; } const rows = mine.now ? [...mine.points, { at: mine.now, age: 0 }] : mine.points; for (let n = 1; n < rows.length; n += 1) { const a = rows[n - 1], b = rows[n], wide = (t) => mine.thin + (mine.wide - mine.thin) * t ** 0.6; const z = rows[n - 2] || a, c = rows[n + 1] || b, parts = (z !== a && bends(z.at, a.at, b.at)) || (c !== b && bends(a.at, b.at, c.at)) ? 4 : 1; for (let k = 0; k < parts; k += 1) { const s = k / parts, e = (k + 1) / parts, old = a.age + (b.age - a.age) * s, young = a.age + (b.age - a.age) * e; lines.add(k ? between(spot, z.at, a.at, b.at, c.at, s) : a.at, k < parts - 1 ? between(way, z.at, a.at, b.at, c.at, e) : b.at, wide(old), mine.tint, 1, 2, old, mine.seed, wide(young), young); } } mine.now = null; } };
  const put = (key, one, to, size, how) => { turn.setFromUnitVectors(AHEAD, way.copy(to).normalize()); m.compose(one.at, turn, spot.setScalar(size)); hulls.put(key, m, how); return turn; };
  const DRAW = {
    pellet: (one, dt) => {
      // (Its light goes the way it left the ship, and never back behind the gun.)
      const near = far(one.at), quick = way.copy(one.way).sub(one.carry).length() || 1; way.multiplyScalar(trailOf(14, quick, dt, quick * one.age) / quick); sparks.show(spot.copy(one.at).sub(way), 0.15 * near, [1.5, 0.8, 0.26], 1, way); sparks.show(one.at, 0.6 * near, [1.3, 0.9, 0.45]); if (dt > 0 && dice() < 0.1) sparks.add({ at: one.at.clone(), way: one.way.clone().multiplyScalar(0.3), lives: 0.3, size: 0.12, tint: [0.7, 0.24, 0.05] }); },
    missile: (one, dt) => { put("dart", one, one.way, 0.95, { close: true, seed: (one.id * 0.37) % 1 }); const back = spot.copy(one.at).addScaledVector(one.way, -0.8 / (one.way.length() || 1)); sparks.show(back, 0.75 * far(one.at), [1, 0.86, 0.6]); flames.add([back.x, back.y, back.z, 0.16], [turn.x, turn.y, turn.z, turn.w], [1, 0.78, 0.45, 1], [2.6]); if (dt > 0) { trail(one, { gun: true, carry: one.carry, lives: 1.7, thin: 0.09, wide: 0.34, tint: [1, 0.55, 0.22] }); } },
    mine: (one, dt) => { m.compose(one.at, one.turn, spot.setScalar(0.95)); hulls.put("mine", m, { close: true, seed: (one.id * 0.37) % 1, hurt: 0 }); const beat = one.hunts ? Math.sin(seconds * 26) > 0 : one.live && (seconds * 1.1 + one.id * 0.3) % 1 < 0.18; if (beat) { const lamp = spot.set(0.36, 0.52, 0.3).applyQuaternion(one.turn).add(one.at).clone(), near = far(lamp); sparks.show(lamp, (one.hunts ? 0.8 : 0.55) * near ** 0.8, RED); sparks.show(lamp, 0.14 * near ** 0.8, [1, 0.5, 0.35]); light(lamp.addScaledVector(any(), 0.05), 0.32, 0.05, RED); } if (one.hunts && dt > 0) trail(one, { lives: 0.6, thin: 0.12, wide: 0.3, tint: [0.7, 0.24, 0.08] }); },
    spark: (one, dt) => { balls.add(one.at, 4.4, 0, one.id * 2.1, 1); sparks.show(one.at, Math.max(5, far(one.at) * 1.6), ARC.map((v) => v * 0.5)); light(one.at, 3.2, 0.06, ARC); for (let n = 0; n < 2; n += 1) lines.add(one.at, spot.copy(one.at).addScaledVector(any(), 3.5 + 2 * dice()), 0.8, ARC, 0.8, 1, 0.1, dice() * 50); if (dt > 0) { trail(one, { gun: true, carry: one.carry, lives: 0.5, thin: 0.3, wide: 0.1, tint: [0.16, 0.36, 0.55] }); if (dice() < 0.5) sparks.add({ at: one.at.clone().addScaledVector(any(), 1.5), way: any().multiplyScalar(6), lives: 0.5, size: 0.16, tint: ARC }); } },
    torpedo: (one, dt) => { put("torpedo", one, one.head, 1, { close: true, seed: 0.4, burn: one.burn, mark: [0.8, 0.5, 0.06] }); const back = spot.copy(one.at).addScaledVector(one.head, -1.9); if (one.burn) { flames.add([back.x, back.y, back.z, 0.42], [turn.x, turn.y, turn.z, turn.w], [1, 0.6, 0.26, 1.2], [6.5]); sparks.show(back, 2.6 * far(one.at), [1, 0.62, 0.3]); light(back, 1.8, 0.05); if (dt > 0) { trail(one, { carry: one.carry, lives: 2.8, thin: 0.3, wide: 1.5, tint: [1, 0.52, 0.2] }); } } if (one.live && Math.sin(seconds * 14) > 0) sparks.show(spot.copy(one.at).addScaledVector(one.head, 1.3), 1.1, RED); },
    seed: (one, dt) => { balls.add(one.at, 5, 1, 0, 1, V(0.2, 1, 0.1).normalize()); sparks.show(one.at, 3.2, AMBER.map((v) => v * 0.6)); if (dt > 0) trail(one, { gun: true, carry: one.carry, lives: 0.7, thin: 0.25, wide: 0.6, tint: [0.7, 0.42, 0.16] }); },
    hole: (one, dt) => {
      const born = Math.min(1, one.age * 2.6), dies = Math.min(1, one.left * 5), size = 40 * born * (0.75 + 0.25 * dies) * (1 + 0.02 * Math.sin(seconds * 17)); balls.add(one.at, size, 1, one.age, 1, one.axis); light(one.at, 11 * born, 0.06, AMBER); if (dt <= 0) return;
      // (Dust and light on their way in, round and round.)
      for (let n = 0; n < 5; n += 1) { const out = any(); out.addScaledVector(one.axis, -out.dot(one.axis) * 0.82).normalize(); const r = 26 + 60 * dice(), round = one.axis.clone().cross(out); sparks.add({ kind: 1, at: one.at.clone().addScaledVector(out, r), way: out.clone().multiplyScalar(-r * 1.15).addScaledVector(round, r * 1.3), lives: 0.75, size: 0.11, tint: dice() < 0.4 ? [0.55, 0.7, 1] : AMBER, streak: 0.09 }); }
    },
  };
  return {
    group, heard: (one) => HEARD[one.what]?.(one),
    draw: (dt, { arsenal, ship, muzzle = null, still = null, foes = [] }) => {
      seconds += dt; lines.begin(); balls.begin(); older(dt); for (const one of arsenal.things) DRAW[one.kind](one, dt);
      // The rail gun gathers its charge at the muzzle.
      if (arsenal.charge > 0 && muzzle && chosen(arsenal)?.key === "rail") { const { charge } = arsenal, front = frontOf(ship, way), at = muzzle.clone().addScaledVector(front, 0.35); sparks.show(at, 0.25 + 0.75 * charge * (0.94 + 0.12 * dice()), ICE.map((v) => v * (0.3 + 0.9 * charge))); if (dt > 0) for (let n = 0; n < 3; n += 1) { const out = any().multiplyScalar(1.6 + dice()); sparks.add({ kind: 1, at: at.clone().add(out), way: out.clone().multiplyScalar(-3.6).add(ship.way), lives: 0.26, size: 0.018, tint: ICE, streak: 0.09 }); } if (charge >= 1) for (let n = 0; n < 2; n += 1) lines.add(at, spot.copy(at).addScaledVector(any(), 0.9), 0.22, ICE, 0.9, 1, 0.1, dice() * 50); light(at, 0.5 + 1.2 * charge, 0.05, ICE); }
      // Lightning crawls over whoever is shut down.
      if (still && dt > 0) for (const one of foes) if (still(one) && dice() < (one.k?.big ? 0.5 : 0.22)) { const [w, h, l] = one.k ? one.k.half : [one.r, one.r, one.r], on = () => V((dice() - 0.5) * w * 1.7, (dice() - 0.5) * h * 1.7, (dice() - 0.5) * l * 1.7).applyQuaternion(one.turn).add(one.at), a = on(), b = on(); if (a.distanceTo(b) > 14) b.sub(a).setLength(14).add(a); line(a, b, 0.5 + 0.06 * l, ARC, 1, 1, 0.16); if (dice() < 0.3) { flash(a, 1.6, 0.1, ARC); light(a, 1.4 + l * 0.1, 0.1, ARC); } }
      kept = kept.filter((one) => (one.age += dt / one.lives) < 1); for (const one of kept) { if (one.ship) one.from.copy(one.on).add(one.ship.at); if (one.end) one.to.copy(one.end).add(one.ship.at); lines.add(one.from, one.to, one.wide, one.tint, one.bright, one.kind, one.age, one.seed); } trails(); lines.end(); balls.end();
    },
    clear: () => { kept = []; ways.clear(); }, dispose: () => { lines.dispose(); balls.dispose(); },
  };
};
