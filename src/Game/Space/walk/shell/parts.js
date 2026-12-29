/*! Open Historia — what the city of the Ouranth is built from: houses like folded wings that hang over the ground, ribs, the beds of the sleepers and the ring © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything is drawn after their own bodies: long petals that end in a point, crescents, thin rings of gold. Nothing they live in stands: it hangs a little over the ground, as they do. The houses face −z at turn 0.
import { builder, circle } from "../shapes.js";
import { hash } from "../../ground/land.js";
import { HUES, SHELL_KIND } from "./look.js";
import { BEAMS, DECK, PLATES, WATCH } from "./plan.js";

const { pearl, gold, deck, beam, glass, gem, lamp, dish } = SHELL_KIND, TURN = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const minus = (a, b) => a.map((v, n) => v - b[n]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
/** A bent sheet that faces away from `from(v)`. */
const facing = (b, at, nu, nv, from, kind, hex, more = {}) => {
  const e = 0.01, [u, v] = [0.37, 0.5], n = cross(minus(at(u + e, v), at(u - e, v)), minus(at(u, v + e), at(u, v - e))), good = dot(n, minus(at(u, v), from(v))) > 0, { skin = (p, q) => [p, q] } = more;
  return b.sheet(good ? at : (p, q) => at(1 - p, q), nu, nv, kind, hex, { ...more, skin: good ? skin : (p, q) => skin(1 - p, q) });
};
/** A long thing along `path(t)`: `across(t)`: the way its broad side lies; `wide`, `thick`: half of each, by t. Its edges are sharp. */
const blade = (b, path, across, wide, thick, sides, steps, kind, hex, luck = 0) => {
  const rows = Array.from({ length: steps + 1 }, (_, n) => { const t = n / steps, p = path(t), way = unit(minus(path(Math.min(1, t + 0.01)), path(Math.max(0, t - 0.01)))), a0 = across(t), a = unit(minus(a0, way.map((w) => w * dot(a0, way)))), c = cross(way, a); return { p, a, c, w: wide(t), k: thick(t) }; }); let far = 0; const run = rows.map(({ p }, n) => { if (n) far += Math.hypot(...minus(p, rows[n - 1].p)); return far; });
  const at = (u, v) => { const f = clamp(v) * steps, i = Math.min(steps - 1, Math.floor(f)), g = f - i, one = (r) => { const x = Math.cos(u * TURN), y = Math.sin(u * TURN), s = Math.sign(y) * Math.abs(y) ** 1.35; return r.p.map((o, n) => o + r.a[n] * x * r.w + r.c[n] * s * r.k); }, p = one(rows[i]), q = one(rows[i + 1]); return p.map((o, n) => mix(o, q[n], g)); };
  return facing(b, at, sides, steps, (v) => rows[Math.round(v * steps)].p, kind, hex, { luck, skin: (u, v) => [u * 2 * Math.max(rows[0].w, rows[steps >> 1].w), run[Math.round(v * steps)]] });
};
const wire = (b, path, r, steps, hex = HUES.gold, kind = gold, sides = 5) => blade(b, path, (t) => { const w = unit(minus(path(Math.min(1, t + 0.01)), path(Math.max(0, t - 0.01)))); return Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; }, () => r, () => r, sides, steps, kind, hex, 0.4);
const hoop = (b, x, y, z, r, thin, steps = 48, { tilt = 0, from = 0, to = TURN } = {}) => wire(b, (t) => { const a = mix(from, to, t), px = Math.cos(a) * r, pz = Math.sin(a) * r; return [x + px, y + px * Math.sin(tilt), z + pz]; }, thin, steps);
/** A star with four long points, as they wear on their rings. */
const point = (b, [x, y, z], s) => { for (const [dx, dy, dz, l] of [[0, 1, 0, 1], [0, -1, 0, 1], [1, 0, 0, 0.55], [-1, 0, 0, 0.55], [0, 0, 1, 0.55], [0, 0, -1, 0.55]]) b.bar([x, y, z], [x + dx * s * l, y + dy * s * l, z + dz * s * l], s * 0.10, gold, HUES.gold, { sides: 4, r2: 0.002 }); return b; };
/** The dish in the ground a thing hangs over. */
const under = (b, x, z, r, low) => { const n = low ? 20 : 56, rings = low ? [0, 1] : [0, 0.33, 0.66, 1]; for (let k = 0; k < rings.length - 1; k += 1) { const at = (u, v) => { const a = u * TURN, q = mix(rings[k], rings[k + 1], v) * r; return [x + Math.cos(a) * q, 0.06 + 0.22 * rings[k + 1] ** 2, z + Math.sin(a) * q]; }; facing(b, at, n, 1, () => [x, -9, z], dish, HUES.slate, { luck: 0.3, skin: (_, v) => [mix(rings[k], rings[k + 1], v), k] }); } const ring = circle(x, z, r * 1.02, n); b.walls(ring, 0, 0.28, dish, HUES.dark, {}); if (!low) hoop(b, x, 0.30, z, r * 1.0, 0.07, n); return b; };

