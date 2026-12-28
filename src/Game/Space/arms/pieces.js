/*! Open Historia — pieces that more than one weapon has: grips, triggers, sights, screws, joints © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres, as kit.js has them: f forwards, y up, x to the right; 0 where the web of the thumb lies on the grip.
import { builder, KIND, oblong, soft } from "./kit.js";

export const GLOW = (color) => ({ color, rough: 0.4, metal: 0, kind: KIND.glow, wear: 0 });
// The grip every long weapon has, and the trigger with its guard.
export const gripOf = (b, y = 0, stuff = "polymer") => {
  b.of(stuff).side(soft([[2, y + 6], [-8, y - 30], [-24, y - 92], [-29, y - 104], [-66, y - 96], [-52, y - 40], [-47, y - 8], [-52, y + 6]], 7), -14, 14, { b: 5 });
  b.of("grip").side(soft([[-8, y - 22], [-24, y - 88], [-58, y - 82], [-48, y - 36], [-44, y - 16]], 5), -15.4, 15.4, { b: 2.2 });
};
export const guardOf = (b, y = 0, stuff = "black") => b.of(stuff).side(soft([[70, y + 4], [68, y - 24], [58, y - 31], [6, y - 30], [-6, y - 18], [-4, y + 4]], 6), -6, 6, { b: 1.6, holes: [soft([[64, y], [62, y - 21], [55, y - 26.5], [9, y - 26], [2, y - 16], [3, y]], 5)] });
export const triggerOf = (y = 0) => { const b = builder(); b.of("dark").side(soft([[27, y + 4], [36, y + 4], [32, y - 10], [36, y - 21], [31, y - 23], [25, y - 10]], 2), -3.6, 3.6, { b: 1 }); return b; };
export const bore = (b, f, y, r) => b.of("bore").turn([[f - 30, 0.1], [f - 0.4, 0.1], [f - 0.4, r]], { y, many: 20 });
export const screws = (b, spots, w, r = 3) => { for (const [f, y] of spots) for (const s of [-1, 1]) { const ring = Array.from({ length: 12 }, (_, n) => [f + Math.cos(n * 0.5236) * r, y + Math.sin(n * 0.5236) * r]); b.of("dark").side(ring, Math.min(s * w, s * (w + 1)), Math.max(s * w, s * (w + 1)), { b: 0.35 }); b.of("bore").side(ring.map(([a, c]) => [f + (a - f) * 0.45, y + (c - y) * 0.45]), Math.min(s * w, s * (w + 1.15)), Math.max(s * w, s * (w + 1.15)), { b: 0 }); } };
// A sight with a dot in its glass, on a rail whose top is y.
export const dotSight = (b, glass, f, y, body = "dark") => {
  b.of(body).along(soft([[-15, y], [15, y], [15, y + 10], [-15, y + 10]], 2), f - 22, f + 26, { b: 1.4 }); const mid = y + 29; b.along(soft([[-20, y + 9], [20, y + 9], [21, mid + 15], [15, mid + 20], [-15, mid + 20], [-21, mid + 15]], 3), f + 6, f + 24, { b: 1.5, holes: [soft([[-16, mid - 15], [16, mid - 15], [16.5, mid + 12], [12, mid + 15.5], [-12, mid + 15.5], [-16.5, mid + 12]], 3)] });
  b.along(soft([[-13, y + 8], [13, y + 8], [13, y + 15], [-13, y + 15]], 2), f - 18, f + 8, { b: 1.5 }); b.turn([[f - 12, 0.1], [f - 12, 6], [f - 10, 6.6], [f + 4, 6.6], [f + 5, 0.1]], { x: 16, y: y + 9, many: 16 }); glass.push([f + 15, mid, 15.6, 14.6]); return mid;
};

const HEAD = Object.freeze({ color: "#54585d", rough: 0.38, metal: 0.85, kind: KIND.metal, wear: 0.4 });
const ringOf = (r, many = 32, x = 0, y = 0) => Array.from({ length: many }, (_, n) => [x + Math.cos((n / many) * 6.2832) * r, y + Math.sin((n / many) * 6.2832) * r]);
/** On both sides at once: `work(from, to)` with what lies from `w` to `w + out`, right and left. */
export const both = (w, out, work) => { work(w, w + out); work(-w - out, -w); };
/** A joint between two plates: a fine dark line through `spots` ([f, y]) on both flanks, whose surface is at x = w. */
export const joint = (b, spots, w, wide = 0.9) => { b.of("bore"); for (let n = 1; n < spots.length; n += 1) { const [a, c] = [spots[n - 1], spots[n]], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, u = [((c[0] - a[0]) / l) * wide * 0.5, ((c[1] - a[1]) / l) * wide * 0.5], ring = [[a[0] - u[0] - u[1], a[1] - u[1] + u[0]], [c[0] + u[0] - u[1], c[1] + u[1] + u[0]], [c[0] + u[0] + u[1], c[1] + u[1] - u[0]], [a[0] - u[0] + u[1], a[1] - u[1] - u[0]]]; both(w, 0.08, (x0, x1) => b.side(ring, x0, x1, { b: 0 })); } };
/** Joints across the top, from one flank to the other, at each f. */
export const across = (b, at, y, w, wide = 0.9) => { b.of("bore"); for (const f of at) b.block(-w, w, y, y + 0.08, f - wide / 2, f + wide / 2, 0); };
/** Screws with a six-sided hole, sunk into both flanks. */
export const bolts = (b, spots, w, r = 3.2) => { for (const [f, y] of spots) { both(w - 0.6, 0.75, (x0, x1) => b.of("bore").side(ringOf(r + 0.7, 20, f, y), x0, x1, { b: 0 })); both(w - 0.6, 1, (x0, x1) => b.of(HEAD).side(ringOf(r, 20, f, y), x0, x1, { b: 0.45 })); both(w - 0.6, 1.08, (x0, x1) => b.of("bore").side(ringOf(r * 0.52, 6, f, y), x0, x1, { b: 0 })); } };
/** A row of slots, each `one` ([f, y], ... round 0) at the spots given, cut into both flanks: dark, with a rim. */
export const slots = (b, one, spots, w, r = 1.6) => { for (const [f, y] of spots) both(w, 0.1, (x0, x1) => b.of("bore").side(soft(one.map(([a, c]) => [a + f, c + y]), r), x0, x1, { b: 0 })); };
/** A stripe of paint on both flanks. */
export const stripe = (b, ring, w, stuff = "amber") => both(w, 0.14, (x0, x1) => b.of(stuff).side(ring, x0, x1, { b: 0 }));
/** A round sight one looks through: a tube with a glass at each end, on two rings and a foot that sits on a rail whose top is `y`. From f0 (at the eye) to f1. Gives the height of its middle. */
export const tubeSight = (b, glass, f0, f1, y, { r = 17, stuff = "black", ring = "dark", high = 9 } = {}) => {
  const mid = y + high + r + 2, long = f1 - f0;
  b.of(stuff).turn([[f0 + 5, r - 3], [f0 + 5, r + 1.6], [f0 + 7, r + 2.6], [f0 + 20, r + 2.6], [f0 + 22, r], [f1 - 30, r], [f1 - 22, r + 4], [f1 - 2, r + 4], [f1, r + 2.8], [f1, r + 0.8]], { y: mid, many: 48 }).of("rubber").turn([[f0 + 8, r - 1.6], [f0, r - 1.6], [f0 - 1, r - 0.6], [f0 - 1, r + 1.2], [f0, r + 2.2], [f0 + 6, r + 2.2]], { y: mid, many: 48 }).of("bore").turn([[f1, r + 0.8], [f1 - 24, r + 0.8], [f1 - 32, r - 1.6], [f0, r - 1.6]], { y: mid, many: 48 });
  b.of(ring); for (const f of [f0 + long * 0.34, f1 - long * 0.38]) { b.turn([[f - 6, r - 0.5], [f - 6, r + 2.2], [f - 5, r + 3], [f + 5, r + 3], [f + 6, r + 2.2], [f + 6, r - 0.5]], { y: mid, many: 48 }).along(soft([[-9, y + 4], [9, y + 4], [11, mid - r + 4], [-11, mid - r + 4]], 1.5), f - 6, f + 6, { b: 0.9 }); for (const s of [-1, 1]) b.block(s * (r + 1), s * (r + 6), mid - 4, mid + 4, f - 4.5, f + 4.5, 0.9); }
  b.along(soft([[-14, y - 1], [14, y - 1], [14, y + 5], [11, y + 7.5], [-11, y + 7.5], [-14, y + 5]], 1), f0 + long * 0.34 - 13, f1 - long * 0.38 + 13, { b: 0.9 });
  // The two knobs: how high, and how far across.
  const m = f0 + long * 0.5; b.of(stuff).moved(([x, h, z]) => [x, mid - z, -m + h], (c) => c.turn([[r - 2, 9], [r + 6, 9], [r + 6.6, 8.6], [r + 6.6, 7.2], [r + 12, 7.2], [r + 13, 6.4], [r + 13, 0.1]], { many: 28 })).moved(([x, h, z]) => [-z, mid + h, -m + x], (c) => c.turn([[r - 2, 9], [r + 5, 9], [r + 5.6, 8.6], [r + 5.6, 7.2], [r + 10, 7.2], [r + 11, 6.4], [r + 11, 0.1]], { many: 28 }));
  glass.push([f0 + 3, mid, r - 1.6, r - 1.6, r - 1.6], [f1 - 5, mid, r + 0.6, r + 0.6, r + 0.6]); return mid;
};
