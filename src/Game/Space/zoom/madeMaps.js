/*! Open Historia — the maps of a made-up world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world round any star, drawn like Mars is (world/globeGl.js): its heights, its damp ground and its colours, worked out from its name alone, so it is
// the same each time and nothing of it is kept in a save. A few rows at a time, so that nothing on the screen waits.
import { LOWEST, STEP } from "../world/worldMaps.js";
import { typeOf } from "../world/worldTypes.js";
import { cloudy, madeGround, seedOf } from "../../../runtime/space/age/madeGround.js";

export { seedOf };
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), mix = (a, b, t) => { const k = Math.min(1, Math.max(0, t)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }, soft = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// How the colours of a type (world/worldTypes.js) lie on its ground: `c` so far, `p` its paint, `g` the ground there (madeGround.js), and the point of the ball. Gives the colour, and leaves in `hot` how much of it glows by itself.
let hot = 0;
const by = (c, much) => [c[0] * much, c[1] * much, c[2] * much], lines = (g, size, from, to, turns = 4) => soft(from, to, cloudy(g.X * size + g.bend * 2, g.Y * size, g.Z * size + 5, turns, true));
const STYLES = {
  "": (c, p, g) => mix(c, p[3], soft(0.4, 0.74, g.n) * 0.85),
  patches: (c, p, g) => mix(c, p[3], soft(0.44, 0.6, g.n + g.bend * 0.18) * 0.8),
  dunes: (c, p, g, x, y, z) => { const wind = cloudy(x * 5 + g.bend * 3, y * 34 + g.bend * 9, z * 5, 3) - 0.5; return by(mix(c, p[3], soft(0.42, 0.7, g.n) * 0.7), 1 + wind * 0.75); },
  craters: (c, p, g) => by(mix(c, p[3], soft(0.46, 0.66, g.n) * 0.6), 1 + Math.max(-0.45, Math.min(0.75, g.ring * 1.5))),
  salt: (c, p, g) => mix(mix(c, p[3], soft(0.5, 0.72, g.n) * 0.7), p[0], lines(g, 4.5, 0.9, 0.985, 2) * 0.5),
  cracks: (c, p, g) => mix(c, p[3], lines(g, 1.7, 0.86, 0.96) * 0.85),
  veins: (c, p, g) => mix(mix(c, p[3], lines(g, 1.3, 0.93, 0.985, 3) * 0.8), p[3], Math.max(lines(g, 3.1, 0.93, 0.99, 2) * 0.45, soft(0.6, 0.75, g.n) * 0.4)),
  strata: (c, p, g) => by(mix(c, p[3], soft(0.45, 0.8, g.n) * 0.5), 1 + 0.2 * Math.sin(g.up * 44 + g.n * 5) + 0.1 * Math.sin(g.up * 97)),
  two: (c, p, g, x) => by(mix(c, p[3], soft(-0.12, 0.16, x + (g.n - 0.5) * 0.9 + g.bend * 0.3) * 0.94), 1 + Math.max(-0.35, Math.min(0.5, g.ring))),
  smooth: (c, p, g) => mix(c, p[3], Math.max(soft(0.55, 0.85, g.n) * 0.35, lines(g, 1.1, 0.95, 0.99, 3) * 0.6)),
  fire: (c, p, g) => { hot = Math.max(lines(g, 1.8, 0.84, 0.95), soft(-0.55, -0.85, g.up)) * soft(0.45, -0.15, g.up); return mix(c, p[3], hot); },
  crust: (c, p, g) => { hot = lines(g, 2.6, 0.9, 0.975, 3) * soft(0.36, 0.62, g.n) * 0.9; return mix(c, p[3], hot); },
  sulphur: (c, p, g) => { const vent = soft(0.28, 0.2, g.n); hot = vent * 0.85; return mix(mix(mix(c, [250, 246, 226], soft(0.6, 0.7, g.n) * 0.7), [120, 48, 20], soft(0.36, 0.27, g.n) * 0.85), p[3], vent); },
  // (The exotic ones, world/exotic.js. An eye: frozen all over but for a round sea where its star stands overhead. A diamond world: soot, and clear stone on its heights.)
  eye: (c, p, g, x, y, z) => { const away = Math.acos(Math.max(-1, Math.min(1, x))) + (g.n - 0.5) * 0.24; return mix(mix(mix(c, p[3], lines(g, 2.4, 0.9, 0.98, 3) * 0.6), [40, 122, 138], soft(0.84, 0.62, away)), [10, 48, 84], soft(0.6, 0.34, away)); },
  diamond: (c, p, g) => mix(mix(p[0], p[1], g.n), mix(p[2], p[3], g.fine), soft(0.5, 0.64, g.n + g.up * 0.16)),
  broken: (c, p, g, x, y, z) => { const near = Math.hypot(x - 0.8, y - 0.3, z - 0.52) + (g.n - 0.5) * 0.5, all = STYLES.craters(c, p, g); return mix(mix(all, [176, 58, 18], soft(0.66, 0.52, near)), [255, 206, 120], soft(0.44, 0.2, near)); },
  melted: (c, p, g, x) => { const side = soft(0, 0.6, x + g.bend * 0.8 + (g.n - 0.5) * 0.7), sheet = 0.06 + 0.8 * lines(g, 2.4, 0.66, 0.97, 3); hot = Math.max(side * sheet * soft(0.5, -0.1, g.up), lines(g, 1.8, 0.92, 0.98) * 0.7); return mix(c, p[3], hot); },
};
export function* madeMaps({ key, kind, home = "" }, w = 768, h = 384) {
  const { at: groundAt } = madeGround({ key, kind }), { paint, style } = typeOf({ key, kind, home }), colours = paint.map(rgb), [low, mid, high] = colours, lay = STYLES[style] || STYLES[""];
  const heights = new Uint8ClampedArray(w * h * 4), rivers = new Uint8ClampedArray(w * h * 4), base = new Uint8ClampedArray(w * h * 4);
  for (let row = 0; row < h; row += 1) {
    const la = (0.5 - (row + 0.5) / h) * Math.PI, y = Math.sin(la), r = Math.cos(la);
    for (let col = 0; col < w; col += 1) {
      const lo = ((col + 0.5) / w - 0.5) * Math.PI * 2, x = r * Math.cos(lo), z = r * Math.sin(lo), its = groundAt(x, y, z), { up, metres, n, fine } = its, code = Math.round((metres - LOWEST) / STEP), at = (row * w + col) * 4;
      heights[at] = code >> 4; heights[at + 1] = (code & 15) * 17; heights[at + 3] = 255; rivers[at + 1] = 255 * soft(0.3, 0.68, n * 0.7 + 0.05 + 0.24 * soft(-400, -3200, metres)); rivers[at + 3] = 255;
      let c = up < 0.05 ? mix(low, mid, (up + 0.9) / 0.95) : mix(mid, high, (up - 0.05) / 1.1);
      hot = 0; c = lay(c, colours, its, x, y, z);
      // (What glows by itself is told in the fourth of its colours: 255 where nothing does.)
      const k = 0.9 + 0.2 * fine; base[at] = c[0] * k; base[at + 1] = c[1] * k; base[at + 2] = c[2] * k; base[at + 3] = 255 - 200 * Math.min(1, hot);
    }
    if (row % 6 === 5) yield;
  }
  return { heights: { w, h, data: heights }, rivers: { w, h, data: rivers }, base: { w, h, data: base, merc: false } };
}
