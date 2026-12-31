/*! Open Historia — made worlds: how fish keep together, and how jellyfish drift © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every fish has a place of its own in its shoal, and the shoal goes its way; the fish only wants to be at that place, and has to swim there. So the shoal keeps its form, streams round whatever comes near, and closes again behind it.
// Nothing here draws, and nothing is thrown away and made anew while one walks.
import { clamp, hash, mix } from "../noise.js";
import { EACH } from "./light.js";

const TURN = Math.PI * 2, turned = (a) => a - TURN * Math.round(a / TURN);
/** A closed way through points on the water, smooth: at(metres, to) gives [x, z]. */
export const roundOf = (points) => {
  const STEP = 24, all = [], long = [0], n = points.length; for (let k = 0; k < n; k += 1) { const [a, b, c, d] = [-1, 0, 1, 2].map((o) => points[(k + o + n) % n]); for (let i = 0; i < STEP; i += 1) { const t = i / STEP; all.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * (b[q] - c[q]) + d[q] - a[q]) * t * t * t))); } }
  all.push(all[0]); for (let k = 1; k < all.length; k += 1) long.push(long[k - 1] + Math.hypot(all[k][0] - all[k - 1][0], all[k][1] - all[k - 1][1])); const whole = long.at(-1);
  // (Points at even distances, so that nothing has to be searched for: this is asked for every fish and every picture.)
  const many = Math.max(8, Math.ceil(whole / 0.4)), even = new Float32Array((many + 1) * 2); for (let i = 0, a = 0; i <= many; i += 1) { const m = (i / many) * whole; while (a < all.length - 2 && long[a + 1] < m) a += 1; const k = (m - long[a]) / (long[a + 1] - long[a] || 1); even[i * 2] = mix(all[a][0], all[a + 1][0], k); even[i * 2 + 1] = mix(all[a][1], all[a + 1][1], k); }
  return { long: whole, at(s, to) { const m = (((s % whole) + whole) % whole) * (many / whole), a = Math.min(many - 1, Math.floor(m)), k = m - a, o = a * 2; to[0] = even[o] + (even[o + 2] - even[o]) * k; to[1] = even[o + 1] + (even[o + 3] - even[o + 1]) * k; return to; } };
};
/** One shoal. `say`: { many, water, closed, deep: [least, most], size: [least, most], speed, wide, ring: { at, r } or way: [[x, z], …] }. It turns in a ring, or goes a way round. */
export const createShoal = (say, seed) => {
  const { many, water, closed = false, deep, size, speed, ring = null, wide = 1.6, shy = 2.6, long = 5, first = 0 } = say, way = say.way ? roundOf(say.way) : null, W = 12, own = new Float32Array(many * W), list = new Float32Array(many * EACH), p = [0, 0], q = [0, 0], LUCK = 11, lots = Float32Array.from({ length: many * LUCK }, (_, n) => hash(Math.floor(n / LUCK), n % LUCK, seed)), h = (n, k) => lots[n * LUCK + k], big = Float32Array.from({ length: many }, (_, n) => mix(size[0], size[1], h(n, 4) ** 1.6)); let awake = false;
  // (own: 0-2 where it is, 3-5 how it goes, 6 where it heads, 7 how far its waves have run, 8 its bend, 9 how hard it swims, 10 its lean, 11 how frightened.)
  const middle = ring ? ring.at : say.way.reduce((sum, [x, z]) => [sum[0] + x / say.way.length, sum[1] + z / say.way.length], [0, 0]), reach = ring ? ring.r * 1.6 : Math.max(...say.way.map(([x, z]) => Math.hypot(x - middle[0], z - middle[1]))) + wide * 2 + long;
  const want = new Float32Array(6), wish = (n, t) => {
    const a = h(n, 1), b = h(n, 2), c = h(n, 3), breath = 1 + 0.16 * Math.sin(t * 0.31 + seed), drop = water - mix(deep[0], deep[1], clamp(0.5 + (b - 0.5) * (0.9 + 0.2 * Math.sin(t * 0.4 + a * 9))));
    if (ring) { const r = ring.r * Math.sqrt(mix(0.16, 1.15, a)) * breath + 0.12 * ring.r * Math.sin(t * 0.23 + c * 20), w = (speed / Math.max(ring.r * 0.45, r)) * (seed % 2 ? 1 : -1), g = c * TURN + t * w, x = ring.at[0] + ring.r * 0.6 * Math.sin(t * 0.05 + seed), z = ring.at[1] + ring.r * 0.6 * Math.cos(t * 0.037 + seed); want[0] = x + Math.cos(g) * r; want[2] = z + Math.sin(g) * r * 0.8; want[3] = -Math.sin(g) * w * r; want[5] = Math.cos(g) * w * r * 0.8; }
    else { const pace = first * way.long + speed * t + speed * 2.2 * Math.sin(t * 0.21 + seed), s = pace + (c - 0.5) * long * breath * 2 * (0.6 + 0.4 * a) + 0.5 * Math.sin(t * 0.33 + a * 30); way.at(s, p); way.at(s + 0.5, q); const dx = (q[0] - p[0]) * 2, dz = (q[1] - p[1]) * 2, e = 1 - (Math.abs(c - 0.5) * 1.7) ** 2, side = (a - 0.5) * 2 * wide * breath * e + 0.3 * wide * Math.sin(t * 0.27 + b * 20); want[0] = p[0] - dz * side; want[2] = p[1] + dx * side; want[3] = dx * speed; want[5] = dz * speed; }
    want[1] = drop; want[4] = 0;
  };
  const lay = (n, dim) => { const o = n * W, e = n * EACH; list[e] = own[o]; list[e + 1] = own[o + 1]; list[e + 2] = own[o + 2]; list[e + 3] = own[o + 6]; list[e + 4] = clamp(own[o + 4] * 0.8, -0.6, 0.6); list[e + 5] = own[o + 10]; list[e + 6] = big[n] * dim; list[e + 7] = own[o + 7]; list[e + 8] = own[o + 8]; list[e + 9] = h(n, 5); list[e + 10] = water; list[e + 11] = clamp(own[o + 9]) + (closed ? 2 : 0); };
  return {
    list, many, middle, reach, water, get awake() { return awake; }, sleep() { awake = false; },
    /** `t`: the world's time; `fears`: [x, y, z, how near they may come, …], `count` of them; `dim`: 0 to 1, how much of it is there yet. */
    step(t, dt, fears, count, dim) {
      if (!awake || dt > 0.5 || dt < 0) { awake = true; for (let n = 0; n < many; n += 1) { wish(n, t); const o = n * W; for (let k = 0; k < 6; k += 1) own[o + k] = want[k]; own[o + 6] = Math.atan2(want[3], -want[5]); own[o + 7] = h(n, 6); own[o + 8] = own[o + 9] = own[o + 10] = own[o + 11] = 0; lay(n, dim); } return; }
      if (dt === 0) return; const start = Math.sin(t * 0.37 + seed * 2.1) > 0.992 ? 1 : 0;
      for (let n = 0; n < many; n += 1) {
        const o = n * W; wish(n, t); let ax = (want[0] - own[o]) * 1.5 + (want[3] - own[o + 3]) * 2.2, ay = (want[1] - own[o + 1]) * 1.6 - own[o + 4] * 2.4, az = (want[2] - own[o + 2]) * 1.5 + (want[5] - own[o + 5]) * 2.2, fright = own[o + 11] * Math.exp(-dt * 1.7);
        for (let k = 0; k < count; k += 1) { const x = own[o] - fears[k * 4], y = own[o + 1] - fears[k * 4 + 1], z = own[o + 2] - fears[k * 4 + 2], r = fears[k * 4 + 3] + shy, d2 = x * x + z * z + y * y * 0.3; if (d2 > r * r) continue; const d = Math.sqrt(d2) || 1, f = 1 - d / r, push = 60 * f * f + 14 * f; ax += (x / d) * push; az += (z / d) * push; ay -= 2.5 * f; fright = Math.max(fright, Math.min(1, f * 2.2)); }
        if (start && h(n, 9) < 0.5) { const g = h(n, 10) * TURN; ax += Math.cos(g) * 7; az += Math.sin(g) * 7; fright = Math.max(fright, 0.5); }
        const most = 5 + 34 * fright, a = Math.hypot(ax, ay, az), k = a > most ? most / a : 1; own[o + 3] += ax * k * dt; own[o + 4] += ay * k * dt; own[o + 5] += az * k * dt; const top = speed * 1.9 + 3.4 * fright, v = Math.hypot(own[o + 3], own[o + 5]); if (v > top) { own[o + 3] *= top / v; own[o + 5] *= top / v; } own[o] += own[o + 3] * dt; own[o + 1] = Math.min(water - 0.10, own[o + 1] + own[o + 4] * dt); own[o + 2] += own[o + 5] * dt;
        const pace = Math.hypot(own[o + 3], own[o + 5]), head = pace > 0.05 ? Math.atan2(own[o + 3], -own[o + 5]) : own[o + 6], way_ = turned(head - own[o + 6]) * (1 - Math.exp(-dt * (5 + 9 * fright))), rate = way_ / dt; own[o + 6] += way_; own[o + 8] += (clamp(-rate * 0.22, -0.8, 0.8) - own[o + 8]) * (1 - Math.exp(-dt * 9)); own[o + 10] += (clamp(rate * 0.16, -0.7, 0.7) + 0.10 * Math.sin(t * 0.8 + n) - own[o + 10]) * (1 - Math.exp(-dt * 5));
        own[o + 9] += (clamp(pace / (speed * 1.8) - 0.3 + fright) - own[o + 9]) * (1 - Math.exp(-dt * 4)); own[o + 7] = (own[o + 7] + dt * (1.1 + 2.6 * own[o + 9])) % 997; own[o + 11] = fright; lay(n, dim);
      }
    },
  };
};
/** Jellyfish: each hangs in its own bit of water, goes round in it slowly, and gives itself a push with every beat. By the time alone. `say`: { many, water, closed, at, wide: [x, z], deep, size, beat: seconds, depth(x, z): how deep the water is there }. */
export const createDrift = (say, seed) => {
  const { many, water, closed = false, at, wide, deep, size, beat = 3.4, stands = [], depth = null } = say, list = new Float32Array(many * EACH), LUCK = 12, lots = Float32Array.from({ length: many * LUCK }, (_, n) => hash(Math.floor(n / LUCK), n % LUCK, seed)), h = (n, k) => lots[n * LUCK + k], form = (p) => { const f = p - Math.floor(p); return Math.floor(p) + (f < 0.3 ? (f / 0.3) ** 2 * 0.42 : 0.42 + 0.58 * (1 - (1 - (f - 0.3) / 0.7) ** 1.6)); };
  // (Spread evenly: each in a square of its own of the field, not where chance heaps them.)
  const cols = Math.max(1, Math.round(Math.sqrt((many * wide[0]) / wide[1]))), rows = Math.ceil(many / cols), spots = Array.from({ length: many }, (_, n) => { const i = n % cols, j = Math.floor(n / cols), s = mix(size[0], size[1], h(n, 1) ** 1.7); return { x: at[0] + ((i + 0.2 + 0.6 * h(n, 2)) / cols - 0.5) * 2 * wide[0], z: at[1] + ((j + 0.2 + 0.6 * h(n, 3)) / rows - 0.5) * 2 * wide[1], y: Math.max(s * 0.62, mix(deep[0], deep[1], h(n, 4))), s, r: Math.min(wide[0] / cols, wide[1] / rows) * 0.5, slow: beat * (0.75 + 0.35 * (s / size[1])) * (0.9 + 0.2 * h(n, 5)) }; });
  // (`stands`: what stands in the water, [x, z, how wide]: none hangs in there.)
  for (const one of spots) for (const [x, z, wide_] of stands) { const dx = one.x - x, dz = one.z - z, d = Math.hypot(dx, dz) || 1, room = wide_ + one.r + one.s * 1.3; if (d < room) { one.x = x + (dx / d) * room; one.z = z + (dz / d) * room; } }
  // (Where its place is too shallow it looks for another in the field; without one it isn't there.)
  if (depth) for (const [n, one] of spots.entries()) { const fits = () => depth(one.x, one.z) > one.y + one.s * 1.1 && depth(one.x + one.r, one.z) > one.y && depth(one.x - one.r, one.z) > one.y && depth(one.x, one.z + one.r) > one.y && depth(one.x, one.z - one.r) > one.y; let ok = fits(); for (let k = 0; k < 12 && !ok; k += 1) { one.x = at[0] + (hash(n, 20 + k, seed) - 0.5) * 2 * wide[0]; one.z = at[1] + (hash(n, 40 + k, seed) - 0.5) * 2 * wide[1]; ok = fits() && !stands.some(([x, z, own]) => Math.hypot(one.x - x, one.z - z) < own + one.r + one.s); } if (!ok) one.s = 0; }
  return {
    list, many, middle: at, reach: Math.hypot(...wide), water, sleep() {}, awake: true,
    step(t, _dt, _fears, _count, dim) {
      for (let n = 0; n < many; n += 1) {
        const o = n * EACH, one = spots[n], w = 0.045 + 0.03 * h(n, 6), a = h(n, 7) * TURN + t * w * (h(n, 8) > 0.5 ? 1 : -1), b = h(n, 9) * TURN + t * w * 0.63, go = t / one.slow + h(n, 10), push = form(go) - go, vx = -Math.sin(a), vz = Math.cos(b) * 0.8, lean = 0.30 + 0.16 * Math.sin(t * 0.13 + n);
        list[o] = one.x + Math.cos(a) * one.r + vx * push * one.s * 0.45; list[o + 2] = one.z + Math.sin(b) * one.r + vz * push * one.s * 0.45; list[o + 1] = water - one.y - 0.25 * one.s * Math.sin(t * 0.11 + n * 2) + push * one.s * 0.35; list[o + 3] = Math.atan2(vz, vx); list[o + 4] = lean; list[o + 5] = h(n, 11); list[o + 6] = one.s * dim; list[o + 7] = go % 512; list[o + 8] = vx * 0.6; list[o + 9] = vz * 0.6; list[o + 10] = water; list[o + 11] = closed ? 1 : 0;
      }
    },
  };
};
