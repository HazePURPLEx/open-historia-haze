/*! Open Historia — how high the ground of a measured world is, anywhere on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same questions as height.js answers for the worlds whose ground is made up, asked of a world that was measured (relief.js): its mountains, valleys and coasts are where they really are.
// Only what is smaller than its points lie apart is made up here: humps and hollows of a few metres, rougher where the land is steep, none on a shore.
import { createHeights, ripple, smooth } from "./height.js";
import { createRelief, sheetFor } from "./relief.js";

const PI = Math.PI, clamp = (v, low, high) => (v < low ? low : v > high ? high : v), LITTLE = [[88, 2.2, 26], [37, 0.9, 11], [15, 0.35, 4.6], [6.1, 0.12, 1.5]], CRAGS = [[190, 46], [74, 19], [29, 7]];
/** How well things grow there, 0 to 1, by its colour from space (in light: 0 to 1 each): green beside red and blue, and darker than bare ground. */
export const growsBy = ([r, g, b]) => { const all = r + g + b; return smooth(0.02, 0.24, (2 * g - r - b) / Math.max(1e-4, all) + 0.25 * (smooth(0.12, 0.04, all / 3) - 0.5)); };
/** Such a colour as it is without all the air between, and what grows a little greener, never blue. */
export const richer = (c) => { const much = growsBy(c), grey = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; for (let k = 0; k < 3; k += 1) c[k] = Math.max(0.004, grey + (c[k] - grey) * 1.55) * 1.25; c[0] *= 1 - 0.1 * much; c[1] *= 1 + 0.16 * much; c[2] *= 1 - 0.22 * much; if (c[1] > c[0] && much > 0) { c[2] += (Math.min(c[2], c[1] * 0.55) - c[2]) * much; c[0] += (Math.max(c[0], c[1] * 0.52) - c[0]) * much; } return c; };
// Bare rock, that of the high mountains, and snow. (In light, as height.js has them.)
const ROCK = [0.17, 0.155, 0.135], GREY = [0.19, 0.19, 0.195], SNOW = [0.84, 0.88, 0.94], LITTER = [0.075, 0.058, 0.03];
// Red deserts are laid down in level beds, one over the other: what each is of, and how thick one is, in metres.
const BEDS = [[0.56, 0.41, 0.26], [0.36, 0.125, 0.06], [0.46, 0.21, 0.095], [0.27, 0.1, 0.055], [0.52, 0.32, 0.18], [0.4, 0.155, 0.075]], THICK = 58, bed = (n, k) => BEDS[(((n * 7 + Math.floor(n / 3) * 2) % 6) + 6) % 6][k];
// How high the snow that never melts begins, in metres, by how far from the equator, in degrees.
const SNOWLINE = [[0, 5000], [30, 5100], [46, 2950], [62, 1400], [72, 600], [82, 0], [90, 0]], snowAt = (lat) => { for (let n = 1; n < SNOWLINE.length; n += 1) { const [a, h] = SNOWLINE[n - 1], [b, i] = SNOWLINE[n]; if (lat <= b) return h + ((i - h) * (lat - a)) / (b - a); } return 0; };
/** How warm it is there over the year, in degrees: by how far from the equator and how high up. Trees stand where it is warm enough, and firs among them only where it is cool, or on mountains. */
export const warmAt = (lat, high) => 27 - 28 * Math.sin((lat * PI) / 180) ** 2 - 6 * smooth(66, 74, Math.abs(lat)) - Math.max(0, high) * 0.006;
export const woodsAt = (lat, high, grows = 1) => { const warm = warmAt(lat, high), all = smooth(-1.5, 1.5, warm), firs = Math.max(smooth(9, 5, warm), smooth(700, 1600, high) * smooth(16, 11, warm)); return { trees: all * (1 - 0.8 * firs), firs: all * firs, hot: smooth(16, 20, warm) * smooth(0.75, 0.45, grows), wet: smooth(21, 24, warm) * smooth(0.5, 0.75, grows) }; };
/** The ground of a world, whichever way it is known. `its`: as createHeights takes it, with `real` (relief.js) and `maps.water` where it was measured. */
export const groundOfWorld = (its) => (its.real ? createReal(its) : createHeights(its));
export const createReal = ({ maps, look, radius, real, take }) => {
  const relief = createRelief({ real, water: maps.water, ...(take ? { take } : {}) }), { base } = maps, it = { high: 0, water: -1e9, hue: [0, 0, 0], patch: 1 }, own = [0, 0, 0];
  const far = (x, y, z) => { const u = Math.atan2(x, z) / (2 * PI) + 0.5, v = 0.5 - Math.asin(clamp(y, -1, 1)) / PI, X = u * base.w - 0.5, Y = clamp(v * base.h - 0.5, 0, base.h - 1.001), i = Math.floor(X), j = Math.floor(Y), s = X - i, t = Y - j, a = ((i % base.w) + base.w) % base.w, b = (a + 1) % base.w, q = (m, n, k) => base.data[(n * base.w + m) * 4 + k]; for (let k = 0; k < 3; k += 1) own[k] = (q(a, j, k) * (1 - s) + q(b, j, k) * s) * (1 - t) + (q(a, j + 1, k) * (1 - s) + q(b, j + 1, k) * s) * t; };
  /** As height.js has it. */
  const at = (x, y, z, fine = 0, hue = false) => {
    const { high, water, steep } = relief.at(x, y, z, fine), X = x * radius, Y = y * radius, Z = z * radius, shore = water > -1e8 ? smooth(0.5, 6, high - water) : 1; let little = 0;
    for (const [wide, much, more] of LITTLE) if (wide > fine * 1.5) little += ripple(X / wide, Y / wide, Z / wide) * (much + more * Math.min(1, steep * 1.4));
    const crag = smooth(0.6, 1.25, steep); if (crag > 0) for (const [wide, much] of CRAGS) if (wide > fine * 1.5) little += (0.35 - Math.abs(ripple(X / wide + 3, Y / wide, Z / wide))) * much * crag;
    it.high = high + little * shore; it.water = water;
    if (hue) {
      // (Its points lie a kilometre apart: nearer than that each place is a little lighter or darker than the next, and no edge goes straight.)
      const n1 = ripple(X / 2600, Y / 2600, Z / 2600), n2 = ripple(X / 900 + 7, Y / 900, Z / 900), n3 = ripple(X / 260, Y / 260 + 5, Z / 260), bend = 900 / radius; if (fine > 1500 || !relief.hue(x + n2 * bend, y + n1 * bend, z + n3 * bend, own)) far(x, y, z); const much = 1 + (n1 * 0.22 + n2 * 0.2 + n3 * 0.16) * smooth(4000, 400, fine); const { hue: c } = it, up = Math.abs(Math.asin(clamp(y, -1, 1)) * 180) / PI; for (let k = 0; k < 3; k += 1) c[k] = (own[k] / 255) ** 2 * much;
      // (Seen through all of the air its colours are paler than they are down here.)
      richer(c); const up_ = high + little + n1 * 30, dry = 1 - smooth(0.25, 0.5, growsBy(c)), red = dry * smooth(1.35, 2.3, c[0] / Math.max(0.01, c[2])), cold = smooth(1.5, -1.5, warmAt(up, high));
      // (Under a rainforest hardly any light comes down: old leaves lie there and no lawn. From above it is its crowns.)
      if (fine < 12 && dry < 1) { const much = smooth(21, 24, warmAt(up, high)) * smooth(0.5, 0.75, growsBy(c)) * smooth(-0.6, 0.2, n3 + 0.3) * 0.75; for (let k = 0; k < 3; k += 1) c[k] += (LITTER[k] - c[k]) * much; }
      if (red > 0) { const at_ = up_ / THICK, n = Math.floor(at_), t = smooth(0.8, 1, at_ - n), much = red * (0.1 + 0.85 * smooth(0.25, 0.55, steep)) * smooth(140, 50, fine) * (1 - smooth(-400, 0, high - snowAt(up))); for (let k = 0; k < 3; k += 1) c[k] += ((bed(n, k) * (1 - t) + bed(n + 1, k) * t) * (0.9 + 0.35 * n3) - c[k]) * much; }
      // Rock where it is too steep for anything to grow, and snow on the heights: lower the further from the equator, and none on a face.
      const bare = Math.max(smooth(0.62, 1.15, steep) * 0.7 * (1 - 0.8 * red), smooth(0.35, 0.7, steep) * cold * 0.9), white = smooth(-160, 160, high - snowAt(up) + n1 * 420 + n2 * 260) * (1 - 0.94 * smooth(0.62, 1.05, steep + n3 * 0.25)); for (let k = 0; k < 3; k += 1) { c[k] += ((ROCK[k] + (GREY[k] - ROCK[k]) * cold) * (1 + n3 * 0.5) - c[k]) * bare; c[k] += (SNOW[k] - c[k]) * white; }
    } return it;
  };
  return {
    at, sea: look.sea, radius, lush: false, grows: growsBy, /** What of its woods stands at a place, 0 to 1 each: { trees (with leaves), firs, hot (how far they are those of hot dry land), wet (how far it is rainforest) }. */ woods: (x, y, z) => { const { high } = relief.at(x, y, z, 700); if (!relief.hue(x, y, z, own)) far(x, y, z); return woodsAt((Math.asin(clamp(y, -1, 1)) * 180) / PI, high, growsBy(richer(own.map((v) => (v / 255) ** 2)))); }, /** How far over the water ground must lie for a ship to stand on it, in metres. */ dry: 0.4, level: (x, y, z) => { const now = relief.at(x, y, z, 1500); return Math.max(now.high, now.water); },
    /** Whether it can be had at all. */ begin: relief.begin, get version() { return relief.version; }, known: relief.known,
    /** What a piece needs before it can be made: `places` as relief.js ready takes them. */ ready: (places, fine) => relief.ready(places, fine, fine <= 1500), sheet: sheetFor,
  };
};
