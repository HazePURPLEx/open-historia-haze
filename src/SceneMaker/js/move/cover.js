// How thick somebody really is, with what they wear: measured from the very surface that is drawn, all the way along and all the way round, once
// whenever their shape or clothes change. Any body, any clothes; nothing in here knows about one person or another.
//
// A place is taken back to where it would be if they stood at rest, bone by bone, and asked there: the trunk is one tube round an upright line, the
// head another, and every arm and leg one along its bones. What hangs loose (a skirt, hair) is not counted: that gives way (press.js).
import { clamp, mix, put, set, spin, sub, v3 } from "./math.js";
import { N, SIDES } from "./rig.js";

const ROUND = 24, TAU = Math.PI * 2, a = v3(), b = v3(), c = v3(), n1 = v3(), T = new Float64Array(3), A = new Float64Array(3), D = new Float64Array(3);
// One tube: from `lo` to `hi` along its line, `rows` rows of ROUND distances.
class Tube {
  constructor(from, to, rows, u) { this.o = from; const d = sub(v3(), to, from); this.long = Math.hypot(d[0], d[1], d[2]) || 1e-3; this.w = d.map((x) => x / this.long); this.u = u; this.v = v3(this.w[1] * u[2] - this.w[2] * u[1], this.w[2] * u[0] - this.w[0] * u[2], this.w[0] * u[1] - this.w[1] * u[0]); this.rows = rows; this.r = new Float32Array(rows * ROUND); this.n = 0; this.mean = new Float32Array(rows); }
  // Along it (0..1), round it, and how far out.
  where(p, o) { const x = p[0] - this.o[0], y = p[1] - this.o[1], z = p[2] - this.o[2], { w, u, v } = this, t = x * w[0] + y * w[1] + z * w[2], e = x * u[0] + y * u[1] + z * u[2], f = x * v[0] + y * v[1] + z * v[2]; o[0] = t / this.long; o[1] = Math.atan2(f, e); o[2] = Math.hypot(e, f); return o; }
  // The surface is drawn in, triangle by triangle: wherever one lies over the middle of a cell, how far out it is there; the furthest out counts.
  see(p, q, r) {
    // (Most triangles lie between two rows and are done with after their heights alone.)
    const { rows, w, u, v, o } = this; for (let i = 0; i < 3; i += 1) { const m = i === 0 ? p : i === 1 ? q : r; T[i] = ((m[0] - o[0]) * w[0] + (m[1] - o[1]) * w[1] + (m[2] - o[2]) * w[2]) / this.long * (rows - 1); }
    const t0 = Math.max(0, Math.ceil(Math.min(T[0], T[1], T[2]))), t1 = Math.min(rows - 1, Math.floor(Math.max(T[0], T[1], T[2]))); if (t0 > t1) return;
    for (let i = 0; i < 3; i += 1) { const m = i === 0 ? p : i === 1 ? q : r, x = m[0] - o[0], y = m[1] - o[1], z = m[2] - o[2], e = x * u[0] + y * u[1] + z * u[2], f = x * v[0] + y * v[1] + z * v[2]; A[i] = Math.atan2(f, e) / TAU * ROUND; D[i] = Math.sqrt(e * e + f * f); }
    for (let i = 1; i < 3; i += 1) A[i] -= Math.round((A[i] - A[0]) / ROUND) * ROUND; const a0 = Math.ceil(Math.min(A[0], A[1], A[2])), a1 = Math.floor(Math.max(A[0], A[1], A[2])); if (a0 > a1 || a1 - a0 > 8) return;
    const den = (A[1] - A[2]) * (T[0] - T[2]) + (T[2] - T[1]) * (A[0] - A[2]); if (Math.abs(den) < 1e-9) return; for (let t = t0; t <= t1; t += 1) for (let g = a0; g <= a1; g += 1) { const b0 = ((A[1] - A[2]) * (t - T[2]) + (T[2] - T[1]) * (g - A[2])) / den, b1 = ((A[2] - A[0]) * (t - T[2]) + (T[0] - T[2]) * (g - A[2])) / den, b2 = 1 - b0 - b1; if (b0 < -.001 || b1 < -.001 || b2 < -.001) continue; const far = b0 * D[0] + b1 * D[1] + b2 * D[2], k = t * ROUND + ((g % ROUND) + ROUND) % ROUND; if (far > this.r[k]) this.r[k] = far; this.n += 1; } }
  // Cells nothing fell in are filled from beside them.
  close() {
    const { r, rows } = this; for (let pass = 0; pass < 40; pass += 1) { let left = 0; const was = r.slice(); for (let i = 0; i < rows; i += 1) for (let j = 0; j < ROUND; j += 1) { const k = i * ROUND + j; if (was[k] > 0) continue; let s = 0, w = 0; const add = (q, g) => { if (was[q] > 0) { s += was[q] * g; w += g; } }; add(i * ROUND + (j + 1) % ROUND, 2); add(i * ROUND + (j + ROUND - 1) % ROUND, 2); if (i) add(k - ROUND, 1); if (i < rows - 1) add(k + ROUND, 1); if (w) r[k] = s / w; else left += 1; } if (!left) break; }
for (let i = 0; i < rows; i += 1) { let m = 0; for (let j = 0; j < ROUND; j += 1) m += r[i * ROUND + j] / ROUND; this.mean[i] = m; } let most = 0; for (const x of r) if (x > most) most = x; this.most = most; return this; }
  at(t, th) { const { r, rows } = this, f = clamp(t, 0, 1) * (rows - 1), i = Math.min(rows - 2, Math.floor(f)), u = f - i, g = ((th / TAU + 1) % 1) * ROUND, j = Math.floor(g) % ROUND, v = g - Math.floor(g), k = (j + 1) % ROUND, o = i * ROUND, q = o + ROUND; return mix(mix(r[o + j], r[o + k], v), mix(r[q + j], r[q + k], v), u); }
  thick(t) { const f = clamp(t, 0, 1) * (this.rows - 1), i = Math.min(this.rows - 2, Math.floor(f)); return mix(this.mean[i], this.mean[i + 1], f - i); }
}
// The parts, by number.
export const PARTS_OF = ["trunk", "neck", "head", "armL", "armR", "foreL", "foreR", "thighL", "thighR", "shinL", "shinR", "shoulderL", "shoulderR"];

