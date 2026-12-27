/*! Open Historia — where the near stars stand on his map of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Sun in the middle and the plane of the Earth's equator laid flat round it, looked down on from a little above its edge; each star on a stem that
// goes down, or up, to that plane, as docs/integration/space-age/galaxy-and-near-stars.webp has them. Everything out to twenty light years is to
// scale; what is further is drawn nearer than it is, in its true direction, or seven stars would make all the others one small heap. Pure sums.
import { NOVA_STAR } from "../../../runtime/space/age/novaWorld.js";
import { isFar, starNamed, STARS, starSpot } from "../../../runtime/space/age/stars.js";

// How far a star is, in words.
export const farSaid = (key) => { const { ly } = starNamed(key); return ly >= 1e6 ? `${ly / 1e6} million light years` : `${ly < 100 ? ly.toFixed(1) : (Math.round(ly / 10) * 10).toLocaleString("en-GB")} light years`; };
export const TRUE = 20, RINGS = Object.freeze([5, 10, 15, 20]);
const SHORT = 0.4;
// { x to the right, y toward him, z up }, in light years as they are drawn. (The minus is so that it isn't the sky in a mirror: seen from the north,
// the hours of the sky go round against the clock, as the planets do on the Space screen.)
const drawn = new Map([["sun", { x: 0, y: 0, z: 0 }], ...STARS.map(({ key, ly }) => { const { x, y, z } = starSpot(key), k = ly <= TRUE ? 1 : (TRUE + (ly - TRUE) * SHORT) / ly; return [key, { x: -x * k, y: y * k, z: z * k }]; })]);
// (The one that is on no list is a good way past them all: it stands at the edge, the way it really is, and only on the map of whoever knows of it.)
drawn.set(NOVA_STAR.key, (() => { const { x, y, z } = starSpot(NOVA_STAR.key), k = 36 / NOVA_STAR.ly; return { x: -x * k, y: y * k, z: z * k }; })());
// The stars on it: all of these, or, of a star in one of the galaxy's regions, that one alone, with its worlds.
const NEAR = Object.freeze(["sun", ...STARS.map(({ key }) => key)]), KNOWN = Object.freeze([...NEAR, NOVA_STAR.key]);
export const starsShown = (his = {}, star = "") => (isFar(star) ? [star] : his[NOVA_STAR.key] ? KNOWN : NEAR);
export const spotOf = (key) => drawn.get(key || "sun") || drawn.get("sun");

// Where a point is on the screen. `cam`: { x, y, z } what is in the middle, `turn` and `tilt` in radians, `scale` pixels to a light year; `mid`: the middle, in pixels.
export const onScreen = (point, cam, mid) => {
  const dx = point.x - cam.x, dy = point.y - cam.y, dz = point.z - cam.z, c = Math.cos(cam.turn), s = Math.sin(cam.turn), across = dx * c - dy * s, toward = dx * s + dy * c;
  return { x: mid.x + across * cam.scale, y: mid.y + (toward * Math.sin(cam.tilt) - dz * Math.cos(cam.tilt)) * cam.scale, near: toward * Math.cos(cam.tilt) + dz * Math.sin(cam.tilt) };
};
// How many pixels to a light year for all of them to be in sight in a room this big, from this side.
export const wholeScale = (wide, high, cam, keys = NEAR) => { const all = keys.map((key) => spotOf(key)).map((one) => onScreen(one, { x: 0, y: 0, z: 0, turn: cam.turn, tilt: cam.tilt, scale: 1 }, { x: 0, y: 0 })), most = (which) => Math.max(...all.map((one) => Math.abs(one[which]))); return Math.min(wide / 2 / most("x"), high / 2 / most("y")); };

// Two that would be drawn on top of each other are drawn side by side: the second makes way (Proxima and Alpha Centauri are a fifth of a light year apart).
export const apart = (points, least) => {
  const out = points.map((one) => ({ ...one }));
  for (let turn = 0; turn < 3; turn += 1) for (let b = 1; b < out.length; b += 1) for (let a = 0; a < b; a += 1) {
    const dx = out[b].x - out[a].x, dy = out[b].y - out[a].y, far = Math.hypot(dx, dy); if (far >= least) continue;
    const way = far < 0.01 ? [1, 0] : [dx / far, dy / far]; out[b].x = out[a].x + way[0] * least; out[b].y = out[a].y + way[1] * least;
  }
  return out;
};

// Where each name goes, the ones that matter most first: beside its star where nothing else is, or nowhere (null): then it is there as he points at it.
//   labels [{ x, y, r, wide, high, must }], in the order they choose; one that `must` be there takes the spot where it covers the least
//   taken  boxes nothing may cover, [left, top, right, bottom]        edge   the room they have, the same way
// Gives [{ left, top, side } | null], in the same order. `side`: -1 where the words end at the star, 0 where they stand under or over it.
const shared = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
export const namesPlaced = (labels, taken = [], edge = null) => {
  const stars = labels.map(({ x, y, r }) => [x - r, y - r, x + r, y + r]), put = [...taken];
  return labels.map(({ x, y, r, wide, high, must = false }, n) => {
    const gap = r + 5, low = y + gap * 0.5, tall = y - gap * 0.5 - high, right = x + gap * 0.8, left = x - gap * 0.8 - wide;
    const rows = [[x + gap, y - high / 2, 1], [x - gap - wide, y - high / 2, -1], [x - wide / 2, y + gap, 0], [x - wide / 2, y - gap - high, 0], [right, low, 1], [left, low, -1], [right, tall, 1], [left, tall, -1], ...(must ? [[x, y + gap, 1], [x - wide, y + gap, -1], [x, y - gap - high, 1], [x - wide, y - gap - high, -1]] : [])];
    let best = null, least = Infinity;
    for (const row of rows) {
      const box = [row[0] - 3, row[1], row[0] + wide + 3, row[1] + high], out = edge ? box[2] - box[0] > 0 && (box[2] - box[0]) * high - shared(box, edge) : 0; let covers = out > 0.5 ? out * 3 : 0;
      for (const one of put) covers += shared(box, one); for (const [at, one] of stars.entries()) if (at !== n) covers += shared(box, one);
      if (covers < least - 0.5) { least = covers; best = row; } if (!least) break;
    }
    if (least > 0 && !must) return null;
    put.push([best[0], best[1], best[0] + wide, best[1] + high]);
    return { left: best[0], top: best[1], side: best[2] };
  });
};

// --- Close to one star: its worlds on their rings, each on the day's own place on it ------------------------------------------------------------------
const chance = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
// [{ key, ring, x, y, r }] in pixels from the star, for a room of `reach` pixels each way. (How far apart is not to scale: the furthest are a thousand times
// as far out as the nearest.) `day`: days since any day at all, the same for all of them.
export const worldsAt = (worlds, day, reach, tilt) => worlds.map(({ key, n, year, heavy }) => {
  const ring = reach * (0.3 + 0.7 * (worlds.length < 2 ? 0.5 : (n - 1) / (worlds.length - 1))), a = (((day / year) % 1) + chance(n * 7 + worlds.length + heavy)) * 2 * Math.PI;
  return { key, ring, x: Math.cos(a) * ring, y: Math.sin(a) * ring * Math.sin(tilt), near: Math.sin(a), r: Math.max(9, Math.min(30, 15 * Math.cbrt(Math.min(heavy, 12)))) };
});
