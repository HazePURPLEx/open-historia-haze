/*! Open Historia — the Fate Engine's battles: what the eight heavy weapons and torn-off pieces look like © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Giant cannon, sweeping beam, missile swarm, gravity well, drones, chain lightning, mines, tractor beam, and the wreckage it throws. Any battle can use it, seen from above or from a ship; what the weapons do is fly/battle/above/heavy.js, or whoever else works it out.
// `heard({ what, … })` once for each thing that happens; `draw(dt, { things, beams, ropes, junk, tore, ships, shots, up, seconds })` for each picture, between begin and end of the lists that were lent.
import * as THREE from "three";
import { HEAVY_ARMS } from "../../../../runtime/space/weapons.js";
import { createLightning } from "../powers/lightning.js";
import { ARM_SHAPES } from "./armShapes.js";
import { middleOf } from "./halves.js";
import { createBalls } from "./holes.js";
import { createLines } from "./lines.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), HOT = [1, 0.62, 0.28], BLUE = [0.45, 0.74, 1], TEAL = [0.25, 1, 0.82], RED = [1, 0.16, 0.05], AMBER = [1, 0.7, 0.32], WHITE = [1, 0.95, 0.86];
export const HEAVY_SHAPES = Object.freeze({ mine: ARM_SHAPES.mine, torpedo: ARM_SHAPES.torpedo, drone: ARM_SHAPES.drone });
export const HEAVY_ROOMS = Object.freeze({ mine: 110, torpedo: 8, drone: 30 });
const SIZE = Object.freeze({ mine: 3.4, shell: 5, drone: 4 });

/** `lent`: what scene.js lends. Gives { group, heard, draw, clear, dispose }. */
export const createHeavyLook = ({ all, camera, sparks, bursts, rings, flames, beams, hulls, spray, light, jolt, burning, grit, jet, shard, scar, pointOn, breaksOff, far, calm }) => {
  const group = new THREE.Group(), lines = createLines(all, 1400), balls = createBalls(all, 8), lightning = createLightning(all, { calm }); group.add(lines.mesh, balls.mesh, lightning.mesh);
  const dice = Math.random, any = () => V(dice() - 0.5, dice() - 0.5, dice() - 0.5).normalize(), m = new THREE.Matrix4(), turn = new THREE.Quaternion(), spot = V(), way = V(), size = V(), AHEAD = V(0, 0, -1), trails = new Map(); let seconds = 0, up = V(0, 1, 0);
  const flash = (at, big, lives, tint, its = null) => sparks.add({ at: at.clone(), way: its?.clone(), lives, size: big, tint });
  // A great fire: many smaller ones, each a little later and further out, a ring that runs out along the level, and pieces.
  const fire = (at, wide, much = 1) => {
    bursts.burn({ at: at.clone(), r: wide * 0.3, lives: 0.9 + 0.4 * much, bright: 1.3 }); for (let n = 0; n < 7; n += 1) { const out = any(); bursts.burn({ at: at.clone().addScaledVector(out, wide * (0.1 + 0.28 * dice())), way: out.clone().multiplyScalar(wide * 0.35 * dice()), r: wide * (0.1 + 0.14 * dice()), lives: 0.7 + 0.9 * dice(), age: -0.1 * n * dice(), bright: 1 + 0.3 * dice() }); }
    rings.run({ at: at.clone(), flat: up.clone(), r: wide * 1.5, lives: 0.7 + 0.3 * much, bright: 0.9 }); burning(at, Math.round(12 * much), wide * 1.7, 0.02 * wide, V(), 1); spray(at, Math.round(26 * much), wide * 2, HOT, { size: 0.05, lives: 1, streak: 0.05 }); grit(at, 20, wide * 0.5, V(), wide * 0.3); flash(at, wide * 1.7, 0.22, [1, 0.88, 0.7]); light(at, wide * 0.7, 0.6); jolt(at, 1.2 * much);
  };
  // The way something has come, as points that grow old: { lives, thin, wide, tint }.
  const trail = (one, how) => { let mine = trails.get(one.id); if (!mine) trails.set(one.id, (mine = { ...how, seed: dice() * 9, points: [{ at: one.at.clone(), age: 0 }] })); mine.now = one.at; if (mine.points.at(-1).at.distanceToSquared(one.at) > 20) mine.points.push({ at: one.at.clone(), age: 0 }); };
  const drawTrails = (dt) => { for (const [id, mine] of trails) { for (const one of mine.points) one.age += dt / mine.lives; while (mine.points.length && mine.points[0].age >= 1) mine.points.shift(); if (!mine.points.length) { trails.delete(id); continue; } const rows = mine.now ? [...mine.points, { at: mine.now, age: 0 }] : mine.points, wide = (t) => mine.thin + (mine.wide - mine.thin) * t ** 0.6; for (let n = 1; n < rows.length; n += 1) lines.add(rows[n - 1].at, rows[n].at, wide(rows[n - 1].age), mine.tint, 1, 2, rows[n - 1].age, mine.seed, wide(rows[n].age), rows[n].age); mine.now = null; } };
  const HEARD = {
    sweep: ({ ship, at }) => { flash(at, 40, 0.3, HOT, ship.way); light(at, 26, 0.5); jolt(at, 0.8); },
    swarm: ({ at, way: along, ship }) => { flash(at, 7, 0.14, [1, 0.85, 0.6], ship.way); jet(at, along.clone().multiplyScalar(-7), 1.6, 0.35, [1, 0.62, 0.3], { way: ship.way }); },
    laid: ({ at }) => { flash(at, 14, 0.2, RED); },
    mined: ({ at, wide }) => fire(at, wide * 0.8, 0.9),
    chained: ({ points, ships }) => {
      points.slice(1).forEach((to, n) => { const one = ships[n], l = one.k.half[2], big = one.k.big, late = n * 0.07; for (let k = 0; k < 2; k += 1) lightning.strike(points[n], to, { wide: big ? 5 : 3, late: late + k * 0.12, lives: 0.5, forks: 5 }); flash(to, big ? l * 1.5 : 16, 0.3, BLUE, one.way); light(to, big ? l * 0.7 : 9, 0.5, BLUE); spray(to, 24, 46, BLUE, { way: one.way, size: 0.05, lives: 0.7 }); for (let k = 0; k < (big ? 8 : 3); k += 1) lightning.strike(pointOn(one), pointOn(one), { wide: big ? 2 : 1, late: late + 0.09 * k, lives: 0.4, forks: 1 }); if (big) scar(one, to, 30); }); jolt(points[0], 0.7); light(points[0], 14, 0.4, BLUE);
    },
    seeded: ({ at }) => { flash(at, 22, 0.25, AMBER); jolt(at, 0.4); }, opened: ({ at }) => { flash(at, 120, 0.35, [1, 0.86, 0.66]); light(at, 40, 0.6, AMBER); rings.run({ at: at.clone(), flat: up.clone(), r: 190, lives: 0.8, bright: 0.9 }); jolt(at, 1); },
    closed: ({ at, wide }) => { flash(at, wide * 1.6, 0.5, [1, 0.92, 0.8]); fire(at, wide * 0.75, 2); rings.run({ at: at.clone(), flat: up.clone(), r: wide * 2.2, lives: 1.1, bright: 1.1 }); spray(at, 80, 190, AMBER, { size: 0.06, lives: 1.1, streak: 0.08 }); },
    grabbed: ({ at }) => { flash(at, 30, 0.25, TEAL); rings.run({ at: at.clone(), flat: up.clone(), r: 34, lives: 0.4, bright: 0.5 }); }, empty: () => {},
    threw: ({ at, way: along, r }) => { flash(at, r * 3, 0.25, TEAL); spray(at, 24, 60, TEAL, { way: along.clone().multiplyScalar(90), size: 0.05, lives: 0.6 }); },
    crashed: ({ at, r }) => { fire(at, 14 + r * 1.3, 0.7 + r / 40); for (let n = 0; n < 14; n += 1) shard(at, any().multiplyScalar(14), 0.8 + r * 0.05, 30); },
    launched: ({ at, ship }) => { flash(at, 26, 0.25, BLUE, ship.way); }, popped: ({ at }) => { bursts.burn({ at: at.clone(), r: 4, lives: 0.6 }); flash(at, 14, 0.15, HOT); spray(at, 8, 30, HOT, { size: 0.05 }); },
    warms: () => {}, giant: ({ at, way: along, ship }) => { flash(at, 90, 0.28, WHITE); light(at, 46, 0.5, AMBER); jolt(at, 2.4); for (const s of [1, -1]) jet(at, along.clone().cross(up).multiplyScalar(s * 26).addScaledVector(along, 8), 7, 0.5, HOT, { way: ship.way, bright: 1.1 }); jet(at, along.clone().multiplyScalar(60), 10, 0.45, [1, 0.8, 0.5], { way: ship.way, bright: 1.4 }); rings.run({ at: at.clone(), flat: along.clone(), r: 46, lives: 0.6, bright: 0.8 }); spray(at, 50, 50, HOT, { way: along.clone().multiplyScalar(120), size: 0.06, lives: 0.7, streak: 0.05 }); },
    struck: ({ at, way: along, ship }) => { fire(at, 85, 2.4); for (let n = 0; n < 26; n += 1) shard(at, along.clone().multiplyScalar(26).addScaledVector(any(), 10), 1.6, 34); burning(at, 20, 80, 2, along.clone().multiplyScalar(60), 1.5); scar(ship, at, 60); },
  };
  const put = (key, at, to, big, how) => { turn.setFromUnitVectors(AHEAD, way.copy(to).normalize()); m.compose(at, turn, size.setScalar(big)); hulls.put(key, m, how); };
  const DRAW = {
    mine: (one) => { turn.setFromAxisAngle(up, one.seed * 6 + seconds * 0.6); m.compose(one.at, turn, size.setScalar(SIZE.mine)); hulls.put("mine", m, { close: true, seed: one.seed }); const beat = one.hunts ? Math.sin(seconds * 26) > 0 : one.live && (seconds * 1.1 + one.seed) % 1 < 0.2; if (beat) sparks.show(spot.copy(one.at).addScaledVector(up, 4), one.hunts ? 17 : 12, one.side ? RED : BLUE); else sparks.show(spot.copy(one.at).addScaledVector(up, 4), 5, (one.side ? RED : BLUE).map((v) => v * 0.5)); if (one.hunts) trail(one, { lives: 0.5, thin: 0.6, wide: 1.6, tint: [0.7, 0.24, 0.08] }); },
    seed: (one) => { balls.add(one.at, 26, 1, 0, 1, up); sparks.show(one.at, 16, AMBER.map((v) => v * 0.6)); trail(one, { lives: 0.6, thin: 1, wide: 3, tint: [0.7, 0.42, 0.16] }); },
    hole: (one, dt) => {
      const born = Math.min(1, one.age * 2.6), dies = Math.min(1, (one.lasts - one.age) * 5), r = 150 * born * (0.75 + 0.25 * dies) * (1 + 0.02 * Math.sin(seconds * 17)); balls.add(one.at, r, 1, one.age, 1, spot.copy(up).addScaledVector(AHEAD, 0.35).normalize().clone()); light(one.at, 30 * born, 0.06, AMBER); if (dt <= 0) return;
      for (let n = 0; n < 9; n += 1) { const out = any(); out.addScaledVector(up, -out.dot(up)).normalize(); const far_ = 90 + (HEAVY_ARMS.well.pull - 90) * dice(), round = up.clone().cross(out); sparks.add({ kind: 1, at: one.at.clone().addScaledVector(out, far_), way: out.clone().multiplyScalar(-far_ * 1.1).addScaledVector(round, far_ * 0.9), lives: 0.8, size: 0.7, tint: dice() < 0.4 ? [0.55, 0.7, 1] : AMBER, streak: 0.1 }); }
    },
    drone: (one) => { if (one.age < 0) return; put("drone", one.at, one.way, SIZE.drone, { close: true, seed: one.seed, mark: one.side ? [0.42, 0.07, 0.03] : [0.09, 0.2, 0.46], burn: 0.8 }); sparks.show(spot.copy(one.at).addScaledVector(way, -5), 12, one.side ? HOT : BLUE); trail(one, { lives: 0.8, thin: 1.4, wide: 2.2, tint: one.side ? [0.7, 0.3, 0.1] : [0.16, 0.4, 0.75] }); },
    shell: (one, dt) => { put("torpedo", one.at, one.way, SIZE.shell, { close: true, burn: 1, hot: 0.6 }); sparks.show(one.at, 34, AMBER.map((v) => v * 0.7)); sparks.show(one.at, 12, WHITE); light(one.at, 16, 0.06, AMBER); trail(one, { lives: 1.5, thin: 3, wide: 9, tint: [1, 0.55, 0.2] }); if (dt > 0) spray(one.at, 2, 16, HOT, { size: 0.05, lives: 0.8 }); },
  };
  return {
    group, heard: (one) => HEARD[one.what]?.(one), clear: () => { trails.clear(); lightning.clear(); },
    draw: (dt, { things, beams: burns, ropes, junk, tore, ships, shots, up: up_, seconds: now }) => {
      seconds += dt; up = up_; lines.begin(); balls.begin(); for (const one of things) DRAW[one.kind](one, dt);
      // The beam that sweeps: as thick as a house is high, with fire wherever it goes in.
      for (const one of burns) { const tint = one.side ? [1, 0.3, 0.08] : [0.3, 0.72, 1], wide = (9 + 0.8 * Math.sin(seconds * 40)) * one.much; beams.add([one.from.x, one.from.y, one.from.z, wide], [one.to.x, one.to.y, one.to.z, one.much], [...tint, 0]); sparks.show(one.from, 46 * one.much, tint); light(one.from, 16, 0.05, tint); for (const at of one.hits) { sparks.show(at, 30 + 8 * dice(), [1, 0.75, 0.45]); light(at, 14, 0.06, HOT); if (dt > 0) { spray(at, 4, 60, HOT, { size: 0.05, lives: 0.8, streak: 0.05 }); if (dice() < 0.3) bursts.burn({ at: at.clone().addScaledVector(any(), 4), r: 4 + 5 * dice(), lives: 0.7 }); } } }
      // The swarm: each missile leaves a bright line behind it, that fades.
      for (const one of shots) if (one.arm === "swarm" && one.trace) { const rows = [...one.trace.map(({ at }) => at), one.at], many = rows.length, tint = one.side ? [1, 0.42, 0.14] : [1, 0.74, 0.36]; for (let n = 1; n < many; n += 1) lines.add(rows[n - 1], rows[n], 2.6, tint, 1.3, 2, 0.75 * (1 - (n - 1) / (many - 1 || 1)), 3, 1.5, 0.75 * (1 - n / (many - 1 || 1))); sparks.show(one.at, 9, tint); }
      // The tractor beam: threads of light that run from the ship round whatever it holds.
      for (const one of ropes) { const across = way.copy(one.to).sub(one.from).cross(up).normalize().clone(); for (let n = -2; n <= 2; n += 1) { const to = one.to.clone().addScaledVector(across, n * one.r * 0.42), from = one.from.clone().addScaledVector(across, n * 1.2); lines.add(from, to, 5, TEAL, 0.8 + 0.25 * Math.sin(seconds * 9 + n * 2), 1, 0.2, n * 7.7); } beams.add([one.from.x, one.from.y, one.from.z, 5], [one.to.x, one.to.y, one.to.z, 0.4], [...TEAL, 0]); sparks.show(one.to, one.r * 3, TEAL.map((v) => v * 0.28)); light(one.to, 8 + one.r * 0.2, 0.05, TEAL); }
      // Ships whose great cannon warms gather light at the bow.
      for (const one of ships) for (const arm of one.heavy || []) if (arm.warm > 0 && !one.gone) { const t = 1 - arm.warm / HEAVY_ARMS.giant.warms, at = one.at.clone().addScaledVector(one.front, one.k.half[2]); sparks.show(at, 10 + 46 * t * t, AMBER.map((v) => v * (0.3 + 0.7 * t))); light(at, 20 * t, 0.05, AMBER); if (dt > 0) for (let n = 0; n < 3; n += 1) { const out = any().multiplyScalar(30 + 20 * dice()); sparks.add({ kind: 1, at: at.clone().add(out), way: out.clone().multiplyScalar(-2.4).add(one.way), lives: 0.4, size: 0.4, tint: AMBER, streak: 0.1 }); } }
      for (const one of junk) {
        if (one.big) { if (one.old && !one.seen) { one.seen = true; breaksOff({ k: one.old.k, id: 0, side: 1 }, one, 0.85); } if (one.thrown) trail({ id: one.id, at: middleOf(one) }, { lives: 0.5, thin: 1, wide: 4, tint: TEAL.map((v) => v * 0.5) }); continue; }
        m.compose(one.at, one.turn, size.setScalar(one.r)); hulls.put(one.look, m, { close: true, hurt: 0.4 + 0.5 * one.hot, seed: (one.id * 0.37) % 1, hot: one.hot * 0.5 }); if (one.hot > 0.4 && dt > 0 && dice() < dt * 2) bursts.burn({ at: one.at.clone(), way: one.way.clone(), r: one.r * 0.35, lives: 0.7 }); if (one.thrown) trail(one, { lives: 0.5, thin: 1, wide: one.r * 0.3, tint: TEAL.map((v) => v * 0.5) });
      }
      for (const it of tore.splice(0)) { const one = ships.find(({ id }) => id === it.id); breaksOff(one, it.of); }
      // (Lightning crawls over whoever it has shut down.)
      if (dt > 0) for (const one of ships) if (one.k.big && !one.gone && one.jammed > now && dice() < dt * 7) lightning.strike(pointOn(one), pointOn(one), { wide: 1.6, lives: 0.25, forks: 1 });
      drawTrails(dt); lines.end(); balls.end(); lightning.draw(dt, camera);
    },
    dispose: () => { lines.dispose(); balls.dispose(); lightning.dispose(); },
  };
};
/** For battle/scene.js `view`: a battle seen as it always was, with the heavy weapons in it. */
export const HEAVY_VIEW = Object.freeze({ shapes: HEAVY_SHAPES, rooms: HEAVY_ROOMS, create: (lent) => { const looks = createHeavyLook(lent); return { ...looks, high: false, draw: (state, dt) => looks.draw(dt, heavyOf(state)) }; } });
/** What `draw` needs, out of a battle with a kit (fly/battle/above/kit.js). */
export const heavyOf = (state) => ({ things: state.kit.things, beams: state.kit.beams, ropes: state.kit.ropes, junk: state.kit.junk, tore: state.kit.tore, ships: state.ships, shots: state.shots, up: state.frame.up, seconds: state.seconds });
