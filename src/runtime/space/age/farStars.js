/*! Open Historia — the stars he can pick in every region of the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A region has some 400 million of them, and nobody has a list: these are the twelve a map shows as he comes close, made up, and always the same ones, in
// every game and each time he looks. `r<region>-<n>` is one's key, and stars.js starNamed gives it as it gives one of the forty: so a world round it
// is `p:r123-4:3`, and ships, prices, colonies, soils and green worlds take that as they take any other. Knows nothing of a game. Pure.
import { regionAt, REGIONS, REGION_CORNERS, REGION_COUNT, REGION_WIDE, sameDice, spotOf, SUN } from "./galaxyShape.js";
import { ODD_STARS, REAL_ODD } from "./oddStars.js";

export const STARS_EACH = 12;
// (One name for each of the 5,760, and never the same twice: so many beginnings, middles and ends, gone through in a stride that meets them all.)
const FRONT = ["Al", "Ar", "Bel", "Cal", "Cor", "Da", "El", "Far", "Gal", "Hal", "Is", "Jor", "Kel", "Lor", "Mar", "Nor", "Or", "Per", "Quin", "Ral", "Sel", "Tal", "Ul", "Ver"], MIDDLE = ["a", "e", "i", "o", "u", "ae", "ia", "avo", "eri", "ilo", "ona", "uri", "ata", "eso", "imo", "ola", "ane", "ovi", "udi", "ebe"], END = ["n", "s", "x", "th", "l", "nd", "ra", "lis", "mar", "dor", "kos", "ven", "tis", "nos", "sa", "ne"];
const NAMES = FRONT.length * MIDDLE.length * END.length, STRIDE = 2971;
const nameOf = (n) => { const at = (n * STRIDE + 1213) % NAMES, rest = Math.floor(at / FRONT.length); return FRONT[at % FRONT.length] + MIDDLE[rest % MIDDLE.length] + END[Math.floor(rest / MIDDLE.length)]; };
const LOOKS = [["red", "red dwarf", 0.01, 0.3], ["orange", "orange star", 0.35, 0.8], ["yellow", "star like the Sun", 1, 1], ["yellow", "star like the Sun", 0.8, 0.92], ["white", "white star", 12, 1.9], ["orange", "orange star", 0.25, 0.75]];
// What some of them are seen as, by their names: a hot white one that has swollen into a red giant, a dim red one that is really the small white rest of a
// dead star, and one in five that has another going round it (`pair`: how that one looks). `bright` and `heavy` stay, so its worlds are as they were.
const chance = (key, n) => { let h = 2166136261 ^ n; for (let at = 0; at < key.length; at += 1) h = Math.imul(h ^ key.charCodeAt(at), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const KIND = { giant: "red giant", dead: "white dwarf" }, BESIDE = { red: ["red"], orange: ["orange", "red"], yellow: ["yellow", "orange", "red"], white: ["white", "dead"], giant: ["dead", "white"], dead: ["red", "dead"] };
const TWO = { red: "two red dwarfs", orange: "two orange stars", yellow: "two stars like the Sun", white: "two white stars", dead: "two white dwarfs" }, WITH = { red: "a red dwarf", orange: "an orange star", white: "a white star", dead: "a white dwarf" };
// (And a few that are like no other: oddStars.js. None with a green world, which wouldn't last there.)
// (And one that is made as it is on purpose: the star of the Liss.)
const OWN = Object.freeze({ "r165-3": "jewel" });
const oddOf = (key, look) => { const own = OWN[key]; if (own) return { look: own, kind: ODD_STARS[own].name }; let at = chance(key, 4); for (const [odd, { name, from, few }] of Object.entries(ODD_STARS)) if (from.includes(look)) { if (at < few) return { look: odd, kind: name }; at -= few; } return null; };
export const seenAs = (key, was, called, green = false) => {
  const look = was === "white" && chance(key, 1) < 0.6 ? "giant" : was === "red" && chance(key, 1) < 0.13 ? "dead" : was, kind = KIND[look] || called; if (chance(key, 2) > 0.2) return (!green && oddOf(key, look)) || { look, kind };
  const pair = BESIDE[look][Math.floor(chance(key, 3) * BESIDE[look].length)]; return { look, pair, kind: pair === look ? TWO[look] : `${kind}, with ${WITH[pair]}` };
};
// (Inside its region's six sides, and not at the very edge.)
const within = (x, y) => REGION_CORNERS.every((a, n) => { const b = REGION_CORNERS[(n + 1) % 6]; return (b.x - a.x) * (y - a.y * 0.88) - (b.y - a.y) * (x - a.x * 0.88) > 0; });

const made = new Map();
export const starsIn = (n) => {
  if (made.has(n)) return made.get(n);
  const region = Number.isInteger(n) && n >= 1 && n <= REGION_COUNT ? REGIONS[n - 1] : null; if (!region) return [];
  const dice = sameDice(n * 7919 + 17), spots = [];
  // (Not two on top of each other: each is thrown until it has some room, a little less each time.)
  for (let k = 0, room = REGION_WIDE * 0.24; k < STARS_EACH; ) { const x = (dice() - 0.5) * REGION_WIDE * 1.16, y = (dice() - 0.5) * REGION_WIDE; if (within(x, y) && spots.every((one) => Math.hypot(one.x - x, one.y - y) > room) && Math.hypot(region.x + x - SUN.x, region.y + y - SUN.y) > 150) { spots.push({ x, y }); k += 1; } else room *= 0.995; }
  const all = Object.freeze(spots.map(({ x, y }, at) => {
    const [look, kind, bright, heavy] = LOOKS[Math.floor(dice() * LOOKS.length)], green = at % 4 === 0, spot = Object.freeze({ x: region.x + x, y: region.y + y, z: Math.round((dice() - 0.5) * 500) });
    // (Every fourth has a world with air and seas already, and none of those is a star that burns so hot that it wouldn't last.)
    const it = green && (look === "white" || look === "red") ? LOOKS[2] : [look, kind, bright, heavy];
    return Object.freeze({ key: `r${n}-${at + 1}`, name: nameOf((n - 1) * STARS_EACH + at), region: n, spot, ly: Math.hypot(spot.x - SUN.x, spot.y - SUN.y, spot.z), ...seenAs(`r${n}-${at + 1}`, it[0], it[1], green), bright: it[2], heavy: it[3], real: Object.freeze([]), ...(green ? { green: true } : {}) });
  }));
  made.set(n, all); return all;
};
const KEY = /^r(\d{1,3})-(\d{1,2})$/;

// --- And every other star he can come close to -----------------------------------------------------------------------------------------------------
// The stars of one square of the galaxy, 13 light years across: always the same ones, made as he comes near and never kept, so a save has nothing of them
// until he does something there. `m<across>-<up>-<n>` is one's key (both counted from 5,000, so that there is no minus in it), and it is a star like any
// other: starNamed gives it, and worlds, ships, prices and colonies take it. x and y are where it is on the galaxy's map.
export const SQUARE = 13, IN_SQUARE = 4, MIDDLE_OF = 5000;
const FIRST = ["Al", "Bel", "Cor", "Da", "El", "Hal", "Is", "Kel", "Lor", "Mar", "Nor", "Or", "Per", "Ral", "Sel", "Tal", "Ul", "Ver"], LAST = ["an", "es", "ix", "oth", "el", "und", "ara", "elis", "umar", "ador", "ikos", "even", "otis", "anos", "isa", "une"];
const MANY = [["red", "red dwarf", 0.01, 0.3], ["red", "red dwarf", 0.02, 0.35], ["red", "red dwarf", 0.008, 0.25], ["orange", "orange star", 0.35, 0.8], ["yellow", "star like the Sun", 1, 1], ["orange", "orange star", 0.25, 0.75], ["white", "white star", 12, 1.9], ["yellow", "star like the Sun", 0.8, 0.92]];
const squares = new Map();
export const starsOfSquare = (a, b) => {
  const id = `${a + MIDDLE_OF}-${b + MIDDLE_OF}`; if (squares.has(id)) return squares.get(id);
  const dice = sameDice(Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ 77), all = [];
  for (let n = 0; n < IN_SQUARE; n += 1) {
    const x = (a + (n % 2 + 0.12 + dice() * 0.76) / 2) * SQUARE, y = (b + ((n >> 1) + 0.12 + dice() * 0.76) / 2) * SQUARE, [look, kind, bright, heavy] = MANY[Math.floor(dice() * MANY.length)], name = `${FIRST[Math.floor(dice() * FIRST.length)]}${LAST[Math.floor(dice() * LAST.length)]} ${10 + Math.floor(dice() * 989)}`, green = dice() < 0.16 && look !== "white", region = regionAt(x, y);
    // (None close to the Sun, where the real ones are, and none outside the galaxy.)
    if (region && Math.hypot(x - SUN.x, y - SUN.y) > 24) all.push(Object.freeze({ key: `m${id}-${n}`, name, region: region.n, spot: Object.freeze({ x, y, z: 0 }), x, y, ly: Math.hypot(x - SUN.x, y - SUN.y), ...seenAs(`m${id}-${n}`, look, kind, green), bright, heavy, real: Object.freeze([]), made: true, ...(green ? { green: true } : {}) }));
  }
  if (squares.size > 3000) squares.clear(); squares.set(id, all); return all;
};
const MADE = /^m(\d{1,4})-(\d{1,4})-([0-3])$/;
const madeStar = (key) => { const at = MADE.exec(key || ""); return at ? starsOfSquare(Number(at[1]) - MIDDLE_OF, Number(at[2]) - MIDDLE_OF).find((one) => one.key === key) || null : null; };
// The real ones that are like no other (oddStars.js), each in the region it stands in.
const REAL = new Map(REAL_ODD.map(({ ra, dec, ...one }) => { const spot = Object.freeze(spotOf(ra, dec, one.ly)); return [one.key, Object.freeze({ ...one, region: regionAt(spot.x, spot.y).n, spot, real: Object.freeze([]), known: true })]; }));
/** Those of them in a region, or all of them. */
export const realOddIn = (n) => [...REAL.values()].filter((one) => !n || one.region === n);
export const farStar = (key) => { if (REAL.has(key)) return REAL.get(key); const at = KEY.exec(key || ""); return at ? starsIn(Number(at[1]))[Number(at[2]) - 1] || null : madeStar(key); };
