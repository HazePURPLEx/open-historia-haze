/*! Open Historia — shapes that have grown: limbs that melt into each other where they meet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every limb says how far off its skin is; near each other two skins become one. The skin is then found on a grid of small cells (one point in each cell it goes through, so that it is
// smooth) and each point remembers where on its limb it lies, for what is drawn along it. Pure.
import { BufferAttribute, BufferGeometry, Color } from "three";

/** A smooth line through points: `many` steps for each piece. Points may carry more numbers (how thick), which go along. */
export const through = (points, many = 5) => { const out = []; for (let n = 0; n < points.length - 1; n += 1) { const [a, b, c, d] = [points[Math.max(0, n - 1)], points[n], points[n + 1], points[Math.min(points.length - 1, n + 2)]]; for (let k = 0; k < many; k += 1) { const t = k / many; out.push(b.map((w, i) => 0.5 * (2 * w + (c[i] - a[i]) * t + (2 * a[i] - 5 * w + 4 * c[i] - d[i]) * t * t + (3 * w - a[i] - 3 * c[i] + d[i]) * t * t * t))); } } out.push([...points.at(-1)]); return out; };

export const grow = ({ min, max, cell, soft = 0.8 }) => {
  const [nx, ny, nz] = min.map((w, k) => Math.ceil((max[k] - w) / cell) + 1), many = nx * ny * nz, sum = new Float32Array(many), near = new Float32Array(many).fill(1e9), reach = 4 * soft, least = Math.exp(-4), limbs = [];
  const span = (lo, hi, k) => [Math.max(0, Math.floor((lo - min[k]) / cell)), Math.min([nx, ny, nz][k] - 1, Math.ceil((hi - min[k]) / cell))];
  const made = {
    /** A limb along `line`: [[x, y, z, how thick], …]. `row`: whether a row of lights runs along it. */
    limb(line, row = 1) {
      let along = 0; const parts = [], touched = []; for (let n = 1; n < line.length; n += 1) { const a = line[n - 1], b = line[n], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ll = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; if (ll < 1e-8) continue; const l = Math.sqrt(ll); parts.push({ a, b, d, ll, l, along }); along += l;
        const r = Math.max(a[3], b[3]) + reach, [i0, i1] = span(Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, 0), [j0, j1] = span(Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r, 1), [k0, k1] = span(Math.min(a[2], b[2]) - r, Math.max(a[2], b[2]) + r, 2);
        for (let k = k0; k <= k1; k += 1) for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { const x = min[0] + i * cell - a[0], y = min[1] + j * cell - a[1], z = min[2] + k * cell - a[2], t = Math.max(0, Math.min(1, (x * d[0] + y * d[1] + z * d[2]) / ll)), e = Math.hypot(x - d[0] * t, y - d[1] * t, z - d[2] * t) - a[3] - (b[3] - a[3]) * t; if (e >= reach) continue; const o = (k * ny + j) * nx + i; if (near[o] > 1e8) touched.push(o); if (e < near[o]) near[o] = e; } }
      for (const o of touched) { sum[o] += Math.exp(-Math.max(near[o], -9 * soft) / soft) - least; near[o] = 1e9; } limbs.push({ parts, row, long: along }); return made;
    },
    /** The skin of it all, as one net for ../stuff.js: `stuff` = [kind, 0 where two limbs meet and up to 1 on a limb with a row of lights (0.5 without), metres across from the limb's back, metres along it]. */
    done(kind, hex) {
      const v = (o) => (sum[o] > 0 ? -soft * Math.log(sum[o]) : reach), id = new Int32Array(many).fill(-1), pos = [], nor = [], stuff = [], index = [], dy = nx, dz = nx * ny, corners = [0, 1, dy, dy + 1, dz, dz + 1, dz + dy, dz + dy + 1], edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], val = new Float32Array(8);
      for (let k = 0; k < nz - 1; k += 1) for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
        const o = (k * ny + j) * nx + i; let ins = 0; for (let c = 0; c < 8; c += 1) if (sum[o + corners[c]] > 1) ins += 1; if (!ins || ins === 8) continue; for (let c = 0; c < 8; c += 1) val[c] = v(o + corners[c]);
        let x = 0, y = 0, z = 0, w = 0; for (const [a, b] of edges) { if (val[a] < 0 === val[b] < 0) continue; const t = val[a] / (val[a] - val[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; w += 1; } x /= w; y /= w; z /= w;
        id[o] = pos.length / 3; pos.push(min[0] + (i + x) * cell, min[1] + (j + y) * cell, min[2] + (k + z) * cell);
        // (Which way it faces: how the distance grows, felt a cell further out on both sides for a softer light.)
        const slope = (d, size, at_) => { const lo = at_ > 0 ? o - d : o, hi = at_ < size - 2 ? o + 2 * d : o + d; return (v(hi + 0) + v(o + d) - v(o) - v(lo)); }; const g = [slope(1, nx, i), slope(dy, ny, j), slope(dz, nz, k)], l = Math.hypot(...g) || 1; nor.push(g[0] / l, g[1] / l, g[2] / l);
      }
      for (let k = 1; k < nz - 1; k += 1) for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) { const o = (k * ny + j) * nx + i, here = sum[o] > 1; for (const [d, p, q] of [[1, dy, dz], [dy, dz, 1], [dz, 1, dy]]) { if (sum[o + d] > 1 === here) continue; const a = id[o], b = id[o - p], c = id[o - p - q], e = id[o - q]; if (a < 0 || b < 0 || c < 0 || e < 0) continue; if (here) index.push(a, b, c, a, c, e); else index.push(a, c, b, a, e, c); } }
      // (Twice drawn towards its neighbours: no steps are left of the grid.)
      const count = pos.length / 3, mean = (row, k) => { const all = new Float64Array(row.length), ways = new Uint8Array(count); for (let n = 0; n < index.length; n += 3) for (let e = 0; e < 3; e += 1) { const a = index[n + e], b = index[n + ((e + 1) % 3)]; for (let d = 0; d < 3; d += 1) { all[a * 3 + d] += row[b * 3 + d]; all[b * 3 + d] += row[a * 3 + d]; } ways[a] += 1; ways[b] += 1; } for (let a = 0; a < count; a += 1) if (ways[a]) for (let d = 0; d < 3; d += 1) row[a * 3 + d] += k * (all[a * 3 + d] / ways[a] - row[a * 3 + d]); };
      for (const k of [0.6, -0.45, 0.6]) mean(pos, k); mean(nor, 0.6); mean(nor, 0.6); for (let n = 0; n < nor.length; n += 3) { const l = Math.hypot(nor[n], nor[n + 1], nor[n + 2]) || 1; nor[n] /= l; nor[n + 1] /= l; nor[n + 2] /= l; }
      // Where on which limb each point lies.
      const p = [0, 0, 0]; for (let n = 0; n < pos.length; n += 3) { p[0] = pos[n]; p[1] = pos[n + 1]; p[2] = pos[n + 2]; let best = 1e9, next = 1e9, own = null, along = 0, across = 0; for (const limb of limbs) for (const one of limb.parts) { const { a, b, d, ll, l } = one, r_ = Math.max(a[3], b[3]) + 1.2; if (Math.min(a[0], b[0]) - r_ > p[0] || Math.max(a[0], b[0]) + r_ < p[0] || Math.min(a[1], b[1]) - r_ > p[1] || Math.max(a[1], b[1]) + r_ < p[1] || Math.min(a[2], b[2]) - r_ > p[2] || Math.max(a[2], b[2]) + r_ < p[2]) continue; const x = p[0] - a[0], y = p[1] - a[1], z = p[2] - a[2], t = Math.max(0, Math.min(1, (x * d[0] + y * d[1] + z * d[2]) / ll)), ex = x - d[0] * t, ey = y - d[1] * t, ez = z - d[2] * t, thick = a[3] + (b[3] - a[3]) * t, e = Math.sqrt(ex * ex + ey * ey + ez * ez) - thick; if (e >= best) { if (limb !== own && e < next) next = e; continue; } if (own && limb !== own) next = best; best = e; own = limb; along = one.along + l * t;
          // (Its back is the side away from the middle of the tree.)
          let ox = a[0], oz = a[2]; const ol = Math.hypot(ox, oz) || 1; ox /= ol; oz /= ol; const on = (ox * d[0] + oz * d[2]) / ll, bx = ox - d[0] * on, by = -d[1] * on, bz = oz - d[2] * on, bl = Math.hypot(bx, by, bz) || 1, el = Math.hypot(ex, ey, ez) || 1, cos = (bx * ex + by * ey + bz * ez) / (bl * el); across = Math.acos(Math.max(-1, Math.min(1, cos))) * thick; }
        const alone = Math.max(0, Math.min(1, (next - best) / 0.45)); stuff.push(kind, alone * (own?.row ? 1 : 0.5), across, along); }
      const g = new BufferGeometry(), c = new Color(hex), tint = new Float32Array(pos.length); for (let n = 0; n < pos.length; n += 3) tint.set([c.r, c.g, c.b], n); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("tint", new BufferAttribute(tint, 3)); g.setAttribute("stuff", new BufferAttribute(Float32Array.from(stuff), 4)); g.setIndex(new BufferAttribute(Uint32Array.from(index), 1)); return g;
    },
  };
  return made;
};
