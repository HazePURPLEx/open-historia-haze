/*! Open Historia — every superweapon at work, from beginning to end © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What is seen when one is used. An act is a group in a frame of its own, for whoever draws a scene to put where it belongs, as large as it should be: the world it works on
// (`about` "world") or its star ("star") is one in size and at 0, and is drawn by them; or it is by itself at 0 (`about` ""). `set({ seconds, sun, eye, tint, much })`: `seconds` from 0 to
// `lasts`; `sun` the way to the star and `eye` where he looks from, both in the scene. (A world that comes apart has a film of its own: onMap.js filmAt.)
import * as THREE from "three";
import { beside, createBeams, createFalling, createFlashes, createGround, createRipples, createThrown, dropAll } from "../made/strikes/effects.js";
import { blown, createFireballs } from "../made/strikes/fireballs.js";
import { createComets } from "./look/comets.js";
import { COMETS, OUT } from "./look/cometsBody.js";
import { createDark } from "./look/dark.js";
import { createDrawnIn } from "../made/strikes/drawnIn.js";
import { along, createFlare, HOOPS } from "./look/flare.js";
import { createLegion } from "./look/legion.js";
import { createMoonship } from "./look/moonship.js";
import { createRaider, createSwarm } from "./look/raiders.js";
import { createRookery } from "./look/rookery.js";
import { createSatellite } from "./look/satellite.js";
import { createHeldHole } from "../made/strikes/heldHole.js";
import { createImpacts } from "../made/strikes/impact.js";
import { createSeed, HELD } from "./look/seed.js";
import { createShade } from "./look/shade.js";
import { createShore } from "./look/shore.js";
import { createStone } from "./look/stone.js";
import { createThief } from "./look/thief.js";
import { ACTS_LARGE } from "./actsLarge.js";
import { HANGS, VEIL, veilTo } from "./onMap.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), X = V(1), Y = V(0, 1), Z = V(0, 0, 1), turnTo = (from, to) => new THREE.Quaternion().setFromUnitVectors(from, to), clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (from, over, s) => { const t = clamp((s - from) / over); return t * t * (3 - 2 * t); }, blink = (at, s, long = 0.5) => (s < at ? 0 : Math.exp(-(s - at) / long));
const wayOf = (kind) => V(...HANGS[kind].way), leant = (...turn) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn));

const smooth = (since) => Math.min(1, since * 14) * (1 - ease(0.42, 0.2, since));

// Each: { lasts, about, make: () => ({ parts, works, step(s, given) }) }. `works` are looks (kit.js workOf), set by `step`; `given`: { sun, eye, tint, much, near: the way to its star in this frame }.
const ACTS = {
  // It burns, falls with a trail of fire, and strikes: a ring runs out over the ground, and round the crater the ground stands open and glows.
  stone: { lasts: 13, about: "world", make: (bare) => {
    // (From the bridge the fire fills his whole picture: fewer balls, seen into in fewer steps, or it stutters just then.)
    const way = wayOf("stone"), { size, high } = HANGS.stone, work = createStone(), HIT = 4.6, ground = createGround(), up = createThrown({ seed: 5 }), blow = createImpacts([{ way, at: HIT, big: 0.2 }], { seed: 51, cloud: 1.5, dust: 900, rocks: 700 }), fire = createFireballs(16, bare ? 8 : 14), flash = createFlashes(3), trail = createBeams(1), facing = turnTo(X, way.clone().negate());
    return { works: [work], parts: [ground.mesh, blow.ground, up.mesh, ...blow.up, fire.mesh, flash.mesh, trail.mesh], step: (s, on) => {
      blow.set({ ...on, seconds: s }); fire.set(blown(way.clone().multiplyScalar(1.01), s - HIT, 0.42, { balls: bare ? 5 : 12, lives: 3.6, up: way, seed: 3 }), on); const down = clamp((s - 0.8) / (HIT - 0.8)) ** 2.3, far = high - (high - 0.9) * down, at = way.clone().multiplyScalar(far), burns = ease(HIT - 1.7, 1.3, s);
      work.set({ ...on, x: at.x, y: at.y, z: at.z, size: size * (1 - 0.25 * down), facing, seconds: s, charge: ease(0.1, 1, s), much: s < HIT ? on.much : 0 }); ground.set({ ...on, hits: [{ way, since: -1 }], seconds: s, cracks: 0.5 * ease(HIT + 0.2, 3.2, s) * (1 - 0.3 * ease(10, 3, s)) }); up.set({ ...on, way, since: s - HIT, big: 1.1 }); const over = way.clone().multiplyScalar(1.16); flash.set([{ at: over, size: 1.15, much: 1.5 * blink(HIT, s, 0.2) }, { at: way.clone().multiplyScalar(far - size * 0.8), size: 0.3 + 0.35 * burns, much: s < HIT ? 0.9 * burns : 0, tint: [1, 0.55, 0.22] }], on.much);
      trail.set([[5, 0.3, [1, 0.32, 0.08], 0.4]].map(([long, wide, tint, much]) => ({ from: way.clone().multiplyScalar(far - size * 0.7), to: way.clone().multiplyScalar(far + long * (0.3 + burns)), wide, tint, much: much * (s < HIT ? burns : blink(HIT, s, 0.5)) })), { eye: on.eye, seconds: s, much: on.much });
    } };
  } },
  // Three comets let go of by their tugs, one after another.
  comets: { lasts: 15, about: "world", make: (bare) => {
    // (They come engines last, and go on as they fell: each strikes where it comes to the ground, one after another.)
    const way = wayOf("comets"), { size, high } = HANGS.comets, facing = turnTo(V(...OUT), way), work = createComets(), flash = createFlashes(6), FALLS = 5.2, far = high + 0.5, down_ = high - 0.42, speed = (down_ * 1.7) / FALLS, from = (s) => (s < FALLS ? far - down_ * clamp(s / FALLS) ** 1.7 : far - down_ - speed * (s - FALLS));
    const HITS = COMETS.map(({ at, r }) => { const off = V(...at).multiplyScalar(size).applyQuaternion(facing), up_ = off.dot(way), flat = off.clone().addScaledVector(way, -up_), high_ = Math.sqrt(1 - flat.lengthSq()), d = high_ - up_ + r * size * 0.6; return { at: d > far - down_ ? FALLS * ((far - d) / down_) ** (1 / 1.7) : FALLS + (far - down_ - d) / speed, way: flat.addScaledVector(way, high_).normalize(), big: 0.05 + 0.24 * r, size: 0.42 + r }; }), last = Math.max(...HITS.map(({ at }) => at)), blows = createImpacts(HITS, { seed: 21, wet: 1 }), tails = bare ? createBeams(6, true) : null;
    return { works: [work], parts: [blows.ground, ...blows.up, flash.mesh, ...(tails ? [tails.mesh] : [])], step: (s, on) => {
      // (From the bridge of the one that brings them, each is seen as a light with its tail: it comes past him, and falls.)
      if (tails) tails.set(HITS.flatMap((one, n) => { const off = V(...COMETS[n].at).multiplyScalar(size).applyQuaternion(facing), head = way.clone().multiplyScalar(from(s)).add(off), end = head.clone().addScaledVector(way, 0.9), much = s < one.at ? ease(0, 0.6, s) : blink(one.at, s, 0.35); return [{ from: head, to: end, wide: 0.05 * one.size, tint: [0.45, 0.72, 1], much }, { from: head, to: end, wide: 0.16 * one.size, tint: [0.3, 0.55, 1], much: much * 0.35 }]; }), { ...on, seconds: s });
      const at = way.clone().multiplyScalar(from(s)); work.set({ ...on, x: at.x, y: at.y, z: at.z, size, facing, seconds: s * 2, much: on.much * (1 - ease(last + 0.1, 0.6, s)) });
      blows.set({ ...on, seconds: s }); flash.set(HITS.flatMap((one) => [{ at: one.way.clone().multiplyScalar(1.12), size: one.size * 1.2, much: 1.3 * blink(one.at, s, 0.3), tint: [0.75, 0.88, 1] }, { at: one.way.clone().multiplyScalar(1.12), size: one.size * 0.5, much: 0.5 * blink(one.at, s, 1.2), tint: [1, 0.7, 0.4] }]), on.much);
    } };
  } },
  // The shaft goes down, the ground opens round it, and what comes up is white hot.
  thief: { lasts: 14, about: "world", make: () => {
    const way = wayOf("thief"), { size, high } = HANGS.thief, work = createThief(), ground = createGround(), up = createThrown({ many: 1200, seed: 9 }), fire = createFireballs(20), flash = createFlashes(12), facing = turnTo(Y, way), full = (high - 0.97) / size;
    return { works: [work], parts: [ground.mesh, up.mesh, flash.mesh, fire.mesh], step: (s, on) => {
      fire.set(blown(way.clone().multiplyScalar(1.02), s - 2.3, 0.26, { balls: 9, lives: 3.4, up: way, seed: 41 }), on); const reach = 0.1 + (full - 0.1) * ease(1, 1.4, s), runs = ease(0.6, 0.5, s) * (1 - ease(12, 1.6, s)), at = way.clone().multiplyScalar(high), lumps = Array.from({ length: 9 }, (_, n) => { const t = (((s - 4.4) * 0.42 - n / 9) % 1 + 1) % 1; return { at: way.clone().multiplyScalar(1 + (high - 1.12) * t), size: 0.1 + 0.05 * (n % 3), much: s - n / 3.8 > 4.4 ? Math.min(1, t * 6, (1 - t) * 6) * runs : 0, tint: [1, 0.55, 0.2] }; });
      work.set({ ...on, x: at.x, y: at.y, z: at.z, size, facing: facing.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y, s * 0.12)), seconds: s * 2.4, charge: runs, reach }); ground.set({ ...on, seconds: s, hits: [{ way, since: s - 2.3, big: 0.42 }], cracks: ease(2.6, 7, s) * 0.95 * (1 - 0.75 * ease(11.5, 2.5, s)) }); up.set({ ...on, way, since: s - 2.3, big: 0.5 }); flash.set([{ at: way.clone().multiplyScalar(1.09), size: 0.8, much: blink(2.3, s, 0.16) }, { at: way.clone().multiplyScalar(1.04), size: 0.34, much: 0.7 * ease(2.2, 0.4, s) * runs }, ...lumps], on.much);
    } };
  } },
  // The pods go row by row, burn as they fall, and come down all over one land.
  legion: { lasts: 14, about: "world", make: (bare) => {
    const way = wayOf("legion"), { size, high } = HANGS.legion, work = createLegion(), facing = turnTo(Y, way), FROM = 20, PACE = 2.6, BEGINS = 3.2, hits = [];
    // (Where the pods come down in the picture, there the ground is struck: as many of them as have room beside one another.)
    const on_ = (at) => V(...at).multiplyScalar(size).applyQuaternion(facing).addScaledVector(way, high); for (const { at, seconds } of work.lands((one) => on_(one).lengthSq() < 1, FROM + BEGINS * PACE)) { const s = (seconds - FROM) / PACE, to = on_(at).normalize(), big = 0.009 + 0.019 * ((hits.length * 0.618) % 1) ** 2.5; if (hits.length < 90 && s < 11.8 && hits.every((one) => one.way.distanceTo(to) > (one.big + big) * 1.5)) hits.push({ way: to, at: s, big }); }
    const blows = createImpacts(hits, { seed: 33, soil: [0.3, 0.26, 0.22], runs: 3.6, rays: 0.35, cloud: 2.4, dust: 170, rocks: 36, rings: 34, sides: 48 }), flash = createFlashes(24), falls = bare ? createBeams(40, true) : null, FALLS = 1.9;
    return { works: [work], parts: [blows.ground, ...blows.up, flash.mesh, ...(falls ? [falls.mesh] : [])], step: (s, on) => {
      // (From its own bridge, each pod is a streak of fire that falls away before him.)
      if (falls) { const spot_ = (one, t) => way.clone().multiplyScalar(high).lerp(one.way, Math.max(0, t) ** 1.4); falls.set(hits.filter((one) => s > one.at - FALLS && s < one.at).map((one) => { const t = (s - one.at + FALLS) / FALLS; return { from: spot_(one, t), to: spot_(one, t - 0.09), wide: 0.004, tint: [1, 0.55, 0.2], much: Math.min(1, t * 5) }; }), { ...on, seconds: s }); }
      const at = way.clone().multiplyScalar(high).addScaledVector(V(-1, 0.1, 0.1), 1.1 * (1 - ease(-1, 3.2, s)) ** 2); work.set({ ...on, x: at.x, y: at.y, z: at.z, size, facing, seconds: FROM + s * PACE, charge: ease(2, 1.6, s) * (1 - ease(11.2, 1.6, s)) * 1.8, meet: 1 }); blows.set({ ...on, seconds: s }); flash.set(hits.filter((one) => s > one.at && s < one.at + 1).map((one) => ({ at: one.way.clone().multiplyScalar(1.012), size: one.big * 5, much: 1.1 * blink(one.at, s, 0.22) })), on.much);
    } };
  } },
  // It opens leaf by leaf, night comes over the world, and then the ice.
  winter: { lasts: 14, about: "world", make: () => {
    const work = createShade(), ground = createGround();
    return { works: [work], parts: [ground.mesh], step: (s, on) => {
      const way = V(...veilTo(on.near.toArray())), at = way.clone().multiplyScalar(VEIL.high), turn = turnTo(Z, V(-way.x, -way.y, 0.85).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(Z, 0.5 * (1 - ease(0, 4.5, s))));
      work.set({ ...on, x: at.x, y: at.y, z: at.z, size: VEIL.size, facing: turn, seconds: s, spread: 0.03 + 0.97 * ease(0.3, 4.4, s) }); ground.set({ ...on, seconds: s, shade: ease(2.4, 3, s) * 0.8, frost: ease(5, 7.5, s) });
    } };
  } },
  // Hoop after hoop lights, the star's fire comes through them, and is thrown at whoever is there.
  flare: { lasts: 12, about: "star", make: () => {
    const work = createFlare(), size = 0.9, middle = V(2.2, 1.05, -0.1), on_ = (t) => along(t).multiplyScalar(size).add(middle), flash = createFlashes(26), fire = createFireballs(20), beams = createBeams(4), raiders = [createRaider(), createRaider(), createRaider()], end = on_(1), way = on_(1).sub(on_(0.98)).normalize(), to = end.clone().addScaledVector(way, 2.3), FIRES = 5.2, HIT = 5.75, spots = [[0, 0, 0], [0.3, 0.22, -0.1], [0.12, -0.24, 0.16]].map((one) => to.clone().add(V(...one)));
    return { works: [work, ...raiders], parts: [flash.mesh, beams.mesh, fire.mesh], step: (s, on) => {
      fire.set(spots.flatMap((at, n) => blown(at, s - HIT - n * 0.16, 0.34, { balls: 6, seed: n + 1, lives: 2.6 })), on); const run = ease(1.6, 3.4, s), burst = ease(FIRES, 0.2, s) * (1 - ease(8.2, 0.9, s)); work.set({ ...on, x: middle.x, y: middle.y, z: middle.z, size, facing: leant(0, 0, 0), seconds: s * 3, charge: 0.25 + 0.85 * ease(1.4, 3, s) + 0.7 * burst - 0.9 * ease(8.4, 2, s), run: 0.12 + run * 1.05 });
      raiders.forEach((one, n) => { const at = spots[n].clone().addScaledVector(V(0.9, 0.35, -0.1), 1 - ease(-2, 7.5, s)); one.set({ ...on, x: at.x, y: at.y, z: at.z, size: 0.12, facing: leant(0, 0.2, 0.35), seconds: s, much: s < HIT + n * 0.16 ? on.much : 0 }); });
      flash.set([...Array.from({ length: HOOPS }, (_, n) => { const t = n / (HOOPS - 1), lit = 0.4 + t * 2.4; return { at: on_(t), size: 0.34, much: 0.9 * blink(lit, s, 0.7) + 0.25 * burst, tint: [1, 0.55, 0.25] }; }), { at: end, size: 1, much: burst * 0.9 }, ...spots.map((at, n) => ({ at, size: 0.9, much: 1.2 * blink(HIT + n * 0.16, s, 0.14), tint: [1, 0.5, 0.2] }))], on.much);
      const from = end.clone().addScaledVector(way, -0.1); beams.set([{ from, to: from.clone().addScaledVector(way, 0.2 + 44 * ease(FIRES, 1.1, s)), wide: 0.26, much: burst, tint: [1, 0.42, 0.12] }, { from, to: from.clone().addScaledVector(way, 0.2 + 44 * ease(FIRES, 1.3, s)), wide: 0.7, much: burst * 0.3, tint: [1, 0.3, 0.07] }], { ...on, seconds: s });
    } };
  } },
  // Light goes over its mirrors, and all of them look at one spot.
  shore: { lasts: 12, about: "star", make: () => {
    const work = createShore(), flash = createFlashes(24), fire = createFireballs(20), beams = createBeams(20), raiders = Array.from({ length: 4 }, createRaider), to = V(3.5, 1.3, 1.1), from = Array.from({ length: 14 }, (_, n) => beside(to.clone().normalize(), 0.35 + 0.6 * ((n * 0.618) % 1), n * 2.4).multiplyScalar(1.87)), FIRES = 5.6, spots = [[0, 0, 0], [0.42, 0.2, -0.2], [0.2, -0.34, 0.2], [0.7, -0.08, 0.1]].map((one) => to.clone().add(V(...one)));
    return { works: [work, ...raiders], parts: [flash.mesh, beams.mesh, fire.mesh], step: (s, on) => {
      fire.set(spots.flatMap((at, k) => blown(at, s - FIRES - 0.3 - k * 0.75, 0.36, { balls: 6, seed: k + 11, lives: 2.4 })), on); work.set({ ...on, seconds: s * 6, gleam: s < 5.4 ? -1.3 + 0.55 * s : -9 }); const n = Math.min(3, Math.floor((s - FIRES) / 0.75)), since = (s - FIRES) - n * 0.75, fires = s >= FIRES && s < FIRES + 3 ? smooth(since) : 0;
      raiders.forEach((one, k) => { const at = spots[k].clone().addScaledVector(V(1.6, 0.5, -0.2), 1 - ease(-1, 7, s)); one.set({ ...on, x: at.x, y: at.y, z: at.z, size: 0.13, facing: leant(0, 0.15, 0.3), seconds: s, much: s < FIRES + 0.3 + k * 0.75 ? on.much : 0 }); });
      beams.set(from.map((at) => ({ from: at, to: spots[Math.max(0, n)], wide: 0.02, much: fires, tint: [0.55, 0.8, 1] })), { ...on, seconds: s }); flash.set([...from.map((at) => ({ at, size: 0.3, much: fires * 0.8, tint: [0.6, 0.82, 1] })), ...spots.map((at, k) => ({ at, size: 0.95, much: 1.2 * blink(FIRES + 0.3 + k * 0.75, s, 0.14), tint: [0.85, 0.75, 0.6] }))], on.much);
    } };
  } },
  // Its rings turn faster and faster and let the hole go; it pulls in the rock that drifts there and the star's own fire, goes down into the star, and the star falls in on itself.
  seed: { lasts: 19.2, about: "star", make: () => {
    const work = createSeed(), LEFT = V(0, 0, 0), DISC = V(0.2, 1, 0.24).normalize(), hole = createHeldHole(), falls = createFalling(), drawn = createDrawnIn(), flash = createFlashes(4), at = V(-2.05, 0.8, 2.2), BESIDE = V(-1.98, -0.12, 0.75), GOES = 4.4, DIVES = 8, IN = 9.2, size = 0.8, unit = HELD * size;
    return { works: [work], parts: [falls.mesh, ...drawn.parts, flash.mesh, hole.mesh], step: (s, on) => {
      const fall = ease(IN, 6, s), spot = at.clone().lerp(BESIDE, ease(GOES, 2, s)).multiplyScalar(1 - clamp((s - DIVES) / (IN - DIVES)) ** 1.8), gone = ease(IN - 0.25, 0.3, s), pull = ease(GOES + 1.2, 1.7, s);
      work.set({ ...on, x: at.x, y: at.y, z: at.z, size, facing: leant(0.1, 0.4, 0), seconds: s, spin: 7 * clamp((s - 0.4) / GOES) ** 2.4 + (s > GOES ? (s - GOES) * 1.5 * Math.exp(-(s - GOES) * 0.25) : 0), held: s < GOES }); (s < IN ? hole.set({ at: spot, unit, up: DISC, eye: on.eye, seconds: s, much: s >= GOES ? on.much : 0 }) : hole.set({ at: LEFT, unit: 0.17 * ease(14.6, 1.6, s), up: DISC, eye: on.eye, seconds: s, much: on.much * ease(14.6, 0.9, s) }));
      drawn.set({ ...on, hole: spot, unit, up: DISC, since: s - GOES, pull, seconds: s, much: on.much * ease(0, 0.8, s) * (1 - gone) }); falls.set({ fall, tint: on.tint, seconds: s, much: on.much * (1 - ease(15.8, 1, s)), to: spot, pull: pull * (1 - gone) });
      flash.set([{ at, size: 1.3, much: 1.2 * blink(GOES, s, 0.35), tint: [0.8, 0.85, 1] }, { at: spot, size: 0.5, much: s > GOES && s < IN ? 0.35 : 0, tint: [1, 0.8, 0.5] }, { at: LEFT, size: 4, much: 1.5 * blink(15.4, s, 0.5) + 0.5 * ease(14.2, 1.2, s) * (s < 15.4 ? 1 : 0), tint: [1, 0.85, 0.65] }], on.much);
    } };
  } },
  // Its craft pour out, and make an end of those who came too near.
  rookery: { lasts: 13, about: "", make: () => {
    const work = createRookery(), swarm = createSwarm(), flash = createFlashes(24), fire = createFireballs(20), beams = createBeams(16), raiders = Array.from({ length: 5 }, createRaider), to = V(2.7, 0.75, 0.5), spots = [[0, 0, 0], [0.4, 0.28, -0.3], [0.32, -0.3, 0.3], [-0.2, 0.35, 0.3], [0.62, 0.02, 0.06]].map((one) => to.clone().add(V(...one))), HITS = [5.6, 6.5, 7.1, 7.9, 8.6];
    return { works: [work, ...raiders], parts: [swarm.mesh, flash.mesh, beams.mesh, fire.mesh], step: (s, on) => {
      fire.set(spots.flatMap((at, k) => blown(at, s - HITS[k], 0.3, { balls: 6, seed: k + 21, lives: 2.2 })), on); work.set({ ...on, facing: leant(0, 0, 0), size: 1, seconds: s * 1.6 }); swarm.set({ ...on, to, far: ease(0.6, 4.6, s) - ease(9.6, 3.6, s) * 0.99, seconds: s * 1.6 }); const alive = (k) => s < HITS[k];
      raiders.forEach((one, k) => { const at = spots[k].clone().addScaledVector(V(1.7, 0.25, -0.5), 1 - ease(-1, 6, s)).add(V(0, 0.04 * Math.sin(s * 1.7 + k * 2), 0)); one.set({ ...on, x: at.x, y: at.y, z: at.z, size: 0.14, facing: leant(0.2 * Math.sin(s + k), 0.25, 0.12), seconds: s, much: alive(k) ? on.much : 0 }); });
      const shots = Array.from({ length: 14 }, (_, n) => { const k = n % 5, t = (s * 2.1 + n * 0.37) % 1, tick = Math.floor(s * 2.1 + n * 0.37), a = tick * 2.4 + n, from = spots[k].clone().add(V(0.42 * Math.cos(a), 0.3 * Math.sin(a * 1.7), 0.42 * Math.sin(a))), p = from.clone().lerp(spots[k], Math.min(1, t * 2.2)), q = from.clone().lerp(spots[k], Math.max(0, t * 2.2 - 0.35)); return { from: q, to: p, wide: 0.006, much: s > 4.6 && alive(k) && t < 0.6 ? 1 : 0, tint: [0.5, 0.75, 1] }; });
      beams.set(shots, { ...on, seconds: s }); flash.set([...spots.map((at, k) => ({ at, size: 0.85, much: 1.2 * blink(HITS[k], s, 0.14), tint: [1, 0.6, 0.25] })), ...shots.map((one) => ({ at: one.to, size: 0.09, much: one.much * 0.8, tint: [0.6, 0.8, 1] }))], on.much);
    } };
  } },
  // It turns to where something stirred, and what it hears runs in to its ear.
  dark: { lasts: 13, about: "", make: () => {
    const work = createDark(), ripples = createRipples(9), flash = createFlashes(4), to = V(0.42, 0.22, 0.88).normalize(), rest = leant(-0.5, -1.05, 0.1), facing = turnTo(Z, to), raider = to.clone().multiplyScalar(4.1);
    return { works: [work], parts: [ripples.group, flash.mesh], step: (s, on) => {
      const turn = rest.clone().slerp(facing, ease(0.8, 4, s)), heard = ease(8.6, 0.6, s), ear = V(0, 0, 0.72).applyQuaternion(turn); work.set({ ...on, facing: turn, size: 1, seconds: s * 2 });
      ripples.set(Array.from({ length: 9 }, (_, n) => { const t = ((s - 4.6) * 0.24 + n / 9) % 1, k = Math.max(0, t); return { at: to.clone().multiplyScalar(3.6 - 3.1 * k), size: 1.25 - 0.55 * k * k, much: s > 4.8 ? Math.min(1, k * 5, (1 - k) * 4) * ease(4.8, 1.4, s) * (1 - ease(11.6, 1.2, s)) * 0.75 : 0 }; }), to);
      flash.set([{ at: ear, size: 0.5, much: ease(5, 2, s) * (0.5 + 0.5 * Math.sin(s * 6) ** 2) * (1 - ease(12, 1, s)), tint: [0.4, 0.7, 1] }, { at: raider, size: 0.5, much: heard * (0.55 + 0.45 * Math.sin(s * 5)), tint: [1, 0.25, 0.15] }], on.much);
    } };
  } },
  // It has no weapon but itself: it wakes, sets off, and small ships run after it.
  moon: { lasts: 13, about: "", make: () => {
    const work = createMoonship(), flash = createFlashes(20), beams = createBeams(16);
    return { works: [work], parts: [flash.mesh, beams.mesh], step: (s, on) => {
      const push = ease(0.6, 3, s), going = ease(3.4, 9.6, s), at = V(5.5, 0.5, -9).multiplyScalar(going ** 2.2); work.set({ ...on, x: at.x, y: at.y, z: at.z, facing: leant(0.12, 0.05 * s, -0.1), size: 1, seconds: s, push: push * 7 });
      const crafts = Array.from({ length: 14 }, (_, n) => { const a = n * 2.4 + s * (0.25 + 0.03 * n), r = 1.1 + 0.35 * ((n * 0.618) % 1), late = at.clone().multiplyScalar(0.94 - 0.012 * n), spot = (b) => V(Math.cos(b) * r, (((n * 0.37) % 1) - 0.5) * 0.7, Math.sin(b) * r).add(late); return { at: spot(a), from: spot(a - 0.06) }; }); beams.set(crafts.map(({ at: to, from }) => ({ from, to, wide: 0.006, much: 0.7, tint: [0.45, 0.7, 1] })), { ...on, seconds: s }); flash.set(crafts.map(({ at: to }) => ({ at: to, size: 0.05, much: 0.8, tint: [0.7, 0.85, 1] })), on.much);
    } };
  } },
  // Its blades open, its core comes up, and it fires. (What becomes of the world is onMap.js filmAt.)
  sunderer: { lasts: 12, about: "", make: () => {
    const work = createSatellite();
    return { works: [work], parts: [], step: (s, on) => { const fires = ease(4.2, 0.3, s) * (1 - ease(9, 0.5, s)); work.set({ ...on, y: -4.05, facing: leant(0, 0, 0), seconds: s, open: ease(0.5, 2.6, s) * (1 - ease(9.6, 2.2, s)), charge: ease(1.8, 2.2, s) * (1 - ease(9, 1.2, s)), gather: ease(1.2, 1.6, s) * (1 - ease(3.7, 0.5, s)), rings: fires }); } };
  } },
  ...ACTS_LARGE,
};
export const ACTED = Object.freeze(Object.fromEntries(Object.entries(ACTS).map(([key, { lasts, about }]) => [key, Object.freeze({ lasts, about })])));

// (`bare`: without the weapon itself, for whoever steers it and has it before him: fly/deed.js.)
export const createAct = (key, { bare = false } = {}) => {
  const act = ACTS[key]; if (!act) return null; const { works, parts, step } = act.make(bare), group = new THREE.Group(), sun = V(), near = V(), turn = new THREE.Quaternion();
  for (const one of works) { one.order(1); if (bare) continue; group.add(one.back); if (one.front) group.add(one.front); } parts.forEach((one) => group.add(one)); let n = 0; for (const one of parts) one.traverse((it) => { if (it.isMesh) it.renderOrder = 3 + (n += 0.01); });
  // (The ground lies under the weapon that hangs over it.)
  for (const one of parts) if (act.about === "world" && one === parts[0]) one.renderOrder = 0.5;
  return {
    group, lasts: act.lasts, about: act.about,
    set: ({ seconds = 0, sun: to = [1, 0, 0], eye, tint: hue = [1, 0.95, 0.85], much = 1 }) => {
      sun.set(...(to.isVector3 ? to.toArray() : to)).normalize(); group.getWorldQuaternion(turn); near.copy(sun).applyQuaternion(turn.invert()); group.visible = much > 0.003; if (!group.visible) return;
      const s = Math.max(0, Math.min(act.lasts, seconds)); step(s, { sun: sun.toArray(), eye, tint: hue, much, near });
    },
    dispose: () => { if (bare) for (const one of works) one.dispose?.(); dropAll(group); },
  };
};
