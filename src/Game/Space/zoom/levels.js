/*! Open Historia — one zoom from the ground to the galaxy: the sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything lies on the galaxy map's own ground, in light years, and is looked at from a slant he sets himself (galaxy/view.js asks here too). One number says how far off he is, from
// the ground of a world to the whole galaxy. The stars stand as far apart as they really are; a star's own planets, and the size of each, are drawn far
// larger than life, or nothing would ever be seen of them. Pure.
import { regionAt, SUN, spotOf } from "../../../runtime/space/age/galaxyShape.js";
import { SQUARE, starsOfSquare } from "../../../runtime/space/age/farStars.js";
import { STARS } from "../../../runtime/space/age/stars.js";
import { NOVA_STAR } from "../../../runtime/space/age/novaWorld.js";

export { SQUARE as CELL, starsOfSquare };

// How far the map is leant back: 0 is straight down, as it opens, and STEEPEST is as far as it goes. SLANT, S and C are always what they are now, for whoever
// draws something to ask each time: what kept its own would slide off the rest.
export const STEEPEST = (44 * Math.PI) / 180, HALF_LENS = Math.tan((16 * Math.PI) / 180);
export let SLANT = 0, S = 0, C = 1;
export const leanTo = (angle) => { SLANT = Math.min(STEEPEST, Math.max(0, Number(angle) || 0)); S = Math.sin(SLANT); C = Math.cos(SLANT); return SLANT; };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ln = Math.log, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// How far round a star its last planet goes, how large a star is, and how far off all of it is seen.
export const REACH = 0.03, STAR = 0.0027, SYSTEM = 0.104, NEARBY = 34;
// How far out from the Sun something so many AU from it is drawn: the planets one after another, evenly, so that none is on top of the next, and what is
// between two of them as far along as it really is.
const PATHS = [0.387, 0.723, 1, 1.524, 2.77, 5.2, 9.54, 19.2, 30.1, 39.5];
export const outOf = (au) => { const n = PATHS.findIndex((one) => au < one), rank = n < 0 ? 9 + Math.min(1, Math.log(au / 39.5)) : n === 0 ? au / 0.387 - 1 : n - 1 + Math.log(au / PATHS[n - 1]) / Math.log(PATHS[n] / PATHS[n - 1]); return REACH * (0.17 + 0.83 * (rank / 9)); };
// How far off a world of size `r` is seen whole, where its ground takes over from its globe, and as near as he comes.
export const wholeWorld = (r) => r * 7.4, landing = (r) => r * 1.22, lowest = (r) => r * 0.27;
// As near as he comes to a world others live on, whose ground isn't shown from here: its globe is still sharp, and fills the picture.
export const nearHome = (r) => r * 3;

// The forty real ones: each as far from the Sun as it is, and in the direction it is, laid flat.
export const THE_SUN = Object.freeze({ key: "sun", name: "The Sun", look: "yellow", kind: "our own star", bright: 1, heavy: 1, x: SUN.x, y: SUN.y, sun: true });
const laid = (one) => { const at = spotOf(one.ra, one.dec, one.ly), dx = at.x - SUN.x, dy = at.y - SUN.y, flat = Math.hypot(dx, dy) || 1; return { ...one, x: SUN.x + (dx / flat) * one.ly, y: SUN.y + (dy / flat) * one.ly }; };
// (What goes round some of them, as their `kind` says.)
const PAIRS = Object.freeze({ "alpha-centauri": "orange", sirius: "dead", "luyten-726-8": "red", "61-cygni": "orange", procyon: "dead", "groombridge-34": "red", "kruger-60": "red", "40-eridani": "dead", "70-ophiuchi": "orange", "eta-cassiopeiae": "orange", "55-cancri": "red" });
export const NEAR_STARS = STARS.map((one) => ({ ...laid(one), ...(PAIRS[one.key] ? { pair: PAIRS[one.key] } : {}) })), NOVA_SUN = laid(NOVA_STAR);

// Where a point of the ground is seen: { x, y } in the picture, from a view { x, y, far }, for a window of w by h; `deep` how far in front of him it is.
export const seenAt = (view, w, h, x, y) => { const rx = (x - view.x) / view.far, ry = (y - view.y) / view.far, deep = 1 + ry * S, k = h / 2 / HALF_LENS / Math.max(0.02, deep); return { x: w / 2 + rx * k, y: h / 2 - ry * C * k, deep, k }; };
export const spotUnder = (view, w, h, px, py) => { const k = h / 2 / HALF_LENS, u = (px - w / 2) / k, v = -(py - h / 2) / k, ry = v / Math.max(0.12, C - v * S); return { x: view.x + u * (1 + ry * S) * view.far, y: view.y + ry * view.far }; };

// --- High above, where the middle of the picture is a spot of the galaxy and not a star ----------------------------------------------------------------
// The nearest he can look at to a spot: itself, or, past the edge, the last of the galaxy on the way out to it. (There is nothing beyond: no star to go to, and
// nothing to find the way back by.)
const LAST = 60;
export const inGalaxy = (x, y) => {
  if (regionAt(x, y)) return { x, y };
  let from = 0, to = 1; for (let n = 0; n < 24; n += 1) { const half = (from + to) / 2; if (regionAt(x * half, y * half)) from = half; else to = half; }
  const k = Math.max(0, from - LAST / Math.hypot(x, y)); return { x: x * k, y: y * k };
};
// Where the middle goes as he scrolls out from `was` to `next` (logarithms of how far off he is): it stays where it is, and comes to the middle of the whole
// galaxy as all of it comes into the picture.
export const outwards = (at, was, next, whole) => { const part = (l) => smooth(ln(26000), whole, l), left = 1 - part(was), k = left < 1e-6 ? 1 : clamp((part(next) - part(was)) / left, 0, 1); return { x: mix(at.x, 0, k), y: mix(at.y, -2500, k) }; };
