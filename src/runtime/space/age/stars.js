/*! Open Historia — the forty near stars, and the worlds round them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Forty real stars where they really stand, each checked by web search (docs/integration/space-age/stars-checked.md), with every planet that was
// confirmed round them by December 2026. Where nobody knows, the game makes worlds up: always the same ones, in every game and each time he looks.
// A made one has a number after its star's name (Tau Ceti II), a real one its letter (Proxima Centauri b), so that neither passes for the other.
// A world's key is `p:<star>:<n>`, counted outwards. places.js placeAt gives one in the shape of any other place. Knows nothing of a game. Pure.

import { GLASS, GLASS_SAID } from "./glassWorld.js";
import { RED_SEA, RED_SEA_SAID } from "./redSea.js";
import { ROSE, ROSE_SAID } from "./roseWorld.js";
import { SPRINGS, SPRINGS_SAID } from "./springsWorld.js";
import { REEF, REEF_SAID } from "./reefWorld.js";
import { exoticKey } from "./exotic.js";
import { farStar } from "./farStars.js";
import { regionAt, spotOf, SUN } from "./galaxyShape.js";
import { NOVA_STAR, NOVA_WORLD } from "./novaWorld.js";

// ra in hours and dec in degrees (J2000), ly light years; `bright` and `heavy` against the Sun: nearly, and only for how warm a world is. `real`: [its
// letter, how heavy against the Earth, the days of its year].
const star = (name, ra, dec, ly, kind, look, bright, heavy, real = [], more = {}) => Object.freeze({ key: name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-"), name, ra, dec, ly, kind, look, bright, heavy, real, ...more });
export const STARS = Object.freeze([
  star("Proxima Centauri", 14.4953, -62.679, 4.25, "red dwarf", "red", 0.0017, 0.12, [["d", 0.26, 5.122], ["b", 1.055, 11.19]]),
  star("Alpha Centauri", 14.6601, -60.834, 4.34, "two stars like the Sun", "yellow", 1.52, 1.08, [], { wonder: "Two suns in one sky, and never quite a night." }),
  star("Barnard's Star", 17.9635, 4.693, 5.96, "red dwarf", "red", 0.0034, 0.16, [["d", 0.26, 2.34], ["b", 0.3, 3.154], ["c", 0.34, 4.124], ["e", 0.19, 6.739]]),
  star("Wolf 359", 10.9414, 7.015, 7.86, "red dwarf", "red", 0.0011, 0.11),
  star("Lalande 21185", 11.0556, 35.97, 8.3, "red dwarf", "red", 0.021, 0.39, [["b", 2.69, 12.94], ["c", 13.6, 2946]]),
  star("Sirius", 6.7525, -16.716, 8.71, "white star, with a white dwarf", "white", 25, 2.06),
  star("Luyten 726-8", 1.6504, -17.95, 8.77, "two red dwarfs", "red", 0.0015, 0.1),
  star("Ross 154", 18.8304, -23.836, 9.71, "red dwarf", "red", 0.004, 0.18),
  star("Ross 248", 23.6985, 44.175, 10.31, "red dwarf", "red", 0.0018, 0.14),
  star("Epsilon Eridani", 3.5488, -9.458, 10.47, "orange star", "orange", 0.34, 0.82, [["b", 318, 2680]]),
  star("Lacaille 9352", 23.0978, -35.853, 10.72, "red dwarf", "red", 0.037, 0.49, [["e", 1.46, 4.42], ["b", 3.9, 9.262], ["c", 6.5, 21.78], ["d", 6.1, 50.77]]),
  star("Ross 128", 11.7957, 0.804, 11.01, "red dwarf", "red", 0.0036, 0.17, [["b", 1.4, 9.866]]),
  star("61 Cygni", 21.115, 38.749, 11.4, "two orange stars", "orange", 0.15, 0.7),
  star("Procyon", 7.655, 5.225, 11.46, "white star, with a white dwarf", "white", 6.9, 1.5),
  star("Groombridge 34", 0.3064, 44.023, 11.62, "two red dwarfs", "red", 0.022, 0.38, [["b", 3.03, 11.44], ["c", 36, 7600]]),
  star("Epsilon Indi", 22.056, -56.786, 11.87, "orange star", "orange", 0.22, 0.76, [["b", 2005, 63400]]),
  star("Tau Ceti", 1.7345, -15.938, 11.91, "star like the Sun", "yellow", 0.49, 0.78, [], { green: true }),
  star("YZ Ceti", 1.2085, -16.999, 12.12, "red dwarf", "red", 0.0022, 0.14, [["b", 0.7, 2.021], ["c", 1.14, 3.06], ["d", 1.09, 4.656]]),
  star("Luyten's Star", 7.4568, 5.226, 12.35, "red dwarf", "red", 0.0088, 0.29, [["c", 1.18, 4.723], ["b", 2.89, 18.65]]),
  star("Teegarden's Star", 2.8836, 16.881, 12.5, "red dwarf", "red", 0.00072, 0.097, [["b", 1.16, 4.906], ["c", 1.05, 11.42], ["d", 0.82, 26.13]]),
  star("Kapteyn's Star", 5.1946, -45.018, 12.83, "red dwarf", "red", 0.012, 0.28, [], { wonder: "Eleven billion years old: it was shining before there was a Sun." }),
  star("Kruger 60", 22.4665, 57.696, 13.07, "two red dwarfs", "red", 0.01, 0.27),
  star("Wolf 1061", 16.505, -12.662, 14.05, "red dwarf", "red", 0.01, 0.29, [["b", 1.91, 4.887], ["c", 3.41, 17.87], ["d", 7.7, 217]]),
  star("Van Maanen's Star", 0.8194, 5.389, 14.07, "white dwarf", "dead", 0.00017, 0.67, [], { wonder: "A dead star, as wide as the Earth and as heavy as most of the Sun." }),
  star("Gliese 876", 22.888, -14.264, 15.24, "red dwarf", "red", 0.013, 0.35, [["d", 6.68, 1.938], ["c", 235, 30.1], ["b", 749, 61.1], ["e", 16, 123.6]]),
  star("Gliese 832", 21.5594, -49.009, 16.2, "red dwarf", "red", 0.027, 0.44, [["b", 315, 3853]]),
  star("40 Eridani", 4.2545, -7.653, 16.33, "orange star, with two small ones", "orange", 0.46, 0.84),
  star("Altair", 19.8464, 8.868, 16.73, "white star", "white", 10.6, 1.86),
  star("70 Ophiuchi", 18.0909, 2.5, 16.71, "two orange stars", "orange", 0.59, 0.89),
  star("Eta Cassiopeiae", 0.8184, 57.815, 19.32, "star like the Sun, with a small one", "yellow", 1.23, 0.97, [], { green: true }),
  star("82 Eridani", 3.3321, -43.07, 19.7, "star like the Sun", "yellow", 0.7, 0.79, [["b", 2.15, 18.3], ["c", 2.98, 89.7], ["d", 5.82, 648]]),
  star("Delta Pavonis", 20.1454, -66.182, 19.89, "star like the Sun, older and swelling", "yellow", 1.25, 1.05, [], { green: true }),
  star("Gliese 581", 15.3241, -7.722, 20.55, "red dwarf", "red", 0.012, 0.3, [["e", 2.5, 3.15], ["b", 20.5, 5.37], ["c", 6.8, 12.9]]),
  star("Gliese 667 C", 17.3159, -34.99, 23.62, "red dwarf", "red", 0.014, 0.33, [["b", 5.4, 7.2], ["c", 3.9, 28.2]]),
  star("Vega", 18.6156, 38.784, 25.05, "white star", "white", 47, 2.1),
  star("Fomalhaut", 22.9608, -29.622, 25.13, "white star", "white", 16.6, 1.92),
  star("61 Virginis", 13.3068, -18.311, 27.84, "star like the Sun", "yellow", 0.82, 0.93, [["b", 6.11, 4.215], ["c", 19.33, 38.073], ["d", 12.24, 123.12]]),
  star("TRAPPIST-1", 23.1082, -5.041, 40.66, "very small red dwarf", "red", 0.00055, 0.09, [["b", 1.374, 1.511], ["c", 1.308, 2.422], ["d", 0.388, 4.049], ["e", 0.692, 6.101], ["f", 1.039, 9.208], ["g", 1.321, 12.352], ["h", 0.326, 18.773]]),
  star("55 Cancri", 8.8766, 28.331, 41.05, "orange star, with a small red one", "orange", 0.58, 0.9, [["e", 7.74, 0.7365], ["b", 255, 14.65], ["c", 51, 44.4], ["f", 48.5, 260.58], ["d", 1027, 5084]]),
  star("51 Pegasi", 22.9578, 20.769, 50.64, "star like the Sun", "yellow", 1.36, 1.06, [["b", 146, 4.23]]),
]);
// (And one that is on no list: novaWorld.js.)
const BY_KEY = new Map([...STARS, NOVA_STAR].map((one) => [one.key, one]));
// One of the forty, or one of those in the regions of the galaxy (farStars.js: `region` on it says which).
export const starNamed = (key) => BY_KEY.get(key) || farStar(key);
export const isFar = (key) => Boolean(farStar(key));

// --- Where they stand -----------------------------------------------------------------------------------------------------------------------------
// In light years from the Sun: x and y in the plane of the Earth's equator, z to its north. "" and "sun" are the Sun.
const RAD = Math.PI / 180;
export const starSpot = (key) => { const one = BY_KEY.get(key); if (!one) return { x: 0, y: 0, z: 0 }; const flat = one.ly * Math.cos(one.dec * RAD), turn = one.ra * 15 * RAD; return { x: flat * Math.cos(turn), y: flat * Math.sin(turn), z: one.ly * Math.sin(one.dec * RAD) }; };
const isSun = (key) => !key || key === "sun";
// Where any of them stands in the galaxy (galaxyShape.js), and the region that is in: the forty are all in the Sun's own.
const inGalaxy = (key) => { const one = starNamed(key); return !one ? { x: SUN.x, y: SUN.y, z: 0 } : one.spot || spotOf(one.ra, one.dec, one.ly); };
// In light years, all of them alike: the near ones from the Sun, or with `far`, for a way out of its region, any of them in the galaxy.
export const spotAmong = (key, far = false) => (far ? inGalaxy(key) : starSpot(key));
const HOME = regionAt(SUN.x, SUN.y).n;
export const regionOfStar = (key) => (isSun(key) ? HOME : starNamed(key) ? starNamed(key).region || HOME : 0);
// How far apart two of them are; null where there is no such star.
export const lightYears = (a, b) => {
  if ((!isSun(a) && !starNamed(a)) || (!isSun(b) && !starNamed(b))) return null;
  const [p, q] = farStar(a) || farStar(b) ? [inGalaxy(a), inGalaxy(b)] : [starSpot(a), starSpot(b)]; return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z);
};

// --- The worlds round one ---------------------------------------------------------------------------------------------------------------------------
// The same number between 0 and 1 for the same star and the same question, always.
const chance = (...said) => { let n = 2166136261; for (const one of said.join("|")) n = Math.imul(n ^ one.charCodeAt(0), 16777619); n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const pick = (list, by) => list[Math.floor(by * list.length)];
const YEAR = 365.25, NUMBERS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
// How warm it is there with no air, in kelvin, by its star and its year; and the year of one as warm as that.
const warmth = (one, days) => (278 * one.bright ** 0.25) / Math.sqrt(Math.cbrt(one.heavy * (days / YEAR) ** 2));
const yearAt = (one, warm) => YEAR * Math.sqrt((((278 * one.bright ** 0.25) / warm) ** 2) ** 3 / one.heavy);

// What each kind is to him. `bars`: air, warmth, water and life as it is found (green.js). `hard`: how much of a rocket it takes to land there, as in places.js.
export const KINDS = Object.freeze({
  green: { name: "Air and water", says: "Air you could nearly breathe, seas, and green on the land already.", hard: 1.5, lands: "The green shore", bars: [96, 88, 78, 64], good: ["flat"], skin: ["mars"], soil: ["mars"], finds: ["Forests of something that is not quite trees.", "Rivers, and rain most afternoons.", "Nobody. Nothing there has ever built anything."] },
  sea: { name: "Sea", says: "One sea from pole to pole, with a few islands in it.", hard: 2, lands: "The largest island", bars: [42, 60, 92, 0], good: ["flat", "view"], skin: ["ceres", "moon"], soil: ["saturn", "neptune"], finds: ["Water a hundred kilometres deep.", "Islands that are the tops of volcanoes.", "Tides as high as a church."] },
  rock: { name: "Rock", says: "Bare rock, with hardly any air.", hard: 2, lands: "The great plain", bars: [6, 35, 6, 0], good: ["metal", "flat", "sun"], skin: ["mars", "ceres", "mercury", "moon"], soil: ["mars", "ceres", "mercury"], finds: ["Metal lying on the ground.", "Beds where rivers ran, a very long time ago.", "Canyons deeper than any on Mars."] },
  lava: { name: "Lava", says: "So near its star that the rock runs.", hard: 3, lands: "The dark side", bars: [12, 100, 0, 0], good: ["metal", "sun"], skin: ["io"], soil: ["venus"], finds: ["Seas of melted rock.", "More metal than ten Earths could use.", "A side that never turns to its star, where people can stand."] },
  ice: { name: "Ice", says: "Frozen through. Its star is hardly more than a lamp.", hard: 3, lands: "The ice plain", bars: [3, 6, 60, 0], good: ["ice", "view"], skin: ["europa", "ice", "pluto", "triton"], soil: ["pluto", "uranus", "neptune"], finds: ["Water under the ice, and it is warm down there.", "Ice as hard as steel.", "Fuel for a thousand ships, frozen on the ground."] },
  giant: { name: "Giant", says: "A giant of gas. You land on the largest of its moons.", hard: 4, lands: "Its largest moon", bars: [2, 12, 45, 0], good: ["view", "ice"], skin: ["callisto", "ganymede", "titan"], globe: ["jupiter", "saturn", "uranus", "neptune"], soil: ["jupiter", "saturn"], finds: ["Moons of its own, dozens of them.", "A storm that would swallow the Earth.", "Rings, seen edge on from the ground."] },
});
const kindOf = (one, n, heavy, warm) => (heavy >= 10 ? "giant" : warm > 700 ? "lava" : warm < 185 ? "ice" : warm > 225 && warm < 315 && chance(one.key, n, "sea") < 0.6 ? "sea" : "rock");
const sizeSaid = (heavy, giant) => (giant ? (heavy > 1500 ? "Far heavier than Jupiter" : heavy > 200 ? "About as big as Jupiter" : heavy > 60 ? "About as big as Saturn" : "About as big as Neptune") : heavy < 0.25 ? "Smaller than Mars" : heavy < 0.6 ? "Smaller than the Earth" : heavy < 1.6 ? "About as big as the Earth" : heavy < 4 ? "Half as wide again as the Earth" : "Nearly twice as wide as the Earth");
const yearSaid = (days) => { const years = days / YEAR; return days < 1.5 ? "less than a day" : days < 400 ? `${Math.round(days)} days` : years < 1.95 ? "more than a year of ours" : `${Math.round(years)} of ours`; };

const made = new Map(), ALONE = Object.freeze([NOVA_WORLD]);
// All round a star, the nearest to it first, each in the shape of a place (places.js) and with more:
//   kind, says     what it is           real    astronomers know of it        warm, year     in kelvin with no air; in days
//   good, bars     what its ground is good for (spots.js); how it is found (green.js)       roof    too small to hold air for long
//   soil           whose ground is nearest to its own (Game/Space/ground/soils.js)          about   its size and year, which a telescope shows
//   skin, globe    which globe its ground looks like, and which it looks like from space (Game/Space/globes.js): two for a giant, whose moon he lands on
export const worldsRound = (key) => {
  if (made.has(key)) return made.get(key);
  if (key === NOVA_STAR.key) return ALONE;
  const one = starNamed(key); if (!one) return [];
  const all = worldsOf(one); made.set(key, all); return all;
};
const twinFor = (one, n) => {
  const is = KINDS.rock, heavy = one.heavy * 0.62;
  return Object.freeze({ ...one, key: `p:${one.star}:${n}`, name: `${one.name} B`, n, real: false, kind: "rock", heavy, hard: is.hard, lands: is.lands, sites: Object.freeze([is.lands]), finds: Object.freeze(is.finds.slice(0, 2)), says: is.says, about: `${sizeSaid(heavy, false)}. Its year is ${yearSaid(one.year)}.`, good: "metal", bars: Object.freeze([8, 85, 0, 0]), roof: heavy < 0.3, soil: "mars", skin: "mars", globe: "mars", twinOf: one.key });
};
// The same for any star at all, as long as it is always told of in the same words: nothing of it is kept.
export const worldsOf = (one) => {
  const { key } = one;
  const rows = one.real.map(([letter, heavy, year]) => ({ letter, heavy, year, warm: warmth(one, year) }));
  // (Many round a star with none known, one to three more round one with some, none where they were all found: further out than those astronomers see,
  // or nearer in where they only see one that is far away.)
  const more = rows.length ? (rows.length >= 5 ? 0 : 1 + Math.floor(chance(key, "more") * 2.4)) : 3 + Math.floor(chance(key, "many") * 3.4), cold = Math.min(230, ...rows.map(({ warm }) => warm)), last = !rows.length ? 0 : cold < 120 ? 470 : cold * 0.72, apart = (warm) => rows.every((row) => Math.max(row.warm / warm, warm / row.warm) > 1.2);
  for (let n = 0, warm = last || 520 + chance(key, "first") * 420; n < more; n += 1, warm *= 0.56 + chance(key, n, "step") * 0.2) if (apart(warm)) rows.push({ heavy: warm < 170 && chance(key, n, "giant") < 0.45 ? 14 + 300 * chance(key, n, "heavy") ** 2 : 0.2 + 5.4 * chance(key, n, "size") ** 1.6, warm, year: yearAt(one, warm) });
  // (One with air and water already, where there is one: the world that is the nearest to being as warm as ours, or one of its own.)
  if (one.green) { const near = rows.reduce((best, row) => (Math.abs(row.warm - 268) < Math.abs(best.warm - 268) ? row : best)), it = Math.abs(near.warm - 268) < 45 ? near : { }; if (it !== near) rows.push(it); Object.assign(it, { warm: 268, year: yearAt(one, 268), heavy: 0.9 + chance(key, "green") * 0.6, green: true }); }
  const all = rows.sort((a, b) => a.year - b.year).map(({ letter, heavy, year, warm, green }, at) => {
    const n = at + 1, kind = green ? "green" : kindOf(one, n, heavy, warm), own = { [RED_SEA]: RED_SEA_SAID, [REEF]: REEF_SAID, [GLASS]: GLASS_SAID, [SPRINGS]: SPRINGS_SAID, [ROSE]: ROSE_SAID }[`p:${key}:${n}`] || null, is = own ? { ...KINDS[kind], ...own } : KINDS[kind], giant = kind === "giant", skin = kind === "rock" && warm > 380 ? "mercury" : pick(is.skin, chance(key, n, "skin")), finds = [...is.finds].sort((a, b) => chance(key, n, a) - chance(key, n, b)).slice(0, 2);
    return Object.freeze({
      key: `p:${key}:${n}`, name: `${one.name} ${letter || NUMBERS[at]}`, star: key, n, real: Boolean(letter), kind, year, warm: Math.round(warm), heavy,
      hard: is.hard, lands: is.lands, sites: Object.freeze([is.lands]), finds: Object.freeze(finds), says: is.says, about: `${sizeSaid(heavy, giant)}. Its year is ${yearSaid(year)}.`,
      good: kind !== "lava" && warm > 380 ? "sun" : pick(is.good, chance(key, n, "good")), bars: Object.freeze(is.bars.map((bar, which) => (which === 1 && (kind === "rock" || giant) ? Math.round(Math.max(2, Math.min(100, (warm - 130) / 3))) : bar))), roof: giant || kind === "lava" || heavy < 0.3, soil: kind === "rock" && warm > 380 ? "mercury" : pick(is.soil, chance(key, n, "soil")), skin, globe: giant ? pick(warm > 170 ? ["jupiter", "saturn"] : is.globe, chance(key, n, "globe")) : skin,
    });
  });
  // (The other of twin worlds, after all the rest, so that none of those has another number for it: `twinOf` says whose.)
  for (const one of [...all]) if (exoticKey(one) === "twins") all.push(twinFor(one, all.length + 1));
  return Object.freeze(all);
};
const STAR = /^p:([^:]+):(\d+)$/, MOON = /^m:([^:]+)$/, moons = new Map();
// The Errant Moon (weapons.js) is a world that moves: where it is goes by the star it stands at, "m:<star>".
export const moonPlace = (star) => `m:${star}`;
const moonAt = (star) => { if (star !== "sun" && !starNamed(star)) return null; if (!moons.has(star)) moons.set(star, Object.freeze({ key: `m:${star}`, name: "The Errant Moon", moonship: true, ...(star === "sun" ? {} : { star }), n: 0, kind: "rock", year: 0, warm: 288, heavy: 0.02, hard: 1, lands: "The Great Deck", sites: Object.freeze(["The Great Deck"]), finds: Object.freeze([]), says: "A moon he flies from star to star.", about: "", good: "", bars: Object.freeze([0, 0, 0, 0]), roof: true, soil: "moon", skin: "moon", globe: "moon" })); return moons.get(star); };
// The star a world goes round, "" for one of the Sun's or for no such world; and the world itself, or null.
export const starOf = (place) => { const at = STAR.exec(place || ""); if (!at) { const moon = MOON.exec(place || "")?.[1]; return moon && moon !== "sun" && starNamed(moon) ? moon : ""; } return starNamed(at[1]) ? at[1] : ""; };
export const starWorld = (place) => { const at = STAR.exec(place || ""); const moon = at ? "" : MOON.exec(place || "")?.[1]; return at ? worldsRound(at[1])[Number(at[2]) - 1] || null : moon ? moonAt(moon) : null; };
