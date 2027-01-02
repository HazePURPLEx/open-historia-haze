/*! Open Historia — the finds of an empty planet in a picture of made/scene.js: drawn, solid, heard © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { fitted } from "../look.js";
import { createOuting } from "./outing.js";
import { HALL, SHAPES } from "./shapes.js";
import { createFindSounds } from "./sound.js";
import { createStorm, WALL_FAR } from "./storm.js";
import { createThings } from "./things.js";

const AMBER = [1.5, 0.78, 0.26], BRIGHT = [2.6, 1.75, 0.8], /* (How hard the wind pushes him, metres a second.) */ PUSH = 0.9, /* (How near something has to stand, up the wind, to keep it off him.) */ LEE = 7;
/** What the engine needs before it begins: where nothing grows. */
export const withFinds = (say, bare) => ({ ...say, bare });
/** What is his there besides himself, in a picture of scene.js: his rover (`ride`, drive/ride.js's), or nothing. The game has its own (inGame.js).
 *  `aboard()`: he sits in something of his; `breaks()`: [{ x, z, r }]: what of it holds the wind off whoever stands so near behind it; `home()`: he comes to beside it; `dust(x, z, many, wide)`: dust flies up. */
const byRover = (made, me, solid, ride) => ({
  aboard: () => Boolean(ride?.driving), breaks: () => (ride && !ride.driving ? [{ x: ride.car.x, z: ride.car.z, r: 4 }] : []), dust: (...at) => ride?.trail.burst(...at),
  // (Beside his rover, where there is room.)
  home() { if (!ride) { Object.assign(me(), { x: made.say.start.x, z: made.say.start.z }); return; } if (ride.driving) ride.use(); for (const [a, b] of [[-2.4, 0], [2.4, 0], [0, -3.6], [0, 3.6]]) { const [x, , z] = ride.spotOf(a, 0, b), to = solid.clear(x, z, 0.35, made.land.height(x, z)); if (to.tight || Math.hypot(to.x - x, to.z - z) > 0.3) continue; Object.assign(me(), { x, z, turn: Math.atan2(ride.car.x - x, -(ride.car.z - z)) }); return; } },
});
/** `made`: scene.js's, ready, made with shapes.js SHAPES, or what inGame.js has in its place: { scene, all, land: { height, paint }, ground, solid, shadows, fit, air }; `matter`: matter.js loadMatter's; `places`: layOut.js's; `walker`: { me }; `ride`: drive/ride.js's or null, or `his` as byRover gives it; `hue`: the dust's colour; `wind`: degrees; `rules`, `had`: outing.js's; `calm`: no lightning. */
export const createFinds = ({ made: into, matter, places, walker, ride = null, his: own = null, hue, wind, rules, had = null, calm = false, sounds = createFindSounds() }) => {
  const made = into.fit ? into : Object.assign(Object.create(into), { fit: (look) => fitted(look, into.all) }), outing = createOuting(places, { ...(rules ? { rules } : {}), had }), { it } = outing, { storm: STORM } = outing.rules, storm = createStorm({ made, hue, wind, ...(made.air ? { air: made.air } : {}) }), solid = made.solid(), his = own || byRover(made, () => walker.me, solid, ride), way = (wind * Math.PI) / 180, wx = Math.sin(way), wz = -Math.cos(way), ground = [0, 0, 0]; made.land.paint(places.hall.x, places.hall.z, places.hall.y, 1, ground); const ones = [1, 1, 1], sand = ground.map((v, n) => v * [0.94, 0.8, 0.72][n]);
  const row = ({ x, z, y, turn = 0 }, size = 1, up = 0, tint = ones) => [x, y + up, z, turn, size, size, ...tint, 0.5], things = createThings({ made, shapes: SHAPES, matter, dust: [...sand] });
  // What is solid, as it stands now: made anew when something has changed.
  let solids = [], said = ""; const stands = (now) => { const key = now.map(([name, list]) => `${name}${list.length}`).join(); if (key === said) return; said = key; for (const [id, rows] of solids) solid.drop(id, rows); solids = now.map(([name, list]) => [`find/${name}`, [[name, Float32Array.from(list)]]]); for (const [id, rows] of solids) solid.add(id, rows); };
  const { hall, pillars, star } = places; let stars = [], left = {};
  // (What the ship left lies there from the first and never changes.)
  const on = (x, z, turn = 0, size = 1, up = 0) => ({ x, z, y: made.land.height(x, z) + up, turn, size }), { wreck, crates, mast, recorder } = places; const lies = () => {
    stars = [[0, 0, 0], [2.6, 1.3, 2], [-1.6, 2.9, 4]].map(([a, b, turn], n) => { const c = Math.cos(star.turn), s = Math.sin(star.turn), x = star.x + (n ? a * c - b * s : 0), z = star.z + (n ? a * s + b * c : 0); return { x, z, y: made.land.height(x, z), turn: n ? star.turn + turn : star.turn }; });
    left = { findWreck: [{ ...on(wreck.x, wreck.z, wreck.turn), y: Math.min(...[0, 4, 9, 10.5].map((d) => made.land.height(wreck.x + Math.sin(wreck.turn) * d, wreck.z - Math.cos(wreck.turn) * d) + d * 0.02)) - 0.45 }], findMast: [on(mast.x, mast.z, 0.35)], findBox0: [on(crates[0].x, crates[0].z, crates[0].turn, 1, -0.06), on(crates[2].x, crates[2].z, crates[2].turn, 1, -0.08)], findBox1: [on(crates[1].x, crates[1].z, crates[1].turn, 0.8, -0.05)], findSheet0: [on(recorder.x + 2.2, recorder.z + 1.4, 0.7, 1.3, -0.05)], findSheet1: [on(wreck.x + 17, wreck.z - 9, 2.3, 1.7, -0.06)], findBell: [on(wreck.x - 19, wreck.z + 12, 1.2, 1, -0.7)] };
  }; lies();
  const sky = Array.from({ length: 70 }, (_, n) => { const u = (n + 0.5) / 70, a = n * 2.39996, y = 1 - 2 * u, r = Math.sqrt(1 - y * y), d = 2.6 + 2.4 * ((n * 0.618) % 1); return [Math.cos(a) * r * d * 1.35, y * d * 0.62, Math.sin(a) * r * d * 1.35, 0.05 + 0.07 * ((n * 0.37) % 1)]; }); let shown_ = 0;
  let seconds = 0, gone = 99, blows = 0, off = null, shakes = 0, drop = 0;
  const show = () => {
    const rise = it.risen * it.risen * (3 - 2 * it.risen), up = (rise - 1) * (HALL.high - 0.7) + 0.1, awake = outing.awake(), beat = 0.75 + 0.25 * Math.sin(seconds * 2.1), moved = (one, size, more) => ({ ...one, y: one.y + more, size });
    const now = { ...left, findPillar: pillars.map((one, n) => ({ ...one, lit: it.lit[n] || it.open ? 1.6 : awake ? 0.75 * beat : 0 })), findHall: it.open ? [moved(hall, 1, up)] : [], findClock: !outing.has("clock") && it.open ? [moved(hall, 1, up + HALL.floor + 1.06)] : [], findRecorder: outing.has("recorder") ? [] : [{ ...recorder, lit: Math.sin(seconds * 4) > 0.2 ? 1.4 : 0.08 }], findStar0: [moved(stars[0], 1.15, -0.15), moved(stars[1], 0.5, -0.08)], findStar1: [moved(stars[2], 0.62, -0.1)], findBones: it.blown > 0 ? [moved(places.bones, 1, -0.45)] : [] };
    things.put("findSkirt", it.risen > 0 ? [moved(hall, 1, (rise - 1) * 2.4)] : []); for (const [name, list] of Object.entries(now)) things.put(name, list); return Object.fromEntries(Object.entries(now).map(([name, list]) => [name, list.flatMap((one) => row(one, one.size ?? 1))]));
  };
  const lights = () => {
    const { me } = walker, list = [], beat = 0.75 + 0.25 * Math.sin(seconds * 2.1); pillars.forEach((one, n) => { const lit = it.lit[n] || it.open; if (!lit && !outing.awake()) return; const off_ = Math.min(140, Math.hypot(one.x - me.x, one.z - me.z)), k = lit ? 1 : 0.62 * beat * (1 + off_ / 28), hue_ = lit ? BRIGHT : AMBER; list.push([one.x, one.y + 5, one.z, lit ? 6.5 : 5 + off_ * 0.05, ...hue_.map((v) => v * 0.34 * k), 0, lit ? 62 : 120]); if (lit) list.push([one.x, one.y + 48.6, one.z, 1.5, ...hue_.map((v) => v * 0.5), 40, 90]); });
    if (!outing.has("recorder")) { const { x, y, z } = places.recorder; list.push([x, y + 0.56, z, 0.30, ...[1.6, 0.3, 0.15].map((v) => v * (Math.sin(seconds * 4) > 0.2 ? 0.8 : 0.1)), 0, 30]); }
    shown_ += ((outing.has("clock") ? 1 : 0) - shown_) * 0.02; if (it.risen > 0.4) list.push([hall.x, hall.y + HALL.floor + 1.5, hall.z, 1.6, 0.13 * it.risen, 0.08 * it.risen, 0.03 * it.risen, 0, 60]);
    if (shown_ > 0.01) { const a = seconds * 0.09, c = Math.cos(a), s = Math.sin(a); sky.forEach(([x, y, z, wide], n) => { const k = shown_ * (n === 23 ? 1 : 0.75), marked = n === 23; list.push([hall.x + (c * x - s * z) * shown_, hall.y + 5.4 + y * shown_, hall.z + (s * x + c * z) * shown_, marked ? 0.7 : wide * 1.5, ...(marked ? [0.95, 0.2, 0.04] : [0.42, 0.5, 0.66]).map((v) => v * k), 0, 60]); }); }
    storm.lights(list);
  };
  /** Whether something large stands close by on the side the wind comes from, or a rise of the ground does, or he is in the hall. */
  const lee = (x, z, y) => {
    if (his.safe?.()) return true; if (it.risen >= 1 && Math.hypot(x - hall.x, z - hall.z) < HALL.wide - 0.6) return true; if (his.breaks().some((one) => { const dx = one.x - x, dz = one.z - z; return Math.hypot(dx, dz) < one.r && dx * wx + dz * wz < 0.6; })) return true;
    if (pillars.some((one) => Math.hypot(one.x - x, one.z - z) < 4)) return true; /* (They hold the wind off all round.) */
    for (let d = 0.9; d <= LEE; d += 0.7) { const px = x - wx * d, pz = z - wz * d; if (made.land.height(px, pz) > y + 0.5 + d * 0.32) return true; const to = solid.clear(px, pz, 0.35, y + 0.9); if (to.tight || Math.hypot(to.x - px, to.z - pz) > 0.03) return true; } return false;
  };
  let sheltered = true, asks = 0; const him = () => ({ x: walker.me.x, z: walker.me.z, sheltered, driving: his.aboard() });
  const home = () => { const { me } = walker; his.home(); Object.assign(me, { y: made.ground(me.x, me.z, me.y), vx: 0, vz: 0, vy: 0, air: false, up: 0 }); };
  const told = (list) => { for (const what of list) { if (what === "lit") sounds.say("lit", it.lit.filter(Boolean).length - 1); else if (what === "dark" || what === "swept") sounds.say("dark"); else if (what === "clock") sounds.say("clock"); else if (["recorder", "star", "bones"].includes(what)) sounds.say("found"); if (what === "swept") { home(); gone = 0; } if (what === "fades") gone = 0; if (what === "risen") shakes = 0; } return list; };
  stands(Object.entries(show()).filter(([name, list]) => list.length && !["findHall", "findClock"].includes(name)));
  return {
    /** Everything is counted from another place now: `places` has been changed already. */ moved() { said = ""; for (const [id, rows] of solids) solid.drop(id, rows); solids = []; lies(); asks = 0; show(); },
    /** All its shapes, one a step. */ work: () => things.work(), group: things.group,
    outing, it, storm, sounds, places, get sheltered() { return sheltered; }, /** How hard the picture shakes now, 0 to 1. */ get shakes() { return shakes; },
    /** Everything of it drawn once with `render`, before it is needed. */ warm(render) { for (const mesh of storm.meshes) mesh.visible = true; const { risen, open, blown } = it; Object.assign(it, { risen: 1, open: true, blown: 1 }); show(); lights(); render(); Object.assign(it, { risen, open, blown }); show(); storm.step(0, 0, null); lights(); },
    /** He is too far away, or in the air: nothing goes on there, and no storm is seen. */ rests(dt) { blows = Math.max(0, blows - dt / 3); storm.step(dt, blows, null, calm); show(); lights(); sounds.hush(); },
    /** One moment: gives what happened, by name (outing.js). */
    step(dt) {
      const { me } = walker, rides = his.aboard(); seconds += dt; asks -= dt; if (asks <= 0) { asks = 0.15; sheltered = lee(me.x, me.z, me.y); } const list = told(outing.step(dt, him()));
      off = it.storm === "comes" ? WALL_FAR * (it.left / STORM.comes) : it.storm === "blows" ? 0 : null; if (off === null && (gone += dt) < 30) off = -gone * 90; if (off !== null && Math.abs(off) < 2) off = null;
      blows += Math.max(-dt / 3, Math.min(dt / 3, it.strength - blows)); if (storm.step(dt, blows, off, calm)) sounds.say("thunder");
      if (outing.rules.push && it.strength > 0.5 && !sheltered && !rides && !me.air) { const gust = PUSH * it.strength * (0.7 + 0.5 * Math.sin(seconds * 1.3) * Math.sin(seconds * 0.47)), to = solid.clear(me.x + wx * gust * dt, me.z + wz * gust * dt, 0.35, me.y); if (!to.tight && Math.hypot(to.x - me.x, to.z - me.z) < 0.2) { const y = made.ground(to.x, to.z, me.y); if (Math.abs(y - me.y) < 0.3) { me.x = to.x; me.z = to.z; } } }
      const d = Math.hypot(me.x - hall.x, me.z - hall.z), rising = it.open && it.risen < 1; shakes = rising ? 1 / (1 + d * 0.025) : Math.max(0, shakes - dt); if (rising && (drop -= dt) <= 0) { drop = 0.09; for (let k = 0; k < 3; k += 1) { const a = Math.random() * 6.283; his.dust(hall.x + Math.cos(a) * 13, hall.z + Math.sin(a) * 13, 7, 4.5); } made.shadows(); }
      // (Whoever stands where it comes up is moved off it, outwards.)
      if (rising && d < 15 && !rides) { const k = (dt * 5) / Math.max(0.5, d), dx = me.x - hall.x || 0.1, dz = me.z - hall.z; me.x += dx * k; me.z += dz * k; me.y = made.ground(me.x, me.z); }
      const rows = show(); lights(); stands(Object.entries(rows).filter(([name, all]) => all.length && name !== "findClock" && (name !== "findHall" || it.risen >= 1)));
      let close = 0, side = 0; if (outing.awake()) for (const [n, one] of pillars.entries()) { if (it.lit[n]) continue; const dx = one.x - me.x, dz = one.z - me.z, far = Math.hypot(dx, dz), k = Math.exp(-far / 38); if (k > close) { close = k; side = (dx * Math.cos(me.turn) + dz * Math.sin(me.turn)) / (far || 1); } }
      sounds.step(seconds, { storm: it.strength, sheltered, wall: it.storm === "comes" ? (1 - it.left / STORM.comes) ** 2 : 0, stones: close, side, moves: rising ? shakes : 0 }); return list;
    },
    offers: () => outing.offers(him()), use: () => told(outing.use(him())), dispose() { things.dispose(); storm.dispose(); sounds.dispose(); },
  };
};
