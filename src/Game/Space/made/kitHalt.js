/*! Open Historia — made worlds: the roof of a halt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A shell of glass, 60 long, on a net of white ribs. Five feet stand on the promenade; out of each grow four ribs that lean apart, cross those of their neighbours, bend over the platform and end over the rails.
// Between two feet they leave a pointed arch, twice as high as a man, and both ends are open: one walks in everywhere. Lengths in metres; the rails lie at x -11.9 from its middle.
import { mix } from "./noise.js";
import { blend, createNet, OF } from "./net.js";
import { wall } from "./solids.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
const PEARL = "#e9efee", GOLD = "#c79a4a", GLOW = "#19d6d0", SOFT = "#ffe2b0";
const WANES = blend([[0, SOFT], [0.2, SOFT, 0.8], [0.5, SOFT, 0.28], [1, SOFT, 0.16]]);
const SHELL = "#fffaf2";
const LONG = 30, APART = 12, FAR = 18, SPREAD = 0.36, HEM = 0.115, STANDS = [-24, -12, 0, 12, 24];
/** Of the shell: t from the pavement (0) over the platform to its edge over the rails (1), z along it. It is lower and narrower towards its ends. `o`: how far outside of it. */
const over = (t, z, o = 0) => { const a = Math.PI * (0.02 + 0.80 * t), q = (z / 31) ** 2, r = 10.5 * (1 - 0.28 * q), h = 8.4 * (1 - 0.18 * q); return [-4 + Math.cos(a) * (r + o), Math.sin(a) * (h + o), z]; };
const part = (t) => { const k = Math.min(1, Math.max(0, (t - 0.02) / (SPREAD - 0.02))); return k * k * (3 - 2 * k); };
/** Where the rib is that leaves the foot at `z` and leans to `d`: the outer one (`s` 1) at once, the inner one (-1) only higher up. */
const bow = (x) => (x + Math.sqrt(x * x + 1.6)) / 2, lean = (z, s, d) => (t) => z + d * (s > 0 ? (APART / 4 + FAR * t) * part(t) : bow(FAR * t - APART / 4) - bow(-APART / 4));
/** Where the outermost rib of a foot is `off` away from it; the glass begins there. */
const arch = (off) => { let [a, b] = [0, 1]; for (let k = 0; k < 24; k += 1) { const m = (a + b) / 2; if ((APART / 4 + FAR * m) * part(m) < off) a = m; else b = m; } return a; };
const begins = (z) => { const near = STANDS.reduce((a, b) => (Math.abs(b - z) < Math.abs(a - z) ? b : a)); return Math.max(HEM, arch(Math.min(APART / 2, Math.abs(z - near)))); };
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sum = (p, ...more) => p.map((c, k) => more.reduce((all, [v, m]) => all + v[k] * m, c));
/** A line on the shell, with what is across it and what points away from the shell. */
const along = (line) => (v) => { const e = 1e-3, [t, z] = line(v), [t0, z0] = line(Math.max(0, v - e)), [t1, z1] = line(Math.min(1, v + e)), ahead = unit(sum(over(t1, z1), [over(t0, z0), -1])), out = unit(cross(sum(over(t + e, z), [over(t - e, z), -1]), [0, 0, 1])), side = unit(cross(ahead, out)); return { p: over(t, z), out: out[1] * Math.sin(Math.PI * t) < 0 ? out.map((c) => -c) : out, side }; };
/** A round rib along it, `wide` and `deep` (of v), and a line of light on its inner side. */
const rib = (n, line, wide, deep, sides, many, dye, kind) => { const on = along(line); n.sheet((u, v) => { const { p, out, side } = on(v), c = u * TURN; return sum(p, [side, Math.cos(c) * wide(v)], [out, Math.sin(c) * deep(v)]); }, sides, many, dye, kind); };
const lit = (n, line, wide, deep, many, dye, w = 0.04) => { const on = along(line); n.sheet((u, v) => { const { p, out, side } = on(v); return sum(p, [side, (u - 0.5) * w * Math.min(1, wide(v) * 9)], [out, -deep(v) - 0.006]); }, 1, many, dye, OF.light, { face: (_, v) => on(v).out.map((c) => -c) }); };