export class Cover {
  constructor(body) { this.body = body; this.key = null; this.tubes = null; this.part = 0; this.t = 0; }
  // What is worn, as one word: another word, another measure.
  static of(p) { return p?.meshes && p.worn ? `${p.version}|${Object.entries(p.worn).map(([k, w]) => `${k}:${w.key}`).join()}` : `${p?.version ?? 0}`; }
  measure() {
    const { body: B } = this, p = B.person, R = B.R, at = (n) => R[N[n]], T = [];
    const zc = (at("spine03")[2] + at("spine01")[2]) / 2 + .018, low = Math.min(at("root")[1], B.mid[1]) - .10, top = at("neck01")[1] + .02; this.low = low; this.top = top; T.push(new Tube(v3(0, low, zc), v3(0, top, zc), Math.max(12, Math.round((top - low) / .025)), v3(0, 0, 1)));
    T.push(new Tube(at("neck01"), at("head"), 5, v3(0, 0, 1))); const crown = at("head")[1] + (p.mouth?.crown?.[1] ?? .15), chin = at("head")[1] + (p.mouth?.chin?.[1] ?? -.07), hz = at("head")[2] + .012; T.push(new Tube(v3(0, chin - .01, hz), v3(0, crown + .004, hz), 11, v3(0, 0, 1)));
    for (const [x, y] of [["upperarm01", "lowerarm01"], ["lowerarm01", "wrist"], ["upperleg01", "lowerleg01"], ["lowerleg01", "foot"]]) for (const s of SIDES) { const A = at(`${x}.${s}`), E = at(`${y}.${s}`), w = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], l = Math.hypot(...w), k = w[2] / l, u = v3(-w[0] / l * k, -w[1] / l * k, 1 - w[2] / l * k), m = Math.hypot(...u); T.push(new Tube(A, E, 9, u.map((q) => q / m))); }
    for (const s of SIDES) { const A = at(`clavicle.${s}`), E = at(`upperarm01.${s}`), w = [E[0] - A[0], E[1] - A[1], E[2] - A[2]], l = Math.hypot(...w), k = w[2] / l, u = v3(-w[0] / l * k, -w[1] / l * k, 1 - w[2] / l * k), m = Math.hypot(...u); T.push(new Tube(A, E, 7, u.map((q) => q / m))); }
    this.shoe = [.045, .042, .072, .062]; this.palm = [0, 0]; this.loose = false; if (p.meshes && p.worn && p.figure) this.drawn(T, p, low); else this.told(T, B); const seen = T.map((t) => t.n);
    // (Whatever can't be seen of one arm or leg is taken from the other.)
    for (let k = 3; k < 13; k += 1) if (!seen[k]) T[k].r.fill(.05); for (const t of T) t.close(); this.tubes = T; this.key = Cover.of(p); this.asks(); return true; }
  // From the corners that are drawn, at rest. Skirts and hair are left out, and so is whatever hangs from the hips of a dress.
  drawn(T, p, low) {
    const names = p.figure.data.meta.bones, shoulder = names.map((n) => (/clavicle|shoulder/.test(n) ? (/\.R$/.test(n) ? 12 : 11) : -1)), kind = names.map((n) => (n === "head" ? 2 : /neck/.test(n) ? 1 : /root|spine|clavicle|shoulder/.test(n) ? 0 : /upperarm/.test(n) ? 3 : /lowerarm/.test(n) ? 5 : /upperleg/.test(n) ? 7 : /lowerleg/.test(n) ? 9 : -1) + (/^(upper|lower).*\.R$/.test(n) ? 1 : 0)), sum = new Float64Array(11);
    const wr = SIDES.map((s) => names.indexOf(`wrist.${s}`)), hands = [[], []];
    const x = [v3(), v3(), v3()]; for (const m of p.meshes) {
      const slot = Object.keys(p.worn).find((s) => p.worn[s].mesh === m); if (slot === "hair" || slot === "necklace" || m === p.lashes || m.userData.small) continue; const g = m.geometry, P = g.attributes.position.array, S = g.attributes.skinIndex.array, W = g.attributes.skinWeight.array, n = g.attributes.position.count; if (slot === "shoes") { this.shod(P, n); continue; } const loose = Boolean(g.attributes.lapv) && slot !== "top"; if (loose) this.loose = true; const I = m === p.body ? p.figure.data.bodyI : g.index.array, best = new Int8Array(n).fill(-1), top = new Int8Array(n).fill(-1);
      for (let i = 0; i < n; i += 1) { sum.fill(0); let bw = 0; for (let j = 0; j < 4; j += 1) { const k = kind[S[i * 4 + j]]; if (k >= 0) sum[k] += W[i * 4 + j]; } for (let k = 0; k < 11; k += 1) if (sum[k] > bw) { bw = sum[k]; best[i] = k; } if (loose && best[i] >= 7) best[i] = -1; if (best[i] === 0) { let a = 0, b = 0; for (let j = 0; j < 4; j += 1) { const k = shoulder[S[i * 4 + j]]; if (k === 11) a += W[i * 4 + j]; else if (k === 12) b += W[i * 4 + j]; } if (Math.max(a, b) > 90) top[i] = a > b ? 11 : 12; }
        if (best[i] < 0 && m === p.body) for (let k = 0; k < 2; k += 1) { let w = 0; for (let j = 0; j < 4; j += 1) if (S[i * 4 + j] === wr[k]) w += W[i * 4 + j]; if (w > 150) { const A = this.body.a[k], R = this.body.R[A.ids[6]], a0 = P[i * 3] - R[0], a1 = P[i * 3 + 1] - R[1], a2 = P[i * 3 + 2] - R[2], along = a0 * A.hand[0] + a1 * A.hand[1] + a2 * A.hand[2]; if (along > A.handLong * .45 && along < A.handLong) hands[k].push(a0 * A.palm[0] + a1 * A.palm[1] + a2 * A.palm[2]); } } }
      for (let i = 0; i < I.length; i += 3) { const k0 = best[I[i]], k1 = best[I[i + 1]], k2 = best[I[i + 2]]; if (k0 < 0 || k1 < 0 || k2 < 0) continue; for (let c = 0; c < 3; c += 1) { const o = I[i + c] * 3; set(x[c], P[o], P[o + 1], P[o + 2]); } T[k0].see(x[0], x[1], x[2]); { const t = Math.max(top[I[i]], top[I[i + 1]], top[I[i + 2]]); if (t > 0) T[t].see(x[0], x[1], x[2]); } if (k1 !== k0) T[k1].see(x[0], x[1], x[2]); if (k2 !== k0 && k2 !== k1) T[k2].see(x[0], x[1], x[2]); if ((k0 === 7 || k0 === 8) && x[0][1] > low) T[0].see(x[0], x[1], x[2]); } }
    hands.forEach((h, k) => { h.sort((x, y) => x - y); this.palm[k] = h.length > 8 ? clamp(h[Math.floor(h.length * .9)], .008, .035) : 0; }); }
  // A shoe: how wide it is at the ball and the heel, and how far it goes in front of and behind the ankle.
  shod(P, n) { const f = this.body.l[0], x0 = this.body.R[f.ids[4]], b = this.body.R[f.ids[5]]; let wide = 0, heel = 0, fore = 0, aft = 0; for (let i = 0; i < n; i += 1) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x < 0 || y > .07) continue; if (Math.abs(z - b[2]) < .03) wide = Math.max(wide, Math.abs(x - b[0])); if (Math.abs(z - x0[2] + .02) < .03) heel = Math.max(heel, Math.abs(x - x0[0])); fore = Math.max(fore, z - b[2]); aft = Math.max(aft, x0[2] - z); } if (wide) this.shoe = [wide, heel, fore, aft]; }
  // From how thick each part is said to be, for somebody who isn't drawn.
  told(T, B) { const g = B.girth, round = (t, y, r) => { for (let j = 0; j < ROUND; j += 1) { const th = j / ROUND * TAU, C = Math.cos(th), S = Math.sin(th), f = C > 0 ? r[0] : r[1]; t.r[y * ROUND + j] = 1 / Math.hypot(S / r[2], C / f); } }, back = [["root", 0], ["spine05", 1], ["spine04", 2], ["spine03", 3], ["spine02", 4], ["spine01", 5]]; for (let i = 0; i < T[0].rows; i += 1) { const y = this.low + i / (T[0].rows - 1) * T[0].long; let k = 0; while (k < 5 && B.R[k + 1][1] < y) k += 1; const u = k < 5 ? clamp((y - B.R[k][1]) / (B.R[k + 1][1] - B.R[k][1]), 0, 1) : 0, G1 = g[back[k][0]], G2 = g[back[Math.min(5, k + 1)][0]]; round(T[0], i, [0, 1, 2].map((c) => mix(G1[c], G2[c], u))); } for (let i = 0; i < 5; i += 1) round(T[1], i, g.neck02); for (let i = 0; i < 11; i += 1) { const e = Math.sqrt(Math.max(.12, 1 - ((i - 5.4) / 5.8) ** 2)); round(T[2], i, [.1 * e, .098 * e, .078 * e]); }
    [["upperarm01", "lowerarm01"], ["lowerarm01", "lowerarm02"], ["upperleg01", "lowerleg01"], ["lowerleg01", "lowerleg02"]].forEach(([x, y], q) => SIDES.forEach((s, k) => { const t = T[3 + q * 2 + k], r0 = B.radius[N[`${x}.${s}`]] * .92, r1 = B.radius[N[`${y}.${s}`]] * .92; for (let i = 0; i < 9; i += 1) for (let j = 0; j < ROUND; j += 1) t.r[i * ROUND + j] = mix(r0, r1, i / 8); })); for (let k = 0; k < 2; k += 1) { const t = T[11 + k], r = B.radius[N[`upperarm01.${SIDES[k]}`]] * .9; for (let i = 0; i < t.rows; i += 1) for (let j = 0; j < ROUND; j += 1) t.r[i * ROUND + j] = mix(.05, r, i / (t.rows - 1)); } T.forEach((t) => { t.n = 1; }); }
  // Which stretch of which tube each bone carries, and how far from the bone's end anything of it can be.
  asks() {
    const { body: B, tubes: T } = this; for (const t of T) { const m = Array.from({ length: t.rows }, (_, i) => { let v = 0; for (let j = 0; j < ROUND; j += 1) v = Math.max(v, t.r[i * ROUND + j]); return v; }); t.tops = Float64Array.from({ length: t.rows - 1 }, (_, i) => Math.max(m[i], m[i + 1])); } const L = this.list = [], put_ = (k, bone, lo, hi) => { const t = T[k]; let far = 0; for (let i = 0; i < t.rows; i += 1) { const u = i / (t.rows - 1); if (u < lo - .15 || u > hi + .15) continue; for (let j = 0; j < ROUND; j += 1) { const d = Math.hypot(t.r[i * ROUND + j], (clamp(u, lo, hi) - this.of(t, B.R[bone])) * t.long, this.off(t, B.R[bone])); if (d > far) far = d; } } L.push({ k, bit: 1 << k, bone, lo, hi, far: (far + .012) ** 2, most: far + .012, t, R: B.R[bone], cap: k === 2 }); }, h = T[0].long;
    for (let i = 0; i < 6; i += 1) put_(0, i, (i ? (B.R[i][1] - this.low) / h : 0) - .025, (i < 5 ? (B.R[i + 1][1] - this.low) / h : 1) + .025); put_(1, 7, 0, 1); put_(2, 9, 0, 1);
    for (let k = 0; k < 2; k += 1) { const A = B.a[k].ids, E = B.l[k].ids; put_(3 + k, A[2], 0, .5); put_(3 + k, A[3], .5, 1.03); put_(5 + k, A[4], -.02, .55); put_(5 + k, A[5], .55, 1); put_(7 + k, E[0], .06, .5); put_(7 + k, E[1], .5, 1.03); put_(9 + k, E[2], -.03, 1); put_(11 + k, A[0], .1, .5); put_(11 + k, A[1], .5, 1); } }
  of(t, p) { t.where(p, a); return a[0]; }
  off(t, p) { t.where(p, a); return a[2]; }
  // How far under the surface a place is, whichever part it is in (`this.part`), and which way out (`o`). `skip`: parts that don't count, as bits.
  // Less than nothing: how far off it is; -1 where there is nothing near. `near`: how far off still counts as near.
  depth(p, o = null, skip = 0, near = .04) {
    const { P, Q } = this.body, L = this.list, px = p[0], py = p[1], pz = p[2], more = near * near + .5 * near; let best = -1, won = null, end = 0, along = 0, round = 0;
    // (Asked hundreds of thousands of times for one move: so every part is first asked only whether it could be the one, and which way out is worked out once, at the end.)
    for (let i = 0; i < L.length; i += 1) {
      const e = L[i]; if (skip & e.bit) continue; const w = P[e.bone], x = px - w[0], y = py - w[1], z = pz - w[2]; const off = x * x + y * y + z * z; if (off > e.far + more) continue; const m = e.most - best; if (off >= m * m) continue;   /* (nothing of a part is further from its bone's end than `most`: it can't be deeper here) */
      const q = Q[e.bone], qx = -q[0], qy = -q[1], qz = -q[2], qw = q[3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x), r = e.R, t = e.t, O = t.o, W = t.w, U = t.u, V = t.v, bx = x + qw * tx + qy * tz - qz * ty + r[0] - O[0], by = y + qw * ty + qz * tx - qx * tz + r[1] - O[1], bz = z + qw * tz + qx * ty - qy * tx + r[2] - O[2], a0 = (bx * W[0] + by * W[1] + bz * W[2]) / t.long;
      // (Past its own stretch a part fades out, so that nothing jumps where one bone's hands over to the next one's.)
      const past = e.cap ? 0 : Math.max(0, e.lo - a0, a0 - e.hi) * t.long; if (past > .05) continue; const ue = bx * U[0] + by * U[1] + bz * U[2], vf = bx * V[0] + by * V[1] + bz * V[2], last = t.rows - 1, row = Math.min(t.rows - 2, Math.floor(clamp(a0, 0, 1) * last)); if (t.tops[row] - Math.sqrt(ue * ue + vf * vf) - past * 1.6 < best - 1e-6) continue;
      const a1 = Math.atan2(vf, ue); let d = t.at(a0, a1) - Math.hypot(ue, vf) - past * 1.6, to = 0; if (e.cap) { const under = a0 * t.long, over = (1 - a0) * t.long; if (under < d) { d = under; to = -1; } if (over < d) { d = over; to = 1; } } if (d <= best) continue; best = d; won = e; end = to; along = a0; round = a1; }
    if (!won) return best; this.part = won.k; this.t = along; if (o) { const t = won.t; if (end) set(c, t.w[0] * end, t.w[1] * end, t.w[2] * end); else { const C = Math.cos(round), S = Math.sin(round), u = t.u, v = t.v; set(c, u[0] * C + v[0] * S, u[1] * C + v[1] * S, u[2] * C + v[2] * S); } spin(o, Q[won.bone], c); } return best; }
  // A place on the trunk's surface, at height `y` as they stand at rest and `th` round it (0 in front, 90 degrees on their left), carried by `bone`; and
  // which way is out there, over a patch as big as a hand.
  surface(bone, y, th, o, n) {
    const t = this.tubes[0], { P, Q, R } = this.body, spot = (yy, tt, q) => { const r = t.at((yy - this.low) / t.long, tt); return set(q, Math.sin(tt) * r, yy, t.o[2] + Math.cos(tt) * r); }, r0 = R[bone]; spot(y, th, a); spot(y, th + .3, b); spot(y, th - .3, c); sub(b, b, c); spot(y + .035, th, c); spot(y - .035, th, n1); sub(c, c, n1); if (n) { set(n, c[1] * b[2] - c[2] * b[1], c[2] * b[0] - c[0] * b[2], c[0] * b[1] - c[1] * b[0]); const l = Math.hypot(n[0], n[1], n[2]) || 1, s = n[0] * Math.sin(th) + n[2] * Math.cos(th) < 0 ? -1 : 1; n[0] *= s / l; n[1] *= s / l; n[2] *= s / l; spin(n, Q[bone], n); } sub(a, a, r0); spin(a, Q[bone], a); o[0] = P[bone][0] + a[0]; o[1] = P[bone][1] + a[1]; o[2] = P[bone][2] + a[2]; return o; }
  // How far out the trunk's surface is at height `y`, `th` round it.
  out(y, th) { const t = this.tubes[0]; return t.at((y - this.low) / t.long, th); }
  // How thick a limb is on the whole: `k` as in PARTS_OF.
  thick(k, t) { return this.tubes[k].thick(t); }
}
void put;
