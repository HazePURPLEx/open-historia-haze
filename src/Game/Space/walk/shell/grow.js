/*! Open Historia — how the Ouranth grow what they live in: petals, horns and threads © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Nets for ../stuff.js in which every point has a colour of its own, so that bone can turn to gold at a tip. Metres. Pure but for three.js's geometry.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { hash } from "../../ground/land.js";
import { HUES, SHELL_KIND } from "./look.js";

const { petal: PETAL, bone: BONE, gold: GOLD, eye: EYE } = SHELL_KIND, TURN = Math.PI * 2;
export const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const minus = (a, b) => a.map((v, n) => v - b[n]), plus = (a, b, k = 1) => a.map((v, n) => v + b[n] * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const tones = new Map(); export const tone = (hex) => { if (!tones.has(hex)) { const c = new Color(hex); tones.set(hex, [c.r, c.g, c.b]); } return tones.get(hex); }, between = (a, b, t) => a.map((v, n) => mix(v, b[n], t));
/** A smooth line through `points` (each may carry more numbers): gives the place at t from 0 to 1. */
export const line = (points) => (t) => { const f = clamp(t) * (points.length - 1), n = Math.min(points.length - 2, Math.floor(f)), g = f - n, [a, b, c, d] = [points[Math.max(0, n - 1)], points[n], points[n + 1], points[Math.min(points.length - 1, n + 2)]]; return b.map((w, i) => 0.5 * (2 * w + (c[i] - a[i]) * g + (2 * a[i] - 5 * w + 4 * c[i] - d[i]) * g * g + (3 * w - a[i] - 3 * c[i] + d[i]) * g * g * g)); };

