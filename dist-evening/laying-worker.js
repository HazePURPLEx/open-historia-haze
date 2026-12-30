var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/SceneMaker/js/people/drape.js
var CELL = 0.035;
var DEEP = 0.07;
var LIFT = 7e-3;
var WIDE = 0.018;
var FINE = 6e-3;
var ROUNDS = 3;
var EVEN = 3;
var key = /* @__PURE__ */ __name((x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), "key");
var c = /* @__PURE__ */ __name((v) => Math.floor(v / CELL), "c");
var ease = /* @__PURE__ */ __name((t) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t), "ease");
var STEPS = 512;
var FADE = Float64Array.from({ length: STEPS * 5 + 3 }, (_, i) => Math.exp(-i / STEPS));
var SIDES = [1, -1, 1024, -1024, 1048576, -1048576];
function* draping(hair, surfaces, top, lies = null, high = top, tris = null) {
  let low = Infinity;
  for (let i = 1; i < hair.length; i += 3) {
    if (hair[i] < low) low = hair[i];
    if (lies) lies[(i - 1) / 3] = ease((top + 0.05 - hair[i]) / 0.12);
  }
  if (low > high) return 0;
  const open = tris && high - top < OVER;
  if (open) {
    const mid2 = middle(surfaces[0].pos, top);
    yield* rounder(hair, top, tris, 0, false, mid2);
    yield* rounder(hair, top, tris, 2, false, mid2);
  }
  const near = [], mid = middle(surfaces[0].pos, top);
  for (const s of surfaces) {
    near.push(nearTo(s, low - DEEP, high + 0.035));
    yield;
  }
  const had = Float32Array.from(hair), go2 = [0, 0, 0], soon = 0.05 + Math.min(0.04, high - top);
  let moved = 0;
  for (let round = 0; round < ROUNDS; round++) {
    const need = /* @__PURE__ */ new Map(), seen = /* @__PURE__ */ new Set();
    let most = 0;
    for (let i = 0; i < hair.length; i += 3) {
      const x = hair[i], y = hair[i + 1], z = hair[i + 2];
      if (y > high) continue;
      const k = key(Math.round(x / WIDE), Math.round(y / WIDE), Math.round(z / WIDE));
      let v = need.get(k);
      if (!v) need.set(k, v = [0, 0, 0, 0]);
      const own = (Math.round(x / FINE) + 512) * 1048576 + (Math.round(y / FINE) + 512) * 1024 + Math.round(z / FINE) + 512;
      if (seen.has(own)) continue;
      seen.add(own);
      if (!(seen.size & 127)) yield;
      let far = 0, nx = 0, ny = 0, nz = 0;
      for (const s of near) {
        const d = s(x, y, z, go2), w = LIFT - d;
        if (w > far) {
          far = w;
          [nx, ny, nz] = go2;
        }
      }
      if (far > 0) {
        v[0] += nx * far;
        v[1] += ny * far;
        v[2] += nz * far;
        if (far > v[3]) v[3] = far;
        if (far > most) most = far;
      }
    }
    if (most < 5e-4) break;
    yield;
    let g = widened(need);
    for (let r = 0; r < EVEN; r++) {
      yield;
      g = evened(g);
    }
    for (let i = 0; i < hair.length; i += 3) {
      if (!(i % 9e3)) yield;
      const y = hair[i + 1];
      if (y > high) continue;
      const X = hair[i] / WIDE, Y = y / WIDE, Z = hair[i + 2] / WIDE, a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z);
      let px = 0, py = 0, pz = 0, W = 0;
      for (let q = 0; q < 8; q++) {
        const u = q & 1, v = q >> 1 & 1, w = q >> 2, m = g.get(key(a + u, b + v, e + w));
        if (!m) continue;
        const s = (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e);
        px += m[0] * s;
        py += m[1] * s;
        pz += m[2] * s;
        W += s;
      }
      if (!(W > 0)) continue;
      const f = ease((high - y) / soon) / W;
      hair[i] += px * f;
      hair[i + 1] += py * f;
      hair[i + 2] += pz * f;
    }
  }
  if (open) {
    yield* sooner(hair, had, top, mid);
    yield* rounder(hair, top, tris, 2, true, mid);
  }
  for (let i = 0; i < hair.length; i += 3) if (Math.abs(hair[i] - had[i]) + Math.abs(hair[i + 1] - had[i + 1]) + Math.abs(hair[i + 2] - had[i + 2]) > 1e-4) moved++;
  return moved;
}
__name(draping, "draping");
var ahead = /* @__PURE__ */ __name((z) => ease((z + 0.05) / 0.06), "ahead");
var SLOPE = 0.4;
var STEEP = 0.12;
var RISE = 0.08;
function* sooner(hair, had, top, mid) {
  const at = /* @__PURE__ */ new Map(), from = Math.round((top - RISE) / WIDE);
  let high = -Infinity;
  for (let i = 0; i < hair.length; i += 3) {
    const b = Math.round(had[i + 1] / WIDE);
    if (b < from) continue;
    const k = key(Math.round(had[i] / WIDE), b, Math.round(had[i + 2] / WIDE));
    let v = at.get(k);
    if (!v) at.set(k, v = [0, 0, 0, 0, b]);
    v[0] += hair[i] - had[i];
    v[1] += hair[i + 1] - had[i + 1];
    v[2] += hair[i + 2] - had[i + 2];
    v[3]++;
    if (b > high) high = b;
  }
  yield;
  const rows = Array.from({ length: Math.max(0, high - from + 1) }, () => []);
  for (const [k, v] of at) {
    for (let e = 0; e < 3; e++) v[e] /= v[3];
    rows[v[4] - from].push(k);
  }
  let more = /* @__PURE__ */ new Map(), any = false;
  const far = /* @__PURE__ */ new Map();
  for (const row of rows) for (const k of row) {
    const v = at.get(k);
    let x = 0, y = 0, z = 0, W = 0;
    for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) {
      const q = far.get(k - 1024 + a * 1048576 + e);
      if (!q) continue;
      const w = (a ? 1 : 2) * (e ? 1 : 2);
      x += q[0] * w;
      y += q[1] * w;
      z += q[2] * w;
      W += w;
    }
    W ||= 1;
    const l = Math.hypot(x, z) / W, m = l - SLOPE * WIDE, u = y / W - STEEP * WIDE, to = [v[0], v[1], v[2]];
    if (m > Math.hypot(v[0], v[2])) {
      to[0] = x / W * m / l;
      to[2] = z / W * m / l;
      any = true;
    }
    if (u > v[1]) {
      to[1] = u;
      any = true;
    }
    far.set(k, to);
    more.set(k, [to[0] - v[0], to[1] - v[1], to[2] - v[2]]);
  }
  if (!any) return;
  yield;
  more = evened(evened(more));
  for (let i = 0; i < hair.length; i += 3) {
    if (!(i % 9e3)) yield;
    const m = between(more, had[i] / WIDE, had[i + 1] / WIDE, had[i + 2] / WIDE), f = ahead(had[i + 2] - mid);
    if (m && f > 0) {
      hair[i] += m[0] * f;
      hair[i + 1] += m[1] * f;
      hair[i + 2] += m[2] * f;
    }
  }
}
__name(sooner, "sooner");
var BEND = { slice: 0.01, over: 0.045, fine: 0.015, from: -0.12, to: 0.16, soft: 0.06, wave: 0.5 };
function* rounder(hair, top, tris, side, out, mid) {
  const n = hair.length / 3, of = ends(tris, n), { slice, over, fine, from, to, soft, wave } = BEND, lo = Math.floor((top + from - over * 3) / slice), many = Math.ceil((to - from + over * 6) / slice) + 1, locks = /* @__PURE__ */ new Map();
  for (let i = 0; i < n; i++) {
    const b = Math.round(hair[i * 3 + 1] / slice) - lo;
    if (b < 0 || b >= many) continue;
    let l = locks.get(of[i]);
    if (!l) locks.set(of[i], l = { z: new Float64Array(many), w: new Float64Array(many), low: 9, end: 0, ends: 0 });
    if (hair[i * 3 + 1] > top + from && hair[i * 3 + 1] < top) {
      l.end += hair[i * 3 + 2];
      l.ends++;
    }
    l.z[b] += hair[i * 3 + side];
    l.w[b]++;
    if (hair[i * 3 + 1] < l.low) l.low = hair[i * 3 + 1];
  }
  yield;
  const bell = /* @__PURE__ */ __name((wide) => Float64Array.from({ length: Math.ceil(wide * 2.5 / slice) + 1 }, (_, q) => Math.exp(-((q * slice / wide) ** 2) / 2)), "bell"), more = bell(over), less = bell(fine);
  let done = 0;
  const at = /* @__PURE__ */ __name((l, b, K) => {
    let W = 0, Z = 0, S = 0, SZ = 0, SS = 0;
    for (let q = 1 - K.length; q < K.length; q++) {
      const e = b + q;
      if (!(e >= 0 && e < many && l.w[e])) continue;
      const w = K[Math.abs(q)];
      W += w;
      Z += w * l.z[e];
      S += w * q;
      SZ += w * q * l.z[e];
      SS += w * q * q;
    }
    const d = W * SS - S * S, slope = d > 1e-9 ? (W * SZ - S * Z) / d : 0;
    return [(Z - slope * S) / W, slope];
  }, "at");
  for (const l of locks.values()) {
    const f = l.ends ? ahead(l.end / l.ends - mid) : 0;
    if (l.low > top || !(f > 0)) continue;
    for (let b = 0; b < many; b++) if (l.w[b]) l.z[b] /= l.w[b];
    const go2 = l.go = new Float64Array(many);
    for (let b = 0; b < many; b++) {
      if (!l.w[b]) continue;
      const [there, slope] = at(l, b, more), m = (there - at(l, b, less)[0]) * (side ? 1 : wave) * f, y = (b + lo) * slice - top;
      if (!out || m * slope < 0) go2[b] = m * ease((y - from) / soft) * ease((to - y) / soft);
    }
    if (!(++done & 31)) yield;
  }
  for (let i = 0; i < n; i++) {
    const l = locks.get(of[i]);
    if (!l?.go) continue;
    const y = hair[i * 3 + 1] / slice - lo, b = Math.floor(y);
    if (b < 1 || b > many - 3) continue;
    const k = y - b, here = /* @__PURE__ */ __name((q) => (l.go[q - 1] + l.go[q] * 2 + l.go[q + 1]) / 4, "here");
    hair[i * 3 + side] += here(b) * (1 - k) + here(b + 1) * k;
    if (!(i & 8191)) yield;
  }
}
__name(rounder, "rounder");
function turned(tris, hung, hair, tan, nor) {
  const n = hung.length / 3, by = new Float32Array(n * 3), all = new Float32Array(n), out = { tan: Int8Array.from(tan), nor: Int8Array.from(nor) }, d = [0, 0, 0], A = [0, 0, 0];
  for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) {
    const a = tris[t + e] * 3, b = tris[t + (e + 1) % 3] * 3;
    let far = 0;
    for (let c2 = 0; c2 < 3; c2++) {
      d[c2] = hair[b + c2] - hung[b + c2] - hair[a + c2] + hung[a + c2];
      far += Math.abs(d[c2]);
    }
    const x = hung[b] - hung[a], y = hung[b + 1] - hung[a + 1], z = hung[b + 2] - hung[a + 2];
    for (const i of [a, b]) {
      const k = (x * tan[i] + y * tan[i + 1] + z * tan[i + 2]) / 127;
      all[i / 3] += k * k;
      if (far > 0) for (let c2 = 0; c2 < 3; c2++) by[i + c2] += d[c2] * k;
    }
  }
  for (let v = 0; v < n; v++) {
    const i = v * 3;
    if (!(all[v] > 0) || Math.abs(by[i]) + Math.abs(by[i + 1]) + Math.abs(by[i + 2]) < all[v] * 0.02) continue;
    let l = 0, k = 0, m = 0;
    const T = [0, 1, 2].map((c2) => tan[i + c2] / 127 + by[i + c2] / all[v]);
    for (let c2 = 0; c2 < 3; c2++) l += T[c2] * T[c2];
    l = Math.sqrt(l);
    if (l < 0.05) continue;
    for (let c2 = 0; c2 < 3; c2++) {
      T[c2] /= l;
      A[c2] = tan[i + c2];
      k += A[c2] * A[c2];
    }
    k = Math.sqrt(k) || 1;
    for (let c2 = 0; c2 < 3; c2++) {
      A[c2] /= k;
      m += A[c2] * T[c2];
    }
    if (m < -0.9) continue;
    let p = 0, q = 0;
    for (let c2 = 0; c2 < 3; c2++) {
      p += (A[c2] + T[c2]) * nor[i + c2];
      q += A[c2] * nor[i + c2];
    }
    for (let c2 = 0; c2 < 3; c2++) {
      out.tan[i + c2] = Math.round(T[c2] * 127);
      out.nor[i + c2] = Math.max(-127, Math.min(127, Math.round(nor[i + c2] - (A[c2] + T[c2]) * p / (1 + m) + 2 * T[c2] * q)));
    }
  }
  return out;
}
__name(turned, "turned");
function between(g, X, Y, Z) {
  const a = Math.floor(X), b = Math.floor(Y), e = Math.floor(Z);
  let x = 0, y = 0, z = 0, W = 0;
  for (let q = 0; q < 8; q++) {
    const u = q & 1, v = q >> 1 & 1, w = q >> 2, m = g.get(key(a + u, b + v, e + w));
    if (!m) continue;
    const s = (u ? X - a : 1 - X + a) * (v ? Y - b : 1 - Y + b) * (w ? Z - e : 1 - Z + e);
    x += m[0] * s;
    y += m[1] * s;
    z += m[2] * s;
    W += s;
  }
  return W > 0 ? [x / W, y / W, z / W] : null;
}
__name(between, "between");
var middle = /* @__PURE__ */ __name((body, top) => {
  let z = 0, n = 0;
  for (let i = 0; i < body.length; i += 3) if (Math.abs(body[i + 1] - top) < 0.015 && Math.abs(body[i]) < 0.07) {
    z += body[i + 2];
    n++;
  }
  return z / (n || 1);
}, "middle");
var STANDS = 5e-3;
var OVER = 0.075;
var INSIDE = 0.3;
var ROUND = 0.26;
var CLOTH = 0.015;
var SPOT = 0.02;
function standing(on, top) {
  let high = top;
  for (const { pos } of on.slice(1)) for (let i = 1; i < pos.length; i += 3) if (pos[i] > high) high = pos[i];
  const z = middle(on[0].pos, top);
  const outside = /* @__PURE__ */ __name(({ pos, nor, ...more }) => {
    const P = [], N = [], back = /* @__PURE__ */ new Map(), spot = /* @__PURE__ */ __name((i, a = 0, b = 0) => key(Math.round(pos[i] / SPOT) + a, Math.round(pos[i + 1] / SPOT) + b, 0), "spot"), near = /* @__PURE__ */ __name((i) => pos[i + 1] > top - INSIDE && Math.hypot(pos[i], pos[i + 2] - z) < ROUND, "near"), behind = /* @__PURE__ */ __name((i) => nor[i + 2] < -0.5 && pos[i + 2] < z && near(i), "behind");
    for (let i = 0; i < pos.length; i += 3) if (behind(i)) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
      const k = spot(i, a, b);
      back.set(k, Math.min(back.get(k) ?? 9, pos[i + 2]));
    }
    for (let i = 0; i < pos.length; i += 3) {
      if (near(i) && pos[i] * nor[i] + (pos[i + 2] - z) * nor[i + 2] < 0) continue;
      if (behind(i) && pos[i + 2] > back.get(spot(i)) + CLOTH + SPOT * 1.5 * Math.abs(nor[i] / nor[i + 2])) continue;
      P.push(pos[i], pos[i + 1], pos[i + 2]);
      N.push(nor[i], nor[i + 1], nor[i + 2]);
    }
    return { ...more, pos: Float32Array.from(P), nor: Float32Array.from(N) };
  }, "outside");
  return { on: on.map((s, k) => k ? outside(s) : s), high: top + Math.min(1, (high - top) / STANDS) * (high + OVER - top) };
}
__name(standing, "standing");
var known = /* @__PURE__ */ new WeakMap();
var ends = /* @__PURE__ */ __name((tris, n) => {
  let of = known.get(tris);
  if (of) return of;
  of = Int32Array.from({ length: n }, (_, i) => i);
  const root = /* @__PURE__ */ __name((i) => {
    while (of[i] !== i) i = of[i] = of[of[i]];
    return i;
  }, "root");
  for (let i = 0; i < tris.length; i += 3) {
    const a = root(tris[i]), b = root(tris[i + 1]), e = root(tris[i + 2]), m = Math.min(a, b, e);
    of[a] = of[b] = of[e] = m;
  }
  for (let i = 0; i < n; i++) of[i] = root(i);
  known.set(tris, of);
  return of;
}, "ends");
var SLICE = 0.012;
function middles(hair, of) {
  const n = of.length, low = new Float32Array(n).fill(9), high = new Float32Array(n).fill(-9), side = new Float32Array(n), many = new Uint32Array(n), out = Float32Array.from(hair);
  let least = 9;
  for (let i = 0; i < n; i++) {
    const l = of[i], y = hair[i * 3 + 1];
    low[l] = Math.min(low[l], y);
    high[l] = Math.max(high[l], y);
    side[l] += hair[i * 3];
    many[l]++;
    if (y < least) least = y;
  }
  const hangs = /* @__PURE__ */ __name((l) => low[l] < least + 0.14, "hangs"), which = /* @__PURE__ */ __name((l) => side[l] / many[l] < 0 ? 0 : 1, "which"), sum = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
  for (let i = 0; i < n; i++) {
    const l = of[i];
    if (!hangs(l)) continue;
    const m = sum[which(l)], q = Math.round(hair[i * 3 + 1] / SLICE), v = m.get(q) ?? [0, 0, 0];
    v[0] += hair[i * 3];
    v[1] += hair[i * 3 + 2];
    v[2]++;
    m.set(q, v);
  }
  const mid = sum.map((m) => (q) => {
    let x = 0, z = 0, w = 0;
    for (let k = -2; k <= 2; k++) {
      const v = m.get(q + k);
      if (v) {
        const s = 3 - Math.abs(k);
        x += v[0] / v[2] * s;
        z += v[1] / v[2] * s;
        w += s;
      }
    }
    return [x / w, z / w];
  }), known2 = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()], at = /* @__PURE__ */ __name((s, q) => {
    let v = known2[s].get(q);
    if (!v) known2[s].set(q, v = mid[s](q));
    return v;
  }, "at");
  for (let i = 0; i < n; i++) {
    const l = of[i];
    if (!hangs(l)) continue;
    const s = which(l), y = hair[i * 3 + 1] / SLICE, q = Math.floor(y), a = at(s, q), b = at(s, q + 1), k = y - q;
    out[i * 3] = a[0] * (1 - k) + b[0] * k;
    out[i * 3 + 2] = a[1] * (1 - k) + b[1] * k;
  }
  return out;
}
__name(middles, "middles");
function* following(hair, top, skins, I, W, as, tris, head, plaited = false) {
  const of = ends(tris, hair.length / 3), down = new Float32Array(hair.length / 3).fill(9);
  for (let i = 0; i < of.length; i++) down[of[i]] = Math.min(down[of[i]], hair[i * 3 + 1]);
  const from = plaited ? middles(hair, of) : hair, HIGH = top + 0.16, LONG = 0.26, UNDER = top - 0.02, rests = Float32Array.from({ length: hair.length / 3 }, (_, i) => ease((HIGH - hair[i * 3 + 1]) / LONG) * ease((top + 0.03 - down[of[i]]) / 0.07));
  const out = { I: Uint8Array.from(I), W: Uint8Array.from(W) }, box = 0.035, STEP = 0.03, at = /* @__PURE__ */ new Map(), corners = /* @__PURE__ */ new Map(), NB = as.length, sum = new Float64Array(NB);
  let low = Infinity, high = -Infinity;
  for (let i = 0; i < rests.length; i++) if (rests[i] > 0) {
    const y = hair[i * 3 + 1];
    if (y < low) low = y;
    if (y > high) high = y;
  }
  if (!(high > low)) return out;
  skins.forEach(({ pos }, s) => {
    for (let i = 0; i < pos.length; i += 3) {
      const y = pos[i + 1];
      if (y < low - 0.1 || y > high + 0.1) continue;
      const k = key(Math.floor(pos[i] / box), Math.floor(y / box), Math.floor(pos[i + 2] / box));
      let l = at.get(k);
      if (!l) at.set(k, l = []);
      l.push(s, i);
    }
  });
  yield;
  const corner = /* @__PURE__ */ __name((a, b, c1) => {
    const x = a * STEP, y = Math.min(b * STEP, UNDER), z = c1 * STEP, X = Math.floor(x / box), Y = Math.floor(y / box), Z = Math.floor(z / box);
    let best = Infinity, found = null;
    for (let R = 1; R <= 3 && !(best <= (R - 1) * box); R++) {
      best = Infinity;
      found = [];
      for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) {
        const l = at.get(key(i, j, e));
        if (l) for (let q = 0; q < l.length; q += 2) {
          const P = skins[l[q]].pos, o = l[q + 1], d = (P[o] - x) ** 2 + (P[o + 1] - y) ** 2 + (P[o + 2] - z) ** 2;
          if (d > (best + 0.06) ** 2) continue;
          found.push(d, l[q], o);
          if (d < best * best) best = Math.sqrt(d);
        }
      }
    }
    if (best === Infinity) return null;
    const wide = 2 * (0.012 + best * 0.35) ** 2;
    sum.fill(0);
    let all = 0;
    for (let q = 0; q < found.length; q += 3) {
      const far = best * best - found[q];
      if (far < wide * -4.6) continue;
      const w = Math.exp(far / wide);
      const S = skins[found[q + 1]], o = found[q + 2] / 3 * 4;
      for (let e = 0; e < 4; e++) {
        const v = S.W[o + e];
        if (v) {
          sum[as[S.I[o + e]]] += v * w;
          all += v * w;
        }
      }
    }
    const r = [];
    for (let e = 0; e < NB; e++) if (sum[e] > all * 4e-3) r.push(e, sum[e] / all);
    return r;
  }, "corner");
  const own = new Float64Array(NB), used = [];
  let n = 0;
  const give = /* @__PURE__ */ __name((g, v) => {
    if (!own[g]) used.push(g);
    own[g] += v;
  }, "give");
  for (let i = 0; i < rests.length; i++) {
    const f = rests[i];
    if (!(f > 0)) continue;
    const x = from[i * 3] / STEP, y = from[i * 3 + 1] / STEP, z = from[i * 3 + 2] / STEP, a = Math.floor(x), b = Math.floor(y), e = Math.floor(z);
    let all = 0;
    for (const g of used) own[g] = 0;
    used.length = 0;
    for (let q = 0; q < 8; q++) {
      const u = q & 1, v = q >> 1 & 1, w = q >> 2, k = key(a + u, b + v, e + w);
      let r = corners.get(k);
      if (r === void 0) {
        corners.set(k, r = corner(a + u, b + v, e + w));
        if (!(++n & 15)) yield;
      }
      if (!r) continue;
      const s = (u ? x - a : 1 - x + a) * (v ? y - b : 1 - y + b) * (w ? z - e : 1 - z + e);
      all += s;
      for (let t = 0; t < r.length; t += 2) give(r[t], r[t + 1] * s);
    }
    if (!(all > 0)) continue;
    for (const g of used) own[g] *= f / all;
    give(head, 1 - f);
    let left = 0;
    for (let t = 0; t < 4; t++) {
      let m = used[0];
      for (const g of used) if (own[g] > own[m] || own[g] === own[m] && g < m) m = g;
      out.I[i * 4 + t] = m;
      left += own[m];
      sum[t] = own[m];
      own[m] = 0;
    }
    let rest = 255;
    for (let t = 3; t > 0; t--) rest -= out.W[i * 4 + t] = Math.round(sum[t] / left * 255);
    out.W[i * 4] = rest;
    if (!(i & 1023)) yield;
  }
  return out;
}
__name(following, "following");
function nearTo({ pos, nor }, from, to) {
  const at = /* @__PURE__ */ new Map(), P = [], N = [];
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1];
    if (y > to || y < from) continue;
    const k = key(c(pos[i]), c(y), c(pos[i + 2]));
    let l = at.get(k);
    if (!l) at.set(k, l = []);
    l.push(P.length);
    P.push(pos[i], y, pos[i + 2]);
    N.push(nor[i], nor[i + 1], nor[i + 2]);
  }
  const boxes = /* @__PURE__ */ new Map(), R = Math.ceil(DEEP / CELL), HALF = CELL / 2, FAR = (DEEP + CELL * 0.8661) ** 2;
  const about = /* @__PURE__ */ __name((X, Y, Z) => {
    const k = key(X, Y, Z);
    let l = boxes.get(k);
    if (l) return l;
    const x = X * CELL + HALF, y = Y * CELL + HALF, z = Z * CELL + HALF, o = [];
    for (let i = X - R; i <= X + R; i++) for (let j = Y - R; j <= Y + R; j++) for (let e = Z - R; e <= Z + R; e++) for (const q of at.get(key(i, j, e)) ?? []) if ((P[q] - x) ** 2 + (P[q + 1] - y) ** 2 + (P[q + 2] - z) ** 2 < FAR) o.push(P[q], P[q + 1], P[q + 2], N[q], N[q + 1], N[q + 2]);
    boxes.set(k, l = Float32Array.from(o));
    return l;
  }, "about");
  const PART = CELL / 2, CORNER = PART * 0.8661, NONE = new Float32Array(0), small = /* @__PURE__ */ new Map();
  let D = new Float64Array(4096), S = new Float64Array(1024), last = null, lastK = NaN;
  const close = /* @__PURE__ */ __name((x, y, z) => {
    const X = c(x), Y = c(y), Z = c(z), i = x - X * CELL < PART ? 0 : 1, j = y - Y * CELL < PART ? 0 : 1, e = z - Z * CELL < PART ? 0 : 1, k = key(X, Y, Z) * 8 + i * 4 + j * 2 + e;
    if (k === lastK) return last;
    lastK = k;
    last = small.get(k);
    if (last) return last;
    const l = about(X, Y, Z), mx = X * CELL + (i + 0.5) * PART, my = Y * CELL + (j + 0.5) * PART, mz = Z * CELL + (e + 0.5) * PART, m = l.length;
    if (m > D.length * 6) D = new Float64Array(m);
    let best = 1;
    for (let o = 0, q = 0; o < m; o += 6, q++) {
      const dx = l[o] - mx, dy = l[o + 1] - my, dz = l[o + 2] - mz, d = D[q] = dx * dx + dy * dy + dz * dz;
      if (d < best) best = d;
    }
    const most = Math.min(DEEP, Math.sqrt(best) + CORNER), reach = Math.sqrt(best) - CORNER > DEEP ? -1 : (Math.sqrt(most * most + 10 * (0.01 + most * 0.35) ** 2) + CORNER + 1e-5) ** 2;
    let n = 0, out = 9;
    for (let o = 0, q = 0; o < m; o += 6, q++) if (D[q] <= reach) {
      n++;
      const d = (mx - l[o]) * l[o + 3] + (my - l[o + 1]) * l[o + 4] + (mz - l[o + 2]) * l[o + 5];
      if (d < out) out = d;
    }
    if (out > LIFT + CORNER + 1e-5) {
      small.set(k, last = NONE);
      return last;
    }
    last = new Float32Array(n * 6);
    for (let o = 0, q = 0, t = 0; o < m; o += 6, q++) if (D[q] <= reach) for (let d = 0; d < 6; d++) last[t++] = l[o + d];
    small.set(k, last);
    return last;
  }, "close");
  return (x, y, z, way) => {
    const l = close(x, y, z), m = l.length;
    if (m > S.length * 6) S = new Float64Array(m);
    let best = DEEP * DEEP, n = -1;
    for (let o = 0, q = 0; o < m; o += 6, q++) {
      const ux = x - l[o], uy = y - l[o + 1], uz = z - l[o + 2], d2 = S[q] = ux * ux + uy * uy + uz * uz;
      if (d2 < best) {
        best = d2;
        n = o;
      }
    }
    if (n < 0) return 9;
    const r = Math.sqrt(best), wide = 2 * (0.01 + r * 0.35) ** 2, k = STEPS / wide, most = best + wide * 5, ax = l[n + 3], ay = l[n + 4], az = l[n + 5];
    let W = 0, d = 0, nx = 0, ny = 0, nz = 0;
    for (let o = 0, q = 0; o < m; o += 6, q++) {
      const e = S[q];
      if (e > most) continue;
      const bx = l[o + 3], by = l[o + 4], bz = l[o + 5];
      if (bx * ax + by * ay + bz * az < 0.2) continue;
      const t = (e - best) * k, i = t | 0, w = FADE[i] + (FADE[i + 1] - FADE[i]) * (t - i);
      W += w;
      d += w * ((x - l[o]) * bx + (y - l[o + 1]) * by + (z - l[o + 2]) * bz);
      nx += w * bx;
      ny += w * by;
      nz += w * bz;
    }
    const h = Math.hypot(nx, ny, nz) || 1;
    way[0] = nx / h * 0.6;
    way[1] = ny / h * 0.8;
    way[2] = nz / h;
    return d / W;
  };
}
__name(nearTo, "nearTo");
function widened(need) {
  const out = /* @__PURE__ */ new Map();
  for (const [k, v] of need) {
    let x = v[0], y = v[1], z = v[2], m = v[3];
    for (const s of SIDES) {
      const q = need.get(k + s);
      if (!q) continue;
      x += q[0];
      y += q[1];
      z += q[2];
      if (q[3] > m) m = q[3];
    }
    const l = Math.hypot(x, y, z) || 1;
    out.set(k, [x / l * m, y / l * m, z / l * m]);
  }
  return out;
}
__name(widened, "widened");
function evened(g) {
  const out = /* @__PURE__ */ new Map();
  for (const [k, v] of g) {
    let x = v[0] * 2, y = v[1] * 2, z = v[2] * 2, W = 2;
    for (const s of SIDES) {
      const q = g.get(k + s);
      if (q) {
        x += q[0];
        y += q[1];
        z += q[2];
        W++;
      }
    }
    out.set(k, [x / W, y / W, z / W]);
  }
  return out;
}
__name(evened, "evened");

