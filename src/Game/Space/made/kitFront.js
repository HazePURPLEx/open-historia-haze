/*! Open Historia — made worlds: what one sees of a Liss house from the street below © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The ceiling of the arcade with its lit shells, the balcony's rail and what hangs over it, the slim columns of the upper storey, and the beds along the promenade. Lengths in metres; kitCanal.js puts them on its houses.
import { hash, mix } from "./noise.js";
import { leafy, onLeaf } from "./leaves.js";
import { blend, OF } from "./net.js";

const TURN = Math.PI * 2, less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
const PEARL = "#e9efee", GOLD = "#c79a4a", SOFT = "#ffe2b0", DOWN = () => [0, -1, 0];
const WHITE = { face: DOWN, white: true };
const LEAF = blend([[0, "#0c2a2b", 0.8], [0.45, "#1c5350"], [0.8, "#4d837a"], [1, "#a3bfb2"]]);
// What a white ceiling throws back of the lamps in it, from the lamp outwards.
const VAULT = blend([[0, "#ffe6c2", 0.42], [0.25, "#f6dfba", 0.29], [0.8, "#eed4a8", 0.23], [1, "#ffd59a", 0.38]]), PLAIN = blend([[0, "#ffe2b8", 0.25], [0.4, "#e8dcc6", 0.17], [1, "#c8d8d4", 0.155]]);

/** The ceiling over the arcade, 20 wide, from `front` to `back` at height `y`: between each two columns a round shell let into it, fluted, with light round its rim and a drop of glass in its middle. */
export const ceiling = (n, fine, { y, front, back, bays = [[-10, -9.2], [-9.2, -3.1], [-3.1, 3.1], [3.1, 9.2], [9.2, 10]], middle = -0.28 }) => {
  for (const [x0, x1] of bays) {
    if (x1 - x0 < 3 || fine < 0.15) { n.sheet((u, v) => [mix(x0, x1, u), y, mix(front, back, v)], 1, 1, () => PLAIN(0.7), OF.light, WHITE); continue; }
    const cx = (x0 + x1) / 2, A = 2.12, B = 1.06, N = less(48, fine, 12), H = 0.36, round = (u, w, h) => { const a = u * TURN; return [cx + Math.cos(a) * A * w, y + h, middle + Math.sin(a) * B * w]; };
    // (Flat, from the shell's rim to the edges of its bay.)
    // (The points nearest its four corners go into them.)
    const corners = [[x1, back], [x0, back], [x0, front], [x1, front]].map(([x, z]) => (Math.atan2(z - middle, x - cx) + TURN) % TURN), cornered = (a) => corners.find((b) => Math.abs(b - a) <= TURN / N / 2) ?? a;
    n.sheet((u, v) => { const a = v > 0.9 ? cornered(u * TURN) : u * TURN, [c, s] = [Math.cos(a), Math.sin(a)], k = Math.min(c > 0 ? (x1 - cx) / Math.max(1e-6, c) : (x0 - cx) / Math.min(-1e-6, c), s > 0 ? (back - middle) / Math.max(1e-6, s) : (front - middle) / Math.min(-1e-6, s)); return [cx + mix(c * A, c * k, v), y, middle + mix(s * B, s * k, v)]; }, N, 2, (_, v) => PLAIN(v), OF.light, WHITE);
    n.sheet((u, v) => { const a = u * TURN, w = mix(1, 0.10, v); return round(u, w, 0.05 + H * Math.sqrt(1 - w * w) - (0.035 * w * (1 - v) + 0.01) * Math.abs(Math.sin(a * 9))); }, less(108, fine, 12), less(7, fine, 2), (u, v) => VAULT(1 - v).map((c) => c * (0.62 + 0.38 * Math.abs(Math.sin(u * TURN * 9)))), OF.light, WHITE);
    if (fine > 0.3) {
      n.sheet((u, v) => { const c = v * TURN; return round(u, 1.0 + Math.cos(c) * 0.03, 0.005 + Math.sin(c) * 0.035); }, N, 5, GOLD, OF.metal); n.sheet((u, v) => round(u, 0.965 - v * 0.02, 0.03), N, 1, SOFT, OF.light, { face: DOWN });
      const at = { x: cx, z: middle }, S = less(16, fine, 6), h = y - 0.14; n.lathe([[y + 0.40, 0.16], [y + 0.37, 0.15], [y + 0.34, 0.05]], S, GOLD, OF.metal, at); n.bar([cx, y + 0.36, middle], [cx, h + 0.15, middle], 0.012, 0.012, 4, GOLD, OF.metal); n.lathe([[h + 0.17, 0.02], [h + 0.13, 0.08], [h + 0.10, 0.09]], S, GOLD, OF.metal, at); n.lathe([[h + 0.11, 0.085], [h + 0.03, 0.15], [h - 0.05, 0.155], [h - 0.12, 0.10], [h - 0.15, 0]], S, SOFT, OF.light, { ...at, flip: true });
    }
  }
};
/** The balcony's rail: `at(u)` its foot from one end to the other, `out(u)` what is outside, `long` its length. Two white waves that cross between a gold foot and a white rail, glass behind them. */
export const rail = (n, fine, at, out, long, high = 1.02) => {
  const on = (u, y, o) => { const p = at(u), d = out(u); return [p[0] + d[0] * o, p[1] + y, p[2] + d[2] * o]; }, N = less(long * 0.8, fine, 3), tube = (y, o, w, h, dye, kind, sides, many, wave = null) => n.sheet((u, v) => { const c = u * TURN, y_ = wave ? wave(v) : y; return on(v, y_ + Math.sin(c) * h, o + Math.cos(c) * w); }, sides, many, dye, kind);
  n.sheet((u, v) => on(1 - u, 0.05 + v * (high - 0.08), 0.02 + 0.05 * Math.sin(v * Math.PI)), N, less(3, fine, 1), "#a9dedd", OF.glass, { skin: () => [0, 9] });
  tube(high, 0.03, 0.075, 0.035, PEARL, OF.shell, less(8, fine, 4), N); if (fine < 0.3) return;
  tube(high - 0.05, 0.03, 0.03, 0.018, GOLD, OF.metal, 4, N); tube(0.05, 0.03, 0.035, 0.03, GOLD, OF.metal, 5, N);
  const waves = Math.max(1, Math.round(long / 2.5)); for (const s of [-1, 1]) tube(0, 0.05 + 0.012 * s, 0.020, 0.022, PEARL, OF.shell, 5, less(waves * 14, fine, 6), (v) => 0.50 + s * 0.40 * Math.cos(v * waves * TURN));
  for (let k = 0; k < waves * 2; k += 1) { const u = (k + 0.5) / (waves * 2), d = out(u), p = on(u, 0.5, 0.05), side = [-d[2], 0, d[0]], S = less(8, fine, 5); n.sheet((a, v) => { const c = a * TURN, r = [0.055, 0.045, 0][Math.round(v * 2)], o = [0.02, 0.05, 0.055][Math.round(v * 2)]; return [p[0] + side[0] * Math.cos(c) * r + d[0] * o, p[1] + Math.sin(c) * r, p[2] + side[2] * Math.cos(c) * r + d[2] * o]; }, S, 2, GOLD, OF.metal, { face: () => d }); }
};
/** What grows on the balcony and hangs over its lip, round `u`: `lip`: how far the lip stands out before the rail. */
export const hanging = (n, fine, at, out, u, seed, lip = 0.42) => {
  const on = onLeaf("trail"), p = at(u), d = out(u), side = [-d[2], 0, d[0]], w = 0.42 / Math.sqrt(Math.max(0.35, fine)); leafy(n, OF, [p[0] - d[0] * 0.28, p[1] + 0.42, p[2] - d[2] * 0.28], 0.55, { many: less(20, fine, 5), size: 0.50 / Math.sqrt(Math.max(0.3, fine)), flat: 0.8, seed, hue: (v) => LEAF(0.1 + v * 0.8), low: -0.4, name: "fine" });
  for (let k = 0; k < less(13, fine, 4); k += 1) { const x = (hash(k, 1, seed) - 0.5) * 1.9, long = 0.55 + 0.75 * hash(k, 2, seed) * (1 - Math.abs(x) * 0.5), dark = 0.45 + 0.55 * hash(k, 3, seed), o = lip + 0.03 + 0.10 * hash(k, 4, seed); n.sheet((a, v) => { const fall = Math.max(0, v - 0.28) / 0.72, reach = Math.min(1, v / 0.28); return [0, 1, 2].map((i) => p[i] + d[i] * mix(-0.15, o, reach) + side[i] * (x + (a - 0.5) * w) + (i === 1 ? 0.10 + 0.14 * Math.sin(reach * Math.PI) - fall * long : 0)); }, 1, less(6, fine, 3), (_, v) => LEAF(0.25 + 0.6 * dark * (0.7 + 0.3 * v)), OF.leaves, { skin: on, sway: (_, v) => v * 0.5, face: () => [d[0] * 0.8, 0.6, d[2] * 0.8] }); }
};
/** A slim stem of the upper storey, from `y0` to `y1`: five strands grown together that turn as they rise; it opens under the roof in folds. */
const STEM = blend([[0, "#c99583"], [0.12, "#ecd3c5"], [0.6, "#fbf5ee"], [1, "#f4dccb"]]);
export const slim = (n, fine, x, z, y0, y1) => { const h = y1 - y0, lobe = (u, v) => Math.abs(Math.cos((u * TURN + v * 2.6 + x) * 2.5)); n.sheet((u, v) => { const a = -u * TURN, w = Math.max(0, (v - 0.62) / 0.38), r = (0.10 + 0.045 * lobe(-u, v) + 0.09 * Math.exp(-v * 16)) * (1 - 0.15 * v) + 0.40 * w ** 2.8 * (0.86 + 0.14 * lobe(-u, v)); return [x + Math.cos(a) * r, y0 + v * h, z + Math.sin(a) * r]; }, less(25, fine, 5), less(18, fine, 3), (u, v) => { const [r, g, b] = STEM(v), k = 0.62 + 0.38 * lobe(-u, v); return [r * k, g * k, b * k]; }, OF.shell); };
/** The soffit under the roof's edge: white, lit from the line of light at its front. */
const LIT = blend([[0, "#ffd9a0", 0.36], [0.3, "#f3d3a4", 0.23], [1, "#d8cdba", 0.12]]);
export const soffit = (n, x0, x1, y, front, back) => n.sheet((u, v) => [mix(x0, x1, u), y, mix(front, back, v)], 1, 4, (_, v) => LIT(v), OF.light, WHITE);

