/*! Open Historia — creatures: one closed skin round a body of chains © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A body is a list of round pieces, each between two points with a thickness at each (`prim`). They melt into each other, pieces are taken out of them (eyes, mouth, nostrils), and one skin is drawn round
// all of it (surface nets). Near the head and the feet it is finer. Every point of the skin knows which bones move it: those of the pieces it lies on. Pure: numbers in, numbers out, so it can run beside the page.
// It knows nothing of creatures: a tool in which somebody shapes a body by hand can use it as it is.

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], length = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = length(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

/** A round piece from `a` to `b`, `ra` and `rb` thick. `k`: how widely it melts into the rest; `bone`: what moves it; `tag`: what it is; `sx`: how much wider than high it is. */
export const prim = (a, b, ra, rb, { k = 0.05, bone = "body", tag = "torso", sx = 1 } = {}) => { const d = less(b, a); return { a, b, ra, rb, k, bone, tag, sx, dx: d[0] / sx, dy: d[1], dz: d[2], l2: Math.max(1e-9, (d[0] / sx) ** 2 + d[1] ** 2 + d[2] ** 2), s: Math.min(1, sx) }; };
export const mirrored = (p, bone = p.bone) => prim([-p.a[0], p.a[1], p.a[2]], [-p.b[0], p.b[1], p.b[2]], p.ra, p.rb, { ...p, bone });
const off = (p, x, y, z) => { const X = (x - p.a[0]) / p.sx, Y = y - p.a[1], Z = z - p.a[2], t = clamp((X * p.dx + Y * p.dy + Z * p.dz) / p.l2), u = X - p.dx * t, v = Y - p.dy * t, w = Z - p.dz * t; return (Math.sqrt(u * u + v * v + w * w) - (p.ra + (p.rb - p.ra) * t)) * p.s; };
/** How far a place is from the skin, under 0 inside. `cuts`: [{ at, r, k, long: [x, y, z] how much it is drawn out }] are taken away; `slit`: (x, y, z) => how far outside of the mouth's opening. */
export const fieldOf = (prims, cuts = [], slit = null, slitK = 0.01) => (x, y, z) => {
  let D = 1e9; for (let n = 0; n < prims.length; n += 1) { const p = prims[n], d = off(p, x, y, z), g = p.k - Math.abs(D - d); D = Math.min(D, d); if (g > 0) { const h = g / p.k; D -= h * h * h * p.k / 6; } }
  for (let n = 0; n < cuts.length; n += 1) { const c = cuts[n], e = -cutAway(c, x, y, z), g = c.k - Math.abs(D - e); D = Math.max(D, e); if (g > 0) { const h = g / c.k; D += h * h * h * c.k / 6; } }
  if (slit) { const e = -slit(x, y, z), g = slitK - Math.abs(D - e); D = Math.max(D, e); if (g > 0) { const h = g / slitK; D += h * h * h * slitK / 6; } }
  return D;
};
const cutAway = (c, x, y, z) => { const X = x - c.at[0], Y = y - c.at[1], Z = z - c.at[2]; if (!c.axes) return Math.sqrt(X * X + Y * Y + Z * Z) - c.r; const [u, v, w] = c.axes, [p, q, s] = c.wide, a = (X * u[0] + Y * u[1] + Z * u[2]) / p, b = (X * v[0] + Y * v[1] + Z * v[2]) / q, d = (X * w[0] + Y * w[1] + Z * w[2]) / s; return (Math.sqrt(a * a + b * b + d * d) - 1) * Math.min(p, q, s); };
/** From `from`, inside, along `way`: where that comes out of the skin, or null. */
export const comesOut = (field, from, way, far) => { let t = 0, was = 0; for (; t < far; t += Math.max(far / 400, Math.abs(field(...add(from, way, t))) * 0.6)) { if (field(...add(from, way, t)) > 0) { for (let n = 0; n < 12; n += 1) { const m = (was + t) / 2; if (field(...add(from, way, m)) > 0) t = m; else was = m; } return add(from, way, t); } was = t; } return null; };
export const leanOf = (field, p, e) => unit([field(p[0] + e, p[1], p[2]) - field(p[0] - e, p[1], p[2]), field(p[0], p[1] + e, p[2]) - field(p[0], p[1] - e, p[2]), field(p[0], p[1], p[2] + e) - field(p[0], p[1], p[2] - e)]);

