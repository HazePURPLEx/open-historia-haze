/*! Open Historia — the passenger ship of the Hurn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Passenger", after the owner's picture (docs/design/races/ships/hurn.md): their only soft shape. A long rounded hull, dark below, with one bone-white roof from its nose to its stern in a bronze border, a dark window round the nose, one long
// row of large lit windows, one engine on each side. Its length isn't written there: 60 metres is ours. Its back and its underside weren't drawn and are kept plain.
import { HULL } from "../clay.js";
import { barrel, BONE, BRONZE, horn, IRON, IRON_DARK, IRON_PALE, strokes, TINT, WARM } from "./parts.js";

const LONG = 52, FRONT = -30, ENGINE = { x: 6.6, y: 2.6, r: 2.9, from: 15, to: 30 }, soft = (t) => Math.sin(Math.min(1, Math.max(0, t)) * Math.PI / 2);
/** Half its width, and how high its top and how low its keel lie, at z. */
const size = (z) => { const t = (z - FRONT) / LONG, n = soft(t / 0.24) ** 0.55, e = 1 - 0.38 * Math.max(0, (t - 0.72) / 0.28) ** 1.6; return { w: 1.1 + 5.0 * n * e, top: -0.5 + 4.9 * soft(t / 0.42) ** 0.62 * (1 - 0.18 * Math.max(0, (t - 0.72) / 0.28)), low: -2.0 - 1.9 * n * e }; };
/** A point of its hull, `a` from 0 (its top) to 1 (its keel) down the side `s`. `out`: so much off it. */
const at = (s, a, z, out = 0) => { const { w, top, low } = size(z), t = a * Math.PI, mid = (top + low) * 0.42, up = Math.cos(t), y = up > 0 ? mid + (top - mid) * up ** 0.85 : mid + (mid - low) * -((-up) ** 0.9), x = w * Math.sin(t) ** 0.72; return [s * (x + out * Math.sin(t)), y + out * up, z]; };
// (Where the roof ends, down the side: far down at the nose, narrower behind, where the engines come.)
const edge = (z) => { const t = (z - FRONT) / LONG; return 0.34 * soft((z + 29.5) / 3.2) - 0.11 * soft((t - 0.45) / 0.25) - 0.05 * soft((t - 0.72) / 0.2); };