export const net = () => {
  const pos = [], nor = [], tint = [], stuff = [], index = [], holds = [];
  const made = {
    /** Points in rows: `rows[i][j]` = [x, y, z], `shut`: each row closes on itself. `paint(i, j)`: [kind, [r, g, b], luck, u, v]. It is turned so that it faces away from `from(i)`. */
    grid(rows, paint, from, shut = true) {
      const ni = rows.length, nj = rows[0].length, first = pos.length / 3, at = (i, j) => rows[clamp(i, 0, ni - 1)][shut ? (j + nj) % nj : clamp(j, 0, nj - 1)]; let good = 0; const own = [];
      for (let i = 0; i < ni; i += 1) for (let j = 0; j < nj; j += 1) { let n = cross(minus(at(i, j + 1), at(i, j - 1)), minus(at(i + 1, j), at(i - 1, j))); if (Math.hypot(...n) < 1e-9) n = cross(minus(at(i, j + 1), at(i, j - 1)), minus(at(i + 1, j + 2), at(i - 2, j))); n = unit(n); own.push(n); good += Math.sign(dot(n, minus(rows[i][j], from(i)))); }
      const s = good < 0 ? -1 : 1; for (let i = 0; i < ni; i += 1) for (let j = 0; j < nj; j += 1) { const n = own[i * nj + j], [kind, c, luck, u, v] = paint(i, j); pos.push(...rows[i][j]); nor.push(n[0] * s, n[1] * s, n[2] * s); tint.push(c[0], c[1], c[2]); stuff.push(kind, luck, u, v); }
      for (let i = 0; i < ni - 1; i += 1) for (let j = 0; j < nj - (shut ? 0 : 1); j += 1) { const m = (j + 1) % nj, a = first + i * nj + j, b = first + i * nj + m, c = a + nj, d = b + nj; if (s > 0) index.push(a, b, d, a, d, c); else index.push(a, d, b, a, c, d); } return made;
    },
    /**
     * A petal of bone along `path(t)`: `across(t)` the way its broad side lies, `wide(t)` half of it, `thick` half its depth, `cup`: how far its edges stand forward, `flute`: how deep its long folds are. `gold`: how much of its tip is gold; `broke`: how much of it has broken off.
     */
    petal(path, across, wide, { thick = 0.3, cup = 0.3, flute = 0.12, luck = 0, hex = HUES.bone, root = HUES.lilac, under = HUES.lilac, gold = 0.14, broke = 0, nu = 9, nv = 34, face = 1 } = {}) {
      const long = [0]; const end = 1 - broke, at = Array.from({ length: nv + 1 }, (_, n) => { const t = (n / nv) * end, p = path(t), way = unit(minus(path(Math.min(1, t + 0.012)), path(Math.max(0, t - 0.012)))), a0 = across(t), a = unit(minus(a0, way.map((w) => w * dot(a0, way)))), c = cross(way, a).map((v) => v * face); return { p, a, c, w: Math.max(0.004, wide(t)), t, way }; }); at.forEach(({ p }, n) => { if (n) long.push(long[n - 1] + Math.hypot(...minus(p, at[n - 1].p))); });
      const side = Array.from({ length: nu * 2 }, (_, j) => (j <= nu ? -1 + (2 * j) / nu : 1 - (2 * (j - nu)) / nu)), most = Math.max(...at.map(({ w }) => w)), b0 = tone(hex), r0 = tone(root), u0 = tone(under), g0 = tone(HUES.gold);
      const rows = at.map(({ p, a, c, w, t, way }) => side.map((s, j) => {
        const outer = j <= nu, k = w / most, q = Math.abs(s), fold = flute * most * k * (Math.exp(-((s / 0.13) ** 2)) - 0.55 * Math.exp(-(((q - 0.42) / 0.16) ** 2)) + 0.5 * Math.exp(-(((q - 0.72) / 0.10) ** 2))), body = thick * k ** 0.7 * Math.sqrt(Math.max(0, 1 - q ** 3)), off = -cup * w * q * q + fold * (outer ? 1 : 0.8) + body * (outer ? 1 : -1), jag = broke ? smooth(0.86, 1, t / end) * most * (hash(j > nu ? nu * 2 - j : j, Math.round(luck * 999), 611) - 0.35) * 1.5 : 0;
        return p.map((v, n) => v + a[n] * s * w + c[n] * off + way[n] * jag); }));
      made.grid(rows, (i, j) => { const { t } = at[i], outer = j <= nu, s = side[j], b = between(r0, outer ? b0 : between(b0, u0, 0.75), smooth(0, outer ? 0.34 : 0.75, t)); return [PETAL, between(b, g0, smooth(1 - gold, 1 - gold * 0.45, t)), luck, s, long[i] / Math.max(1, most / 2.4)]; }, (i) => at[i].p);
      if (broke) { const last = rows.at(-1), { p, way } = at.at(-1), c = plus(p, way, -thick * 0.8); made.grid([last, last.map((q) => plus(c, minus(q, c), 0.25))], () => [BONE, tone(HUES.sinew), luck, 0, 0], () => plus(p, way, -most)); } return made;
    },
    /** A round horn through `points` [x, y, z, how thick]. */
    horn(points, { luck = 0, hex = HUES.bone, tip = null, kind = BONE, sides = 9, many = 6, flat = 1 } = {}) {
      const at = line(points), n = (points.length - 1) * many; let s = null; const long = [0], frames = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = at(t), way = unit(minus(at(Math.min(1, t + 0.01)).slice(0, 3), at(Math.max(0, t - 0.01)).slice(0, 3))); s = s ? unit(minus(s, way.map((w) => w * dot(s, way)))) : unit(cross(way, Math.abs(way[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); if (i) long.push(long[i - 1] + 0.01 + Math.hypot(...minus(p.slice(0, 3), at((i - 1) / n).slice(0, 3)))); return [p, s, cross(way, s)]; });
      const c0 = tone(hex), c1 = tone(tip || hex); return made.grid(frames.map(([p, a, c]) => Array.from({ length: sides }, (_, k) => { const e = (k / sides) * TURN, x = Math.cos(e) * p[3], y = Math.sin(e) * p[3] * flat; return [0, 1, 2].map((m) => p[m] + a[m] * x + c[m] * y); })), (i, j) => [kind, tip ? between(c0, c1, smooth(0.80, 0.98, i / n)) : c0, luck, (j / sides) * TURN * points[0][3], long[i]], (i) => frames[i][0].slice(0, 3));
    },
    /** A thread or ring of gold: `path(t)`. */
    thread(path, r, many = 40, { kind = GOLD, hex = HUES.gold, sides = 6, ends = false, luck = 0.4 } = {}) { const rows = Array.from({ length: many + 1 }, (_, n) => { const t = n / many; return [...path(t), ends ? r * (0.12 + 0.88 * Math.sin(Math.PI * clamp(t, 0.02, 0.98)) ** 0.5) : r]; }); return made.horn(rows, { kind, hex, sides, many: 1, luck }); },
    /** The star with four long points that they wear on their rings, `s` high. */
    star([x, y, z], s, turn = 0) { const c = Math.cos(turn), n = Math.sin(turn); for (const [a, b, l] of [[0, 1, 1], [0, -1, 1.25], [1, 0, 0.62], [-1, 0, 0.62]]) made.horn([[x, y, z, s * 0.085], [x + a * c * s * l * 0.35, y + b * s * l * 0.35, z + a * n * s * l * 0.35, s * 0.032], [x + a * c * s * l, y + b * s * l, z + a * n * s * l, s * 0.004]], { kind: GOLD, hex: HUES.gold, sides: 6, many: 2 }); return made; },
    /** An eye on what is grown, `w` and `h` half its size, at `p`, looking along `out`. `open`: 0 shut, 1 wide open. */
    eye(p, out, w, h, open, { nu = 14, nv = 10, deep = 0.35, up = [0, 1, 0] } = {}) {
      const o = unit(out), r = unit(cross(up, o)), u = cross(o, r), rows = Array.from({ length: nv + 1 }, (_, i) => { const q = Math.max(0.02, i / nv); return Array.from({ length: nu }, (_, j) => { const a = (j / nu) * TURN, x = Math.cos(a) * q, y = Math.sin(a) * q; return [0, 1, 2].map((m) => p[m] + r[m] * x * w + u[m] * y * h + o[m] * deep * w * Math.sqrt(Math.max(0, 1 - q * q))); }); });
      return made.grid(rows, (i, j) => { const a = (j / nu) * TURN, q = i / nv; return [EYE, tone(HUES.bone), open, Math.cos(a) * q, Math.sin(a) * q]; }, () => plus(p, o, -w * 3));
    },
    hold(outline) { holds.push(outline); return made; },
    get many() { return index.length / 3; },
    done() { const g = new BufferGeometry(); for (const [name, rows, size] of [["position", pos, 3], ["normal", nor, 3], ["tint", tint, 3], ["stuff", stuff, 4]]) g.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); g.setIndex(new BufferAttribute(Uint32Array.from(index), 1)); g.userData.holds = holds; return g; },
  };
  return made;
};
