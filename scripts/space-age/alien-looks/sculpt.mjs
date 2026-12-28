/*! Open Historia — shapes for the alien races, worked out as sums and made into meshes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Design only. A shape is a function: how far a point is from its skin, below 0 inside. `bake` walks a grid near that skin and gives a mesh with smooth faces,
// how shut in each point is (for soft shadows), and what `paint` says of it. Nothing here runs in the game: it would get the finished meshes.
import fs from "node:fs";

export const { abs, min, max, sin, cos, sqrt, PI, exp, atan2, hypot, floor } = Math;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// Two shapes run into one another over a width `k`; one cut out of another; the part both share.
export const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
export const both = (a, b, k = 0.001) => -join(-a, -b, k), cut = (a, b, k = 0.001) => both(a, -b, k);

const dice = (x, y, z) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const wave = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); return mix(mix(mix(dice(i, j, k), dice(i + 1, j, k), u), mix(dice(i, j + 1, k), dice(i + 1, j + 1, k), u), v), mix(mix(dice(i, j, k + 1), dice(i + 1, j, k + 1), u), mix(dice(i, j + 1, k + 1), dice(i + 1, j + 1, k + 1), u), v), w); };
export const cloudy = (x, y, z, turns = 4) => { let sum = 0, by = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += wave(x, y, z) * by; all += by; by *= 0.5; x = x * 2.03 + 17.3; y = y * 2.03 + 9.1; z = z * 2.03 + 3.7; } return sum / all; };
export const diceOf = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export const ball = (x, y, z, cx, cy, cz, r) => hypot(x - cx, y - cy, z - cz) - r;
export const egg = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const a = hypot(x / rx, y / ry, z / rz), b = hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return b < 1e-9 ? -min(rx, ry, rz) : (a * (a - 1)) / b; };
export const block = (x, y, z, cx, cy, cz, hx, hy, hz, r = 0) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
// A limb from a to b, as thick as `ra` at one end and `rb` at the other.
export const limb = (x, y, z, a, b, ra, rb = ra) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return hypot(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t); };
// A run of limbs through points [x, y, z, r], each softly joined to the next. `bend` puts more points on it, so that it curves.
export const bend = (points, steps = 6) => { const out = []; for (let n = 0; n < points.length - 1; n += 1) { const [a, b, c, d] = [points[max(0, n - 1)], points[n], points[n + 1], points[min(points.length - 1, n + 2)]]; for (let k = 0; k < steps; k += 1) { const t = k / steps; out.push(b.map((_, i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t))); } } out.push(points.at(-1)); return out; };
export const run = (x, y, z, points, k = 0.02) => { let d = 1e9; for (let n = 0; n < points.length - 1; n += 1) { const a = points[n], b = points[n + 1], one = limb(x, y, z, a, b, a[3], b[3]); d = n ? join(d, one, k) : one; } return d; };
// A frame to put a shape in: `turnTo(at, out, along)` gives a function that says where a point is in it (x across, y outwards, z along).
export const turnTo = (at, out, along) => { const unit = (v) => { const l = hypot(...v); return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], y = unit(out), x = unit(cross(y, along)), z = cross(x, y), q = [0, 0, 0]; return (px, py, pz) => { px -= at[0]; py -= at[1]; pz -= at[2]; q[0] = px * x[0] + py * x[1] + pz * x[2]; q[1] = px * y[0] + py * y[1] + pz * y[2]; q[2] = px * z[0] + py * z[1] + pz * z[2]; return q; }; };
// A plate of horn or shell in such a frame: `wide` and `long` are halves, `curve` how much it bends down to its edges, `square` how square its outline is.
export const plate = (q, wide, long, thick, curve = 0.4, square = 3, curve2 = curve) => { const u = abs(q[0]) / wide, v = abs(q[2]) / long, edge = (u ** square + v ** square) ** (1 / square), small = min(wide, long), y = q[1] + (curve * q[0] * q[0]) / wide + (curve2 * q[2] * q[2]) / long; return both(abs(y) - thick * (1 - 0.55 * min(1, edge) ** 4), (edge - 1) * small * 0.8, thick * 1.2) * 0.8; };

// `f(x, y, z)`: the shape; `paint(x, y, z, n, open)`: { c: [r, g, b], rough, metal, glow, kind, bump } (linear light; `kind` is which skin the picture's shader gives it).
export const bake = (name, f, { from, to, cell, paint, open: reach = 0.12 }) => {
  const began = Date.now(), B = 8, size = [0, 1, 2].map((n) => Math.ceil((to[n] - from[n]) / cell / B) * B), [X, Y, Z] = size.map((n) => n + 1), val = new Float32Array(X * Y * Z).fill(NaN), at = (i, j, k) => (k * Y + j) * X + i, blocks = [], half = (B * cell) / 2, wide = half * sqrt(3) * 1.6 + cell;
  let asked = 0; for (let k = 0; k < size[2]; k += B) for (let j = 0; j < size[1]; j += B) for (let i = 0; i < size[0]; i += B) { asked += 1; if (abs(f(from[0] + i * cell + half, from[1] + j * cell + half, from[2] + k * cell + half)) < wide) blocks.push([i, j, k]); }
  for (const [i, j, k] of blocks) for (let c = k; c <= k + B; c += 1) for (let b = j; b <= j + B; b += 1) for (let a = i; a <= i + B; a += 1) { const n = at(a, b, c); if (Number.isNaN(val[n])) { val[n] = f(from[0] + a * cell, from[1] + b * cell, from[2] + c * cell); asked += 1; } }
  const own = new Int32Array(X * Y * Z).fill(-1), pos = [], corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (const [i, j, k] of blocks) for (let c = k; c < k + B; c += 1) for (let b = j; b < j + B; b += 1) for (let a = i; a < i + B; a += 1) { const v = corner.map(([l, m, n]) => val[at(a + l, b + m, c + n)]); let x = 0, y = 0, z = 0, many = 0; for (const [p, q] of edges) if (v[p] < 0 !== v[q] < 0) { const t = v[p] / (v[p] - v[q]); x += mix(corner[p][0], corner[q][0], t); y += mix(corner[p][1], corner[q][1], t); z += mix(corner[p][2], corner[q][2], t); many += 1; } if (many) { own[at(a, b, c)] = pos.length / 3; pos.push(from[0] + (a + x / many) * cell, from[1] + (b + y / many) * cell, from[2] + (c + z / many) * cell); } }
  const index = [], quad = (a, b, c, d, turn) => { if (min(a, b, c, d) < 0) return; if (turn) index.push(a, b, c, a, c, d); else index.push(a, c, b, a, d, c); };
  for (const [i, j, k] of blocks) for (let c = k; c < k + B; c += 1) for (let b = j; b < j + B; b += 1) for (let a = i; a < i + B; a += 1) { const v = val[at(a, b, c)] < 0; if (b && c && v !== val[at(a + 1, b, c)] < 0) quad(own[at(a, b - 1, c - 1)], own[at(a, b, c - 1)], own[at(a, b, c)], own[at(a, b - 1, c)], v); if (a && c && v !== val[at(a, b + 1, c)] < 0) quad(own[at(a - 1, b, c - 1)], own[at(a - 1, b, c)], own[at(a, b, c)], own[at(a, b, c - 1)], v); if (a && b && v !== val[at(a, b, c + 1)] < 0) quad(own[at(a - 1, b - 1, c)], own[at(a, b - 1, c)], own[at(a, b, c)], own[at(a - 1, b, c)], v); }
  const many = pos.length / 3, normal = new Float32Array(many * 3), colour = new Float32Array(many * 4), how = new Float32Array(many * 4), e = cell * 0.6;
  for (let n = 0; n < many; n += 1) {
    const x = pos[n * 3], y = pos[n * 3 + 1], z = pos[n * 3 + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const l = hypot(a, b, c) || 1; a /= l; b /= l; c /= l; normal.set([a, b, c], n * 3);
    // How open it lies: what a few steps outwards find in their way.
    let shut = 0, by = 1; for (let s = 1; s <= 5; s += 1) { const far = (reach * s * s) / 25 + cell; shut += by * max(0, far - f(x + a * far, y + b * far, z + c * far)) / far; by *= 0.72; } const open = clamp(1 - shut * 0.42);
    f(x, y, z); const it = paint(x, y, z, [a, b, c], open); colour.set([...it.c, open], n * 4); how.set([it.rough ?? 0.6, it.metal ?? 0, it.glow ?? 0, (it.kind ?? 0) + clamp(it.bump ?? 0.5, 0, 0.99)], n * 4);
  }
  const head = Buffer.from(JSON.stringify({ many, faces: index.length / 3 }).padEnd(64)), dir = process.env.OUT || "/tmp/al/bin"; fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(`${dir}/${name}.bin`, Buffer.concat([head, ...[new Float32Array(pos), normal, colour, how, new Uint32Array(index)].map((one) => Buffer.from(one.buffer))]));
  console.log(name, size.join("x"), `${many} points, ${index.length / 3} faces, ${asked} asked, ${((Date.now() - began) / 1000).toFixed(1)} s`);
};
