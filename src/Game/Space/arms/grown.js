/*! Open Historia — round, grown shapes: hands and animals, out of soft lumps that run into one another © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shape is given by how far any place is from it (under 0: inside). The net is laid once, when it is made; after that it is an ordinary shape. Pure.
import { BufferAttribute, BufferGeometry } from "three";

export const melt = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** From a to b, `ra` thick at a and `rb` at b. */
export const limb = (a, b, ra, rb = ra) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-9; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.max(0, Math.min(1, (px * d[0] + py * d[1] + pz * d[2]) / l)); return Math.hypot(px - d[0] * t, py - d[1] * t, pz - d[2] * t) - (ra + (rb - ra) * t); }; };
/** An egg round c, r = how far each way. */
export const egg = (c, r) => { const least = Math.min(...r); return (x, y, z) => { const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2], k = Math.hypot(px, py, pz); return (k - 1) * (k > 1 ? least : least * 0.9); }; };
export const slab = (c, h, r) => (x, y, z) => { const qx = Math.abs(x - c[0]) - h[0] + r, qy = Math.abs(y - c[1]) - h[1] + r, qz = Math.abs(z - c[2]) - h[2] + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };

/** The net over `far(x, y, z)` in the box lo to hi, `cell` fine. `dress(x, y, z)` gives { tint, stuff } for a point. A piece at a time; `grow` gives it at once. */
export const growing = function* (far, lo, hi, cell, dress, scale = 1) {
  const n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / cell) + 1), [nx, ny, nz] = n, values = new Float32Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
  // (Where the shape is further off than the next few squares, they need not be asked.)
  for (let k = 0; k < nz; k += 1, yield) for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx;) { const v = far(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell); values[id(i, j, k)] = v; i += 1; for (let skip = Math.floor(Math.abs(v) / cell / 1.6) - 1; skip > 0 && i < nx; skip -= 1, i += 1) values[id(i, j, k)] = v; }
  const own = new Int32Array(nx * ny * nz).fill(-1), position = [], normal = [], tint = [], stuff = [], index = [];
  for (let k = 0; k + 1 < nz; k += 1, yield) for (let j = 0; j + 1 < ny; j += 1) for (let i = 0; i + 1 < nx; i += 1) {
    let sx = 0, sy = 0, sz = 0, many = 0; const v = (a, b, c) => values[id(i + a, j + b, k + c)], cut = (a, b, c, d, e, f) => { const p = v(a, b, c), q = v(d, e, f); if ((p < 0) === (q < 0)) return; const t = p / (p - q); sx += a + (d - a) * t; sy += b + (e - b) * t; sz += c + (f - c) * t; many += 1; };
    for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { cut(0, a, b, 1, a, b); cut(a, 0, b, a, 1, b); cut(a, b, 0, a, b, 1); } if (!many) continue;
    const x = lo[0] + (i + sx / many) * cell, y = lo[1] + (j + sy / many) * cell, z = lo[2] + (k + sz / many) * cell, e = cell * 0.4, g = [far(x + e, y, z) - far(x - e, y, z), far(x, y + e, z) - far(x, y - e, z), far(x, y, z + e) - far(x, y, z - e)], l = Math.hypot(...g) || 1, d = far(x, y, z);
    own[id(i, j, k)] = position.length / 3; for (let m = 0; m < 3; m += 1) g[m] /= l; const at = [x - g[0] * d, y - g[1] * d, z - g[2] * d]; position.push(at[0] * scale, at[1] * scale, at[2] * scale); normal.push(...g); const worn = dress(...at, g); tint.push(...worn.tint); stuff.push(...worn.stuff);
  }
  const face = (a, b, c, d, turned) => { if (Math.min(a, b, c, d) < 0) return; if (turned) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let k = 1; k + 1 < nz; k += 1) for (let j = 1; j + 1 < ny; j += 1) for (let i = 1; i + 1 < nx; i += 1) {
    const v = values[id(i, j, k)] < 0, at = (a, b, c) => own[id(i - a, j - b, k - c)];
    if (v !== values[id(i + 1, j, k)] < 0) face(at(0, 0, 0), at(0, 1, 0), at(0, 1, 1), at(0, 0, 1), !v); if (v !== values[id(i, j + 1, k)] < 0) face(at(0, 0, 0), at(0, 0, 1), at(1, 0, 1), at(1, 0, 0), !v); if (v !== values[id(i, j, k + 1)] < 0) face(at(0, 0, 0), at(1, 0, 0), at(1, 1, 0), at(0, 1, 0), !v);
  }
  const shape = new BufferGeometry(); for (const [name, data, size] of [["position", position, 3], ["normal", normal, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) shape.setAttribute(name, new BufferAttribute(Float32Array.from(data), size)); shape.setIndex(new BufferAttribute(position.length / 3 > 65535 ? Uint32Array.from(index) : Uint16Array.from(index), 1)); shape.computeBoundingSphere(); return shape;
};
export const grow = (...its) => { const work = growing(...its); for (;;) { const now = work.next(); if (now.done) return now.value; } };