/**
 * A house: petals folded round whoever sleeps in it. h: how tall, r: how wide, n: how many petals, foot: how high over the ground its point hangs, `lean`: how far the tips stand off, `core`: how much of it is glass.
 */
const bud = (b, { x = 0, z = 0, h, r, n, foot, lean = 0.3, core = 0.74, low = false, luck = 0, ajar = 0 }) => {
  const line = (v) => r * Math.sin(Math.PI * clamp(v * 0.94 + 0.012) ** 0.86) ** 0.92 * (1 - 0.18 * v), [nu, nv] = low ? [3, 9] : [9, 30];
  for (let k = 0; k < n; k += 1) {
    const a0 = (k / n) * TURN + (k % 2 ? 0.04 : 0), outer = k % 2, tall = outer ? 0.90 : 1, half = (Math.PI / n) * 1.24, from = outer ? 0.02 : 0.0;
    const place = (s, v) => { const q = from + (tall - from) * v, narrow = Math.sin(Math.PI * clamp(v * 0.90 + 0.06)) ** 0.62 * (1 - smooth(0.70, 1, v) * 0.97), tip = Math.max(0, v - 0.62), R = line(q) * (1 + 0.10 * outer) + 0.10 * r * (1 - s * s) * narrow + 0.07 * r * s ** 4 * narrow + lean * r * tip * tip * 7 + ajar * r * v * v, a = a0 + s * half * narrow; return [x + Math.sin(a) * R, foot + h * q, z - Math.cos(a) * R]; };
    facing(b, (u, v) => place(u * 2 - 1, v), nu, nv, (v) => [x, foot + h * v, z], pearl, HUES.pearl, { luck: (luck + k * 0.17) % 1, thick: low ? 0 : 0.012 * h, both: low, inner: [pearl, HUES.pearl], skin: (u, v) => [(u * 2 - 1) * r * 0.8, v * h * 0.55] });
    if (!low) { for (const s of [-1, 1]) wire(b, (t) => place(s, 0.03 + 0.95 * t), 0.0030 * h + 0.02, 24, HUES.gold, gold, 4); wire(b, (t) => { const p = place(0, 0.05 + 0.90 * t), o = [p[0] - x, 0, p[2] - z]; return [p[0] + o[0] * 0.012, p[1], p[2] + o[2] * 0.012]; }, 0.0022 * h + 0.015, 20, HUES.gold, gold, 4); }
  }
  const sides = low ? 8 : 22; facing(b, (u, v) => { const q = 0.06 + 0.80 * v, a = u * TURN, R = line(q) * core; return [x + Math.cos(a) * R, foot + h * q, z + Math.sin(a) * R]; }, sides, low ? 6 : 18, (v) => [x, foot + h * v, z], glass, HUES.glass, { luck, skin: (u, v) => [Math.sin(u * TURN * 1) * 0.9, v] });
  // (The point it hangs by, and the rings that go round it.)
  if (low) return b; b.lathe(x, z, [[foot - h * 0.075, 0.004 * h], [foot + h * 0.01, 0.013 * h], [foot + h * 0.05, 0.004 * h]], gem, "#b9a2ff", { sides: 8 }); hoop(b, x, foot + h * 0.30, z, r * 1.42, 0.0026 * h + 0.03, 56, { tilt: 0.10 }); point(b, [x + r * 1.42, foot + h * 0.30 + r * 1.42 * Math.sin(0.10), z], 0.035 * h); return b;
};
/** A crescent, open above, as they carry on their backs. `gap`: half of what is open; `wide`: half as wide as it is below. Thorns stand out of it. */
const crescent = (b, { x = 0, y, z = 0, r, wide, thick, gap, low = false, thorns = 9, luck = 0.5, line = true }) => {
  const at = (t, q = r) => { const a = -Math.PI / 2 + mix(-1, 1, t) * (Math.PI - gap); return [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; }, full = (t) => Math.sin(Math.PI * clamp(t, 0.012, 0.988)) ** 0.75;
  blade(b, (t) => at(t, r + wide * 0.8 * full(t)), (t) => minus(at(t, r * 2), at(t)), (t) => wide * full(t), (t) => thick * full(t), low ? 6 : 16, low ? 20 : 96, pearl, HUES.pearl, luck);
  if (line) { wire(b, (t) => at(mix(0.015, 0.985, t), r - wide * 0.24), wide * 0.035 + 0.02, low ? 20 : 96); }
  if (!low) for (let k = 0; k < thorns; k += 1) { const t = (k + 0.5) / thorns, a = -Math.PI / 2 + mix(-1, 1, t) * (Math.PI - gap), o = [Math.cos(a), Math.sin(a), 0], s = [-o[1], o[0], 0], side = t < 0.5 ? -1 : 1, foot = at(t, r + wide * 1.5 * full(t)), long = wide * (0.8 + 1.3 * full(t)); blade(b, (v) => foot.map((p, m) => p + o[m] * long * v + s[m] * side * long * 0.7 * v * v), () => s, (v) => wide * 0.26 * (1 - v) ** 0.8 + 0.01, (v) => thick * 0.40 * (1 - v) + 0.01, 8, 10, pearl, HUES.pearl, luck); }
  return b;
};
/**
 * A house after their own body: a slender bud, from whose shoulders long wings hang down all round and stand off like a robe; every wing ends in a point over the ground. h: how tall, `out`: how far the wings stand off, n: how many.
 */
const robe = (b, { h, out, n, foot, wide = 0.052, low = false, luck = 0, crown = 7 }) => {
  bud(b, { h, r: h * 0.082, n: 6, foot, lean: 0.10, low, luck, core: 0.80 });
  for (let k = 0; k < n; k += 1) {
    const a = ((k + 0.5) / n) * TURN, long = k % 3 === 1 ? 1 : k % 3 === 2 ? 0.78 : 0.60, start = 0.74 - 0.05 * (k % 3), far = out * (0.80 + 0.20 * long), w = [Math.cos(a), 0, Math.sin(a)];
    const at = (t) => { const R = h * (0.040 + far * Math.sin(Math.PI * Math.min(1, t * 1.18) * 0.5) ** 0.85 + 0.075 * Math.max(0, t - 0.72) ** 1.5 * 6), y = foot + h * (start + 0.055 * Math.sin(Math.PI * Math.min(1, t * 2.6)) - (start - 0.03) * long * t ** 1.55); return [Math.sin(a) * R, y, -Math.cos(a) * R]; };
    const broad = (t) => h * wide * (Math.sin(Math.PI * clamp(0.10 + 0.90 * t)) ** 0.75 * (0.55 + 0.75 * t) + 0.002), thick = (t) => h * 0.0085 * (Math.sin(Math.PI * clamp(0.10 + 0.90 * t)) + 0.05);
    blade(b, at, () => w, broad, thick, low ? 5 : 12, low ? 8 : 30, pearl, k % 3 ? HUES.pearl : HUES.violet, (luck + k * 0.13) % 1);
    // (On every long wing a window, long and pointed as the violet stones on their own bodies.)
    if (long === 1) for (const [t0, big] of [[0.20, 1], [0.46, 0.72]]) { const p = at(t0), q = at(t0 + 0.02), d = unit(minus(q, p)), o = unit(cross(d, w)), sign = o[1] > 0 || dot(o, [Math.sin(a), 0, -Math.cos(a)]) > 0 ? 1 : -1, L = h * 0.062 * big, W = h * 0.019 * big, D = thick(t0) + h * 0.004; const lens = (u, v) => { const y = v * 2 - 1, r = (1 - y * y) ** 0.8, x = Math.cos(u * TURN) * r, z = Math.sin(u * TURN) * r; return p.map((c, m) => c + d[m] * y * L + w[m] * x * W + o[m] * sign * z * D * 1.25); }; facing(b, lens, low ? 6 : 14, low ? 4 : 12, (v) => p.map((c, m) => c + d[m] * (v * 2 - 1) * L), gem, "#a58cff", { luck: 0.5 }); if (!low) wire(b, (t) => { const e = t * TURN; return p.map((c, m) => c + d[m] * Math.sin(e) * L * 1.06 + w[m] * Math.cos(e) * Math.abs(Math.cos(e)) ** 0.6 * W * 1.12 + o[m] * sign * D * 0.95); }, 0.0022 * h, 24, HUES.gold, gold, 4); }
    if (low) continue;
    for (const s of [-1, 1]) wire(b, (t) => at(0.02 + 0.97 * t).map((p, m) => p + w[m] * s * broad(0.02 + 0.97 * t)), 0.0019 * h + 0.015, 24, HUES.gold, gold, 4);
  }
  // (Thorns stand up from the shoulders, as from theirs.)
  for (let k = 0; k < crown; k += 1) { const a = (k / crown) * TURN, l = h * (k % 2 ? 0.115 : 0.17); blade(b, (t) => { const R = h * 0.062 + l * (0.62 * t - 0.25 * t * t); return [Math.sin(a) * R, foot + h * 0.70 + l * t * (0.75 + 0.5 * t), -Math.cos(a) * R]; }, () => [Math.cos(a), 0, Math.sin(a)], (t) => h * 0.012 * (1 - t) ** 0.8 + 0.01, (t) => h * 0.006 * (1 - t) + 0.01, low ? 4 : 8, low ? 3 : 10, pearl, HUES.pearl, 0.3); }
  if (!low) { b.bar([0, foot + h * 0.97, 0], [0, foot + h * 1.10, 0], 0.003 * h, gold, HUES.gold, { sides: 5, r2: 0.01 }); point(b, [0, foot + h * 1.055, 0], h * 0.035); } return b;
};
const KINDS = [
  [(b, low) => robe(b, { h: 60, out: 0.135, n: 9, foot: 4.5, low, luck: 0.21 }), 9],
  [(b, low) => { robe(b, { h: 60, out: 0.165, n: 9, foot: 5, low, luck: 0.47 }); crescent(b, { y: 5 + 60 * 0.80, z: 4.2, r: 14, wide: 1.9, thick: 0.9, gap: 0.55, low, thorns: 7 }); }, 10],
  [(b, low) => robe(b, { h: 38, out: 0.27, n: 12, foot: 3, wide: 0.066, low, luck: 0.63, crown: 9 }), 11],
];
export const houses = (low) => KINDS.map(([make, r]) => { const b = builder(); make(b, low); under(b, 0, 0, r, low); b.hold(circle(0, 0, 5, 12)); return { shapes: [b.done()] }; });

/** The bed of one sleeper: a shell of pearl, open to −z, with glass before it. The sleeper is put in by scene.js. */
export const BED = Object.freeze({ foot: 1.0, high: 5.7, r: 1.62 });
export const bed = (low) => {
  const b = builder(), { foot, high, r } = BED, line = (v) => r * Math.sin(Math.PI * clamp(v * 0.95 + 0.01) ** 0.80) ** 0.85, back = (u, v) => { const a = mix(-1, 1, u) * 2.05, R = line(v) * (1.04 + 0.05 * Math.cos(a * 3)); return [Math.sin(a) * R * 0.94, foot + high * v, Math.cos(a) * R * 1.05]; };
  facing(b, back, low ? 8 : 24, low ? 8 : 26, (v) => [0, foot + high * v, 0], pearl, HUES.pearl, { luck: 0.35, thick: 0.10, inner: [pearl, "#8d86a8"], skin: (u, v) => [u * 9, v * high] });
  for (const u of [0, 1]) wire(b, (t) => back(u, 0.01 + 0.97 * t), 0.055, low ? 8 : 30); for (const k of low ? [] : [0.25, 0.5, 0.75]) wire(b, (t) => { const p = back(k, 0.05 + 0.88 * t); return [p[0] * 1.04, p[1], p[2] * 1.04]; }, 0.035, 22);
  // (Two folded wings beside it, and a small crescent over it.)
  for (const s of [-1, 1]) blade(b, (t) => [s * (1.2 + 1.45 * Math.sin(Math.PI * t * 0.82)), foot + 0.2 + 7.0 * t, 1.1 - 0.9 * t], () => [s * 0.35, 0, 1], (t) => 0.95 * Math.sin(Math.PI * clamp(0.08 + 0.92 * t)) ** 0.8 + 0.01, (t) => 0.10 * Math.sin(Math.PI * clamp(0.08 + 0.92 * t)) + 0.01, low ? 4 : 10, low ? 6 : 24, pearl, HUES.pearl, 0.6);
  crescent(b, { y: foot + high + 1.45, z: 0.35, r: 1.15, wide: 0.15, thick: 0.07, gap: 0.7, low: true }); b.lathe(0, 0, [[foot - 0.55, 0.02], [foot - 0.05, 0.16], [foot + 0.30, 0.05]], gem, "#b9a2ff", { sides: 8 }); under(b, 0, 0, 2.3, low); b.hold(circle(0, 0, 2.2, 12)); return { shapes: [b.done()] };
};
/** The glass before a sleeper, drawn on its own because one looks through it. */
export const pane = () => { const b = builder(), { foot, high, r } = BED, line = (v) => r * Math.sin(Math.PI * clamp(v * 0.95 + 0.01) ** 0.80) ** 0.85; facing(b, (u, v) => { const a = mix(-1, 1, u) * 1.10, R = line(v); return [Math.sin(a) * R * 0.94, foot + high * v, -Math.cos(a) * R * 0.90]; }, 18, 24, (v) => [0, foot + high * v, 0], glass, HUES.glass, { luck: 0.3, skin: (u, v) => [u * 2 - 1, v] }); return b.done(); };

/** One pair of the hall's ribs, across the way at z = 0: they rise from the ground, bow out and come in again, and never quite meet. */
export const ribs = (low) => {
  const b = builder(); for (const s of [-1, 1]) {
    const at = (t) => { const f = mix(-0.42, 1.30, t); return [s * (31 * Math.cos(f) - 4.5 * smooth(0.86, 1, t) * -1), Math.max(-0.4, 15.5 + 37 * Math.sin(f)), 0]; }, slim = (t) => (1 - t) ** 0.62;
    blade(b, at, () => [0, 0, 1], (t) => 1.75 * slim(t) + 0.03, (t) => 1.05 * slim(t) + 0.03, low ? 6 : 14, low ? 12 : 52, pearl, HUES.pearl, 0.15 + 0.1 * s); if (low) continue;
    for (const e of [-1, 1]) wire(b, (t) => { const p = at(t * 0.985); return [p[0], p[1], e * (1.75 * slim(t * 0.985) + 0.05)]; }, 0.085, 44); const cut = 1.10; wire(b, (t) => { const p = at(t * 0.97), k = cut * slim(t * 0.97), f = mix(-0.42, 1.30, t * 0.97); return [p[0] - s * Math.cos(f) * k, p[1] - Math.sin(f) * k, 0]; }, 0.10, 44);
    for (const [t, l] of [[0.24, 5.2], [0.42, 6.4], [0.60, 5.4], [0.77, 3.8]]) { const p = at(t), f = mix(-0.42, 1.30, t), o = [s * Math.cos(f), Math.sin(f), 0], up = [-s * Math.sin(f), Math.cos(f), 0]; blade(b, (v) => p.map((q, m) => q + o[m] * (0.5 + l * v) + up[m] * l * 0.95 * v * v), () => up, (v) => 1.0 * (1 - v) ** 0.7 + 0.01, (v) => 0.34 * (1 - v) + 0.01, 8, 12, pearl, HUES.pearl, 0.4); }
    // (A lamp of violet glass hangs from every tip.)
    const end = at(1); b.bar(end, [end[0], end[1] - 3.2, 0], 0.03, gold, HUES.gold, { sides: 4 }); b.lathe(end[0], 0, [[end[1] - 6.2, 0.02], [end[1] - 5.0, 0.42], [end[1] - 3.9, 0.30], [end[1] - 3.1, 0.03]], gem, "#b9a2ff", { sides: 10 });
  } return { shapes: [b.done()] };
};

/** The ring and the watch in it. */
const watch = (b) => {
  const { z, high, r } = WATCH; crescent(b, { y: high, z, r, wide: 10, thick: 4.2, gap: 0.66, thorns: 15, luck: 0.5 });
  // (Two thin rings of gold, whole ones, hang in the great one a little askew; small stars mark where the work was to go on.)
  for (const [q, tilt, turn, thin] of [[r * 0.80, 0.16, 0, 0.42], [r * 0.70, -0.20, 0.5, 0.28]]) { const at = (t) => { const a = t * TURN, px = Math.cos(a) * q, py = Math.sin(a) * q; return [px, high + py, z + py * tilt + px * tilt * turn]; }; wire(b, at, thin, 120); for (const t of [0.125, 0.375, 0.625, 0.875]) point(b, at(t), 6.5); }
  // (The mast she hangs over: a stem of petals drawn out long.)
  for (let k = 0; k < 6; k += 1) { const a0 = (k / 6) * TURN + 0.3; blade(b, (t) => { const q = 15 * (1 - t) ** 5 + 2.0 + 1.1 * Math.sin(Math.PI * t) + 9 * Math.max(0, t - 0.86) ** 1.4 * 8, a = a0 + t * 0.9; return [Math.sin(a) * q, t * (high - 13), z - Math.cos(a) * q]; }, (t) => { const a = a0 + t * 0.9; return [Math.cos(a), 0, Math.sin(a)]; }, (t) => 1.6 * (1 - t) ** 1.5 + 0.9 * (1 - smooth(0.9, 1, t)) + 0.05, (t) => 0.7 * (1 - t) + 0.12, 10, 60, pearl, HUES.pearl, 0.1 * k); }
  facing(b, (u, v) => { const a = u * TURN; return [Math.cos(a) * 1.3, v * (high - 16), z + Math.sin(a) * 1.3]; }, 14, 6, (v) => [0, v * high, z], gold, HUES.gold, {}); b.lathe(0, z, [[high - 14, 0.4], [high - 12.5, 6.8], [high - 12, 7.0], [high - 11.7, 6.6]], pearl, HUES.pearl, { sides: 40 }); b.flat(circle(0, z, 6.6, 40), high - 11.7, dish, HUES.slate, {}); hoop(b, 0, high - 11.5, z, 6.9, 0.12, 60);
  b.lathe(0, z, [[high - 3.0, 0.02], [high - 0.9, 1.25], [high, 1.55], [high + 0.9, 1.25], [high + 4.2, 0.02]], lamp, HUES.lamp, { sides: 20 });
  under(b, 0, z, 44, false); under(b, 0, z, 24, false); return b;
};
/** A beam of three great pipes with struts between them. */
const truss = (b, { x, z, high, half }) => {
  const at = (k, y) => { const a = (k / 3) * TURN + Math.PI / 6; return [x + Math.cos(a) * half, y, z + Math.sin(a) * half]; }, step = half * 1.8, many = Math.floor(high / step); for (let k = 0; k < 3; k += 1) { const end = high - 60 * hash(k, x, 501); blade(b, (t) => at(k, t * end - 2), () => [1, 0, 0], () => 2.5, () => 2.5, 8, many, beam, HUES.slate, 0.2); for (let n = 0; n < many - 1; n += 1) { const y = n * step; b.bar(at(k, y), at(k + 1, y + step), 0.85, beam, HUES.dark, { sides: 6 }); b.bar(at(k, y + step), at(k + 1, y + step), 0.85, beam, HUES.dark, { sides: 6 }); } }
  return b;
};
/** One plate of the shell: three-sided, with a rim and ribs on its back; `tilt`: 0 lying, 1 upright. */
const plate = (b, { x, y, z, s, turn, tilt }) => {
  const e = tilt * Math.PI * 0.5, put = ([px, py, pz]) => { const Y = py * Math.cos(e) + pz * Math.sin(e), Z = -py * Math.sin(e) + pz * Math.cos(e); return [x + px * Math.cos(turn) - Z * Math.sin(turn), y + Y, z + px * Math.sin(turn) + Z * Math.cos(turn)]; }, three = [0, 1, 2].map((k) => { const a = (k / 3) * TURN + Math.PI / 2; return [Math.cos(a) * s, 0, Math.sin(a) * s]; }), up = (o) => (p) => put([p[0], o, p[2]]), top = three.map(up(1.4)), low = three.map(up(-1.4));
  b.quad([top[0], top[2], top[1], top[0]], beam, HUES.slate, { both: true, on: [[0, 0], [s * 1.7, 0], [s * 0.86, s * 1.5], [0, 0]] }); b.quad([low[0], low[1], low[2], low[0]], beam, HUES.dark, { both: true, on: [[0, 0], [s * 1.7, 0], [s * 0.86, s * 1.5], [0, 0]] });
  for (let k = 0; k < 3; k += 1) { const m = (k + 1) % 3; b.quad([low[k], low[m], top[m], top[k]], beam, HUES.slate, { both: true }); b.bar(low[k], low[m], 1.1, beam, HUES.slate, { sides: 6 }); b.bar(low[k], put([0, -1.4, 0]), 0.7, beam, HUES.dark, { sides: 6 }); } return b;
};
/** All of which there is only one. */
export const cityParts = () => {
  const ring = watch(builder()).done(), far = builder(), ground = builder(); for (const one of BEAMS) truss(far, one); for (const one of PLATES) plate(far, one);
  for (let n = 0; n < 9; n += 1) plate(far, { x: 330, y: 2.2 + n * 3.4, z: DECK.north + 108, s: 30, turn: 0, tilt: 0 });
  const { north, south, side } = DECK; ground.quad([[-side, 0, south], [side, 0, south], [side, 0, north], [-side, 0, north]], deck, HUES.slate, {}); ground.quad([[side, 0, north], [side, -260, north + 60], [-side, -260, north + 60], [-side, 0, north]], beam, HUES.dark, { both: true }); ground.quad([[-side, 0, south], [-side, -400, south - 20], [side, -400, south - 20], [side, 0, south]], beam, HUES.dark, { both: true });
  // (A low rim runs along the edge over the star.)
  ground.box(0, north + 3, side, 3, 0, 2.6, beam, HUES.slate, {}); return { shapes: [ring], far: [far.done()], ground: [ground.done()] };
};