/** Which bones move a place, and how much: [[bone, much], …], four at most. */
export const movedBy = (prims, x, y, z) => {
  let least = 1e9; const ds = prims.map((p) => { const d = off(p, x, y, z); if (d < least) least = d; return d; }), much = {}; let main = prims[0], best = 1e9;
  for (let n = 0; n < prims.length; n += 1) { const p = prims[n], soft = 0.75 * Math.max(p.ra, p.rb), w = 1 - (ds[n] - least) / soft; if (ds[n] < best) { best = ds[n]; main = p; } if (w > 0) much[p.bone] = Math.max(much[p.bone] || 0, w * w * w); }
  const list = Object.entries(much).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = list.reduce((s, [, w]) => s + w, 0); return { by: list.map(([name, w]) => [name, w / sum]), main };
};

const S = 8;
/**
 * The skin. `zones`: [{ at, r, cell }]: there the net is so fine, elsewhere `cell`. Gives { at: [x, y, z, …], lean, dark (how much light reaches it, 0 to 1), by: [[bone, much], …] for each point, main: the piece it lies on, faces }.
 */
export const skinOf = ({ prims, cuts = [], slit = null, slitK = 0.01 }, { cell, zones = [], shade = 0.12 }) => {
  const at = [], lean = [], dark = [], by = [], main = [], faces = [], low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9];
  for (const p of prims) for (const [q, r] of [[p.a, p.ra], [p.b, p.rb]]) for (let n = 0; n < 3; n += 1) { const w = r * (n ? 1 : Math.max(1, p.sx)) + p.k * 0.4; low[n] = Math.min(low[n], q[n] - w); high[n] = Math.max(high[n], q[n] + w); }
  const all = [...zones, { at: null, cell }];
  for (const [which, zone] of all.entries()) {
    const h = zone.cell, lo = zone.at ? zone.at.map((v, n) => Math.max(low[n], v - zone.r) - h * 2) : low.map((v) => v - h * 2), hi = zone.at ? zone.at.map((v, n) => Math.min(high[n], v + zone.r) + h * 2) : high.map((v) => v + h * 2);
    // (The same on both sides: a row of corners lies in the middle.)
    if (!zone.at) lo[0] = -Math.ceil(-lo[0] / h) * h;
    const many = lo.map((v, n) => Math.ceil((hi[n] - v) / h / S)), F = new Float32Array((S + 1) ** 3), points = new Map(), reach = S * h * 0.87;
    // (A place belongs to the first zone it lies in, and a little of every zone goes on under the next, so that no gap shows.)
    const mine = (x, y, z) => { for (let n = 0; n < which; n += 1) { const o = zones[n]; if (Math.hypot(x - o.at[0], y - o.at[1], z - o.at[2]) < o.r - h * 2.2) return false; } return !zone.at || Math.hypot(x - zone.at[0], y - zone.at[1], z - zone.at[2]) < zone.r; };
    for (let a = 0; a < many[0]; a += 1) for (let b = 0; b < many[1]; b += 1) for (let c = 0; c < many[2]; c += 1) {
      const cx = lo[0] + (a + 0.5) * S * h, cy = lo[1] + (b + 0.5) * S * h, cz = lo[2] + (c + 0.5) * S * h; if (zone.at && Math.hypot(cx - zone.at[0], cy - zone.at[1], cz - zone.at[2]) > zone.r + reach) continue;
      const wide = reach + shade, near = prims.filter((p) => off(p, cx, cy, cz) < p.k + wide / Math.min(1, p.sx)); if (!near.length) continue; const cutsHere = cuts.filter((one) => cutAway(one, cx, cy, cz) < one.k + wide), field = fieldOf(near, cutsHere, slit, slitK), mid = field(cx, cy, cz); if (Math.abs(mid) > reach * 1.25 + 0.3 * Math.max(...near.map((p) => p.k))) continue;
      const N = S + 1, x0 = lo[0] + a * S * h, y0 = lo[1] + b * S * h, z0 = lo[2] + c * S * h; for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) for (let k = 0; k < N; k += 1) F[(i * N + j) * N + k] = field(x0 + i * h, y0 + j * h, z0 + k * h);
      for (let i = 0; i < S; i += 1) for (let j = 0; j < S; j += 1) for (let k = 0; k < S; k += 1) {
        let m = 0; const o = (i * N + j) * N + k, q = [F[o], F[o + N * N], F[o + N], F[o + N * N + N], F[o + 1], F[o + N * N + 1], F[o + N + 1], F[o + N * N + N + 1]]; for (let e = 0; e < 8; e += 1) if (q[e] < 0) m |= 1 << e; if (!m || m === 255) continue;
        let n = 0, X = 0, Y = 0, Z = 0; for (let e = 0; e < 8; e += 1) for (let ax = 0; ax < 3; ax += 1) { const g = e | (1 << ax); if (g === e || (q[e] < 0) === (q[g] < 0)) continue; const t = q[e] / (q[e] - q[g]); X += (e & 1) + (ax === 0 ? t : 0); Y += ((e >> 1) & 1) + (ax === 1 ? t : 0); Z += ((e >> 2) & 1) + (ax === 2 ? t : 0); n += 1; }
        const p = [x0 + (i + X / n) * h, y0 + (j + Y / n) * h, z0 + (k + Z / n) * h]; if (!mine(...p)) continue;
        // (Once more toward the skin itself: so a coarse net lies on it as well as a fine one.)
        const e = h * 0.35, d = field(...p); let g = leanOf(field, p, e); const by_ = clamp(d, -0.45 * h, 0.45 * h); p[0] -= g[0] * by_; p[1] -= g[1] * by_; p[2] -= g[2] * by_; g = leanOf(field, p, e);
        let lit = 0; for (const t of [0.12, 0.35, 1]) lit += clamp(field(p[0] + g[0] * shade * t, p[1] + g[1] * shade * t, p[2] + g[2] * shade * t) / (shade * t)) / 3;
        const moved = movedBy(near, ...p); points.set(((a * S + i) * 2048 + b * S + j) * 2048 + c * S + k, [at.length / 3, m]); at.push(...p); lean.push(...g); dark.push(lit); by.push(moved.by); main.push(moved.main);
      }
    }
    const quad = (a, b, c, d, flip) => { if (a === undefined || b === undefined || c === undefined || d === undefined) return; if (flip) faces.push(a, c, b, a, d, c); else faces.push(a, b, c, a, c, d); };
    for (const [key, [v, m]] of points) { const K = key % 2048, J = Math.floor(key / 2048) % 2048, I = Math.floor(key / 4194304), g = (i, j, k) => points.get((i * 2048 + j) * 2048 + k)?.[0], s = m & 1;
      if (s !== ((m >> 1) & 1)) quad(v, g(I, J - 1, K), g(I, J - 1, K - 1), g(I, J, K - 1), !s); if (s !== ((m >> 2) & 1)) quad(v, g(I, J, K - 1), g(I - 1, J, K - 1), g(I - 1, J, K), !s); if (s !== ((m >> 4) & 1)) quad(v, g(I - 1, J, K), g(I - 1, J - 1, K), g(I, J - 1, K), !s); }
  }
  return { at, lean, dark, by, main, faces };
};
