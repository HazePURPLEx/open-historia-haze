/*! Open Historia — a drowned land: steps of still water with hummocks between © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Water lies level, and land doesn't. So the slopes of a swamp are cut into wide steps, each with its own pools, and a bank of roots and mud holds the water of the one above. Pure.
const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
// (An island's top is nearly flat, so a ship finds room on it.)
const TOP = 1.1, BANK = 0.09, LIP = 0.4, it = { high: 0, water: 0 };
/** How far apart the humps are that make it up, and how high, in metres. */
export const HUMPS = Object.freeze([[96, 3.2], [33, 3.2], [11.5, 1.5], [4.1, 0.5]]);
/** How much of a drowned land there can be where the land is as steep as here, 1 to 0: water doesn't lie on a mountain's side. `at(x, z)` gives how high the land is, `h` how high it is at x, z itself. */
const APART = 14;
export const lies = (at, x, z, h) => 1 - smooth(0.14, 0.3, Math.hypot(at(x + APART, z) - h, at(x, z + APART) - h) / APART);
/** Where there is only so much of it (`flat`, under 1), the water sinks into the ground instead of ending in the air. */
export const sinks = (flat, step) => Math.max(0, 0.95 - flat) * step * 1.5;
/** Seen from far off its pools are smaller than the ground's points lie apart, so there the drowned land goes over into the land it is cut out of: how much, by how far the points lie apart, in metres. */
export const evens = (fine) => smooth(40, 110, fine);
/** What it looks like from up there: how high it lies over its water in patches of some kilometres, wet ones under 0. [how far apart, how much] */
export const PATCHES = Object.freeze([[7300, 1.5], [2900, 1.1], [1150, 0.8], [470, 0.4]]);
/** `h`: how high the land would lie; `hump`: the sum of HUMPS there, about 0; `bog`: worldThemes.js. Gives { high, water }, the same object each time. */
export const bogged = (h, hump, { step, dry, deep }) => {
  const level = Math.round(h / step) * step, t = (h - level) / step, up = dry + hump, floor = up > 0 ? TOP * (1 - Math.exp(-up * 0.8 / TOP)) : -deep * (1 - Math.exp(up * 1.6 / deep)); let high = floor;
  if (t > 0.5 - BANK) high += (step + LIP - floor) * smooth(0.5 - BANK, 0.5, t); else if (t < BANK / 2 - 0.5) high += (LIP - floor) * smooth(BANK / 2 - 0.5, -0.5, t);
  it.high = level + high; it.water = level; return it;
};
