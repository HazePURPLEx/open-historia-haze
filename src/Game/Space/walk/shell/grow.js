/*! Open Historia — how the Ouranth grow what they live in: horns, threads and nets © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nets for ../stuff.js in which every point has a colour of its own, so that pearl can turn to gold at a tip. Metres. Pure but for three.js's geometry.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { HUES, SHELL_KIND } from "./look.js";

const { pearl: PEARL, gold: GOLD } = SHELL_KIND, TURN = Math.PI * 2;
export const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const minus = (a, b) => a.map((v, n) => v - b[n]), plus = (a, b, k = 1) => a.map((v, n) => v + b[n] * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const tones = new Map(); export const tone = (hex) => { if (!tones.has(hex)) { const c = new Color(hex); tones.set(hex, [c.r, c.g, c.b]); } return tones.get(hex); }, between = (a, b, t) => a.map((v, n) => mix(v, b[n], t));
/** A smooth line through `points` (each may carry more numbers): gives the place at t from 0 to 1. */
export const line = (points) => (t) => { const f = clamp(t) * (points.length - 1), n = Math.min(points.length - 2, Math.floor(f)), g = f - n, [a, b, c, d] = [points[Math.max(0, n - 1)], points[n], points[n + 1], points[Math.min(points.length - 1, n + 2)]]; return b.map((w, i) => 0.5 * (2 * w + (c[i] - a[i]) * g + (2 * a[i] - 5 * w + 4 * c[i] - d[i]) * g * g + (3 * w - a[i] - 3 * c[i] + d[i]) * g * g * g)); };

/** `level`: how plain what is made of it is to be, 0 the finest. */
export const net = (level = 0) => {
  const pos = [], nor = [], tint = [], stuff = [], index = [];
  const made = { level,
    /** Points in rows: `rows[i][j]` = [x, y, z], `shut`: each row closes on itself. `paint(i, j)`: [kind, [r, g, b], luck, u, v]. It is turned so that it faces away from `from(i)`. */
    grid(rows, paint, from, shut = true) {
      const ni = rows.length, nj = rows[0].length, first = pos.length / 3, at = (i, j) => rows[clamp(i, 0, ni - 1)][shut ? (j + nj) % nj : clamp(j, 0, nj - 1)]; let good = 0; const own = [];
      for (let i = 0; i < ni; i += 1) for (let j = 0; j < nj; j += 1) { let n = cross(minus(at(i, j + 1), at(i, j - 1)), minus(at(i + 1, j), at(i - 1, j))); if (Math.hypot(...n) < 1e-9) n = cross(minus(at(i, j + 1), at(i, j - 1)), minus(at(i + 1, j + 2), at(i - 2, j))); n = unit(n); own.push(n); good += Math.sign(dot(n, minus(rows[i][j], from(i)))); }
      const s = good < 0 ? -1 : 1; for (let i = 0; i < ni; i += 1) for (let j = 0; j < nj; j += 1) { const n = own[i * nj + j], [kind, c, luck, u, v] = paint(i, j); pos.push(...rows[i][j]); nor.push(n[0] * s, n[1] * s, n[2] * s); tint.push(c[0], c[1], c[2]); stuff.push(kind, luck, u, v); }
      for (let i = 0; i < ni - 1; i += 1) for (let j = 0; j < nj - (shut ? 0 : 1); j += 1) { const m = (j + 1) % nj, a = first + i * nj + j, b = first + i * nj + m, c = a + nj, d = b + nj; if (s > 0) index.push(a, b, d, a, d, c); else index.push(a, d, b, a, c, d); } return made;
    },
    /** A round horn through `points` [x, y, z, how thick]. */
    horn(points, { luck = 0, hex = HUES.pearl, tip = null, kind = PEARL, sides = 9, many = 6, flat = 1 } = {}) {
      const at = line(points), n = (points.length - 1) * many; let s = null; const long = [0], frames = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = at(t), way = unit(minus(at(Math.min(1, t + 0.01)).slice(0, 3), at(Math.max(0, t - 0.01)).slice(0, 3))); s = s ? unit(minus(s, way.map((w) => w * dot(s, way)))) : unit(cross(way, Math.abs(way[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); if (i) long.push(long[i - 1] + 0.01 + Math.hypot(...minus(p.slice(0, 3), at((i - 1) / n).slice(0, 3)))); return [p, s, cross(way, s)]; });
      const c0 = tone(hex), c1 = tone(tip || hex); return made.grid(frames.map(([p, a, c]) => Array.from({ length: sides }, (_, k) => { const e = (k / sides) * TURN, x = Math.cos(e) * p[3], y = Math.sin(e) * p[3] * flat; return [0, 1, 2].map((m) => p[m] + a[m] * x + c[m] * y); })), (i, j) => [kind, tip ? between(c0, c1, smooth(0.80, 0.98, i / n)) : c0, luck, (j / sides) * TURN * points[0][3], long[i]], (i) => frames[i][0].slice(0, 3));
    },
    /** A thread or ring of gold: `path(t)`. */
    thread(path, r, many = 40, { kind = GOLD, hex = HUES.gold, sides = 6, ends = false, luck = 0.4 } = {}) { const rows = Array.from({ length: many + 1 }, (_, n) => { const t = n / many; return [...path(t), ends ? r * (0.12 + 0.88 * Math.sin(Math.PI * clamp(t, 0.02, 0.98)) ** 0.5) : r]; }); return made.horn(rows, { kind, hex, sides, many: 1, luck }); },
    done() { const g = new BufferGeometry(); for (const [name, rows, size] of [["position", pos, 3], ["normal", nor, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) g.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); g.setIndex(new BufferAttribute(Uint32Array.from(index), 1)); return g; },
  };
  return made;
};
