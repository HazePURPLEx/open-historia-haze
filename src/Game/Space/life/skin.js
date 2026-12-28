/*! Open Historia — bodies made of simple shapes run together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A body is a list of round cones, balls and thin triangles; `mesh` lays one skin over all of them, so that a leg grows out of a belly without a seam
// (animals.js and plants.js make the lists). `k`: how softly one runs into the others. Pure, and up to seconds of work: lifeWorker.js does it.
const hash = (x, y, z) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647 - 61);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
};
export const noise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = (t) => t * t * (3 - 2 * t), u = f(x - X), v = f(y - Y), w = f(z - Z), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(hash(X, Y, Z), hash(X + 1, Y, Z), u), l(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), l(l(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), l(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w);
};
export const fbm = (x, y, z, o = 4) => {
  let a = 0.5, s = 0;
  for (let i = 0; i < o; i++) {
    s += a * noise(x, y, z);
    x = x * 2.03 + 7.1;
    y = y * 2.03 + 3.3;
    z = z * 2.03 + 1.7;
    a *= 0.5;
  }
  return s;
};
export const cell = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let a = 9, b = 9;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const cx = X + i + hash(X + i, Y + j, Z + k), cy = Y + j + hash(X + i + 57, Y + j, Z + k), cz = Z + k + hash(X + i, Y + j + 91, Z + k), d = Math.hypot(cx - x, cy - y, cz - z);
    if (d < a) {
      b = a;
      a = d;
    } else if (d < b) b = d;
  }
  return [a, b];
};
// A cone with round ends from a to b, `r1` and `r2` thick; a ball, stretched by `s`; a flat triangle `r` thick.
export const cone = (a, b, r1, r2, k = 0.1, tag = 0) => ({ t: 0, a, b, r1, r2, k, tag, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2 + Math.max(r1, r2) });
export const ball = (a, r, s = [1, 1, 1], k = 0.1, tag = 0) => ({ t: 1, a, r, s, k, tag, c: a, R: r * Math.max(...s) });
export const tri = (a, b, c, r, k = 0.05, tag = 0) => {
  const j = 1e-4 * r + 1e-6;
  b = [b[0] + j, b[1], b[2] + j * 2];
  c = [c[0] - j, c[1] + j, c[2]];
  const m = [0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3);
  return { t: 2, a, b, q: c, r, k, tag, c: m, R: Math.max(...[a, b, c].map((p) => Math.hypot(p[0] - m[0], p[1] - m[1], p[2] - m[2]))) + r };
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cl = (x, a, b) => x < a ? a : x > b ? b : x;
// How far a point is from one of them.
const dist = (p, x, y, z) => {
  if (p.t === 0) {
    const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az, px = x - ax, py = y - ay, pz = z - az;
    const h = cl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1);
    return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (p.r1 + (p.r2 - p.r1) * h);
  }
  if (p.t === 1) {
    const qx = (x - p.a[0]) / p.s[0], qy = (y - p.a[1]) / p.s[1], qz = (z - p.a[2]) / p.s[2], l = Math.hypot(qx, qy, qz), g = Math.hypot(qx / p.s[0], qy / p.s[1], qz / p.s[2]);
    const e2 = l < 1e-6 ? -p.r : (l - p.r) * l / Math.max(g, 1e-6);
    return p.cut === undefined ? e2 : Math.max(e2, p.cut - y);
  }
  const P = [x, y, z], ba = sub(p.b, p.a), pa = sub(P, p.a), cb = sub(p.q, p.b), pb = sub(P, p.b), ac = sub(p.a, p.q), pc = sub(P, p.q);
  const n = [ba[1] * ac[2] - ba[2] * ac[1], ba[2] * ac[0] - ba[0] * ac[2], ba[0] * ac[1] - ba[1] * ac[0]];
  const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const sgn = Math.sign(dot(cr(ba, n), pa)) + Math.sign(dot(cr(cb, n), pb)) + Math.sign(dot(cr(ac, n), pc));
  const e = (u, w) => {
    const h = cl(dot(u, w) / dot(u, u), 0, 1), q = [u[0] * h - w[0], u[1] * h - w[1], u[2] * h - w[2]];
    return dot(q, q);
  };
  return Math.sqrt(sgn < 2 || dot(n, n) < 1e-14 ? Math.min(e(ba, pa), e(cb, pb), e(ac, pc)) : dot(n, pa) ** 2 / dot(n, n)) - p.r;
};
// How far a point is from all of them, each run smoothly into the next.
const evalPrims = (L, x, y, z) => {
  let d = 1e9;
  for (let i = 0; i < L.length; i++) {
    const p = L[i], e = dist(p, x, y, z), k = p.k;
    if (d > 1e8) {
      d = e;
      continue;
    }
    const h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - h * h * k * 0.25;
  }
  return d;
};
// The skin over them, as one mesh: { position, normal, color, index }, four plain arrays. `cellSize`: how fine; `disp(x, y, z)`: how far the skin stands out
// there; `paint(x, y, z, normal, light, tag)`: its colour there, `tag` being that of the shape beneath. Only the blocks the skin runs through are looked at.
export const mesh = (prims, cellSize, disp, paint) => {
  const s = cellSize;
  for (const p of prims) if (p.t === 2) p.r = Math.max(p.r, s * 0.85);
  const B = 8, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of prims) for (let i = 0; i < 3; i++) {
    lo[i] = Math.min(lo[i], p.c[i] - p.R - 0.2 * s * B);
    hi[i] = Math.max(hi[i], p.c[i] + p.R + 0.2 * s * B);
  }
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / (s * B)));
  const vid = /* @__PURE__ */ new Map(), pos = [], nor = [], col = [], idx = [], br = s * B * 0.87;
  const key = (i, j, k) => (i * 4096 + j) * 4096 + k;
  const cache = /* @__PURE__ */ new Map();
  const local = (x, y, z, r) => prims.filter((p) => Math.hypot(p.c[0] - x, p.c[1] - y, p.c[2] - z) - p.R < r + p.k);
  const F = (L, x, y, z) => {
    const d = evalPrims(L, x, y, z);
    return Math.abs(d) < s * 6 ? d - disp(x, y, z) : d;
  };
  const G = B + 1;
  const blocks = [];
  for (let bi = 0; bi < N[0]; bi++) for (let bj = 0; bj < N[1]; bj++) for (let bk = 0; bk < N[2]; bk++) {
    const cx = lo[0] + (bi + 0.5) * B * s, cy = lo[1] + (bj + 0.5) * B * s, cz = lo[2] + (bk + 0.5) * B * s, L = local(cx, cy, cz, br * 1.6);
    if (!L.length) continue;
    if (Math.abs(evalPrims(L, cx, cy, cz)) > br * 1.45 + s * 2) continue;
    const v = new Float32Array(G * G * G);
    let neg = 0;
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) for (let k = 0; k < G; k++) {
      const f = F(L, lo[0] + (bi * B + i) * s, lo[1] + (bj * B + j) * s, lo[2] + (bk * B + k) * s);
      v[(i * G + j) * G + k] = f;
      if (f < 0) neg++;
    }
    if (!neg || neg === G * G * G) continue;
    blocks.push([bi, bj, bk, v]);
    for (let i = 0; i < B; i++) for (let j = 0; j < B; j++) for (let k = 0; k < B; k++) {
      let x = 0, y = 0, z = 0, c = 0;
      const g2 = (a, b, d) => v[((i + a) * G + j + b) * G + k + d];
      let m = 0;
      for (let q = 0; q < 8; q++) if (g2(q >> 2, q >> 1 & 1, q & 1) < 0) m++;
      if (!m || m === 8) continue;
      for (let a = 0; a < 8; a++) for (const bit of [4, 2, 1]) if (!(a & bit)) {
        const b = a | bit, fa = g2(a >> 2, a >> 1 & 1, a & 1), fb = g2(b >> 2, b >> 1 & 1, b & 1);
        if (fa < 0 !== fb < 0) {
          const t = fa / (fa - fb);
          x += (a >> 2) + (bit === 4 ? t : 0);
          y += (a >> 1 & 1) + (bit === 2 ? t : 0);
          z += (a & 1) + (bit === 1 ? t : 0);
          c++;
        }
      }
      const I = bi * B + i, J = bj * B + j, K = bk * B + k, px = lo[0] + (I + x / c) * s, py = lo[1] + (J + y / c) * s, pz = lo[2] + (K + z / c) * s, e = s * 0.7;
      let nx = F(L, px + e, py, pz) - F(L, px - e, py, pz), ny = F(L, px, py + e, pz) - F(L, px, py - e, pz), nz = F(L, px, py, pz + e) - F(L, px, py, pz - e);
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l;
      ny /= l;
      nz /= l;
      vid.set(key(I, J, K), pos.length / 3);
      pos.push(px, py, pz);
      nor.push(nx, ny, nz);
      const M = local(px, py, pz, br);
      let ao = 0;
      for (const h of [4, 10]) {
        const d = evalPrims(M.length ? M : L, px + nx * s * h, py + ny * s * h, pz + nz * s * h);
        ao += Math.max(0, 1 - Math.max(0, d) / (s * h)) * 0.5;
      }
      let near = L[0], least = Infinity;
      for (const p of M.length ? M : L) {
        const d = dist(p, px, py, pz);
        if (d < least) {
          least = d;
          near = p;
        }
      }
      col.push(...paint(px, py, pz, [nx, ny, nz], 1 - ao * 0.75, near.tag));
    }
  }
  for (const [bi, bj, bk, v] of blocks) for (let i = 0; i < B; i++) for (let j = 0; j < B; j++) for (let k = 0; k < B; k++) {
    const I = bi * B + i, J = bj * B + j, K = bk * B + k, f0 = v[(i * G + j) * G + k] < 0;
    const quad = (f1, a, b, c, d) => {
      if (f0 === f1) return;
      const q = [a, b, c, d].map((t) => vid.get(key(...t)));
      if (q.some((t) => t === undefined)) return;
      if (f0) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
    };
    quad(v[((i + 1) * G + j) * G + k] < 0, [I, J - 1, K - 1], [I, J, K - 1], [I, J, K], [I, J - 1, K]);
    quad(v[(i * G + j + 1) * G + k] < 0, [I - 1, J, K - 1], [I - 1, J, K], [I, J, K], [I, J, K - 1]);
    quad(v[(i * G + j) * G + k + 1] < 0, [I - 1, J - 1, K], [I, J - 1, K], [I, J, K], [I - 1, J, K]);
  }
  return { position: new Float32Array(pos), normal: new Float32Array(nor), color: new Float32Array(col), index: new Uint32Array(idx) };
};
