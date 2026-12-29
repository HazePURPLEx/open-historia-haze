/*! Open Historia — the top of a drowned volcano, and the level floor beside it where a town stands under water © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `isle` (runtime/space/age/worldThemes.js): { places: where ships can come down, [lng, lat, how far round its island is turned], each with an island and a town (world/worldLook.js), lobes: the round pieces of land it is made of, [east, south, half across], cone: what is left of its crater,
// [east, south, half across, how high], town: the middle of the town, [east, south], floor: how deep the ground lies there }, in metres. Pure. (`ripple`: height.js.)
const smooth = (from, to, v) => { const t = Math.max(0, Math.min(1, (v - from) / (to - from))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** How far out its own sea floor goes, in metres from the shore: from there on it is all as it would be without it. */
export const REACH = Object.freeze([2600, 5200]);
/** How high one step of its worn rock is, the lowest of them over the water, and how high it lies on top. */
export const STEP = 1.05, FIRST = 1.0, TOP = 19;
/** How much of a cliff its edge is there, 0 where one can walk down to the water, to 1: on either side of the way down from where ships land. */
export const cliffAt = (e, s) => smooth(13, 25, Math.abs(s - 2 + 5 * Math.sin(e / 19))) * smooth(230, 170, Math.hypot(e, s));
const both = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
/** How far e, s lies out in the water, in metres: under 0 on land. */
export const outAt = (ripple, { lobes }, e, s) => {
  let q = 1e9; for (const [x, z, r] of lobes) { const one = Math.hypot(e - x, s - z) - r; q = q > 1e8 ? one : both(q, one, 220); }
  const own = smooth(40, 170, Math.hypot(e, s)); return q + own * (ripple(e / 240 + 3, s / 240, 5) * 74 + ripple(e / 77, s / 77 + 7, 2) * 30) + ripple(e / 24, 4, s / 24) * 7 * (0.35 + 0.65 * own) + ripple(e / 8, 4, s / 8 + 3) * 1.6;
};
/** How high it lies over the water at e, s; `out`: outAt there; `fine`: how far apart the ground's points are. */
export const isleLand = (ripple, isle, e, s, out, fine) => {
  if (out > 0) {
    // (It goes down in ledges, then steep into the dark; the town has a floor of its own.)
    const wild = ripple(e / 46, s / 46, 6) * 3.4 + (fine < 8 ? ripple(e / 13, s / 13, 2) * 1.1 : 0), bed = -1.5 * smooth(0, 3, out) - 6 * smooth(6, 34, out) - 78 * smooth(26, 128, out) - 115 * smooth(215, 720, out) - 260 * smooth(1100, 2600, out) + wild * smooth(4, 40, out);
    const off = Math.hypot(e - isle.town[0], s - isle.town[1]); return Math.min(-0.2 * smooth(0, 1, out), mix(-isle.floor, bed, smooth(112, 178, off)));
  }
  const inland = -out, here = Math.hypot(e, s), level = smooth(34, 70, here), k = Math.max(0, (inland - 14 + ripple(e / 58, 3, s / 58) * 26) / 52), stair = Math.min(4, Math.floor(k) + smooth(0.86 - Math.min(0.5, fine * 0.05), 1, k - Math.floor(k)));
  const cliff = cliffAt(e, s), rise = (TOP - FIRST) * smooth(mix(3, 0, cliff), mix(56, 9, cliff), inland + ripple(e / 17, s / 17, 11) * mix(5, 1.5, cliff)) / 1.5, ledge = Math.floor(rise);
  let up = FIRST * smooth(0, Math.max(1.6, fine), inland) + 1.5 * (ledge + smooth(0.45, 1, rise - ledge)) + STEP * mix(1, stair, level); if (fine < 6) up += (ripple(e / 7.3, 2, s / 7.3) * 0.30 + ripple(e / 2.9, s / 2.9, 5) * 0.12) * (0.25 + 0.75 * level);
  // (Pools the last tide left on its lower steps.)
  if (fine < 8) { const p = ripple(e / 31, s / 31, 21) + 0.5 * ripple(e / 13, 4, s / 13) + 0.2 * ripple(e / 5, s / 5, 2), pool = smooth(0.15, 0.21, p) * smooth(2.2, 1.2, stair) * level * smooth(mix(58, 14, cliff), mix(68, 20, cliff), inland); up -= pool * (0.5 + 0.3 * smooth(0.21, 0.4, p)); }
  // What is left of the crater: a broken ring, steep inside, with furrows running down its outer side.
  const [x, z, wide, tall] = isle.cone, a = Math.atan2(s - z, e - x), r = Math.hypot(e - x, s - z) / wide, rim = tall * (0.72 + 0.34 * Math.sin(a * 2 + 0.7) + 0.16 * Math.sin(a * 5 + 2)), furrow = (1 - Math.abs(ripple(Math.cos(a) * 7, Math.sin(a) * 7, 3 + r * 0.6)) * 2) * 0.16 + ripple(e / 120, s / 120, 9) * 0.16;
  const side = r < 1 ? 0.30 + 0.70 * smooth(0.55, 1, r) : smooth(2.35, 1, r) ** 1.5; up += rim * side * (1 + furrow * smooth(2.3, 1.6, r)) * smooth(60, 260, inland) * smooth(150, 420, here); if (fine < 20) up += ripple(e / 19, s / 19, 8) * 2.4 * side; return up;
};
/** All of them, for a globe `radius` half across: { all: each island as { up, east, south }, nearest(x, y, z): the one next to a place }; at(x, y, z, fine) gives, for a place on it near the island, { high: over the water, out: from its shore, far: 0 where all is the island's, to 1 }, the same object each time; null further off. */
export const isleRound = (ripple, isle, radius) => {
  const all = isle.places.map(([lng, lat, turn = 0]) => { const la = lat * Math.PI / 180, lo = lng * Math.PI / 180, e = [Math.cos(lo), 0, -Math.sin(lo)], s = [Math.sin(la) * Math.sin(lo), -Math.cos(la), Math.sin(la) * Math.cos(lo)], c = Math.cos(turn), d = Math.sin(turn); return { up: [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)], east: e.map((v, n) => v * c + s[n] * d), south: s.map((v, n) => v * c - e[n] * d) }; });
  const by = (a, x, y, z) => (a[0] * x + a[1] * y + a[2] * z) * radius, given = { high: 0, out: 0, far: 0 }, wide = Math.max(...isle.lobes.map(([x, z, r]) => Math.hypot(x, z) + r)) + REACH[1] + 200, least = 1 - (wide / radius) ** 2 / 2;
  const nearest = (x, y, z) => { let best = -2, it = all[0]; for (const one of all) { const near = x * one.up[0] + y * one.up[1] + z * one.up[2]; if (near > best) { best = near; it = one; } } return it; };
  return { all, nearest, at(x, y, z, fine = 0) {
    const { up, east, south } = nearest(x, y, z); if (x * up[0] + y * up[1] + z * up[2] < least) return null; const e = by(east, x, y, z), s = by(south, x, y, z), out = outAt(ripple, isle, e, s); if (out > REACH[1]) return null;
    given.out = out; given.far = smooth(...REACH, out); given.high = isleLand(ripple, isle, e, s, out, fine); return given;
  } };
};