const shape = (c) => {
  const zOf = (v) => FRONT + LONG * v ** 1.35, many = c.less(44, 9), END = FRONT + LONG, part = (s, from, to, nu, hue, kind, more = {}) => c.net.sheet((u, v) => { const z = zOf(v); return at(s, from(z) + (to(z) - from(z)) * u, z, more.out || 0); }, c.less(nu, 3), many, hue, kind, { flip: s > 0, skin: (u, v) => [zOf(v), (from(zOf(v)) + (to(zOf(v)) - from(zOf(v))) * u) * 14], sway: () => more.sway || 0 });
  const line = (s, a, z0, z1, r, hue, n = 26, out = 0.03) => { const k_ = c.less(n, 4); c.line(Array.from({ length: k_ + 1 }, (_, k) => { const z = z0 + ((z1 - z0) * k) / k_; return at(s, a(z), z, out); }), r, hue, { over: 0 }); };
  c.both((s) => {
    part(s, () => 0, edge, 8, BONE, HULL.stone); part(s, edge, () => 1, 14, IRON, HULL.plate); line(s, edge, -29.4, END, 0.17, BRONZE, 34);
    // The window round its nose, and a border under it.
    const glass = [-29.85, -21.5], g = () => (z) => edge(z) + 0.012, low_ = (z) => 0.56 - 0.17 * ((z + 29.85) / 8.35); c.net.sheet((u, v) => { const z = glass[0] + (glass[1] - glass[0]) * v, a0 = g()(z), a1 = low_(z); return at(s, a0 + (a1 - a0) * u, z, 0.07); }, 4, c.less(14, 4), "#14161a", HULL.glazed, { flip: s > 0, skin: (u, v) => [v * 7, u * 2] }); line(s, g(), glass[0], glass[1], 0.09, BRONZE, 12, 0.08); line(s, low_, glass[0], glass[1], 0.11, BRONZE, 12, 0.08);
    for (const z of [-29.3, -28.3, -27, -25.4, -23.7]) c.line([0, 0.5, 1].map((u) => { const a0 = g()(z), a1 = low_(z); return at(s, a0 + (a1 - a0) * u, z, 0.09); }), 0.06, IRON_PALE); line(s, () => 0.64, -28.6, 14, 0.1, BRONZE, 26); line(s, () => 0.80, -24, 16, 0.09, IRON_DARK, 20);
    // The row of large windows, each in its frame, warm behind it.
    const first = -12, wide = 2.05, step = 2.55, rows = 10, low = 0.505, high = 0.395, quad = (z0, z1, a0, a1, out) => [at(s, a0, z0, out), at(s, a0, z1, out), at(s, a1, z1, out), at(s, a1, z0, out)]; c.face(quad(first - 0.5, first + rows * step, high - 0.014, low + 0.014, 0.10), IRON_DARK, HULL.plate, [0, 0, 0]);
    for (let k = 0; k < rows; k += 1) { const z = first + k * step, pane = quad(z, z + wide, high, low, 0.14); c.face(pane, "#dca67a", HULL.bay, [0, 0, z], { sway: 0.34 }); c.line(pane, 0.07, BRONZE, { closed: true, over: 0.3 }); if (c.fine > 0.6) { const seat = quad(z + 0.35, z + 1.2, low - 0.055, low - 0.004, 0.17); c.face(seat, "#4a2c18", HULL.stone, [0, 0, z]); } }
    c.mark(s, strokes(-20, -0.9, 1.9), (z, y) => { let best = 0, gap = 9; for (let a = 0.3; a < 0.8; a += 0.005) { const p = at(1, a, z); if (Math.abs(p[1] - y) < gap) { gap = Math.abs(p[1] - y); best = p[0]; } } return best + 0.02; }, BONE); for (const [a, b] of [[-14, -9], [2, 8]]) { const q = quad(a, b, 0.70, 0.73, 0.05); c.face(q, WARM, HULL.panes, [0, 0, 0], { skin: (p) => [p[2], (p[1] - q[2][1])] }); }
    // Its engine on a short arm, and a keel plate under it.
    const { x, y, r, from, to } = ENGINE; barrel(c, [s * x, y], r, from, to); horn(c, [s * x, y], r, 11, 26.5, { lean: s * 0.3 }); c.block([s * 4.4, 1, 17.5], [5, 3, 9], IRON, { cut: 0.6, slim: 0.4, rims: true, r: 0.1, rim: BRONZE }); c.block([s * 5.8, -1.4, 17], [3.4, 0.7, 15], IRON, { cut: 0.2, slim: 0.6, back: 0.5, rims: true, r: 0.08, rim: BRONZE });
  });
  c.face(Array.from({ length: 12 }, (_, k) => at(k < 6 ? 1 : -1, k < 6 ? (k + 0.5) / 6 : (11.5 - k) / 6, FRONT)), IRON_DARK, HULL.plate, [0, -1, 0]);
  // (Its stern, a flat end, and two hatches in the roof.)
  const ring = []; for (let k = 0; k <= 10; k += 1) ring.push(at(1, k / 10, END)); for (let k = 9; k > 0; k -= 1) ring.push(at(-1, k / 10, END)); c.face(ring, IRON_DARK, HULL.plate, [0, 1, 0]); c.block([0, 1.2, END + 0.8], [5, 3, 2], IRON_DARK, { cut: 0.6, back: 0.3 });
  for (const [z, d] of [[-9, 3.4], [8, 3.4]]) c.block([0, size(z).top + 0.05, z], [1.9, 0.5, d], IRON_DARK, { cut: 0.14, rims: true, r: 0.06, rim: BRONZE }); c.block([0, size(17).top + 0.3, 17], [2.4, 0.9, 5], IRON, { slim: 0.3, rims: true, r: 0.07, rim: BRONZE }); return c;
};
export const PASSENGER = Object.freeze({ long: 60, name: "Passenger", grain: 3, shape, engines: [1, -1].map((s) => ({ at: [s * ENGINE.x, ENGINE.y, ENGINE.to], r: ENGINE.r * 0.66, long: 1.1, tint: TINT })), lamps: [{ at: [0, 5.2, 18], size: 0.16, tint: [1, 0.4, 0.1] }], half: [7, 4.4, 28], guns: {} });
