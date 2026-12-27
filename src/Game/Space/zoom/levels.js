/*! Open Historia — one zoom from the ground to the galaxy: the sums © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything lies on the galaxy map's own ground, in light years, and is looked at from its slant (galaxy/view.js). One number says how far off he is, from
// the ground of a world to the whole galaxy. The stars stand as far apart as they really are; a star's own planets, and the size of each, are drawn far
// larger than life, or nothing would ever be seen of them. Pure.
import { SUN, sameDice, spotOf } from "../../../runtime/space/age/galaxyShape.js";
import { STARS } from "../../../runtime/space/age/stars.js";

export const SLANT = (44 * Math.PI) / 180, HALF_LENS = Math.tan((16 * Math.PI) / 180), S = Math.sin(SLANT), C = Math.cos(SLANT);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ln = Math.log, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
// How far round a star its last planet goes, how large a star is, and how far off all of it is seen.
export const REACH = 0.03, STAR = 0.0017, SYSTEM = 0.104, NEARBY = 34;
// How far off a world of size `r` is seen whole, where its ground takes over from its globe, and as near as he comes.
export const wholeWorld = (r) => r * 7.4, landing = (r) => r * 1.22, lowest = (r) => r * 0.27;

const FRONT = ["Al", "Bel", "Cor", "Da", "El", "Hal", "Is", "Kel", "Lor", "Mar", "Nor", "Or", "Per", "Ral", "Sel", "Tal", "Ul", "Ver"], END = ["an", "es", "ix", "oth", "el", "und", "ara", "elis", "umar", "ador", "ikos", "even", "otis", "anos", "isa", "une"];
const LOOKS = [["red", "red dwarf", 0.01, 0.3], ["red", "red dwarf", 0.02, 0.35], ["red", "red dwarf", 0.008, 0.25], ["orange", "orange star", 0.35, 0.8], ["yellow", "star like the Sun", 1, 1], ["orange", "orange star", 0.25, 0.75], ["white", "white star", 12, 1.9], ["yellow", "star like the Sun", 0.8, 0.92]];
export const CELL = 13, EACH = 4;
// The stars of one square of the galaxy, 13 light years across: always the same ones, made as he comes near and never kept.
const squares = new Map();
export const starsOfSquare = (a, b) => {
  const id = `${a}_${b}`; if (squares.has(id)) return squares.get(id);
  const dice = sameDice(Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ 77), all = [];
  for (let n = 0; n < EACH; n += 1) {
    const x = (a + (n % 2 + 0.12 + dice() * 0.76) / 2) * CELL, y = (b + ((n >> 1) + 0.12 + dice() * 0.76) / 2) * CELL, [look, kind, bright, heavy] = LOOKS[Math.floor(dice() * LOOKS.length)], name = `${FRONT[Math.floor(dice() * FRONT.length)]}${END[Math.floor(dice() * END.length)]} ${10 + Math.floor(dice() * 989)}`, green = dice() < 0.16 && look !== "white";
    if (Math.hypot(x - SUN.x, y - SUN.y) > 24) all.push({ key: `s${id}_${n}`, name, look, kind, bright, heavy, real: [], x, y, made: true, ...(green ? { green: true } : {}) });
  }
  if (squares.size > 3000) squares.clear(); squares.set(id, all); return all;
};
// The forty real ones: each as far from the Sun as it is, and in the direction it is, laid flat.
export const THE_SUN = Object.freeze({ key: "sun", name: "The Sun", look: "yellow", kind: "our own star", bright: 1, heavy: 1, x: SUN.x, y: SUN.y, sun: true });
export const NEAR_STARS = STARS.map((one) => { const at = spotOf(one.ra, one.dec, one.ly), dx = at.x - SUN.x, dy = at.y - SUN.y, flat = Math.hypot(dx, dy) || 1; return { ...one, x: SUN.x + (dx / flat) * one.ly, y: SUN.y + (dy / flat) * one.ly }; });

// Where a point of the ground is seen: { x, y } in the picture, from a view { x, y, far }, for a window of w by h; `deep` how far in front of him it is.
export const seenAt = (view, w, h, x, y) => { const rx = (x - view.x) / view.far, ry = (y - view.y) / view.far, deep = 1 + ry * S, k = h / 2 / HALF_LENS / Math.max(0.02, deep); return { x: w / 2 + rx * k, y: h / 2 - ry * C * k, deep, k }; };
export const spotUnder = (view, w, h, px, py) => { const k = h / 2 / HALF_LENS, u = (px - w / 2) / k, v = -(py - h / 2) / k, ry = v / Math.max(0.12, C - v * S); return { x: view.x + u * (1 + ry * S) * view.far, y: view.y + ry * view.far }; };
