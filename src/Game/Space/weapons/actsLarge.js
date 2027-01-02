/*! Open Historia — the six largest superweapons at work, from beginning to end © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Acts like the others of acts.js, which joins these to its own.
import * as THREE from "three";
import { sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { many, shared } from "../works/real/kit.js";
import { beside, createBeams, createFlashes, square } from "../made/strikes/effects.js";
import { blown, createFireballs } from "../made/strikes/fireballs.js";
import { createGrasp } from "./look/grasp.js";
import { HELD } from "./look/graspBody.js";
import { createHush } from "./look/hush.js";
import { createImpacts } from "../made/strikes/impact.js";
import { createKnell } from "./look/knell.js";
import { createMaw } from "./look/maw.js";
import { MOUTH } from "./look/mawBody.js";
import { createCyclone, createDarkness, createTrench, createWaves } from "../made/strikes/overGround.js";
import { createRaider } from "./look/raiders.js";
import { crust, lump } from "../made/strikes/rock.js";
import { createScythe } from "./look/scythe.js";
import { createStorm } from "./look/storm.js";
import { ARMS, HEART, TIPS } from "./look/stormBody.js";
import { bolt, threads, TURN } from "./look/large.js";
import { HANGS } from "./onMap.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (from, over, s) => { const t = clamp((s - from) / over); return t * t * (3 - 2 * t); }, blink = (at, s, long = 0.5) => (s < at ? 0 : Math.exp(-(s - at) / long));
const wayOf = (kind) => V(...HANGS[kind].way), leant = (...turn) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)), turnTo = (from, to) => new THREE.Quaternion().setFromUnitVectors(from, to), spun = (q, a) => q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, a));
// What a look of its own (kit.js workOf) shares with loose pieces made of the same stone.
const lightOf = (all, { sun, eye, tint, much }) => { all.sun.value.set(...sun).normalize(); all.eye.value.copy(eye); all.tint.value.setRGB(...tint); all.much.value = much; };
const rubble = (all, dice, count) => { const mesh = many(lump(dice, [1, 0.8, 0.9], [0.4, 0.2, 0.05], 10, 4), crust(all, { low: [0.12, 0.105, 0.09], high: [0.27, 0.24, 0.21], much: -0.1, by: 1.4 }), Array.from({ length: count }, () => ({ at: [0, 0, 0], size: 0 }))), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(); return { mesh, put: (n, at, turn, size) => mesh.setMatrixAt(n, m.compose(at, q.setFromEuler(e.set(turn, turn * 1.3, turn * 0.7)), s.setScalar(size))) }; };

export const ACTS_LARGE = {
  // The sky winds up under it into one storm, and strokes go down from every needle.
  storm: { lasts: 15, about: "world", make: () => {
    const way = wayOf("storm"), { size, high } = HANGS.storm, work = createStorm(), facing = turnTo(Y, way), [A, B] = square(way), dice = sameDice(47), SPEED = 0.21, COUNT = ARMS + 1;
    // (Where each stroke meets the clouds, it is they that light up.)
    const spots = [...TIPS, HEART].map((_, n) => { const a = dice() * TURN, r = n < ARMS ? 70 + 230 * dice() : 20; return [Math.cos(a) * r, Math.sin(a) * r]; }), sky = createCyclone(spots), on_ = ([x, y]) => { const r = Math.hypot(x, y) / 1000, s = Math.sin(r) / Math.max(r, 1e-6) / 1000; return way.clone().multiplyScalar(Math.cos(r)).addScaledVector(A, x * s).addScaledVector(B, y * s).multiplyScalar(1.013); };
    const all = shared(), on = { value: 0 }, from = (tip) => V(...tip).multiplyScalar(size).applyQuaternion(facing).addScaledVector(way, high).toArray(), strokes = threads(all, [...TIPS, HEART].flatMap((tip, n) => bolt(dice, from(tip), on_(spots[n]).toArray(), { wide: n < ARMS ? 0.02 : 0.036, much: 1.2, when: n, rough: 0.13 })), { strikes: COUNT, on });
    return { works: [work], parts: [sky.mesh, strokes], step: (s, given) => {
      const comes = 1 - ease(-1.5, 4, s), wound = ease(1.6, 1.8, s), at = way.clone().multiplyScalar(high + comes * 1.1), grown = ease(2.4, 7, s), clock = s; on.value = ease(5, 1, s); strokes.visible = on.value > 0.003;
      work.set({ ...given, x: at.x, y: at.y, z: at.z, size, facing, seconds: clock, charge: 0.12 + 0.88 * wound }); lightOf(all, given); all.seconds.value = clock;
      sky.set({ ...given, way, seconds: s, grown, turned: s * 0.2, flash: spots.map((_, n) => { const t = (clock * SPEED + n / COUNT) % 1; return on.value * Math.min(1, t / 0.015) * Math.exp(-t * 9) * 1.2; }) });
    } };
  } },
  // It is struck three times, and each time the ground of the whole world goes out from under it in a wave.
  knell: { lasts: 15, about: "world", make: () => {
    const way = wayOf("knell"), { size, high } = HANGS.knell, work = createKnell(), STRIKES = [3.2, 5.4, 7.6], ground = createWaves(STRIKES.map((at) => at + 0.15)), flash = createFlashes(6), facing = spun(turnTo(Y, way), 0.5), foot = way.clone().multiplyScalar(1.03);
    return { works: [work], parts: [ground.mesh, flash.mesh], step: (s, given) => {
      const at = way.clone().multiplyScalar(high + 1.2 * (1 - ease(-1.5, 4, s))), rings = Math.min(1.2, STRIKES.reduce((sum, hit) => sum + (s < hit ? 0 : Math.exp(-(s - hit) / 1.5)), 0)), rises = STRIKES.reduce((most, hit) => Math.max(most, s < hit ? ease(hit - 1.1, 1.1, s) : blink(hit, s, 1.1)), 0);
      work.set({ ...given, x: at.x, y: at.y, z: at.z, size, facing, seconds: s, charge: 0.1 + 1.2 * rises, rings }); ground.set({ ...given, way, seconds: s, since: s }); flash.set(STRIKES.map((hit) => ({ at: foot, size: 0.5, much: 0.4 * blink(hit, s, 0.45), tint: [0.55, 0.75, 1] })), given.much);
    } };
  } },
  // A moon comes too near. It is pulled to pieces, all of it goes down, and what comes out behind is ships.
  maw: { lasts: 15, about: "", make: () => {
    const work = createMaw(), dice = sameDice(19), COUNT = 420, all = shared(), mouth = V(...MOUTH.at), throat = V(...MOUTH.fire), pieces = rubble(all, dice, COUNT), stone = crust(all, { low: [0.12, 0.105, 0.09], high: [0.27, 0.24, 0.21], bare: [0.62, 0.7, 0.76], much: -0.05, by: 5 }), R = 0.2, moon = new THREE.Mesh(lump(dice, [R, R * 0.9, R * 0.95], [0.16, 0.08, 0.04], 90, 26), stone), flash = createFlashes(30), beams = createBeams(16), BREAKS = 4, NEAR = mouth.clone().add(V(0.62, 0.05, 0.03)); moon.frustumCulled = false;
    const rows = Array.from({ length: COUNT }, () => { const u = dice() * 2 - 1, a = dice() * TURN, r = R * dice() ** 0.4, flat = Math.sqrt(1 - u * u), off = V(u * r, Math.cos(a) * flat * r, Math.sin(a) * flat * r); return { off, leaves: BREAKS + 0.2 + 5.2 * (0.55 * (off.x + R) / (2 * R) + 0.45 * dice()), size: 0.006 + 0.034 * dice() ** 6, turn: dice() * 9, spin: dice() * 2 - 1, wild: V(dice() - 0.5, dice() - 0.5, dice() - 0.5).multiplyScalar(0.55) }; });
    const SHIPS = 14, tail = V(0.6, 0.62, 0.1);
    return { works: [work], parts: [moon, pieces.mesh, flash.mesh, beams.mesh], step: (s, given) => {
      const there = NEAR.clone().add(V(1.15, 0.24, -0.3).multiplyScalar(1 - ease(-1.5, 5.2, s))), eats = ease(BREAKS, 0.8, s) * (1 - ease(10.4, 1.2, s)); lightOf(all, given);
      work.set({ ...given, size: 1, facing: leant(0, 0, 0), seconds: s, open: 0.3 + 0.7 * ease(1, 2.4, s) - 0.85 * ease(10, 1.4, s), charge: 0.5 + 0.5 * ease(2, 2, s) + 0.35 * eats });
      const left = 1 - ease(BREAKS, 4.6, s); moon.visible = left > 0.02 && given.much > 0.003; moon.position.copy(there).addScaledVector(V(-0.3, 0, 0), 1 - left); moon.rotation.set(0.5, 1.1 + s * 0.12, 0.2); moon.scale.setScalar(left ** 0.6);
      pieces.mesh.visible = s > BREAKS - 0.4 && given.much > 0.003; if (pieces.mesh.visible) { rows.forEach((one, n) => { const t = clamp((s - one.leaves) / 2.1), out = ease(BREAKS - 0.4, 1.2, s), at = there.clone().addScaledVector(one.off, 0.9 + 0.45 * out).addScaledVector(one.wild, 0.35 * out * Math.sin(t * Math.PI)); const k = t * t; at.lerp(t < 0.8 ? mouth : throat, k); pieces.put(n, at, one.turn + s * one.spin * 1.6, t >= 1 ? 0 : one.size * out * (1 - 0.6 * k)); }); pieces.mesh.instanceMatrix.needsUpdate = true; }
      const crafts = Array.from({ length: SHIPS }, (_, n) => { const t = (s - 9 - n * 0.26) / 5.4, k = clamp(t), a = n * 2.4, end = V(1.9 + 0.35 * Math.cos(a), 0.85 + 0.28 * Math.sin(a * 1.3), 0.9 + 0.5 * Math.sin(a)), spot = (v) => tail.clone().lerp(end, v ** 1.25).add(V(0.05 * Math.sin(v * 5 + a), 0.12 * Math.sin(v * 3.1), 0)); return { at: spot(k), from: spot(Math.max(0, k - 0.03)), much: t > 0 ? Math.min(1, k * 8) : 0 }; });
      beams.set(crafts.map(({ at, from, much }) => ({ from, to: at, wide: 0.007, much: 0.8 * much, tint: [0.45, 0.7, 1] })), { ...given, seconds: s }); flash.set([...crafts.map(({ at, much }) => ({ at, size: 0.06, much: 0.9 * much, tint: [0.7, 0.85, 1] })), { at: there, size: 0.8, much: 0.5 * blink(BREAKS, s, 0.6), tint: [1, 0.6, 0.3] }, { at: throat, size: 0.55, much: 0.55 * eats * (0.8 + 0.2 * Math.sin(s * 7)), tint: [1, 0.45, 0.12] }], given.much);
    } };
  } },
  // It comes down low, and burns a trench from one edge of the world to the other.
  scythe: { lasts: 15, about: "world", make: () => {
    const way = wayOf("scythe"), { size, high } = HANGS.scythe, work = createScythe(), ground = createTrench(), flash = createFlashes(6), along = V(1, 0, 0).addScaledVector(way, -way.x).normalize(), side = along.clone().cross(way), FROM = -0.98, TO = 1.15, BEGINS = 2.4, DONE = 11.4, basis = new THREE.Matrix4(), facing = new THREE.Quaternion();
    return { works: [work], parts: [ground.mesh, flash.mesh], step: (s, given) => {
      const t = (s - BEGINS) / (DONE - BEGINS), a = FROM + (TO - FROM) * t, cuts = ease(BEGINS - 0.5, 0.7, s) * (1 - ease(DONE - 0.3, 0.8, s)), lifts = 0.7 * (1 - ease(-0.6, 3, s)) + 0.8 * ease(DONE, 3.4, s), up = way.clone().multiplyScalar(Math.cos(a)).addScaledVector(along, Math.sin(a)), fore = along.clone().multiplyScalar(Math.cos(a)).addScaledVector(way, -Math.sin(a)), at = up.clone().multiplyScalar(high + lifts);
      facing.setFromRotationMatrix(basis.makeBasis(fore, up, side)); work.set({ ...given, x: at.x, y: at.y, z: at.z, size, facing, seconds: s, charge: 0.15 + 0.85 * ease(0.6, 1.8, s) * (1 - 0.8 * ease(DONE, 1.4, s)), reach: cuts > 0.02 ? (high + lifts - 1) / size : 0 });
      ground.set({ ...given, way, along, seconds: s, from: FROM * 1000, came: s < BEGINS - 0.3 ? -9999 : Math.min(a, TO) * 1000, cold: 0.5 * ease(DONE, 4, s) }); flash.set([{ at: up.clone().multiplyScalar(1.01), size: 0.42, much: cuts * 0.75, tint: [1, 0.5, 0.16] }, { at: up.clone().multiplyScalar(1.01), size: 0.16, much: cuts * 0.9, tint: [1, 0.75, 0.4] }], given.much);
    } };
  } },
  // It brings a moon, bears down on it till it gives way, and lets what is left fall on the world.
  grasp: { lasts: 16, about: "world", make: () => {
    const way = wayOf("grasp"), { size, high } = HANGS.grasp, work = createGrasp(), dice = sameDice(31), COUNT = 260, all = shared(), pieces = rubble(all, dice, COUNT), flash = createFlashes(24), fire = createFireballs(40), facing = spun(turnTo(Y, way), 0.6), CRACKS = 5, held = way.clone().multiplyScalar(high + HELD.y * size), R = HELD.r * size;
    const hits = Array.from({ length: 16 }, (_, n) => ({ way: beside(way, 0.06 + 0.62 * Math.sqrt((n + 0.4) / 16), n * 2.4), at: CRACKS + 1.7 + 2.6 * ((n * 0.618) % 1), big: 0.03 + 0.1 * dice() ** 2 })), blows = createImpacts(hits, { seed: 27, dust: 260, rocks: 70, rings: 60, sides: 80 });
    const rows = Array.from({ length: COUNT }, (_, n) => { const hit = n < 16 ? hits[n] : null, off = V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize().multiplyScalar(R * dice() ** 0.35), to = hit ? hit.way.clone() : beside(way, 0.9 * Math.sqrt(dice()), dice() * TURN); return { off, to, falls: hit ? hit.at : CRACKS + 1.9 + 5 * dice(), size: hit ? hit.big * 0.62 : R * (0.02 + 0.12 * dice() ** 5), turn: dice() * 9, spin: dice() * 2 - 1 }; });
    return { works: [work], parts: [blows.ground, ...blows.up, pieces.mesh, flash.mesh, fire.mesh], step: (s, given) => {
      fire.set(hits.flatMap((one, n) => blown(one.way.clone().multiplyScalar(1.01), s - one.at, one.big * 1.5, { balls: 4, lives: 1.9, up: one.way, seed: n + 61 })), given);
      const comes = 1 - ease(-1.6, 5, s), away = ease(8, 6, s), at = way.clone().multiplyScalar(high + 0.9 * comes + 0.35 * away).addScaledVector(V(-1, 0.2, -0.2), 1.1 * comes * comes), broken = s >= CRACKS; lightOf(all, given); const closes = ease(3.4, CRACKS - 3.4, s);
      work.set({ ...given, x: at.x, y: at.y, z: at.z, size, facing, seconds: s, held: broken ? 0 : 1, open: broken ? 0.85 * ease(CRACKS, 1.6, s) - 0.05 : -0.05 * closes, charge: 0.35 + 0.65 * Math.max(comes, closes * (1 - ease(CRACKS, 1.5, s)), ease(8, 1.5, s)) }); blows.set({ ...given, seconds: s });
      pieces.mesh.visible = broken && given.much > 0.003; if (pieces.mesh.visible) { rows.forEach((one, n) => { const t = clamp((s - CRACKS) / (one.falls - CRACKS)), p = held.clone().addScaledVector(one.off, 1 + 0.9 * t); p.lerp(one.to, t ** 2.4); pieces.put(n, p, one.turn + s * one.spin * 1.5, t >= 1 ? 0 : one.size); }); pieces.mesh.instanceMatrix.needsUpdate = true; }
      flash.set([{ at: held, size: 0.9, much: 1.3 * blink(CRACKS, s, 0.45) + 0.3 * closes * (broken ? 0 : 1), tint: [1, 0.55, 0.22] }, ...hits.map((one) => ({ at: one.way.clone().multiplyScalar(1.03), size: one.big * 6, much: 1.1 * blink(one.at, s, 0.14) }))], given.much);
    } };
  } },
  // The same, where it keeps the moon: the hand closes round it, and goes off with it.
  carry: { lasts: 13, about: "world", make: () => {
    const way = wayOf("grasp"), { size, high } = HANGS.grasp, work = createGrasp(), facing = spun(turnTo(Y, way), 0.6);
    return { works: [work], parts: [], step: (s, given) => {
      const comes = 1 - ease(-1.6, 5, s), closes = ease(3.4, 1.6, s), away = ease(5.6, 7, s), at = way.clone().multiplyScalar(high + 0.9 * comes + 3.2 * away * away).addScaledVector(V(-1, 0.2, -0.2), 1.1 * comes * comes);
      work.set({ ...given, x: at.x, y: at.y, z: at.z, size, facing, seconds: s, held: 1, open: -0.05 * closes, charge: 0.35 + 0.65 * Math.max(comes, closes) });
    } };
  } },
  // Its point sinks. The daylight goes from under it, further and further off, and then every light of the world. What flew there drifts.
  hush: { lasts: 15, about: "world", make: () => {
    const way = wayOf("hush"), { size, high } = HANGS.hush, work = createHush(), ground = createDarkness(), flash = createFlashes(12), facing = spun(turnTo(Y, way), 0.35), [A, B] = square(way), raiders = Array.from({ length: 4 }, createRaider), FAILS = 7;
    return { works: [work, ...raiders], parts: [ground.mesh, flash.mesh], step: (s, given) => {
      const at = way.clone().multiplyScalar(high + 1.1 * (1 - ease(-1.5, 4, s))), spreads = ease(FAILS, 14 - FAILS, s); work.set({ ...given, x: at.x, y: at.y, z: at.z, size, facing, seconds: s * 1.6, charge: 0.35 + 0.65 * ease(2.2, 1.4, s), drops: ease(1.8, 1.6, s) }); ground.set({ ...given, way, seconds: s, night: 3.4 * ease(3, 5, s), dark: 1.25 * spreads });
      flash.set([{ at: way.clone().multiplyScalar(1.03), size: 0.5, much: 0.45 * blink(FAILS, s, 0.7), tint: [0.4, 0.65, 1] }], given.much);
      // (They fly on as they flew, and turn over slowly once nothing of theirs answers.)
      raiders.forEach((one, n) => { const out = FAILS + 0.5 + n * 0.55, dead = Math.max(0, s - out), a = 0.9 + n * 1.45 + 0.13 * Math.min(s, out) + 0.03 * dead, p = way.clone().multiplyScalar(1.2 + 0.03 * n).addScaledVector(A, Math.cos(a) * (0.5 + 0.06 * n)).addScaledVector(B, Math.sin(a) * (0.5 + 0.06 * n)), fore = A.clone().multiplyScalar(Math.sin(a)).addScaledVector(B, -Math.cos(a)); one.set({ ...given, x: p.x, y: p.y, z: p.z, size: 0.055, facing: turnTo(V(1, 0, 0), fore).multiply(leant(dead * 0.35, dead * 0.2, dead * 0.28)), seconds: s }); one.back.children.at(-1).visible = !dead; });
    } };
  } },
};