const roof = (fine) => {
  const n = createNet(), many = less(34, fine, 9), sides = less(10, fine, 4), whole = less(48, fine, 10), rows = [];
  for (const foot of STANDS) for (const s of [-1, 1]) for (const d of [-1, 1]) { const z = lean(foot, s, d); let end = 1; if (Math.abs(z(1)) > LONG) { let [a, b] = [0, 1]; for (let k = 0; k < 24; k += 1) { const m = (a + b) / 2; if (Math.abs(z(m)) < LONG) a = m; else b = m; } end = a; } rows.push([z, end]); }
  // The glass.
  n.sheet((u, v) => { const z = mix(-LONG, LONG, v); return over(mix(begins(z), 1, u), z); }, less(22, fine, 8), less(80, fine, 20), "#a9dedd", OF.glass, { skin: () => [0, 9] });
  // Each pane between four ribs is a round window in a shell that holds the light of the ribs, its rim gold. Where the net begins and at its edge half a pane is left: a fan, closed.
  for (let k = 3; k < 6; k += 1) for (let z = -27 + ((k + 1) % 2) * 3; z <= 27; z += 6) {
    const N = less(40, fine, 8), at = (u, w, o) => { const a = u * TURN, [c, s] = [Math.cos(a), Math.sin(a)], q = mix(0.56, 1.0 / (Math.abs(c) + Math.abs(s)), w); return over(k / 6 + (c * q) / 6, z + s * q * 3, o); };
    n.sheet((u, v) => at(u, 1 - v, [0.05, 0.10, 0.10, 0.02][Math.round(v * 3)] ?? 0.05), N, fine > 0.3 ? 3 : 1, PEARL, OF.shell);
    n.sheet((u, v) => at(u, 1 - v, -0.10 * Math.sin(v * Math.PI) - 0.02), N, fine > 0.3 ? 5 : 2, SHELL, OF.litshell, { skin: (u, v) => [0.98 - 0.34 * v, u * 28] });
    if (fine > 0.12) n.sheet((u, v) => { const c = v * TURN; return at(u, Math.cos(c) * 0.10, Math.sin(c) * 0.055); }, N, less(6, fine, 4), GOLD, OF.metal);
  }
  for (const [k, way] of [[2, 1], [6, -1]]) for (let z = -27 + ((k + 1) % 2) * 3; z <= 27; z += 6) {
    const N = less(30, fine, 8), at = (u, w, o) => { const a = (u - 0.5) * Math.PI, [c, s] = [Math.cos(a), Math.sin(a)], q = mix(0.15, 1 / (Math.abs(c) + Math.abs(s)), w); return over(k / 6 + (way * c * q) / 6, z + s * q * 3, o); };
    n.sheet((u, v) => at(u, v, 0.05), N, 2, PEARL, OF.shell); n.sheet((u, v) => at(u, v, -0.03 - 0.10 * Math.sin(v * Math.PI)), N, fine > 0.3 ? 5 : 2, SHELL, OF.litshell, { skin: (u, v) => [0.62 + 0.34 * v, u * 12] });
    if (fine > 0.12) n.sheet((u, v) => { const c = v * TURN; return at(u, Math.cos(c) * 0.03, -0.06 + Math.sin(c) * 0.05); }, less(14, fine, 5), 5, GOLD, OF.metal); if (fine > 0.12) n.sheet((u, v) => { const a = (u - 0.5) * Math.PI, q = 0.14 * v; return over(k / 6 + (way * Math.cos(a) * q) / 6, z + Math.sin(a) * q * 3, -0.12 + 0.05 * v); }, less(14, fine, 5), 3, GOLD, OF.metal);
    if (way > 0) rib(n, (v) => [k / 6, z - 3 + 6 * v], () => 0.055, () => 0.055, less(8, fine, 4), less(10, fine, 3), GOLD, OF.metal);
  }
  // The ribs.
  for (const [z, end] of rows) { const line = (v) => [v * end, z(v * end)], thick = (v) => mix(0.17, 0.085, Math.min(1, (v * end) / 0.55)), deep = (v) => thick(v) * 1.35, m = Math.max(3, Math.round(many * end)); rib(n, line, thick, deep, sides, m, PEARL, OF.shell); lit(n, line, thick, deep, m, (_, v) => WANES(v * end)); }
  // Its hem over each foot, the arches at both ends and the edge over the rails, with light under it.
  for (const foot of STANDS) { const w = (APART / 4 + FAR * HEM) * part(HEM); rib(n, (v) => [HEM, foot + mix(-w, w, v)], () => 0.045, () => 0.045, less(8, fine, 4), less(6, fine, 2), GOLD, OF.metal); }
  for (const s of [-1, 1]) { const t0 = arch(6), line = (v) => [mix(t0, 1, v), s * LONG]; rib(n, line, () => 0.17, () => 0.13, sides, less(30, fine, 8), PEARL, OF.shell); lit(n, line, () => 0.17, () => 0.13, less(30, fine, 8), GLOW, 0.07); }
  rib(n, (v) => [1, mix(-LONG - 0.15, LONG + 0.15, v)], () => 0.20, () => 0.13, sides, whole, PEARL, OF.shell); n.sheet((u, v) => { const p = over(1, mix(-LONG, LONG, v)); return [p[0] + 0.10 + (u - 0.5) * 0.10, p[1] - 0.19, p[2]]; }, 1, whole, GLOW, OF.light, { face: () => [0, -1, 0] });
  // Where two ribs cross: a stud of gold with a light in it. Under the ridge hang drops of white glass.
  if (fine > 0.3) for (let k = 2; k < 6; k += 1) { const t = k / 6; for (let z = -27 + (k % 2) * 3; z <= 27; z += 6) { const { p, out, side } = along((v) => [t, mix(z - 1, z + 1, v)])(0.5), ahead = cross(out, side), stud = (r, o) => (u) => sum(p, [side, Math.cos(u * TURN) * r], [ahead, Math.sin(u * TURN) * r], [out, -o]), N = less(12, fine, 6), [a, b, c] = [stud(0.17, 0.08), stud(0.14, 0.155), stud(0.075, 0.16)]; n.sheet((u, v) => (v < 0.5 ? a : b)(u), N, 1, GOLD, OF.metal); n.sheet((u, v) => (v < 0.5 ? b : c)(u), N, 1, GOLD, OF.metal, { face: () => out.map((q) => -q) }); n.sheet((u, v) => (v < 0.5 ? c(u) : sum(p, [out, -0.18])), N, 1, SOFT, OF.light, { face: () => out.map((q) => -q) });
    if (k === 3) { const [x, y] = p, at = { x, z }, hang = y - 1.35, S = less(14, fine, 6); n.bar([x, y - 0.1, z], [x, hang + 0.42, z], 0.014, 0.014, 4, GOLD, OF.metal); n.lathe([[hang + 0.44, 0.012], [hang + 0.40, 0.07], [hang + 0.34, 0.10], [hang + 0.31, 0.105]], S, GOLD, OF.metal, at); n.lathe([[hang + 0.32, 0.10], [hang + 0.20, 0.19], [hang + 0.05, 0.225], [hang - 0.08, 0.19], [hang - 0.16, 0.10], [hang - 0.185, 0.0]], S, SOFT, OF.light, { ...at, flip: true }); n.lathe([[hang - 0.03, 0.232], [hang + 0.0, 0.243], [hang + 0.03, 0.232]], S, GOLD, OF.metal, at); } } }
  // The feet: a round plinth let into the pavement, a ring of gold round the ribs where they part, light at the ground.
  for (const foot of STANDS) { const [x] = over(0, foot), at = { x, z: foot }, S = less(28, fine, 7); n.lathe([[0.0, 0.60], [0.05, 0.59], [0.08, 0.55], [0.085, 0.50]], S, GOLD, OF.metal, at); n.lathe([[0.03, 0.605], [0.055, 0.60]], S, GLOW, OF.light, at); n.lathe([[0.08, 0.51], [0.14, 0.42], [0.24, 0.33], [0.42, 0.275], [0.62, 0.262], [0.80, 0.27]], S, PEARL, OF.shell, at); n.lathe([[0.78, 0.272], [0.80, 0.292], [0.85, 0.296], [0.88, 0.275], [0.88, 0.05]], S, GOLD, OF.metal, at); }
  return n.done();
};
/** Solid of it: its feet, as far as the ribs lean out of them at the height of a man. */
const FEET = STANDS.map((z) => { const [x] = over(0, z), [x1] = over(0.062, z); return wall(x1 - 0.2, z - 0.52, x + 0.42, z + 0.52); });
export const haltShapes = () => ({ shell: [roof, [110, 420, 1700, 6000], true, FEET] });
