/*! Open Historia — what stands and lies at the finds of an empty planet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Built like kit.js, in metres, each with its foot at 0. Given to scene.js createMade as `shapes`.
import { hash, mix, soft, step } from "../noise.js";
import { blend, createNet, OF } from "../net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine)), near = (...far) => far;
const GOLD = "#ffa850", STONE = [[0, "#2b211e"], [0.5, "#43322c"], [1, "#5d463b"]], stoneAt = blend(STONE), ASLEEP = "#1a1413";
/** Dark stone, worn lighter at its edges, with the desert's dust against its foot. */
const old = (seed, high = 1.6) => { const dust = blend([[0, "#a8603c"], [1, "#a8603c"]])(0); return (x, y, z, edge = 0) => { const c = stoneAt(0.25 + 0.55 * soft(x * 0.8 + z * 0.9 + 40, y * 0.5 + 40, seed) + edge * 0.35), k = step(high, 0, y) * 0.75; return c.map((v, n) => mix(v, dust[n], k)); }; };
const box = (n, [x, y, z], [w, h, d], hue, kind = OF.plain, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn), at = (a, b, e) => { const px = a * w * 0.5, pz = e * d * 0.5; return [x + c * px - s * pz, y + b * h * 0.5, z + s * px + c * pz]; }; for (const [p, q, r] of [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) n.sheet((u, v) => at(...[0, 1, 2].map((k) => p[k] + q[k] * (u * 2 - 1) + r[k] * (v * 2 - 1))), 1, 1, hue, kind); return n; };

/** A blade of stone nine metres high, four-sided, a little twisted, its head broken off slantwise. Down each broad side runs a line with marks beside it, dark or `lit`. */
const pillar = (lit) => (fine) => {
  const n = createNet().as("rock"), hue = old(5, 1.8), HIGH = 9, half = (t) => [0.95 - 0.34 * t, 0.46 - 0.14 * t], twist = (t) => 0.22 * t, head = (x) => HIGH + x * 0.9;
  const put = (x, y, z) => { const a = twist(y / HIGH), c = Math.cos(a), s = Math.sin(a); return [c * x - s * z, y, s * x + c * z]; }, corners = [[-1, 1], [1, 1], [1, -1], [-1, -1]], rows = less(14, fine, 4);
  for (let k = 0; k < 4; k += 1) { const a = corners[k], b = corners[(k + 1) % 4]; n.sheet((u, v) => { const t = v, [w, d] = half(t), x = mix(a[0], b[0], u) * w, z = mix(a[1], b[1], u) * d, y = v * head(x), chip = 0.05 * (soft(u * 4 + k * 9, v * 16, 7) - 0.5); return put(x * (1 + chip), y - (v === 0 ? 0.8 : 0), z * (1 + chip)); }, less(6, fine, 2), rows, (u, v) => hue(u * 3 + k, v * HIGH, k, Math.abs(u - 0.5) * 2 * 0.8)); }
  n.sheet((u, v) => { const [w, d] = half(1), x = (u * 2 - 1) * w; return put(x, head(x), (1 - v * 2) * d); }, 2, 1, (u) => hue(u, 9, 3, 0.9));
  const kind = lit ? OF.light : OF.plain, tone = lit ? GOLD : ASLEEP;
  for (const side of [-1, 1]) {
    const strip = (x0, x1, y0, y1) => n.sheet((u, v) => { const y = mix(y0, y1, v), x = mix(x0, x1, u) * side; return put(x, y, side * (half(y / HIGH)[1] + 0.045)); }, 1, less(8, fine, 2), tone, kind);
    strip(-0.045, 0.045, 1.1, 8.1); for (let k = 0; k < 11; k += 1) { const y = 1.7 + k * 0.56, l = 0.16 + 0.26 * hash(k, side + 2, 11), s = hash(k, side + 2, 12) > 0.5 ? 1 : -1; strip(Math.min(0.12, 0.12) * s, (0.12 + l) * s, y, y + 0.075); if (hash(k, side + 2, 13) > 0.6) strip((0.05 + l) * s, (0.12 + l) * s, y, y + 0.3); }
  }
  return n.done();
};

