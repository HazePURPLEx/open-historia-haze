/*! Open Historia — how high the ground of a measured world is, anywhere on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same questions as height.js answers for the worlds whose ground is made up, asked of a world that was measured (relief.js): its mountains, valleys and coasts are where they really are.
// Only what is smaller than its points lie apart is made up here: humps and hollows of a few metres, rougher where the land is steep, none on a shore.
import { createHeights, ripple, smooth } from "./height.js";
import { createRelief, sheetFor } from "./relief.js";
import { dunesAt, sandAt } from "./sands.js";
import { BANK, createLying, laid } from "../streets/lying.js";

const PI = Math.PI, clamp = (v, low, high) => (v < low ? low : v > high ? high : v), LITTLE = [[88, 2.2, 26], [37, 0.9, 11], [15, 0.35, 4.6], [6.1, 0.12, 1.5]], CRAGS = [[190, 46], [74, 19], [29, 7]];
/** How well things grow there, 0 to 1, by its colour from space (in light: 0 to 1 each): green beside red and blue, and darker than bare ground. */
export const growsBy = ([r, g, b]) => { const all = r + g + b; return smooth(0.02, 0.24, (2 * g - r - b) / Math.max(1e-4, all) + 0.25 * (smooth(0.12, 0.04, all / 3) - 0.5)); };
/** Such a colour as it is without all the air between, and what grows a little greener, never blue. */
export const richer = (c) => { const much = growsBy(c), grey = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; for (let k = 0; k < 3; k += 1) c[k] = Math.max(0.004, grey + (c[k] - grey) * 1.55) * 1.25; c[0] *= 1 - 0.1 * much; c[1] *= 1 + 0.16 * much; c[2] *= 1 - 0.22 * much; if (c[1] > c[0] && much > 0) { c[2] += (Math.min(c[2], c[1] * 0.55) - c[2]) * much; c[0] += (Math.max(c[0], c[1] * 0.52) - c[0]) * much; } return c; };
// Bare rock, that of the high mountains, and snow. (In light, as height.js has them.)
const ROCK = [0.17, 0.155, 0.135], GREY = [0.19, 0.19, 0.195], SNOW = [0.84, 0.88, 0.94], LITTER = [0.075, 0.058, 0.03], CROWNS = [0.024, 0.04, 0.014];
// The shore of the sea: pale sand where it is warm, grey stones where it is cold.
const BEACH = [0.5, 0.41, 0.27], SHINGLE = [0.23, 0.22, 0.2];
// Red deserts are laid down in level beds, one over the other: what each is of, and how thick one is, in metres.
const BEDS = [[0.56, 0.41, 0.26], [0.36, 0.125, 0.06], [0.46, 0.21, 0.095], [0.27, 0.1, 0.055], [0.52, 0.32, 0.18], [0.4, 0.155, 0.075]], THICK = 58, bed = (n, k) => BEDS[(((n * 7 + Math.floor(n / 3) * 2) % 6) + 6) % 6][k];
// How high the snow that never melts begins, in metres, by how far from the equator, in degrees.
const SNOWLINE = [[0, 5000], [30, 5100], [46, 2950], [62, 1400], [72, 600], [82, 0], [90, 0]], snowAt = (lat) => { for (let n = 1; n < SNOWLINE.length; n += 1) { const [a, h] = SNOWLINE[n - 1], [b, i] = SNOWLINE[n]; if (lat <= b) return h + ((i - h) * (lat - a)) / (b - a); } return 0; };
/** How warm it is there over the year, in degrees: by how far from the equator and how high up. Trees stand where it is warm enough, and firs among them only where it is cool, or on mountains. */
export const warmAt = (lat, high) => 27 - 28 * Math.sin((lat * PI) / 180) ** 2 - 6 * smooth(66, 74, Math.abs(lat)) - Math.max(0, high) * 0.006;
export const woodsAt = (lat, high, grows = 1) => { const warm = warmAt(lat, high), all = smooth(-1.5, 1.5, warm), firs = Math.max(smooth(9, 5, warm), smooth(700, 1600, high) * smooth(16, 11, warm)); return { trees: all * (1 - 0.8 * firs), firs: all * firs, hot: smooth(16, 20, warm) * smooth(0.75, 0.45, grows), wet: smooth(21, 24, warm) * smooth(0.5, 0.75, grows) }; };
/** Where the woods stand and where a clearing is, 0 to 1, by the place in metres from the middle of the world and how steep the land is there (people have cleared the flat land first): the same for the trees near him as for the dark patches he sees from high up. */
export const woodedAt = (X, Y, Z, steep = 0) => smooth(-0.01, 0.05, ripple(X / 1500, Y / 1500, Z / 1500) * 0.7 + ripple(X / 480 + 3, Y / 480, Z / 480) * 0.5 + ripple(X / 150, Y / 150 + 9, Z / 150) * 0.28 - 0.03 + 0.3 * smooth(0.18, 0.5, steep));
/** The ground of a world, whichever way it is known. `its`: as createHeights takes it, with `real` (relief.js) and `maps.water` where it was measured. */
export const groundOfWorld = (its) => (its.real ? createReal(its) : createHeights(its));
export const createReal = ({ maps, look, radius, real, take }) => {
  const relief = createRelief({ real, water: maps.water, ...(take ? { take } : {}) }), { base } = maps, it = { high: 0, water: -1e9, hue: [0, 0, 0], patch: 1 }, own = [0, 0, 0], lying = createLying({ source: real.streets || null, radius, measured: { ready: (places) => relief.ready(places, 20, false), high: (x, y, z) => relief.at(x, y, z, 20).high } }), turned = [0, 0, 0];
  // (Which way the water lies from a spot near it, and how high the land was measured so far away from it.)
  const inland = (x, y, z, fine) => (far_) => { const d = 9 / radius, l = Math.hypot(x, z) || 1, e = [z / l, 0, -x / l], n = [-y * (x / l), l, -y * (z / l)], shoreAt = (k, m) => lying.at(x + e[0] * k * d + n[0] * m * d, y + n[1] * m * d, z + e[2] * k * d + n[2] * m * d)?.shore ?? BANK; const a = shoreAt(1, 0) - shoreAt(-1, 0), b = shoreAt(0, 1) - shoreAt(0, -1), s = far_ / (radius * (Math.hypot(a, b) || 1)); for (let k = 0; k < 3; k += 1) turned[k] = (k === 0 ? x : k === 1 ? y : z) + (e[k] * a + n[k] * b) * s; const long = Math.hypot(...turned); return relief.at(turned[0] / long, turned[1] / long, turned[2] / long, fine).high; };
  const far = (x, y, z) => { const u = Math.atan2(x, z) / (2 * PI) + 0.5, v = 0.5 - Math.asin(clamp(y, -1, 1)) / PI, X = u * base.w - 0.5, Y = clamp(v * base.h - 0.5, 0, base.h - 1.001), i = Math.floor(X), j = Math.floor(Y), s = X - i, t = Y - j, a = ((i % base.w) + base.w) % base.w, b = (a + 1) % base.w, q = (m, n, k) => base.data[(n * base.w + m) * 4 + k]; for (let k = 0; k < 3; k += 1) own[k] = (q(a, j, k) * (1 - s) + q(b, j, k) * s) * (1 - t) + (q(a, j + 1, k) * (1 - s) + q(b, j + 1, k) * s) * t; };
  /** As height.js has it. */
  const at = (x, y, z, fine = 0, hue = false) => {
    let { high: high_, water, steep } = relief.at(x, y, z, fine), calm = 0; const lies = fine < 40 ? lying.at(x, y, z) : null; if (lies) { const { town, shore, level } = lies; ({ high: high_, water, calm } = laid({ town, shore, level }, high_, water, inland(x, y, z, fine))); } const X = x * radius, Y = y * radius, Z = z * radius, shore = water > -1e8 ? smooth(0.5, 6, high_ - water) : 1; let little = 0;
    // (In a sea of sand the wind made the small shapes: dunes, and nothing rough.)
    const lng = Math.atan2(x, z), sea = sandAt((lng * 180) / PI, (Math.asin(clamp(y, -1, 1)) * 180) / PI), middle = sea.lat; let sand = 0; if (sea.much > 0) { if (!relief.hue(x, y, z, own)) far(x, y, z); for (let k = 0; k < 3; k += 1) own[k] = (own[k] / 255) ** 2; sand = sea.much * (1 - smooth(0.25, 0.5, growsBy(own))) * smooth(0.09, 0.17, (own[0] + own[1] + own[2]) / 3) * (1 - smooth(0.8, 1.1, steep)); }
    for (const [wide, much, more] of LITTLE) if (wide > fine * 1.5) little += ripple(X / wide, Y / wide, Z / wide) * (much + more * Math.min(1, steep * 1.4)) * (1 - 0.9 * sand); const high = high_ + (sand > 0 ? sand * dunesAt(lng, middle, radius, X, Y, Z, fine) : 0);
    const crag = smooth(0.6, 1.25, steep); if (crag > 0) for (const [wide, much] of CRAGS) if (wide > fine * 1.5) little += (0.35 - Math.abs(ripple(X / wide + 3, Y / wide, Z / wide))) * much * crag;
    it.high = high + little * shore * (1 - 0.96 * calm); it.water = water; it.patch = sand;
    if (hue) {
      // (Its points lie a kilometre apart: nearer than that each place is a little lighter or darker than the next, and no edge goes straight.)
      const n1 = ripple(X / 2600, Y / 2600, Z / 2600), n2 = ripple(X / 900 + 7, Y / 900, Z / 900), n3 = ripple(X / 260, Y / 260 + 5, Z / 260), bend = 900 / radius; if (fine > 1500 || !relief.hue(x + n2 * bend, y + n1 * bend, z + n3 * bend, own)) far(x, y, z); const much = 1 + (n1 * 0.22 + n2 * 0.2 + n3 * 0.16) * smooth(4000, 400, fine) * (1 - 0.8 * sand); const { hue: c } = it, up = Math.abs(Math.asin(clamp(y, -1, 1)) * 180) / PI; for (let k = 0; k < 3; k += 1) c[k] = (own[k] / 255) ** 2 * much;
      // (Seen through all of the air its colours are paler than they are down here.)
      richer(c); const up_ = high + little + n1 * 30, dry = 1 - smooth(0.25, 0.5, growsBy(c)), red = dry * smooth(1.35, 2.3, c[0] / Math.max(0.01, c[2])) * (1 - sand), cold = smooth(1.5, -1.5, warmAt(up, high));
      // (Under a rainforest hardly any light comes down: old leaves lie there and no lawn. From above it is its crowns.)
      if (sand > 0) { c[1] += (Math.min(c[1], c[0] * 0.64) - c[1]) * sand; c[2] += (Math.min(c[2], c[0] * 0.38) - c[2]) * sand; for (let k = 0; k < 3; k += 1) c[k] *= 1 + 0.12 * sand; }
      if (fine < 12 && dry < 1) { const much = smooth(21, 24, warmAt(up, high)) * smooth(0.5, 0.75, growsBy(c)) * smooth(-0.6, 0.2, n3 + 0.3) * 0.75; for (let k = 0; k < 3; k += 1) c[k] += (LITTER[k] - c[k]) * much; }
      // (From further off than its trees are drawn, a wood is a dark patch with an edge, and there are clearings between.)
      if (fine > 14 && fine < 1500 && dry < 1) { const warm = woodsAt(up, high, growsBy(c)), much = (1 - dry) * (warm.trees + warm.firs) * (1 - smooth(0.8, 1.25, steep)) * smooth(14, 30, fine) * smooth(1500, 300, fine) * shore, wood = Math.max(woodedAt(X, Y, Z, relief.at(x, y, z, 300).steep), warm.wet); for (let k = 0; k < 3; k += 1) c[k] = c[k] * (1 + 0.25 * much * (1 - wood)) + (CROWNS[k] * (1 + n3) - c[k]) * 0.72 * much * wood; }
      if (water > -20 && water < 0.6 && high - water < 40) { const band = 2.6 + steep * Math.min(fine, 90) * 0.7, much = smooth(band * 1.3, band * 0.8, high + little - water + n3 * 1.5) * (1 - smooth(0.5, 0.9, steep)), mild = smooth(7, 13, warmAt(up, 0)) * (1 - calm); for (let k = 0; k < 3; k += 1) c[k] += ((SHINGLE[k] + (BEACH[k] - SHINGLE[k]) * mild) * (1 + n3 * 0.3) - c[k]) * much; }
      if (red > 0) { const at_ = up_ / THICK, n = Math.floor(at_), t = smooth(0.8, 1, at_ - n), much = red * (0.1 + 0.85 * smooth(0.25, 0.55, steep)) * smooth(140, 50, fine) * (1 - smooth(-400, 0, high - snowAt(up))); for (let k = 0; k < 3; k += 1) c[k] += ((bed(n, k) * (1 - t) + bed(n + 1, k) * t) * (0.9 + 0.35 * n3) - c[k]) * much; }
      // Rock where it is too steep for anything to grow, and snow on the heights: lower the further from the equator, and none on a face.
      const bare = Math.max(smooth(0.62, 1.15, steep) * 0.7 * (1 - 0.8 * red), smooth(0.35, 0.7, steep) * cold * 0.9) * (1 - sand), white = smooth(-160, 160, high - snowAt(up) + n1 * 420 + n2 * 260) * (1 - 0.94 * smooth(0.62, 1.05, steep + n3 * 0.25)); for (let k = 0; k < 3; k += 1) { c[k] += ((ROCK[k] + (GREY[k] - ROCK[k]) * cold) * (1 + n3 * 0.5) - c[k]) * bare; c[k] += (SNOW[k] - c[k]) * white; }
    } return it;
  };
  return {
    at, wooded: (x, y, z) => woodedAt(x * radius, y * radius, z * radius, relief.at(x, y, z, 300).steep), sea: look.sea, radius, lush: false, grows: growsBy, /** What of its woods stands at a place, 0 to 1 each: { trees (with leaves), firs, hot (how far they are those of hot dry land), wet (how far it is rainforest) }. */ woods: (x, y, z) => { const { high } = relief.at(x, y, z, 700); if (!relief.hue(x, y, z, own)) far(x, y, z); return woodsAt((Math.asin(clamp(y, -1, 1)) * 180) / PI, high, growsBy(richer(own.map((v) => (v / 255) ** 2)))); }, /** How far over the water ground must lie for a ship to stand on it, in metres. */ dry: 0.4, level: (x, y, z) => { const now = relief.at(x, y, z, 1500); return Math.max(now.high, now.water); },
    /** Whether it can be had at all. */ begin: relief.begin, get version() { return relief.version + lying.version; }, known: (x, y, z) => { const is = relief.known(x, y, z); return is && lying.settled(x, y, z); }, /** Its towns: streets/lying.js. */ lying,
    /** What a piece needs before it can be made: `places` as relief.js ready takes them. */ ready: async (places, fine) => { await relief.ready(places, fine, fine <= 1500); if (fine < 40) { await lying.ready(places); } }, sheet: sheetFor,
  };
};
