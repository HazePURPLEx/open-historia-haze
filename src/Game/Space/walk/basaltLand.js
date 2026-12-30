/*! Open Historia — the land round a city one walks out of on the world of black columns © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same columns, cliffs, falls and clear sea as where a ship lands: this is a little globe of its own with nothing on it but this coast (open/columns.js), and its ground is drawn by the very same open/scene.js. Some way off the paving the land walk/scene.js makes goes over into it. With the same things to ask it as springLand.js.
import { Group, Quaternion, Vector3 } from "three";
import { step } from "../ground/land.js";
import { createColumns, standsAt, topOf, walkedOver, WIDE } from "../open/columns.js";
import { ripple } from "../open/height.js";
import { createOpen } from "../open/scene.js";
import { makePiece, spotOn } from "../open/tiles.js";
import { createMirror } from "./brine.js";
import { createFalls } from "./falls.js";
import { lookOf } from "./groundLook.js";

/** Half across that world; where on it this land lies, and how high the world's map would have it over the sea. Any place would do, as long as it stays the same: here there is flat pavement as far as houses stand, with the sea on one side of it and cliffs on the other. From how far off the paving the coast begins, and where it is all there is; beyond FAR there is only sea. In metres. */
const RADIUS = 8311211, FROM = Object.freeze([33201, 5191]), OVER = 10, EDGE = 60, DOWN = 260, FAR = 4600, FACE = 4, DEEP = -60, MANY = 1500;
const STONE = Object.freeze([0.079, 0.093, 0.09]), SEA = Object.freeze([0.01, 0.04, 0.047]);
/** `land`: { at(x, z), beside(x, z) } in metres; `sea`: how high its sea stands; the rest: bogLand.js. */
export const createBasaltLand = ({ land, sea, all, soil, bars, theme, highOf }) => {
  const made = createColumns({ ripple }), it = { high: 0, water: sea, level: sea, wall: 0, rim: 0, free: 1, hue: [0, 0, 0], patch: [0, 0] }, own = { high: 0, wall: 0, rim: 0, free: 1 }, spot = [0, 0], place = [0, 0, 0];
  const free = (x, z) => step(EDGE, DOWN, land.beside(x, z)), town = (x, z) => { const high = land.at(x, z) - sea; return high + (Math.max(high, 0.3) - high) * step(0, EDGE, land.beside(x, z)); };
  const at = (X, Y, Z, fine) => {
    const x = X * RADIUS, z = Z * RADIUS, off = Y > 0 ? Math.hypot(x, z) : Infinity; it.wall = it.rim = it.patch[0] = it.patch[1] = 0; it.free = 1; if (off > FAR) { it.high = sea + DEEP; it.hue = SEA; return it; }
    const much = free(x, z), one = made.at(FROM[0] + x, RADIUS, FROM[1] + z, OVER - 700 * step(FAR * 0.6, FAR, off), much < 1 ? town(x, z) : 0, much, fine); it.high = sea + one.high + (DEEP - one.high) * step(FAR * 0.9, FAR, off); it.wall = it.patch[0] = one.wall; it.rim = it.patch[1] = one.rim; it.free = one.free; it.hue = one.high > 0 ? STONE : SEA; return it;
  };
  const top = (face, i, j, by = 1) => { standsAt(i, j, spot, by); spotOn(face, spot[0], spot[1], RADIUS, place); const one = at(place[0], place[1], place[2], WIDE * by); own.high = one.high - sea; own.wall = one.wall; own.rim = one.rim; own.free = one.free; return sea + (own.free > 0 ? topOf(i, j, own) : own.high); };
  const treads = walkedOver(top), heights = { radius: RADIUS, sea, clear: true, at, level: () => sea + OVER, columns: { of: top, wide: WIDE } }, stands = (x, z) => (free(x, z) > 0 ? treads(FACE, x, -z) : sea + town(x, z));
  // (One piece at a time, when it is asked for: there are few of them, since there is nothing beyond this coast.)
  let list = []; const crew = { ask(names) { list = names; }, take: () => (list.length ? makePiece(heights, list.shift()) : undefined), dispose() { list = []; } };
  const mirror = createMirror(), group = new Group(), open = createOpen({ crew, radius: RADIUS, all, look: lookOf(soil, bars, sea, highOf), theme, mirror }), falls = createFalls(all, heights), site = { turn: new Quaternion(), radius: RADIUS, up: new Vector3(0, 1, 0) }, eye = new Vector3();
  open.from(site, 0); falls.from({ site }); group.add(open.group, falls.group);
  const round = (x, z, y, most) => { const high = Math.max(stands(x, z), sea) + 1.8; return open.round(eye.set(x, Math.max(high, y), z), Math.max(1.8, y - high), most); };
  return {
    group, at: stands, water: () => sea, near(x, z, y = 0) { round(x, z, y, 1); falls.near(x, z); },
    /** All there is to see from a place, a piece at a time: before he comes there. */
    *lay(x, z) { for (let n = 0; n < MANY && round(x, z, 0, 1); n += 1) yield; while (falls.near(x, z, 12)) yield; },
    /** The picture in the sea, before his own; not while he stands among the houses, from where hardly any of it is seen. */
    before(renderer, scene, camera) { const { x, y, z } = camera.position; mirror.before(renderer, scene, camera, { level: sea, over: y - sea, hidden: [open.wet], instead: () => open.asMirrored(sea), much: Math.max(step(0, 40, land.beside(x, z)), step(8, 20, y)) }); },
    heights, free, sea, dispose() { for (const one of [open, falls, mirror]) one.dispose(); },
  };
};
