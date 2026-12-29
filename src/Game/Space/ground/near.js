/*! Open Historia — what lies beside a colony: ice, a crater, a canyon, a mountain, a shore, or open land © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every land of a world says what is near its middle (runtime/space/age/lands.js `near`), and this puts it there, behind the plots where he sees it, or
// before them for a shore. land.js asks for the height, both drawings for where the ice lies. The plots stay level whatever is beside them: land.js
// flattens their place last. Pure, and by the seed alone: no two canyons run the same way. x goes east, n north.
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { cloudy, coldOf, hash, mix, step } from "./land.js";

const of = (seed, n) => hash(seed, n, 71) - 0.5;
// How far back a thing begins, a line that winds.
const line = (x, seed, at, much) => at + much * (Math.sin(x * 0.42 + of(seed, 1) * 9) + 0.5 * Math.sin(x * 0.93 + of(seed, 2) * 9));
const rough = (x, n, seed, fine, turns = 5) => cloudy(x * fine + of(seed, 3) * 90, n * fine + of(seed, 4) * 90, 6, turns) - 0.5;

// The ice begins at a cliff that winds, and goes on to the end of the land.
const iceEdge = (x, n, seed) => n - line(x, seed, 5.9, 0.55) - rough(x, n, seed, 0.9, 4) * 1.5;
const SHAPES = {
  ice: (h, x, n, seed) => { const in_ = iceEdge(x, n, seed); return in_ < -0.5 ? h : mix(h, 1.15 + 0.5 * step(0, 9, in_) + rough(x, n, seed, 0.35) * 0.55, step(-0.12, 0.3, in_)); },
  // A crater so wide that only its near rim, its floor and its far wall are seen.
  crater: (h, x, n, seed) => {
    const wide = 5.4, d = Math.hypot(x - of(seed, 1) * 7, (n - 11.2) * 1.12) / wide + rough(x, n, seed, 0.5) * 0.3; if (d > 1.9) return h;
    const floor = -2.1 + rough(x, n, seed, 0.6) * 0.5 + 1.5 * Math.exp(-((d / 0.13) ** 2)), wall = mix(floor, 1.35 + rough(x, n, seed, 1.1) * 0.5, step(0.62, 0.98, d) ** 1.3);
    return d < 1 ? wall : mix(wall, h, step(1, 1.55, d));
  },
  // Two steps down on each side, and level at the bottom: a river runs there once there is water.
  canyon: (h, x, n, seed) => {
    const off = Math.abs(n - line(x, seed, 7.7, 0.95)) + rough(x, n, seed, 0.8) * 1.1, top = mix(h, 0.5 + rough(x, n, seed, 0.3) * 0.5, step(5.2, 3, off) * step(4.6, 6, n)); if (off > 2.4) return top;
    return Math.min(top, mix(mix(-3.3, -1.45, step(0.75, 1.05, off)), top, step(1.65, 1.95, off)));
  },
  mountain: (h, x, n, seed) => {
    const at = of(seed, 1) * 6, X = x - at, N = n - 12.4, d = Math.hypot(X, N * 1.05), turn = Math.atan2(N, X), rib = 1 - Math.abs(Math.sin(turn * 4.5 + of(seed, 2) * 6 + rough(x, n, seed, 0.35) * 5)), up = step(8.4, 0.4, d + rough(x, n, seed, 0.45) * 1.6);
    return h * (1 - up) + 6.6 * up ** 1.55 * (0.8 + 0.2 * rib) + rough(x, n, seed, 1.2) * 0.8 * up;
  },
  // The low ground in front comes close, and is lower: the sea is there with the first water there is.
  shore: (h, x, n, seed) => { const out = x * 0.86 - n * 0.52 + 1.1 * Math.sin(n * 0.5 + of(seed, 1) * 9) + rough(x, n, seed, 0.5) * 2.2; return mix(h, Math.min(h, -1.9 + 0.5 * rough(x, n, seed, 0.8)), step(4.3, 7.4, out)); },
  plain: (h, x, n) => mix(h, 0.22 + (h - 0.22) * 0.28, step(3.4, 5.6, n)),
};
// How he looks at it as he comes: lower than at open land, so that it is in the picture.
export const LOOKS = Object.freeze({ ice: { tilt: 32 }, crater: { tilt: 30 }, canyon: { tilt: 32 }, mountain: { tilt: 18 } });
export const NEARS = Object.freeze(Object.keys(SHAPES));
// `h`: how high it would be there with nothing beside it.
export const nearAt = (near, h, x, n, seed) => SHAPES[near]?.(h, x, n, seed) ?? h;
// Where the ice lies, 0 to 1. How much of it is left is the climate's (scene.js, flat.js): it is gone once the world is warm.
export const iceAt = (near, x, n, seed) => (near === "ice" ? step(-0.1, 0.12, iceEdge(x, n, seed)) : 0);
/** How cold its ground is to look at. (A world whose theme has little ice has none on its sea and its hills here either.) */
export const coldAt = (place, bars) => { const cold = coldOf(bars); return mix(Math.max(cold, 8), cold, themeOf(place, bars)?.ice ?? 1); };
export const iceLeft = (cold) => step(9, -3, cold);
