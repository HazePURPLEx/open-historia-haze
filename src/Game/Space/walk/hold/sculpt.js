/*! Open Historia — cast shapes: a net laid round whatever a rule says is solid © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shape is a function of a place that gives how far it is from the surface there, less than nothing inside. `sculpt` lays a net round it that ../stuff.js can draw. Pure but for three.js's geometry.
import { BufferAttribute, BufferGeometry, Color } from "three";

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v)), blend = (a, b, t) => a + (b - a) * t;
/** Two shapes melted into one over `k` metres; one cut out of another in the same way. */
export const melt = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; }, carve = (a, b, k) => -melt(-a, b, k);
export const ball = (x, y, z, rx, ry, rz) => { const a = Math.hypot(x / rx, y / ry, z / rz), b = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return b < 1e-9 ? -Math.min(rx, ry, rz) : (a * (a - 1)) / b; };
export const brick = (x, y, z, w, h, d, r = 0) => { const a = Math.abs(x) - w + r, b = Math.abs(y) - h + r, c = Math.abs(z) - d + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(0, Math.max(a, b, c)) - r; };
/** A limb through points [x, y, z, how thick], round, melted where its pieces meet. */
export const limb = (x, y, z, points) => { let near = 1e9; for (let n = 1; n < points.length; n += 1) { const [ax, ay, az, ar] = points[n - 1], [bx, by, bz, br] = points[n], dx = bx - ax, dy = by - ay, dz = bz - az, t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / (dx * dx + dy * dy + dz * dz)); near = Math.min(near, Math.hypot(x - ax - dx * t, y - ay - dy * t, z - az - dz * t) - blend(ar, br, t)); } return near; };
/** An opening drawn together to a point at the top, `w` to each side and `h` high, seen from the front. */
export const arch = (x, y, w, h) => { const a = Math.abs(x), foot = h * 0.42, up = h - foot, off = (up * up - w * w) / (2 * w), r = w + off; return y < foot ? a - w : Math.hypot(a + off, y - foot) - r; };

/** `f(x, y, z)`: how far; from `lo` to `hi` in steps of `cell` metres. `paint(x, y, z, n)` gives [kind, colour, luck, u, v] for each point. */
export const sculpt = (f, lo, hi, cell, paint) => {
  const n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / cell) + 1), row = n[0], slab = n[0] * n[1], far = new Float32Array(slab * n[2]), at = new Int32Array(slab * n[2]).fill(-1), pos = [], nor = [], tint = [], stuff = [], index = [], tones = new Map(), e = cell * 0.35;
  for (let k = 0, o = 0; k < n[2]; k += 1) for (let j = 0; j < n[1]; j += 1) for (let i = 0; i < n[0]; i += 1, o += 1) far[o] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const slope = (x, y, z) => { const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)], l = Math.hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)]; };
  for (let k = 0; k < n[2] - 1; k += 1) for (let j = 0; j < n[1] - 1; j += 1) for (let i = 0; i < n[0] - 1; i += 1) {
    const o = i + j * row + k * slab, c = [far[o], far[o + 1], far[o + row], far[o + row + 1], far[o + slab], far[o + slab + 1], far[o + slab + row], far[o + slab + row + 1]]; let many = 0, x = 0, y = 0, z = 0;
    const cut = (a, b, ax, ay, az, way) => { const p = c[a], q = c[b]; if (p < 0 === q < 0) return; const t = p / (p - q); x += ax + (way === 0 ? t : 0); y += ay + (way === 1 ? t : 0); z += az + (way === 2 ? t : 0); many += 1; };
    if (c.every((v) => v < 0) || c.every((v) => v >= 0)) continue; cut(0, 1, 0, 0, 0, 0); cut(2, 3, 0, 1, 0, 0); cut(4, 5, 0, 0, 1, 0); cut(6, 7, 0, 1, 1, 0); cut(0, 2, 0, 0, 0, 1); cut(1, 3, 1, 0, 0, 1); cut(4, 6, 0, 0, 1, 1); cut(5, 7, 1, 0, 1, 1); cut(0, 4, 0, 0, 0, 2); cut(1, 5, 1, 0, 0, 2); cut(2, 6, 0, 1, 0, 2); cut(3, 7, 1, 1, 0, 2);
    let p = [lo[0] + (i + x / many) * cell, lo[1] + (j + y / many) * cell, lo[2] + (k + z / many) * cell], g = slope(...p); const off = clamp(f(...p) / Math.max(0.5, g[3]), -cell * 0.4, cell * 0.4); p = p.map((v, m) => v - g[m] * off); g = slope(...p); at[o] = pos.length / 3; const [kind, hex, luck, u, v] = paint(...p, g); if (!tones.has(hex)) tones.set(hex, new Color(hex)); const t = tones.get(hex); pos.push(...p); nor.push(g[0], g[1], g[2]); tint.push(t.r, t.g, t.b); stuff.push(kind, luck, u, v);
  }
  const face = (a, b, c, d, turned) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turned) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
  for (let k = 1; k < n[2] - 1; k += 1) for (let j = 1; j < n[1] - 1; j += 1) for (let i = 1; i < n[0] - 1; i += 1) { const o = i + j * row + k * slab, inside = far[o] < 0; if (inside !== far[o + 1] < 0) face(at[o - row - slab], at[o - slab], at[o], at[o - row], !inside); if (inside !== far[o + row] < 0) face(at[o - 1 - slab], at[o - 1], at[o], at[o - slab], !inside); if (inside !== far[o + slab] < 0) face(at[o - 1 - row], at[o - row], at[o], at[o - 1], !inside); }
  const made = new BufferGeometry(); for (const [name, rows, size] of [["position", pos, 3], ["normal", nor, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) made.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); made.setIndex(new BufferAttribute(Uint32Array.from(index), 1)); made.userData.holds = []; return made;
};
/** Several nets as one. What nobody can stand inside of is kept. */
export const joined = (nets) => {
  const made = new BufferGeometry(), many = nets.reduce((sum, one) => sum + one.attributes.position.count, 0), index = new Uint32Array(nets.reduce((sum, one) => sum + one.index.count, 0)); let o = 0, from = 0; for (const one of nets) { const rows = one.index.array; for (let k = 0; k < rows.length; k += 1) index[o + k] = rows[k] + from; o += rows.length; from += one.attributes.position.count; }
  for (const [name, size] of [["position", 3], ["normal", 3], ["tint", 3], ["stuff", 4]]) { const all = new Float32Array(many * size); let at = 0; for (const one of nets) { all.set(one.attributes[name].array, at); at += one.attributes[name].array.length; } made.setAttribute(name, new BufferAttribute(all, size)); } made.setIndex(new BufferAttribute(index, 1)); made.userData.holds = nets.flatMap((one) => one.userData.holds || []); for (const one of nets) one.dispose(); return made;
};