export const HALL = Object.freeze({ floor: 0.45, high: 12.4, wide: 11 });
/** A round hall, open to the sky: eight ribs that lean in to a ring of light, walls between some of them, three ways in, lines of light in its floor, and a stand in the middle. */
const hall = (fine) => {
  const n = createNet().as("plates"), hue = old(21, 1.4), floor = old(33, -9), { floor: F, high: H, wide: R } = HALL, round = less(64, fine, 16);
  n.lathe([[-1.2, R + 2.6], [0, R + 2.5], [0.15, R + 2.45], [0.15, R + 1.95], [0.30, R + 1.9], [0.30, R + 1.4], [F, R + 1.35], [F, 7.6], [F, 4.1], [F, 0.02]], round, (u, v) => floor(Math.cos(u * TURN) * 6, 3, Math.sin(u * TURN) * 6, v < 0.7 ? 0.5 : 0.15));
  const spine = (t) => { const a = t * 1.28; return [R * Math.cos(a) ** 0.9 + 1.2 * (1 - Math.cos(a)), F + (H - F - 0.3) * Math.sin(a) ** 0.92 / Math.sin(1.28) ** 0.92]; };
  n.as("rock"); for (let k = 0; k < 8; k += 1) {
    const a = (k / 8) * TURN, c = Math.cos(a), s = Math.sin(a), wide = (t) => 0.62 - 0.36 * t, deep = (t) => 0.95 - 0.60 * t, at = (e, o, t) => { const [r, y] = spine(t), r1 = r + o * deep(t) * 0.5, w = e * wide(t) * 0.5; return [c * r1 - s * w, y + o * deep(t) * 0.25, s * r1 + c * w]; }, rows = less(18, fine, 5);
    for (const [p, q] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) n.sheet((u, v) => at(mix(p[0], q[0], u), mix(p[1], q[1], u), v), 2, rows, (u, v) => hue(k * 3 + u, spine(v)[1], k, Math.abs(u - 0.5) * 1.5), OF.plain, { flip: true });
    n.sheet((u, v) => { const t = 0.05 + 0.9 * v, [x, y, z] = at((u - 0.5) * 0.22, -1, t); return [x - c * 0.04, y - 0.02, z - s * 0.04]; }, 1, rows, GOLD, OF.light, { flip: true });
  }
  // (Walls in five of the eight gaps, leaning as the ribs do. The ways in are the other three.)
  for (const k of [1, 2, 4, 5, 7]) { const top = [3.6, 5.2, 4.4, 6.0, 3.1][[1, 2, 4, 5, 7].indexOf(k)]; for (const inside of [0, 1]) n.sheet((u, v) => { const a = ((k + 0.06 + 0.88 * u) / 8) * TURN, torn = top - 1.1 * soft(u * 5 + k * 7, 3, 41), y = F + v * torn, t = Math.min(1, (y - F) / (H - F)), r = mix(R, R * 0.88, t) - inside * 0.42; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, less(10, fine, 3), less(8, fine, 3), (u, v) => hue(k * 5 + u * 4, v * 6, inside * 7, v * 0.5), OF.plain, { flip: !inside }); n.sheet((u, v) => { const a = ((k + 0.06 + 0.88 * u) / 8) * TURN, torn = top - 1.1 * soft(u * 5 + k * 7, 3, 41), t = Math.min(1, torn / (H - F)), r = mix(R, R * 0.88, t) - v * 0.42; return [Math.cos(a) * r, F + torn, Math.sin(a) * r]; }, less(10, fine, 3), 1, (u) => hue(k + u, 5, 2, 0.9), OF.plain); }
  const ring = (r, y, thick, tone, kind) => n.sheet((u, v) => { const a = u * TURN, b = v * TURN, q = r + Math.cos(b) * thick; return [Math.cos(a) * q, y + Math.sin(b) * thick, Math.sin(a) * q]; }, round, less(8, fine, 4), tone, kind, { flip: true }); const [r1, y1] = spine(1); ring(r1, y1 + 0.1, 0.34, (u) => hue(u * 20, 9, 1, 0.5)); ring(r1 - 0.36, y1 + 0.05, 0.05, GOLD, OF.light);
  const inlay = (r, w) => n.sheet((u, v) => { const a = -u * TURN, q = r + (v - 0.5) * w; return [Math.cos(a) * q, F + 0.012, Math.sin(a) * q]; }, round, 1, GOLD, OF.light, { flip: true, face: () => [0, 1, 0] }); inlay(3.4, 0.07); inlay(8.6, 0.07);
  for (let k = 0; k < 8; k += 1) { const a = (k / 8) * TURN, c = Math.cos(a), s = Math.sin(a); n.sheet((u, v) => { const r = mix(3.4, 9.7, v), w = (u - 0.5) * 0.07; return [c * r - s * w, F + 0.012, s * r + c * w]; }, 1, 6, GOLD, OF.light, { face: () => [0, 1, 0] }); }
  n.as("rock").lathe([[F, 0.95], [F + 0.18, 0.9], [F + 0.2, 0.62], [F + 0.55, 0.42], [F + 0.9, 0.5], [F + 1.0, 0.66], [F + 1.06, 0.66], [F + 1.06, 0.02]], less(20, fine, 8), (u, v) => hue(u * 6, 3, v * 3, 0.6));
  return n.done();
};
/** What lies against its foot: sand, in the ground's own colour. */
const skirt = (fine) => { const n = createNet().as("sand"), hue = blend([[0, "#ffffff"], [1, "#ffffff"]])(0); n.lathe([[-0.9, 21], [-0.1, 18.2], [0.10, 16], [0.22, 14.3], [0.16, 13.2], [-0.6, 12.6]], less(56, fine, 16), () => hue, OF.own, { ruffle: (a) => 0.97 + 0.07 * soft(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9, 51) }); return n.done(); };
/** Eleven marks round a ring that stands on its edge, and a hand of light. */
const clock = (fine) => {
  const n = createNet(), m = "#b88a48", R = 0.24, y = 0.30; n.lathe([[0, 0.15], [0.03, 0.15], [0.05, 0.05], [0.07, 0.03]], less(16, fine, 8), m, OF.metal); for (const [r, t] of [[R, 0.022], [R * 0.62, 0.008]]) n.sheet((u, v) => { const a = u * TURN, b = v * TURN, q = r + Math.cos(b) * t; return [Math.cos(a) * q, y + Math.sin(a) * q, Math.sin(b) * t]; }, less(40, fine, 14), less(8, fine, 4), m, OF.metal, { flip: true });
  for (let k = 0; k < 11; k += 1) { const a = (k / 11) * TURN + Math.PI / 2; n.bar([Math.cos(a) * R * 0.68, y + Math.sin(a) * R * 0.68, 0], [Math.cos(a) * R * 0.9, y + Math.sin(a) * R * 0.9, 0], 0.009, 0.014, less(6, fine, 4), k ? m : GOLD, k ? OF.metal : OF.light); } n.bar([0, y, 0], [R * 0.45, y + R * 0.36, 0], 0.008, 0.005, 5, GOLD, OF.light); n.bar([0, y, -0.03], [0, y, 0.03], 0.022, 0.022, less(8, fine, 5), m, OF.metal); return n.done();
};
/** An orange box with a handle, as ships carry them. */
const recorder = (fine) => { const n = createNet().as("plaster", true), o = "#d96a24"; box(n, [0, 0.27, 0], [0.72, 0.42, 0.46], o); for (const x of [-0.24, 0.24]) box(n, [x, 0.27, 0], [0.07, 0.45, 0.49], "#e9e5da"); n.rope([[-0.2, 0.48, 0], [-0.17, 0.6, 0], [0.17, 0.6, 0], [0.2, 0.48, 0]], 0.022, less(6, fine, 4), "#2a2d30"); box(n, [0.0, 0.3, 0.245], [0.16, 0.09, 0.02], "#ff5030", OF.light); return n.done(); };
/** Iron that fell from the sky: dark, dented, and where it broke, bright. */
const star = (seed) => (fine) => { const n = createNet(), dark = blend([[0, "#15110f"], [0.6, "#3a302a"], [1, "#7a6a5c"]]), bump = (x, y, z) => 0.72 + 0.42 * soft(x * 1.9 + seed, y * 1.9 + z * 1.3 + 9, seed) - 0.16 * step(0.55, 0.8, soft(x * 4 + 3, z * 4 + y * 3 + 7, seed + 1)); n.sheet((u, v) => { const a = -u * TURN, b = (v - 0.5) * Math.PI, x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b), k = bump(x + 2, y + 2, z + 2); return [x * k, y * k * 0.72 + 0.4, z * k]; }, less(36, fine, 10), less(22, fine, 7), (u, v) => dark(0.2 + 0.8 * soft(u * 9, v * 7, seed + 4)), OF.metal); return n.done(); };
/** A backbone with its ribs, half out of the sand, bleached. */
const bones = (fine) => {
  const n = createNet().as("rock", true), pale = blend([[0, "#a5734f"], [0.3, "#d9c19a"], [1, "#efe3c8"]]), hue = (u, v) => pale(0.35 + 0.65 * v), line = (t) => [0.9 * Math.sin(t * 2.6), 0.75 + 0.5 * Math.sin(t * Math.PI), (t - 0.5) * 14];
  for (let k = 0; k < 26; k += 1) { const t = k / 25, [x, y, z] = line(t), r = 0.13 + 0.17 * Math.sin(Math.PI * Math.min(1, t * 1.3 + 0.1)); n.bar([x, y - 0.6 * (t > 0.85 ? t : 0), z - 0.2], [x, y - 0.6 * (t > 0.85 ? t : 0), z + 0.19], r, r * 0.84, less(9, fine, 5), pale(0.7)); if (k > 3 && k < 19 && hash(k, 1, 61) > 0.08) for (const s of [-1, 1]) { const l = 2.3 * Math.sin(Math.PI * (k - 2) / 18) + 0.5, cut = hash(k, s + 3, 62) > 0.75 ? 0.55 : 1, rib = (q) => [x + s * l * 0.95 * Math.sin(q * 2.05), y + 0.95 * l * (Math.sin(q * 1.9 + 0.2) - 0.2) * 0.72 - 1.5 * q * q * (1 - 0.1 * l), z + 0.4 * q]; n.rope(Array.from({ length: 7 }, (_, i) => rib((i / 6) * cut)), 0.085, less(6, fine, 4), pale(0.85)); } }
  // (The skull: long, flat, with two holes.)
  n.sheet((u, v) => { const a = -u * TURN, w = 0.95 * Math.sin(Math.PI * Math.min(0.96, 0.12 + v * 0.8)) ** 0.7 * (1 - 0.45 * v), eye = step(0.10, 0.02, Math.hypot((Math.abs(((u + 0.25) % 1) - 0.5) - 0.16) * 1.1, v - 0.38)); const [x, , z] = line(0); return [x + Math.cos(a) * w * (1 - eye * 0.3), 0.45 + Math.sin(a) * w * 0.55 * (1 - eye * 0.5), z - 0.1 - v * 3.0]; }, less(30, fine, 10), less(18, fine, 6), hue); return n.done();
};
/** { name: [make, how far each fineness is seen, whether it throws a shadow, what is solid] } */
export const SHAPES = Object.freeze({
  findPillar: [pillar(false), near(60, 260, 1600), true, 0], findPillarLit: [pillar(true), near(60, 260, 1600), true, 0], findHall: [hall, near(70, 300, 3000), true, 0], findSkirt: [skirt, near(90, 400, 1400), false, 0], findClock: [clock, near(20, 60, 160), true, 0],
  findRecorder: [recorder, near(30, 100, 260), true, 0], findStar0: [star(3), near(40, 140, 700), true, 0], findStar1: [star(8), near(40, 140, 500), true, 0], findBones: [bones, near(50, 200, 900), true, 0],
});