/** 4 of the bed along the promenade, 6 wide: a rounded white kerb with gold let into it, and a carpet of small leaves with pale stars in it, between the bushes. */
const SOIL = "#3a352b", CARPET = blend([[0, "#0b2624", 0.8], [0.5, "#1d4f45"], [0.85, "#3f7a66"], [1, "#8fb79d"]]);
export const bed = (fine) => (n) => {
  const near = fine > 0.12, kerb = [[3.0, 0.0], [3.0, 0.34], [2.985, 0.41], [2.93, 0.455], [2.84, 0.47], [2.72, 0.465], [2.66, 0.43], [2.64, 0.36], [2.64, 0.28]];
  for (const s of [-1, 1]) for (let k = 1; k < kerb.length; k += 1) { const [a, b] = [kerb[k - 1], kerb[k]], d = [a[1] - b[1], b[0] - a[0]].map((v) => v / Math.hypot(b[0] - a[0], b[1] - a[1])), up = d[1] < 0 || (Math.abs(d[1]) < 1e-6 && k < 3 && d[0] < 0) ? [-d[0], -d[1]] : d; n.sheet((u, v) => [s * mix(a[0], b[0], u), mix(a[1], b[1], u), mix(-2, 2, v)], 1, 1, PEARL, OF.shell, { face: () => [s * (k > 6 ? -Math.abs(up[0]) : Math.abs(up[0])), Math.abs(up[1]), 0] }); }
  if (near) for (const s of [-1, 1]) n.sheet((u, v) => [s * (2.78 + u * 0.022), 0.4715, mix(-2, 2, v)], 1, 1, GOLD, OF.metal, { face: () => [0, 1, 0] });
  n.sheet((u, v) => [3.004, mix(0.06, 0.12, u), mix(-2, 2, v)], 1, 1, "#8a5a20", OF.light, { face: () => [1, 0, 0] });
  n.as("gravel"); n.sheet((u, v) => [mix(-2.65, 2.65, u), 0.30, mix(-2, 2, v)], 1, 1, near ? SOIL : "#2c4a40", OF.plain, { face: () => [0, 1, 0], flip: true }); n.as(null); if (!near) return;
  const many = less(11, Math.sqrt(fine), 6), deep = less(8, Math.sqrt(fine), 4); for (let i = 0; i < many; i += 1) for (let k = 0; k < deep; k += 1) { const x = mix(-2.45, 2.45, (i + 0.5 + 0.7 * (hash(i, k, 5) - 0.5)) / many), z = mix(-2, 2, (k + 0.5 + 0.7 * (hash(i, k, 6) - 0.5)) / deep), r = 0.30 + 0.14 * hash(i, k, 7); leafy(n, OF, [x, 0.31, z], r, { many: less(8, fine, 3), size: (r * 0.95) / Math.sqrt(Math.max(0.4, fine)), flat: 0.40, seed: i * 13 + k, hue: (v) => CARPET(0.15 + v * 0.85), low: 0.05, name: "fine", sway: 0.1 }); }
  if (fine > 0.3) for (let k = 0; k < 26; k += 1) { const x = mix(-2.45, 2.45, hash(k, 1, 8)), z = mix(-1.95, 1.95, hash(k, 2, 8)), r = 0.055 + 0.04 * hash(k, 3, 8), y = 0.525 + 0.06 * hash(k, 4, 8), dye = k % 3 ? "#f4f1e4" : "#8fe6dd"; for (let q = 0; q < 5; q += 1) { const a = (q / 5) * TURN + k, [c, s] = [Math.cos(a), Math.sin(a)]; n.sheet((u, v) => { const w = (u - 0.5) * r * 0.75 * Math.sin(Math.PI * mix(0.12, 0.92, v)); return [x + c * r * v - s * w, y + 0.02 * v * v, z + s * r * v + c * w]; }, 1, 2, dye, OF.plain, { face: () => [0, 1, 0] }); } }
};
