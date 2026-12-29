/*! Open Historia — a still lake with a level shore, and quiet hills round it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `mere` (runtime/space/age/worldThemes.js): { lng, lat: what everything is counted from (the town that floats over it), lobes: the round basins it is made of, [east, south, half across],
// isles: [east, south, half across, how high], shore: a place where the shore is as it is said and nothing else, [east, south] }, in metres. A ship can stand on the meadow beside it. Pure. (`ripple`: height.js.)
const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); };
/** How far out its own land goes, in metres from the shore: there it is all as it would be without it. */
export const REACH = Object.freeze([1700, 3600]);
// Two basins run into each other softly.
const both = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** How far e, s lies from the shore, in metres: under 0 in the water. */
export const shoreOff = (ripple, { lobes, shore }, e, s) => {
  let q = 1e9; for (const [x, z, r] of lobes) { const one = Math.hypot(e - x, s - z) - r; q = q > 1e8 ? one : both(q, one, 260); }
  const own = smooth(70, 330, Math.hypot(e - shore[0], s - shore[1])); return q + own * (ripple(e / 330 + 3, s / 330, 5) * 105 + ripple(e / 90, s / 90 + 7, 2) * 26) + ripple(e / 24, 4, s / 24) * 4 * (0.3 + 0.7 * own);
};
/** How high its land lies over the water at e, s; `fine`: how far apart the ground's points are. */
export const mereLand = (ripple, mere, e, s, q, fine) => {
  if (q <= 0) { let bed = -11 * (1 - Math.exp(q * 0.014)) - 0.25 * smooth(0, -2, q); for (const [x, z, r, high] of mere.isles) { const off = Math.hypot(e - x, s - z) / r; if (off < 2) bed = Math.max(bed, high * (1 - off * off) * (off < 1 ? 1 : 1.6) + (off < 1.2 && fine < 6 ? ripple(e / 9, s / 9, r) * 0.5 : 0)); } return bed; }
  // (First a level meadow a hand's breadth or two over the water, then it goes up in soft folds.)
  const own = smooth(60, 240, q), far = smooth(220, 1100, q); let up = 1.35 * smooth(0, 15, q) + 0.5 * smooth(10, 50, q) + 7 * smooth(75, 420, q) + own * (ripple(e / 210, s / 210, 1) * 7 * (0.35 + far) + (fine < 30 ? ripple(e / 61, s / 61, 8) * 2.1 : 0));
  up += far * (Math.max(0, 0.34 + 1.15 * ripple(e / 1150 + 5, s / 1150, 3)) * 120 + ripple(e / 420, 9, s / 420) * 26); if (fine < 9) up += ripple(e / 17, s / 17, 4) * (0.16 + 0.5 * own) * smooth(4, 20, q); if (fine < 2.5) up += ripple(e / 5.3, 2, s / 5.3) * 0.09 * smooth(3, 12, q);
  return Math.max(up, 0.2 * smooth(0, 6, q));
};
/** For a globe `radius` half across. at(x, y, z, fine) gives, for a place on it near the lake, { off: how far from the middle, q: from the shore, high: over the water, far: 0 where the land is the lake's, to 1 }, the same object each time; null further off. */
export const mereRound = (ripple, mere, radius) => {
  const k = Math.PI / 180, la = mere.lat * k, lo = mere.lng * k, up = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east = [Math.cos(lo), 0, -Math.sin(lo)], south = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)], by = (a, x, y, z) => (a[0] * x + a[1] * y + a[2] * z) * radius, out = { off: 0, q: 0, high: 0, far: 0, e: 0, s: 0 }, wide = Math.max(...mere.lobes.map(([x, z, r]) => Math.hypot(x, z) + r)) + REACH[1] + 200, least = 1 - (wide / radius) ** 2 / 2;
  return { up, at(x, y, z, fine = 0) {
    if (x * up[0] + y * up[1] + z * up[2] < least) return null; const e = by(east, x, y, z), s = by(south, x, y, z), q = shoreOff(ripple, mere, e, s); if (q > REACH[1]) return null;
    out.e = e; out.s = s; out.off = Math.hypot(e, s); out.q = q; out.far = smooth(...REACH, q); out.high = mereLand(ripple, mere, e, s, q, fine); return out;
  } };
};