// src/SceneMaker/js/people/laying.js
function* laying({ hair, rests, on, top, skins, I, W, as, tris, head, plaited, tan, nor }) {
  if (!on.length) return { I, W };
  const hung = hair.slice(), up = standing(on, top);
  yield* draping(hair, up.on, top, rests, up.high, tan ? tris : null);
  const bones = yield* following(hair, (top + up.high) / 2, skins, I, W, as, tris, head, plaited);
  yield;
  return tan ? Object.assign(bones, turned(tris, hung, hair, tan, nor)) : bones;
}
__name(laying, "laying");

// src/SceneMaker/js/people/laying-worker.js
var queue = [];
var dropped = /* @__PURE__ */ new Set();
var busy = false;
var breath = /* @__PURE__ */ __name(() => new Promise((r) => {
  const c2 = new MessageChannel();
  c2.port1.onmessage = () => {
    c2.port1.close();
    r();
  };
  c2.port2.postMessage(0);
}), "breath");
var go = /* @__PURE__ */ __name(async () => {
  busy = true;
  while (queue.length) {
    const { id, work } = queue.shift();
    if (dropped.delete(id)) continue;
    try {
      const todo = laying(work);
      let r, from = performance.now();
      do {
        r = todo.next();
        if (!r.done && performance.now() - from > 25) {
          await breath();
          from = performance.now();
          if (dropped.has(id)) break;
        }
      } while (!r.done);
      if (r.done) globalThis.postMessage({ id, hair: work.hair, rests: work.rests, bones: r.value }, [work.hair.buffer, work.rests.buffer]);
    } catch (e) {
      globalThis.postMessage({ id, error: String(e?.message || e) });
    }
    dropped.delete(id);
  }
  busy = false;
}, "go");
globalThis.onmessage = ({ data }) => {
  if (data.drop) {
    const at = queue.findIndex((q) => q.id === data.drop);
    if (at >= 0) queue.splice(at, 1);
    else if (busy) dropped.add(data.drop);
    return;
  }
  queue.push(data);
  if (!busy) go();
};
