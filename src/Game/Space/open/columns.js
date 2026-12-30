/*! Open Historia — land that is made of columns of basalt © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `columns` (runtime/space/age/worldThemes.js). Lava that cools slowly cracks into columns, as wide as a table and as deep as the flow was. Every one of them stands at one place of the globe and has its own height: along the sea they are low and broken off, like
// a pavement in steps, behind it they stand up as cliffs, one flow on top of the other. Near him each is drawn as it stands (columnShapes.js); further off they are only a look of the ground, in the same places. Pure.
const clamp = (v, low, high) => (v < low ? low : v > high ? high : v), mix = (a, b, t) => a + (b - a) * t, smooth = (from, to, v) => { const t = clamp((v - from) / (to - from), 0, 1); return t * t * (3 - 2 * t); };
/** How far apart the columns stand along a row, and one row from the next, in metres: both go evenly into AGAIN, which is tiles.js PERIOD, with an even number of rows, since every second one is shifted. */
export const AGAIN = 10000, WIDE = 1.25, ALONG = AGAIN / WIDE, ROWS = 9238, DEEP = AGAIN / ROWS;
/** How far a column stands from where a honeycomb would have it, as a share of WIDE: with none of it they would all be alike. */
export const OUT_OF = 0.42;
/** How high one flow is far from the coast, in metres. */
const FLOW = 44;
const over_ = (n, many) => ((n % many) + many) % many;
/** The same throw as `sown_` in the ground's sums (sulphur.js PLATES), whose numbers begin anew every AGAIN. */
export const sown = (i, j, more) => { let n = (Math.imul(over_(i, ALONG), 374761393) + Math.imul(over_(j, ROWS), 668265263) + Math.imul(more, 2246822519)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; };
/** Where the column of a cell stands on its face of the globe, in metres, into `out`. `by`: so many times as wide, for whole bundles of them. */
export const standsAt = (i, j, out, by = 1) => { const n = sown(i, j, 61); out[0] = (i + 0.5 + 0.5 * (j & 1) + OUT_OF * ((n & 255) / 255 - 0.5)) * WIDE * by; out[1] = ((j + 0.5) * DEEP + OUT_OF * (((n >>> 8) & 255) / 255 - 0.5) * WIDE) * by; return out; };
/** The cell whose column stands under a point of a face, into `out`. */
export const cellUnder = (x, y, out, own = [0, 0]) => { const row = Math.floor(y / DEEP); let best = Infinity; for (let j = row - 1; j <= row + 1; j += 1) { const mid = Math.floor(x / WIDE - 0.5 * (j & 1)); for (let i = mid - 1; i <= mid + 1; i += 1) { standsAt(i, j, own); const d = (own[0] - x) ** 2 + (own[1] - y) ** 2; if (d < best) { best = d; out[0] = i; out[1] = j; } } } return out; };

/** `ripple`: height.js. */
export const createColumns = ({ ripple }) => {
  const it = { high: 0, wall: 0, rim: 0, free: 1 }, COAST = [[2300, 0.62], [820, 0.55], [300, 0.33], [110, 0.15], [38, 0.06], [13, 0.024]];
  const flow = (h, X, Y, Z, fine) => { const u = h / FLOW + 0.5 * ripple(X / 260 + 3, Y / 260, Z / 260) + (fine < 40 ? 0.16 * ripple(X / 62, Y / 62 + 3, Z / 62) : 0) + (fine < 9 ? 0.05 * ripple(X / 15, Y / 15, Z / 15 + 3) : 0), k = Math.floor(u), f = u - k, w = Math.max(0.03, fine * 0.012); return (k + 0.16 * f + 0.84 * smooth(1 - w, 1, f)) * FLOW; };
  /** `over`: how high the map has the land over the sea; `ground`: how high it would lie with its hills; `much`: how much of all this there may be, 0 to 1; `fine`: how far apart the ground's points lie. All in metres. Gives { high: over the sea, wall: how much of a cliff stands over it there, rim: how near it is to the edge of one, both 0 to 1, free: `much` }, the same object each time. */
  const at = (X, Y, Z, over, ground, much, fine) => {
    it.wall = it.rim = 0; it.free = much; if (much <= 0) { it.high = ground; return it; }
    const inland = smooth(150, 340, over); let high = 0;
    if (inland < 1) {
      let s = clamp(over / 260, -1.3, 1) * 0.62 + 0.04; for (const [apart, tall] of COAST) if (apart > fine * 1.5) s += ripple(X / apart + 5, Y / apart, Z / apart + 17) * tall;
      const tall = 32 + 120 * smooth(-0.16, 0.36, ripple(X / 2700, Y / 2700 + 31, Z / 2700) + 0.5 * ripple(X / 830 + 31, Y / 830, Z / 830)), shelf = 0.035 + 0.20 * smooth(-0.22, 0.26, ripple(X / 640 + 9, Y / 640, Z / 640 + 40)), wide = Math.max(0.007, fine * 0.0055), a = shelf, b = shelf + 0.10 + 0.05 * ripple(X / 190, Y / 190, Z / 190), c = b + 0.17;
      const one = smooth(a, a + wide, s), two = smooth(b, b + wide, s), three = smooth(c, c + wide, s), foot = smooth(a - 0.055, a, s) * (1 - one);
      let low = -0.5 + 3.4 * smooth(0, 0.17, s); if (fine < 12) low += 2.4 * ripple(X / 19, Y / 19 + 2, Z / 19) * smooth(0.5, 0.05, one); if (fine < 5) low += 0.5 * ripple(X / 7.3 + 2, Y / 7.3, Z / 7.3) * smooth(1, 0.2, one);
      const off = -s; if (off > 0) low -= 1.5 * smooth(0, 0.03, off) + 6 * smooth(0.02, 0.13, off) + 16 * smooth(0.1, 0.45, off) + 34 * smooth(0.4, 1.2, off);
      high = low + tall * (0.10 * foot * foot + 0.60 * one + 0.25 * two + 0.24 * three) + one * (fine < 40 ? 5 * ripple(X / 71, Y / 71 + 8, Z / 71) : 0); it.wall = foot * Math.min(1, tall / 60); it.rim = Math.max(smooth(a + wide + 0.035, a + wide * 0.5, s) * one, smooth(b + wide + 0.02, b, s) * two * 0.8);
    }
    if (inland > 0) { const h = mix(high, Math.max(ground, 30), inland); high = mix(h, flow(h, X, Y, Z, fine), inland); }
    it.high = mix(ground, high, much); return it;
  };
  return { at };
};
/** How high the column of a cell stands where the land lies `it` (at, above) high: in steps, since they break along the same seams, and the ones at the edge of a cliff have lost their heads. */
export const topOf = (i, j, it) => {
  const n = sown(i, j, 61), a = ((n >>> 16) & 255) / 255, b = (n >>> 24) / 255, c = sown(i, j, 67), d = (c & 255) / 255, e = ((c >>> 8) & 255) / 255;
  const own = (a - 0.5) * 0.36 + (b > 0.9 ? (a - 0.25) * 1.3 : 0) + it.wall * (d * d * 5.5 - 0.6) - it.rim * (e > 0.45 ? e * e * 6.5 : 0); return Math.round((it.high + own * it.free) / 0.16) * 0.16 + 0.03 * d;
};
/** Whether the column of a cell stands well over all the others round it: on level land those few are seen from furthest off. */
export const standsOut = (i, j) => { const n = sown(i, j, 61); return n >>> 24 > 229 && ((n >>> 16) & 255) > 153; };
/** How high he stands who walks over them. `top(face, i, j)`: how high the column of a cell stands. Gives (face, x, y), in metres along the face. From one top to the next it goes up little by little, or he would be stopped by every step. */
export const walkedOver = (top) => {
  const tops = new Map(), cell = [0, 0], own = [0, 0], topHere = (face, i, j) => { const key = `${face}/${i}/${j}`; let one = tops.get(key); if (one === undefined) { if (tops.size > 40000) tops.clear(); one = top(face, i, j); tops.set(key, one); } return one; };
  return (face, x, y) => {
    cellUnder(x, y, cell); const [i0, j0] = cell; standsAt(i0, j0, own); const first = Math.hypot(own[0] - x, own[1] - y); let sum = 0, all = 0;
    for (let j = j0 - 1; j <= j0 + 1; j += 1) for (let i = i0 - 1; i <= i0 + 1; i += 1) { standsAt(i, j, own); const w = 1 - smooth(0, 0.85, Math.hypot(own[0] - x, own[1] - y) - first); if (w > 0) { sum += topHere(face, i, j) * w; all += w; } } return sum / all;
  };
};
