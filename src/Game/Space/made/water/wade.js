/*! Open Historia — made worlds: how water carries and slows whoever walks into it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, and every number of it. walk/walker.js goes by this where a place says `wades`; what is seen and heard of it is inWater.js. Metres and seconds. `depth`: how far the water stands above the ground there.
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** So deep he lies in the water when it carries him, from the soles of his feet to its surface: his eyes (1.68 up) stay a hand and a half above it. */
export const FLOAT = 1.42;
/** How fast he swims, in metres a second, and how many strokes he makes in a second: quietly on his front, with Shift arm over arm, and only keeping his place. */
export const SWIM = Object.freeze({ breast: Object.freeze({ speed: 1.1, strokes: 0.52 }), crawl: Object.freeze({ speed: 1.9, strokes: 0.72 }), tread: Object.freeze({ speed: 0, strokes: 0.5 }) });
/** Out of water he gets up a bank this steep (metres up for each along) until he is so far above it: nobody is caught in a pool he could walk down into. */
export const BANK = 2.6, CLIMBS = 1.1;
// [how deep, how much of his walk is left, how much of his run]
const SLOWS = [[0, 1, 1], [0.12, 0.95, 0.9], [0.35, 0.76, 0.66], [0.6, 0.6, 0.46], [1, 0.46, 0.31], [FLOAT, 0.4, 0.25]];
/** How much of his speed on land the water leaves him, 1 to 0.25. */
export const slowed = (depth, fast = false) => { const k = fast ? 2 : 1; if (depth <= 0) return 1; for (let n = 1; n < SLOWS.length; n += 1) if (depth <= SLOWS[n][0]) { const a = SLOWS[n - 1], b = SLOWS[n]; return mix(a[k], b[k], (depth - a[0]) / (b[0] - a[0])); } return SLOWS.at(-1)[k]; };
/** How hard he can still push himself off the ground in it. */
export const springs = (depth) => 1 - 0.55 * soft(0.1, 1.1, depth);
/** How quickly he takes up speed, as against land (1): the deeper, the more he glides. */
export const takesUp = (depth, swims) => (swims ? 0.2 : 1 - 0.6 * soft(0.1, 1.1, depth));
/** A stroke drives him on and then lets him glide: what his speed is times, at `stroke` (rounds so far). It is 1 over a whole round. */
export const drives = (way, stroke) => { const a = stroke * Math.PI * 2; return way === "breast" ? 1 + 0.32 * Math.sin(a - 0.9) : way === "crawl" ? 1 + 0.08 * Math.sin(a * 2) : 1; };
/** How he swims: by how fast he wants to go. */
export const wayOf = (moves, fast) => (!moves ? "tread" : fast ? "crawl" : "breast");
/** He falls through water: his speed upwards after `dt`. `under`: how much of him is in it, 0 to 1. */
export const sinks = (vy, dt, under, gravity) => (vy + gravity * dt * under * 0.9) * Math.exp(-dt * under * 5.5);
export { clamp, mix, soft };
