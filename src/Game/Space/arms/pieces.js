/*! Open Historia — pieces that more than one weapon has: grips, triggers, sights, screws, joints © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Millimetres, as kit.js has them: f forwards, y up, x to the right; 0 where the web of the thumb lies on the grip.
import { builder, KIND, oblong, soft, sortOf, whole } from "./kit.js";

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
/** A circle round (x, y), as an outline. */
export const round = (x, y, r, many = 40) => ringOf(r, many, x, y);
const ringOf = (r, many = 32, x = 0, y = 0) => Array.from({ length: many }, (_, n) => [x + Math.cos((n / many) * 6.2832) * r, y + Math.sin((n / many) * 6.2832) * r]);
/** On both sides at once: `work(from, to)` with what lies from `w` to `w + out`, right and left. */
export const both = (w, out, work) => { work(w, w + out); work(-w - out, -w); };
/** A joint between two plates: a fine dark line through `spots` ([f, y]) on both flanks, whose surface is at x = w. (Of something that glows: a line of light.) */
export const joint = (b, spots, w, wide = 0.9, stuff = "bore") => { b.of(stuff); for (let n = 1; n < spots.length; n += 1) { const [a, c] = [spots[n - 1], spots[n]], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, u = [((c[0] - a[0]) / l) * wide * 0.5, ((c[1] - a[1]) / l) * wide * 0.5], ring = [[a[0] - u[0] - u[1], a[1] - u[1] + u[0]], [c[0] + u[0] - u[1], c[1] + u[1] + u[0]], [c[0] + u[0] + u[1], c[1] + u[1] - u[0]], [a[0] - u[0] + u[1], a[1] - u[1] - u[0]]]; both(w, 0.08, (x0, x1) => b.side(ring, x0, x1, { b: 0 })); } };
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
/** Discs sunk into both flanks, with a rim: [[f, y, r], ...]. */
export const discs = (b, spots, w, stuff = "bore") => { for (const [f, y, r] of spots) { both(w - 0.8, 1.4, (x0, x1) => b.of("dark").side(ringOf(r + 1.8, 32, f, y), x0, x1, { b: 0.6, holes: [ringOf(r, 32, f, y)] })); both(w - 0.8, 0.95, (x0, x1) => b.of(stuff).side(ringOf(r, 32, f, y), x0, x1, { b: 0 })); } };
/** Slots cut round the end of a barrel, `many` of them from f0 to f1, where it is `r` thick. */
export const brake = (b, y, r, rows, many = 8, wide = 2.2) => { for (let n = 0; n < many; n += 1) { const a = ((n + 0.5) / many) * 6.2832, c = Math.cos(a), s = Math.sin(a); b.moved(([x, h, z]) => [c * x - s * h, y + s * x + c * h, z], (one) => { for (const [f0, f1] of rows) one.of("bore").top(soft([[-wide, f0], [wide, f0], [wide, f1], [-wide, f1]], wide * 0.9), r - 0.8, r + 0.15, { b: 0 }); }); } };
/** The pad at the shoulder: ribs over the back of it, from y0 to y1, at f. */
export const ribs = (b, f, y0, y1, w, step = 13) => { b.of("rubber"); for (let y = y0; y + 6 < y1; y += step) b.block(-w, w, y, y + 6.5, f - 1.6, f + 2, 0.8); };
/** A rifle built after a shape: `work(b, glass, part)` draws it with the measures of the shape and says where things are; all of it is then moved by (df, dy) so that its grip lies in the hand. `part(name, draw)`: what moves by itself. `low`: how high its underside is over the trigger, in the hand's own measures. */
export const rifle = (df, dy, low, work) => () => {
  const b = builder(), glass = [], parts = { trigger: triggerOf(low) }, move = ([x, y, z]) => [x, y + dy, z - df], to = (p) => [p[0] + df, p[1] + dy], part = (name, draw) => { parts[name] = builder(); parts[name].moved(move, () => draw(parts[name])); }; let told;
  b.moved(move, () => { told = work(b, glass, part); }); b.as("hand", () => { if (told.grip) gripOf(b, 4, told.grip); if (told.guard) guardOf(b, low - 2, told.guard); });
  return { body: b, parts, glass: glass.map(([f, y, ...more]) => [f + df, y + dy, ...more]), muzzle: to(told.muzzle), sight: [told.eye + dy, -52], dot: told.dot || "", scope: told.scope || false, eject: told.eject ? [told.eject[0], told.eject[1] + dy, told.eject[2] + df] : null, down: told.down || null, hold: "under", fore: to(told.fore), hangs: told.hangs ? to(told.hangs) : null, leans: told.leans ? to(told.leans) : null };
};
/** Six corners, the outer ones at height `ym`: a cross-section for kit.js skin, every edge of it cut. */
export const sixth = (f, w, yt, ym, yb, tw = w * 0.45, bw = w * 0.4) => ({ f, ring: cutOff([[-tw, yt], [tw, yt], [w, ym], [bw, yb], [-bw, yb], [-w, ym]]) });
/** The upper or the lower half of one, with a gap between them. */
export const half = (f, w, y, ym, tw) => ({ f, ring: cutOff([[-tw, y], [tw, y], [w, ym], [-w, ym]]) });
const cutOff = (ring, t = 0.06) => ring.flatMap((p, n) => { const a = ring[(n + ring.length - 1) % ring.length], c = ring[(n + 1) % ring.length], to = (q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, k = Math.min(1.6 / l, 0.3); return p.map((v, i) => v + (q[i] - v) * Math.max(k, t * 0.3)); }; return [to(a), to(c)]; });
/** Rings round a line that runs forwards, with what glows inside them. */
export const coils = (b, f0, f1, many, y, r, { ring = "steel", core = null, wide = 0.42, thick = 3.6 } = {}) => { const step = (f1 - f0) / many; if (core) b.of(core).turn([[f0, 0.1], [f0, r - thick - 1.5], [f1, r - thick - 1.5], [f1, 0.1]], { y, many: 28 }); b.of(ring); for (let n = 0; n < many; n += 1) { const f = f0 + (n + 0.5 - wide / 2) * step, g = f + wide * step; b.turn([[f, r - thick], [f, r - 1], [f + 1, r], [g - 1, r], [g, r - 1], [g, r - thick], [f, r - thick]], { y, many: 36 }); } };
/** An outline drawn in by `d` on every side (or let out, below 0). */
export const drawnIn = (ring, d) => { const turn = Math.sign(ring.reduce((sum, p, n) => { const q = ring[(n + 1) % ring.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)); const out = ring.map((p, n) => { const a = ring[(n + ring.length - 1) % ring.length], c = ring[(n + 1) % ring.length], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lc = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1, u = [-(p[1] - a[1]) / la, (p[0] - a[0]) / la], v = [-(c[1] - p[1]) / lc, (c[0] - p[0]) / lc], k = d / Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) * k * turn, p[1] + (u[1] + v[1]) * k * turn]; }); return d > 0 ? whole(out, ring, ring.map((p, n) => { const q = ring[(n + 1) % ring.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [((q[1] - p[1]) / l) * turn, ((p[0] - q[0]) / l) * turn]; }), turn) : out; };
/** A light in a window on both flanks: a narrow metal edge, and the light lying a little deeper inside it. */
export const lamp = (b, ring, w, stuff, edge = 1.5) => { both(w - 0.6, 1.5, (x0, x1) => b.of(RIM).side(drawnIn(ring, -edge), x0, x1, { b: 0.55, holes: [ring] })); both(w - 0.6, 0.9, (x0, x1) => b.of(stuff).side(ring, x0, x1, { b: 0 })); };
const RIM = Object.freeze({ color: "#5a5f66", rough: 0.32, metal: 0.95, kind: KIND.metal, wear: 0.3 });
/** Points measured in a picture (hundredths of its own size), as millimetres round the hand: x0, y0 is where the hand lies, `k` how many millimetres one of them is; past `far` everything is `less` as long. */
export const measured = (x0, y0, k, far = Infinity, less = 1) => { const at = (x) => (x0 - (x > far ? far + (x - far) * less : x)) * k; return { f: at, y: (y) => (y - y0) * k, p: (...spots) => spots.map(([x, y, ...more]) => [at(x), (y - y0) * k, ...more]) }; };

/** A narrow frame laid along the edge of a plate, on both flanks: `spots` are the plate's corners, not rounded yet. */
export const trim = (b, spots, w, stuff, { from = 0, wide = 3.4, high = 1.5, r = 3 } = {}) => both(w - 0.4, high + 0.4, (x0, x1) => b.of(stuff).side(soft(drawnIn(spots, from), r), x0, x1, { b: 0.7, holes: [soft(drawnIn(spots, from + wide), Math.max(0, r - wide / 2))] }));
/** Rings that face right and left round the spot `at` ([f, y]): half a profile, [how far out, radius], ... from the outside in. */
export const facing = (b, at, stuff, profile, many = 72) => b.of(stuff).moved(([x, h, z]) => [-z, at[1] + h, x - at[0]], (c) => c.turn([...profile.map(([a, r]) => [-a, r]).reverse(), ...profile], { many }));

/** A part set into both flanks: a frame round it, a floor that lies deeper, and bars across the floor. `spots`: its corners; `bars`: how many. */
export const setIn = (b, spots, w, { frame, floor, bar = frame, bars = 0, wide = 2.6, r = 3 }) => {
  const f = spots.map((p) => p[0]), y = spots.map((p) => p[1]), f0 = Math.min(...f), f1 = Math.max(...f), y0 = Math.min(...y), y1 = Math.max(...y), hole = soft(drawnIn(spots, wide), Math.max(0.6, r - wide / 2)); both(w - 0.4, 2, (x0, x1) => b.of(frame).side(soft(spots, r), x0, x1, { b: 0.8, holes: [hole] })); both(w - 0.4, 0.75, (x0, x1) => b.of(floor).side(hole, x0, x1, { b: 0 }));
  const inside = (p) => { let odd = false; for (let n = 0, m = hole.length - 1; n < hole.length; m = n, n += 1) { const [a, c] = [hole[n], hole[m]]; if ((a[1] > p[1]) !== (c[1] > p[1]) && p[0] < ((c[0] - a[0]) * (p[1] - a[1])) / (c[1] - a[1]) + a[0]) odd = !odd; } return odd; };
  for (let n = 0; n < bars; n += 1) { const at = f0 + ((n + 0.5) / bars) * (f1 - f0); let low = null, high = null; for (let h = y0; h <= y1; h += 0.5) if (inside([at - 2.4, h]) && inside([at + 2.4, h])) { low ??= h; high = h; } if (low !== null && high - low > 5) both(w, 1.3, (x0, x1) => b.of(bar).side(soft([[at - 1.6, low + 1], [at + 1.6, low + 1], [at + 1.6, high - 1], [at - 1.6, high - 1]], 1), x0, x1, { b: 0.5 })); }
};

/** A hose from spot to spot ([f, y, x], ...), round, `r` thick, with a collar at each end. */
export const hose = (b, spots, r, stuff = "rubber", collar = "steel") => {
  const n = spots.length - 1, at = (t) => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, [a, p, q, z] = [spots[Math.max(0, k - 1)], spots[k], spots[k + 1], spots[Math.min(n, k + 2)]]; return [2, 1, 0].map((i) => 0.5 * (2 * p[i] + (q[i] - a[i]) * u + (2 * a[i] - 5 * p[i] + 4 * q[i] - z[i]) * u * u + (3 * p[i] - a[i] - 3 * q[i] + z[i]) * u * u * u) * (i === 0 ? -1 : 1)); }, unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
  const ring = (t) => { const m = at(t), a = at(Math.max(0, t - 0.01)), c = at(Math.min(1, t + 0.01)), d = unit(c.map((v, i) => v - a[i])), e = unit([d[1], -d[0], 0].some((v) => Math.abs(v) > 0.05) ? [d[1], -d[0], 0] : [1, 0, 0]), g = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]]; return { m, e, g }; }, many = n * 10, tube = (from, to, wide, of, steps) => { const rows = Array.from({ length: steps + 1 }, (_, i) => ring(from + ((to - from) * i) / steps)), way = (i, k) => { const { e, g } = rows[i], a = (k / 12) * 6.2832; return e.map((v, j) => v * Math.cos(a) + g[j] * Math.sin(a)); }; b.net(of, steps, 12, (i, k) => rows[i].m.map((v, j) => v + way(i, k)[j] * wide * (of === stuff && i % 2 ? 0.9 : 1)), way); };
  tube(0, 1, r, stuff, many * 2); tube(0, 0.07, r * 1.35, collar, 2); tube(0.93, 1, r * 1.35, collar, 2);
};
/** A weapon put together from others: `work(b, take)` says what of which; `take(maker, how)` runs one, lets `b.join` choose from it (never its grip and guard, unless `hand`), and gives it back with `at(point)`, where a point of it lies now. `of`: what the hand holds. */
export const mixed = (low, work) => () => {
  const b = builder(), glass = [], parts = { trigger: triggerOf(low) }, take = (maker, { keep = () => true, hand = false, paint, k = 1, f = 0, y = 0 } = {}) => { const one = maker(), at = ([a, h, ...more]) => [a * k + f, h * k + y, ...more.map((v) => v * k)]; b.join(one.body, { keep: (piece) => (piece.tag === "hand" ? hand : keep(piece)), k, f, y, paint }); return { ...one, at, /** A part of it that moves: the magazine, the bolt. */ part(name) { parts[name] = builder().join(one.parts[name], { k, f, y, paint }); }, /** One looks through its sight. */ sees() { glass.push(...one.glass.map(at)); return one.sight[0] * k + y; } }; };
  const told = work(b, take, glass); b.as("hand", () => { if (told.grip) gripOf(b, 4, told.grip); if (told.guard) guardOf(b, low - 2, told.guard); });
  return { body: b, parts, glass, muzzle: told.muzzle, sight: [told.eye, -52], dot: told.dot || "", scope: told.scope || false, eject: told.eject || null, down: told.down || null, hold: "under", fore: told.fore, heavy: told.heavy || 1 };
};
/** Everything of five sorts (kit.js sortOf) in new stuffs: { skin, plate, frame, dark, light }; what isn't named stays. */
export const repaint = (to) => (one) => to[sortOf(one)] || one;
