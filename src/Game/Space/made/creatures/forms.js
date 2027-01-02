/*! Open Historia — creatures: bodies that no animal of Earth has © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// grow.js makes trunk, neck and head; nothing here has those. Each form is a way of being alive of its own: what carries it, how it feeds, what it has instead of a face. A description says `form` and its measures; out comes what grow()
// gives: a net with bones. It looks along +z (or has no front), its feet stand at 0. Bones called `name~n` hang or wave: FORMS[form].sways says how far. Pure.
import { soft } from "../noise.js";
import { bent, createNet, SORT, thins } from "./net.js";
import { add, between, clamp, comesOut, cross, dot, fieldOf, leanOf, length, less, mix, movedBy, prim, skinOf, smooth, unit } from "./skinned.js";

const TURN = Math.PI * 2, round = (a, r, y = 0) => [Math.sin(a) * r, y, Math.cos(a) * r], flip = (p) => [-p[0], p[1], p[2]], noise3 = (x, y, z, s) => (soft(x + 31, y + 17 + z * 0.37, s) + soft(y + 53, z + 41 + x * 0.41, s + 7) + soft(z + 29, x + 61 + y * 0.43, s + 13)) / 3;

/** What a form is put together with. */
const workshop = (g) => {
  const T = { prims: [], bones: [], folds: [], zones: [], cuts: [], after: [], thin: 1e9, lot: (a, b = 0) => soft(a * 7.3 + 2.1, b * 5.7 + 4.3, g.seed + 11) };
  T.bone = (name, at, to, on = "") => { T.bones.push({ name, at, to, on: on ? T.bones.findIndex((one) => one.name === on) : -1 }); return name; };
  T.put = (a, b, ra, rb, more = {}) => { const p = prim(a, b, ra, rb, more); T.prims.push(p); return p; };
  T.line = (points, r, bone, more = {}) => { for (let n = 0; n < points.length - 1; n += 1) T.put(points[n], points[n + 1], r[n], r[n + 1], { ...more, bone: typeof bone === "function" ? bone(n) : bone }); };
  // (Three bones, as gait.js wants them. `r`: at the hip, the knee, the ankle, the tip.)
  T.leg = (name, [hip, knee, ankle, tip], [r0, r1, r2, r3], on, { joint = 1.25, k = 0.8, root = 1, ring = 0.5 } = {}) => {
    T.bone(`${name}a`, hip, knee, on); T.bone(`${name}b`, knee, ankle, `${name}a`); T.bone(`${name}c`, ankle, tip, `${name}b`); T.thin = Math.min(T.thin, r2, r3);
    T.put(hip, between(hip, knee, 0.35), r0 * root, r0, { k: r0 * 1.6 * k, bone: `${name}a`, tag: "leg" }); T.put(between(hip, knee, 0.3), knee, r0, r1, { k: r1 * k, bone: `${name}a`, tag: "leg" }); T.put(knee, between(knee, ankle, 0.3), r1 * joint, r1 * 0.86, { k: r1 * k, bone: `${name}b`, tag: "leg" }); T.put(between(knee, ankle, 0.25), ankle, r1 * 0.86, r2, { k: r1 * 0.5 * k, bone: `${name}b`, tag: "leg" }); T.put(ankle, tip, r2 * 1.1, r3, { k: r2 * 0.6, bone: `${name}c`, tag: "foot" });
    T.folds.push({ at: knee, d: unit(less(ankle, hip)), r: r1 * 2.2, wave: r1 * ring, much: 0.6 }, { at: hip, d: unit(less(knee, hip)), r: r0 * 2.4, wave: r0 * ring, much: 0.5 });
  };
  /** Something that hangs or reaches: a chain over `many` bones of its own. What is thin is a tube of its own and not part of the one skin, which would have to be very fine for it. */
  T.arm = (name, points, r, on, more = {}) => {
    const many = points.length - 1, bone = (n) => `${name}~${n + 1}`; for (let n = 0; n < many; n += 1) T.bone(bone(n), points[n], points[n + 1], n ? bone(n - 1) : on); if (more.tag) { T.line(points, r, bone, { k: r[0] * 0.5, ...more }); T.thin = Math.min(T.thin, r.at(-1) * 1.6); return; }
    T.after.push((net, { R, C, more: near }) => {
      const each = near ? 3 : 1, path = [], thick = []; for (let n = 0; n <= many * each; n += 1) { const f = n / each, k = Math.min(many - 1, Math.floor(f)), t = f - k, a = points[Math.max(0, k - 1)], b = points[k], c = points[k + 1], d = points[Math.min(many, k + 2)]; path.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); thick.push(mix(r[k], r[k + 1], t)); }
      net.tube(path, thick, R(9), SORT.skin, null, (v, u) => { const f = v * many, k = Math.min(many - 1, Math.floor(f)), t = f - k, half = t < 0.5 ? 0.5 - t : t - 0.5, o = t < 0.5 ? k - 1 : k + 1, c = between(between(C.side, C.legs, 0.5), C.belly, 0.45 * v); return { colour: c.map((w) => w * (0.9 + 0.2 * Math.sin(u * TURN))), own: [-1, -1, C.hard * 0.6, 0, v * many * 9, 0.35, 0.5, 12], lit: 0.75 + 0.25 * v, by: o < 0 || o >= many ? [[bone(k), 1]] : [[bone(k), 1 - half], [bone(o), half]] }; });
    });
  };
  /** A hole into it, or a hollow: `long`, `wide`. */
  T.hole = (at, r, k = 0.4) => T.cuts.push({ at, r, k: r * k });
  return T;
};
/** Threads that hang down from a place: thin, in the wind, a few sides each. */
const threads = (net, C, list, sides) => { for (const { p, long, r, by, sway = 0.06 } of list) net.tube([0, 0.25, 0.5, 0.75, 1].map((q) => add(p, [0, -long * q, 0])), thins(r, r * 0.35, 5), sides, SORT.horn, by, (q) => ({ colour: between(C.thread, C.threadEnd, q * q), own: [-1, -1, 0, long * sway * q * q], lit: 0.5 + 0.5 * q })); };
const beads = (net, C, list, sides) => { for (const { p, n, r, by } of list) { const a = unit(cross(n, Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), b = cross(n, a); net.sheet((u, v) => { const t = v * Math.PI * 0.5, q = u * TURN, d = add(add(n.map((w) => w * Math.cos(t)), a, Math.sin(t) * Math.cos(q)), b, Math.sin(t) * Math.sin(q)); return { p: add(p, d, r), n: unit(d), colour: C.bead, own: [-1, -1, 3, 0] }; }, sides, Math.max(2, sides >> 1), SORT.horn, by, { flip: true }); } };

/** What each form is made of: `make(g, T)`; `legs`: how it goes; `sways`: { name: [to the side, ahead, how fast] }. */
export const FORMS = {
  // Three legs that arch up from a hub and come down far outside. Under the hub hangs all the rest of it, and ends in a bunch of feeders that go over the ground.
  tripod: {
    beat: { A: 0, B: 0.34, C: 0.67 }, stands: 0.74, sways: { sac: [0.05, 0.05, 0.7], feed: [0.10, 0.12, 0.9] },
    describe: (d) => { const H = d.span(4.2, 8.2); return { H, hub: H * d.span(0.075, 0.10), sac: H * d.span(0.085, 0.13), hang: H * d.span(0.26, 0.40), out: H * d.span(0.34, 0.50), knee: d.span(1.02, 1.22), leg: H * d.span(0.016, 0.022), feeders: d.pick([5, 6, 7]), fins: d.pick([0, 3, 6]), pits: d.pick([7, 9, 11]), pace: { walk: H * 0.17, run: H * 0.55 }, stride: 0.34, step: H * 0.30, high: H * 0.055 }; },
    make: (g, T) => {
      const { H, hub: R, sac: S, hang, leg: r } = g, top = H * 0.80; T.bone("body", [0, top, 0], [0, top - R, 0]); T.put([0, top + R * 0.35, 0], [0, top - R * 0.4, 0], R * 0.85, R, { k: R, tag: "body" });
      // (Its sac hangs off the middle, so that it isn't the same from all sides.)
      const line = [[0, top - R * 0.5, 0], [0, top - hang * 0.42, S * 0.35], [0, top - hang * 0.8, S * 0.55], [0, top - hang * 1.12, S * 0.30]]; for (let n = 0; n < 3; n += 1) T.bone(`sac~${n + 1}`, line[n], line[n + 1], n ? `sac~${n}` : "body"); T.line(line, [R * 0.66, S, S * 0.82, S * 0.34], (n) => `sac~${n + 1}`, { k: S * 0.6, tag: "sac" }); T.folds.push({ at: line[3], d: [0, 1, 0], r: S * 1.0, wave: S * 0.16, much: 0.9 }, { at: line[0], d: [0, 1, 0], r: R * 1.3, wave: R * 0.3, much: 0.7 });
      for (const [n, name] of ["A", "B", "C"].entries()) { const a = TURN * (n / 3 + 1 / 6), hip = round(a, R * 0.7, top + R * 0.15), knee = round(a, g.out * 0.52, H * g.knee * 0.86), ankle = round(a, g.out * 0.94, H * 0.13), tip = round(a, g.out, r * 0.6); T.leg(name, [hip, knee, ankle, tip], [r * 1.9, r * 1.25, r * 0.8, r * 0.62], "body", { root: 1.5, k: 1.2 }); T.put(tip, add(tip, round(a, r * 1.4, -r * 0.1)), r * 0.8, r * 0.45, { k: r, bone: `${name}c`, tag: "foot" }); }
      for (let n = 0; n < g.feeders; n += 1) { const a = TURN * (n / g.feeders), from = add(line[3], round(a, S * 0.2)), long = (top - hang * 1.12) * (0.62 + 0.3 * T.lot(n)); T.arm(`feed${n}`, bent(from, unit([Math.sin(a) * 0.8, -1, Math.cos(a) * 0.8]), long, [0, -1.2, 0], 5), thins(S * 0.13, S * 0.035, 5), "sac~3"); }
      for (let n = 0; n < g.pits; n += 1) { const a = TURN * (n / g.pits), y = top - hang * 0.42; T.pit = [...(T.pit || []), { from: [0, y, S * 0.35], way: round(a, 1, 0.12), r: S * 0.085 }]; }
    },
  },
  // A cage: a rail above, a rail below, ribs between them, and nothing round it: one looks through. What it has inside hangs in there on cords.
  cage: {
    pairs: 3, stands: 0.66, sways: { lung: [0.05, 0.02, 1.1], feel: [0.16, 0.14, 1.0], rod: [0.03, 0.05, 0.8] },
    describe: (d) => { const L = d.span(2.2, 4.2); return { L, tall: L * d.span(0.24, 0.34), wide: L * d.span(0.15, 0.21), ribs: d.pick([5, 6, 7]), rail: L * d.span(0.026, 0.034), long: L * d.span(0.32, 0.50), leg: L * d.span(0.017, 0.022), feelers: d.pick([7, 9, 11]), rods: d.chance(0.6) ? d.pick([4, 5]) : 0, bow: d.span(0.04, 0.14), pace: { walk: L * 0.32, run: L * 1.3 }, stride: 0.8 }; },
    make: (g, T) => {
      const { L, tall, wide, rail: r, long, leg } = g, low = long * 0.80, mid = (z) => low + g.bow * L * (1 - (z / (L * 0.5)) ** 2), at = (t) => (t - 0.5) * L, N = 9, upper = [], lower = []; for (let n = 0; n < N; n += 1) { const t = n / (N - 1), open = Math.sin(Math.PI * clamp(0.06 + 0.90 * t)) ** 0.7, z = at(t); upper.push([0, mid(z) + tall * open + 0.10 * tall, z]); lower.push([0, mid(z) + 0.10 * tall * (1 - open) - 0.04 * tall * open, z]); }
      const half = (n) => (n < (N - 1) / 2 ? "body" : "thorax"); T.bone("body", [0, low, 0], [0, low, -L * 0.3]); T.bone("thorax", [0, low, 0], [0, low, L * 0.45], "body"); T.line(upper, upper.map((_, n) => r * (1.1 + 0.5 * Math.sin((n / 8) * Math.PI))), half, { k: r, tag: "rail" }); T.line(lower, lower.map(() => r * 1.25), half, { k: r, tag: "rail" }); T.thin = Math.min(T.thin, r * 0.55);
      const on = (list, t) => { const f = clamp(t) * (N - 1), n = Math.min(N - 2, Math.floor(f)); return between(list[n], list[n + 1], f - n); };
      for (let n = 0; n < g.ribs; n += 1) { const t = mix(0.13, 0.87, n / (g.ribs - 1)), a = on(upper, t), b = on(lower, t), h = a[1] - b[1], w = wide * (0.55 + 0.45 * Math.sin(Math.PI * t)), bone = t < 0.5 ? "body" : "thorax"; for (const m of [1, -1]) { const q = [0, 0.16, 0.38, 0.62, 0.84, 1].map((u) => [m * w * Math.sin(Math.PI * u) ** 0.75, a[1] - h * u, a[2] - L * 0.05 * Math.sin(Math.PI * u)]); T.line(q, q.map((_, k) => r * (0.58 + 0.16 * Math.abs(k - 2.5))), bone, { k: r * 0.9, tag: "rib" }); } }
      // (The lungs.)
      for (const [n, t] of [0.32, 0.56, 0.76].entries()) { const a = on(upper, t), b = on(lower, t), h = a[1] - b[1], R = h * (0.17 - 0.02 * n); T.bone(`lung${n}~1`, a, between(a, b, 0.7), t < 0.5 ? "body" : "thorax"); T.put(a, between(a, b, 0.3), r * 0.5, r * 0.42, { k: r * 0.5, bone: `lung${n}~1`, tag: "organ" }); T.put(between(a, b, 0.36), between(a, b, 0.62), R * 0.75, R, { k: R * 0.6, bone: `lung${n}~1`, tag: "organ" }); }
      // (In front both rails run together and split into feelers: with those it finds and takes what it eats.)
      const nose = upper.at(-1); T.put(between(upper.at(-1), lower.at(-1), 0.5), add(between(upper.at(-1), lower.at(-1), 0.5), [0, -0.02 * L, L * 0.07]), r * 2.1, r * 1.5, { k: r * 2, bone: "thorax", tag: "rail" }); for (let n = 0; n < g.feelers; n += 1) { const a = mix(-0.9, 0.9, n / (g.feelers - 1)); T.arm(`feel${n}`, bent(add(nose, [Math.sin(a) * r, -0.03 * L, L * 0.08]), unit([Math.sin(a) * 1.1, 0.25 + 0.5 * T.lot(n, 2), 1]), L * (0.52 - 0.16 * Math.abs(a) + 0.10 * T.lot(n)), [0, -1.3, 0.1], 7), thins(r * 0.42, r * 0.16, 7), "thorax"); }
      const tail = lower[0]; T.arm("rod9", bent(add(tail, [0, tall * 0.06, 0]), [0, 0.1, -1], L * 0.34, [0, 0.9, 0], 4), thins(r * 1.2, r * 0.3, 4), "body"); for (let n = 0; n < g.rods; n += 1) { const a = on(upper, mix(0.25, 0.8, n / (g.rods - 1))); T.arm(`rod${n}`, bent(a, unit([0, 1, -0.35]), tall * (0.7 + 0.4 * Math.sin((Math.PI * (n + 0.7)) / g.rods)), [0, 0, -0.7], 3), thins(r * 0.62, r * 0.28, 3), a[2] < 0 ? "body" : "thorax"); }
      for (const [n, t] of [0.80, 0.52, 0.20].entries()) for (const [side, m] of [["L", 1], ["R", -1]]) { const b = on(lower, t), hip = add(b, [m * r * 0.8, 0, 0]), ahead = [0.22, 0.02, -0.20][n] * long; T.leg(`${side}${n + 1}`, [hip, [m * (wide * 1.0 + long * 0.16), low + long * 0.34, b[2] + ahead * 0.7], [m * (wide * 1.1 + long * 0.34), long * 0.14, b[2] + ahead * 1.2], [m * (wide * 1.1 + long * 0.38), leg * 0.6, b[2] + ahead * 1.3]], [leg * 1.5, leg * 1.05, leg * 0.7, leg * 0.5], t > 0.5 ? "thorax" : "body"); }
    },
  },
  // A trunk that stands upright on roots, with a hand instead of a head: fingers that close over its mouth.
  stem: {
    legs: 5, stands: 0.80, sways: { trunk: [0.045, 0.045, 0.5], hand: [0, 0, 0], beard: [0.10, 0.10, 0.9] },
    describe: (d) => { const H = d.span(2.4, 4.6); return { H, r: H * d.span(0.066, 0.095), legs: d.pick([4, 5, 5, 6]), out: H * d.span(0.20, 0.30), fingers: d.pick([4, 5, 6]), finger: H * d.span(0.20, 0.30), lean: d.span(0.03, 0.12), bulb: d.span(1.15, 1.7), beard: d.pick([0, 6, 9]), pace: { walk: H * 0.08, run: H * 0.22 }, stride: 0.3 }; },
    make: (g, T) => {
      const { H, r, out } = g, y0 = H * 0.17, line = [[0, y0, 0], [0, H * 0.34, -g.lean * H * 0.5], [0, H * 0.52, -g.lean * H * 0.3], [0, H * 0.68, g.lean * H * 0.5]]; T.bone("body", line[0], line[1]); for (let n = 1; n < 3; n += 1) T.bone(`trunk~${n}`, line[n], line[n + 1], n > 1 ? "trunk~1" : "body"); T.line(line, [r * 1.25, r * 0.92, r * 0.84, r * g.bulb], (n) => (n ? `trunk~${n}` : "body"), { k: r * 0.8, tag: "trunk" }); for (const q of [1, 2]) T.folds.push({ at: line[q], d: [0, 1, 0], r: H * 0.13, wave: r * 0.30, much: 0.55 });
      const head = line[3], up = unit([0, 1, g.lean * 2]), side = [1, 0, 0], ahead = unit(cross(side, up)), R = r * g.bulb; T.hole(add(head, up, R * 0.95), R * 0.62, 0.5);
      for (let n = 0; n < g.fingers; n += 1) { const a = TURN * ((n + 0.5) / g.fingers), way = add(side.map((v) => v * Math.sin(a)), ahead, Math.cos(a)), from = add(add(head, way, R * 0.66), up, R * 0.35), l = g.finger, pts = [from, add(add(from, up, l * 0.34), way, l * 0.24), add(add(from, up, l * 0.74), way, l * 0.13), add(add(from, up, l * 1.10), way, -R * 0.20)]; T.arm(`hand${n}`, pts, [R * 0.46, R * 0.34, R * 0.22, R * 0.10], "trunk~2", { k: R * 0.28, tag: "hand" }); T.folds.push({ at: pts[1], d: up, r: l * 0.3, wave: l * 0.07, much: 0.5 }); }
      for (let n = 0; n < g.beard; n += 1) { const a = TURN * ((n + 0.25) / g.beard), from = add(add(head, [Math.sin(a), 0, 0], R * 0.85), ahead, Math.cos(a) * R * 0.85); T.arm(`beard${n}`, bent(add(from, up, -R * 0.3), unit([Math.sin(a), -0.5, Math.cos(a)]), H * (0.16 + 0.12 * T.lot(n, 3)), [0, -1.6, 0], 4), thins(r * 0.17, r * 0.06, 4), "trunk~2"); }
      for (let n = 0; n < g.legs; n += 1) { const a = TURN * (n / g.legs + 0.07 * (T.lot(n, 7) - 0.5)), w = r * 0.62; T.leg("ABCDEF"[n], [round(a, r * 0.75, y0 * 0.95), round(a, out * 0.52, y0 * 1.05), round(a, out * 0.95, y0 * 0.25), round(a, out * 1.18, w * 0.4)], [w * 1.15, w * 0.85, w * 0.60, w * 0.34], "body", { root: 1.3, k: 1.4, ring: 0.4 }); for (const s of [-0.5, 0.5]) { const b = round(a, out * 0.98, y0 * 0.16), e = round(a + s * 0.55, out * 1.22, w * 0.25); T.put(b, e, w * 0.42, w * 0.18, { k: w * 0.4, bone: `${"ABCDEF"[n]}c`, tag: "foot" }); } }
    },
  },
  // A bag of light gas in lobes, and under it, hung in cords, the animal: a keel with arms that trail. It never comes down.
  drifter: {
    floats: true, sways: { keel: [0.05, 0.05, 0.5], arm: [0.10, 0.13, 0.8] },
    describe: (d) => { const R = d.span(0.9, 2.3); return { R, tall: d.span(0.85, 1.25), lobes: d.pick([6, 7, 8]), up: R * 2 + d.span(2.2, 4.5), arms: d.pick([5, 6, 8]), arm: R * d.span(1.9, 3.2), keel: R * d.span(0.20, 0.27), vanes: d.pick([2, 3, 4]), vane: R * d.span(0.55, 0.9), cords: d.pick([5, 6]), pace: { walk: 0.5 + R * 0.15, run: 1.6 }, stride: 1 }; },
    make: (g, T) => {
      const { R, tall, up, keel: K } = g, h = R * tall; T.bone("body", [0, up, 0], [0, up + h, 0]); T.put([0, up + h * 0.42, 0], [0, up - h * 0.30, 0], R * 0.56, R * 0.44, { k: R * 0.3, tag: "bag" }); for (let n = 0; n < g.lobes; n += 1) { const a = TURN * (n / g.lobes); for (const [y0, y1, w0, w1, r0, r1] of [[0.62, 0.05, 0.16, 0.50, 0.24, 0.40], [0.05, -0.62, 0.50, 0.12, 0.40, 0.16]]) T.put(round(a, R * w0, up + h * y0), round(a, R * w1, up + h * y1), R * r0, R * r1, { k: R * 0.07, tag: "bag" }); }
      const y = up - h * 0.62 - R * 0.75, line = [[0, up - h * 0.60, 0], [0, y + K * 1.2, 0]]; T.bone("keel~1", line[0], line[1], "body"); T.bone("keel~2", [0, y, K * 0.3], [0, y, K * 2], "keel~1"); T.put([0, y + K * 0.25, -K * 1.5], [0, y, K * 0.6], K * 0.55, K, { k: K * 0.5, bone: "keel~2", tag: "keel" }); T.put([0, y, K * 0.6], [0, y - K * 0.5, K * 1.9], K, K * 0.42, { k: K * 0.5, bone: "keel~2", tag: "keel" }); T.folds.push({ at: [0, y, 0], d: [0, 0.2, 1], r: K * 2, wave: K * 0.4, much: 0.6 });
      for (let n = 0; n < g.cords; n += 1) { const a = TURN * ((n + 0.5) / g.cords), from = round(a, R * 0.26, up - h * 0.62), to = add([0, y + K * 0.55, 0], round(a, K * 0.55)); T.put(from, between(from, to, 0.5), K * 0.15, K * 0.10, { k: K * 0.25, bone: "keel~1", tag: "cord" }); T.put(between(from, to, 0.5), to, K * 0.10, K * 0.15, { k: K * 0.25, bone: "keel~1", tag: "cord" }); } T.thin = K * 0.10;
      for (let n = 0; n < g.arms; n += 1) { const a = TURN * ((n + 0.5) / g.arms), long = g.arm * (0.6 + 0.5 * T.lot(n)); T.arm(`arm${n}`, bent(add([0, y - K * 0.35, K * 0.3], [Math.sin(a) * K * 0.5, 0, Math.cos(a) * K * 1.0]), unit([Math.sin(a) * 0.7, -1, Math.cos(a) * 0.7 - 0.2]), long, [0, -0.9, -0.5], 7), thins(K * 0.24, K * 0.05, 7), "keel~2"); }
      T.after.push((net, { R: many, C, held, more, field }) => {
        // (Thin vanes along the bag: with those it steers.)
        for (let n = 0; n < g.vanes; n += 1) { const a = TURN * ((n + (g.vanes === 2 ? 0.25 : 0.5)) / g.vanes), way = round(a, 1), root = []; for (let k = 0; k <= 8; k += 1) { const q = [0, up + h * mix(0.45, -0.50, k / 8), 0]; root.push(comesOut(field, q, way, R * 2) || add(q, way, R * 0.4)); } net.sheet((u, v) => { const f = u * 8, k = Math.min(7, Math.floor(f)), p = between(root[k], root[k + 1], f - k), l = g.vane * Math.sin(Math.PI * (0.06 + 0.9 * u)) ** 0.8 * (1 + 0.06 * Math.sin(u * 43)); return { p: add(add(p, way, l * v - R * 0.03), [0, -1, 0], l * v * 0.35), colour: between(C.web, C.webEdge, v * v), own: [Math.abs(Math.sin(u * 30)) < 0.12 + 0.1 * (1 - v) ? 0.2 : -1, -1, 0, l * 0.10 * v * v], lit: 0.6 + 0.4 * v }; }, many(28), many(6, 2), SORT.web, [["body", 1]], { both: true }); }
        const list = []; for (const one of T.bones.filter(({ name }) => /^arm\d~[2-5]$/.test(name))) for (let n = 0; n < (more ? 4 : 1); n += 1) list.push({ p: between(one.at, one.to, n / 4), long: K * (0.9 + 0.7 * T.lot(n, one.at[1])), r: K * 0.022, by: [[one.name, 1]], sway: 0.15 }); threads(net, C, list, 3);
      });
    },
  },
  // An umbrella of ridges on thin legs that all come from its middle. Under its rim hangs a curtain of threads that combs the air.
  parasol: {
    legs: 6, stands: 0.68, sways: { rim: [0, 0.05, 0.9], feel: [0.10, 0.10, 1.0] },
    describe: (d) => { const R = d.span(0.9, 2.1); return { R, rays: d.pick([7, 9, 11]), dome: d.span(0.22, 0.50), thick: d.span(0.10, 0.15), legs: d.pick([5, 6, 7]), long: R * d.span(0.9, 1.5), leg: R * d.span(0.036, 0.046), curtain: R * d.span(0.25, 0.55), vents: d.pick([1, 3, 5]), feelers: d.pick([2, 3, 4]), pace: { walk: R * 0.5, run: R * 2 }, stride: 0.6 }; },
    make: (g, T) => {
      const { R, dome, long, leg } = g, y = long * 0.86, peak = y + R * dome, t = g.thick * R; T.bone("body", [0, y, 0], [0, peak, 0]); T.put([0, y - R * 0.05, 0], [0, peak - t * 0.4, 0], R * 0.15, R * 0.22, { k: R * 0.18, tag: "core" });
      for (let n = 0; n < g.rays; n += 1) { const a = TURN * (n / g.rays), w = 0.93 + 0.12 * T.lot(n), pts = [0, 0.36, 0.70, 1].map((u) => round(a, R * u * w, peak - t - R * dome * u ** 2.1 * 1.05)); T.bone(`rim${n}~1`, pts[1], pts[3], "body"); T.line(pts, [t * 1.5, t * 1.15, t * 0.8, t * 0.30], (k) => (k ? `rim${n}~1` : "body"), { k: R * 0.24, tag: "ray" }); const b = a + Math.PI / g.rays, web = [0.25, 0.62, 0.86].map((u) => round(b, R * u, peak - t * 1.1 - R * dome * u ** 2.1)); T.line(web, [t * 1.1, t * 0.62, t * 0.26], "body", { k: R * 0.24, tag: "ray" }); }
      for (let n = 0; n < g.vents; n += 1) { const a = TURN * (n / g.vents) + 0.4, c = g.vents > 1 ? round(a, R * 0.24, peak + t * 0.1) : [0, peak + t * 0.5, 0]; T.put(add(c, [0, -t * 0.8, 0]), add(c, [0, t * 0.9, 0]), t * 0.62, t * 0.46, { k: t * 0.7, tag: "vent" }); T.hole(add(c, [0, t * 1.35, 0]), t * 0.40, 0.3); T.cuts.push({ at: add(c, [0, t * 0.9, 0]), r: t * 0.30, k: t * 0.1 }); }
      for (let n = 0; n < g.legs; n += 1) { const a = TURN * ((n + 0.5) / g.legs); T.leg("ABCDEFG"[n], [round(a, R * 0.13, y), round(a, R * 0.52, y * 0.90), round(a, R * 0.78, long * 0.13), round(a, R * 0.84, leg * 0.5)], [leg * 1.5, leg * 1.05, leg * 0.7, leg * 0.42], "body", { root: 1.4 }); }
      for (let n = 0; n < g.feelers; n += 1) { const a = mix(-0.6, 0.6, g.feelers > 1 ? n / (g.feelers - 1) : 0.5); T.arm(`feel${n}`, bent(round(a, R * 0.10, y - R * 0.05), unit([Math.sin(a), -0.5, Math.cos(a)]), long * 0.85, [0, -1.2, 0.5], 6), thins(leg * 0.7, leg * 0.22, 6), "body"); }
      T.after.push((net, { more, R: many, C, field, held }) => { const list = [], all = many(g.rays * 16, 16); for (let n = 0; n < all; n += 1) { const a = TURN * (n / all), from = round(a, R * (0.82 + 0.1 * T.lot(n, 2)), 0); let q = null; for (let v = peak; v > y - R * 0.8; v -= t * 0.08) if (field(from[0], v, from[2]) < 0) q = [from[0], v, from[2]]; if (q) list.push({ p: add(q, [0, t * 0.05, 0]), long: g.curtain * (0.55 + 0.6 * T.lot(n, 5)), r: leg * 0.16, by: held(q), sway: 0.10 }); } threads(net, C, list, more ? 4 : 3); });
    },
  },
  // An arch: no end of it is its front. It stands over what it eats and lets down a curtain that grazes. Rods along its back listen.
  arch: {
    pairs: 2, stands: 0.72, sways: { rod: [0.05, 0.05, 0.7] },
    describe: (d) => { const S = d.span(1.9, 3.6); return { S, tall: S * d.span(0.85, 1.25), r: S * d.span(0.075, 0.105), flat: d.span(1.1, 1.6), leg: S * d.span(0.026, 0.034), foot: S * d.span(0.34, 0.46), rods: d.pick([7, 9, 11]), rod: S * d.span(0.18, 0.42), curtain: d.span(0.45, 0.72), pace: { walk: S * 0.30, run: S * 1.1 }, stride: 0.7 }; },
    make: (g, T) => {
      const { S, tall, r, foot: f, leg } = g, N = 11, line = []; for (let n = 0; n < N; n += 1) { const a = Math.PI * (n / (N - 1)); line.push([0, f * 0.85 + (tall - f * 0.85) * Math.sin(a) ** 0.72, -Math.cos(a) * S * 0.5]); } const bone = (n) => (n < 3 ? "rear" : n < 7 ? "body" : "thorax"); T.bone("body", line[5], line[7]); T.bone("rear", line[3], line[0], "body"); T.bone("thorax", line[7], line[10], "body"); T.line(line, line.map((_, n) => r * (1.28 - 0.42 * Math.sin((Math.PI * n) / (N - 1)))), bone, { k: r * 0.5, tag: "body", sx: g.flat }); for (const n of [2, 5, 8]) T.folds.push({ at: line[n], d: unit(less(line[n + 1], line[n - 1])), r: S * 0.22, wave: r * 0.42, much: 0.4 });
      for (const [n, k] of [[1, N - 1], [2, 0]]) for (const [side, m] of [["L", 1], ["R", -1]]) { const b = line[k], e = n === 1 ? 1 : -1; T.leg(`${side}${n}`, [add(b, [m * r * 0.8, r * 0.1, 0]), [m * (r + f * 0.52), f * 1.02, b[2] + e * f * 0.30], [m * (r + f * 0.72), f * 0.20, b[2] + e * f * 0.42], [m * (r + f * 0.80), leg * 0.5, b[2] + e * f * 0.48]], [leg * 1.9, leg * 1.2, leg * 0.8, leg * 0.5], n === 1 ? "thorax" : "rear", { root: 1.3 }); }
      for (const k of [0, N - 1]) T.hole(add(line[k], [0, -r * 1.25, 0]), r * 0.6, 0.5);
      for (let n = 0; n < g.rods; n += 1) { const t = mix(0.22, 0.78, n / (g.rods - 1)) * (N - 1), k = Math.floor(t), p = between(line[k], line[k + 1], t - k), a = Math.PI * (t / (N - 1)), way = unit([0, Math.sin(a) + 0.1, -Math.cos(a)]), l = g.rod * (0.7 + 0.5 * Math.sin((Math.PI * (n + 0.5)) / g.rods)); T.arm(`rod${n}`, [p, add(p, way, r + l * 0.45), add(p, way, r + l)], [r * 0.26, r * 0.13, r * 0.09], bone(k)); }
      T.after.push((net, { R: many, C, more }) => { const list = [], all = many(70, 14); for (let n = 0; n < all; n += 1) { const t = mix(0.17, 0.83, n / (all - 1)) * (N - 1), k = Math.min(N - 2, Math.floor(t)), c = between(line[k], line[k + 1], t - k), p = add(c, [(T.lot(n, 3) - 0.5) * r * 1.3, -r * 0.62, 0]); list.push({ p, long: p[1] * (g.curtain + 0.22 * T.lot(n, 8)), r: r * 0.030, by: [[bone(k), 1]], sway: 0.05 }); } threads(net, C, list, more ? 4 : 3); });
    },
  },
};

/** How it looks at a place, from `g.coat`. Nothing is painted on: dark above, pale below, darker where it is used, and a grain that follows its skin. */
const painter = (g, T, tall) => {
  const C = g.coat, s = g.seed, k = C.size; const folds = (x, y, z) => { let first = 0, next = 0, turn = 0; for (const f of T.folds) { const q = [x - f.at[0], y - f.at[1], z - f.at[2]], l = length(q); if (l > f.r * 2.2) continue; const a = f.much * Math.exp(-((l / f.r) ** 2)); if (a > first) { next = first; first = a; turn = (TURN * dot(q, f.d)) / f.wave; } else if (a > next) next = a; } return [turn, Math.max(0, first - next)]; };
  return ([x, y, z], n, main, lit) => {
    const { tag } = main, big = noise3(x / k, y / k, z / k, s) - 0.5, small = noise3((x / k) * 4.1, (y / k) * 4.1, (z / k) * 4.1, s + 5) - 0.5, up = clamp(0.5 + 0.5 * n[1] + big * 0.9), dark = /organ|hand|cord/.test(tag), limb = /leg|foot|arm|rib/.test(tag); let c = between(C.belly, C.side, smooth(0.12, 0.55, up)); c = between(c, C.back, smooth(0.5, 0.95, up)); if (limb) c = between(c, C.legs, 0.35 + 0.5 * smooth(0.55, 0.05, y / tall)); if (dark) c = between(c, C.inner, 0.75); if (tag === "bag") c = between(c, C.belly, 0.35);
    c = between(c, C.dust, 0.55 * smooth(0.16, 0, y / tall) * (g.floats ? 0 : 1)); c = c.map((v) => v * (0.82 + 0.75 * big + 0.45 * small + 0.18));
    const hard = C.hard * smooth(0.35, 0.8, up) + (limb ? 0.35 : 0), [turn, deep] = folds(x, y, z); return { colour: c, own: [-1, -1, clamp(hard, 0, 2), 0, turn, deep, limb ? 0.5 : 0.15, 12] };
  };
};
/** All of it, as grow() gives it. `fine`: 1 from close by, 0.5, 0.2 from far off. */
export const growForm = (given, fine = 1) => {
  const g = { ...given, ...given.own };
  const T = workshop(g), form = FORMS[g.form]; form.make(g, T); const C = g.coat, { prims, bones, cuts } = T, more = fine > 0.6, mid = fine > 0.3, R = (n, least = 3) => Math.max(least, Math.round(n * (more ? 1 : mid ? 0.6 : 0.34)));
  let low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; for (const p of prims) for (const [q, r] of [[p.a, p.ra], [p.b, p.rb]]) { low = low.map((v, n) => Math.min(v, q[n] - r)); high = high.map((v, n) => Math.max(v, q[n] + r)); } const span = Math.cbrt((high[0] - low[0]) * (high[1] - low[1]) * (high[2] - low[2]));
  const base = fieldOf(prims); for (const { from, way, r } of T.pit || []) { const p = comesOut(base, from, unit(way), span); if (p) cuts.push({ at: p, r, k: r * 0.5 }); }
  const cell = more ? Math.min(span / 76, Math.max(span / 150, T.thin * 0.82)) : mid ? Math.min(span / 38, Math.max(span / 68, T.thin * 1.25)) : Math.min(span / 26, Math.max(span / 48, T.thin * 1.5)), net = createNet(bones.map((one) => one.name)), made = skinOf({ prims, cuts: mid ? cuts : [] }, { cell, shade: span * 0.06 }); net.skin(made, painter(g, T, high[1]));
  const field = fieldOf(prims, cuts), held = (p) => movedBy(prims, ...p).by; for (const one of T.after) one(net, { more, mid, R, C, field, held });
  const all = net.done(); let long = [1e9, -1e9], tall = 0; for (let n = 0; n < all.at.length; n += 3) { tall = Math.max(tall, all.at[n + 1]); long = [Math.min(long[0], all.at[n + 2]), Math.max(long[1], all.at[n + 2])]; }
  return { net: all, bones, size: { long: long[1] - long[0], high: tall, front: long[1], rear: long[0] }, eye: tall * 0.7 };
};

/** How one of them goes, for gait.js. */
export const formGait = (given) => {
  const g = { ...given, ...given.own };
  const F = FORMS[g.form], beat = F.beat ? { ...F.beat } : {}, many = typeof F.legs === "number" ? g.legs : 0; for (let n = 0; n < many; n += 1) beat["ABCDEFG"[n]] = ((n * (many % 2 ? 2 : 1)) / many + (many % 2 ? 0 : (n % 2) * 0.5)) % 1; for (let n = 1; n <= (F.pairs || 0); n += 1) { const at = F.pairs === 1 ? 0 : F.pairs === 2 ? [0.25, 0][n - 1] : ((F.pairs - n) * 0.56) % 1; beat[`L${n}`] = at; beat[`R${n}`] = (at + 0.5) % 1; }
  const size = given.size, step = g.step || size * 0.3 * g.stride; return { beat, down: {}, stands: F.stands || 0.6, step, lift: step * (F.heavy ? 0.16 : 0.34), bob: step * 0.02, does({ turn, wave, root, by }, m, s, how) {
    const X = AXIS[0], Y = AXIS[1], Z = AXIS[2], looks = how.looks || 0, calls = Math.max(how.calls || 0, how.jaw || 0); if (F.floats) { root.position.y += size * 0.05 * wave(0.45) + size * 0.02 * wave(0.9, 1); root.quaternion.setFromAxisAngle(X, 0.05 * m + 0.03 * wave(0.4)); }
    const opens = 0.5 + 0.5 * wave(0.42); turn("thorax", Y, looks * 0.3 + 0.05 * Math.sin(s) * m, X, 0.02 * wave(0.8));
    for (const name of Object.keys(by)) { const cut = name.indexOf("~"); if (cut < 0) continue; const kind = name.slice(0, cut).replace(/\d+$/, ""), own = Number(name.slice(0, cut).replace(/\D/g, "")) || 0, at = Number(name.slice(cut + 1)), [a, b, rate] = F.sways[kind] || [0.05, 0.05, 0.8];
      if (kind === "hand") { const q = TURN * ((own + 0.5) / g.fingers), o = (at === 1 ? 0.10 + 0.34 * opens + 0.4 * calls : 0.05 + 0.14 * opens) * (at === 3 ? 0.6 : 1); turn(name, X, o * Math.cos(q), Z, -o * Math.sin(q)); continue; }
      turn(name, Z, a * (wave(rate, own * 1.9 - at * 0.8) + 0.4 * Math.sin(s - at * 0.7) * m), X, b * wave(rate * 0.83, own * 2.7 - at * 0.8 + 1) + (g.floats ? 0.06 * m : 0.02 * m)); }
  } };
};
let AXIS = []; /** three's axes, handed in by body.js, so that this file stays free of it. */
export const giveAxes = (list) => { AXIS = list; };
