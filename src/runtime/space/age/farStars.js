/*! Open Historia — the stars he can pick in every region of the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A region has some 400 million of them, and nobody has a list: these are the twelve a map shows as he comes close, made up, and always the same ones, in
// every game and each time he looks. `r<region>-<n>` is one's key, and stars.js starNamed gives it as it gives one of the forty: so a world round it
// is `p:r123-4:3`, and ships, prices, colonies, soils and green worlds take that as they take any other. Knows nothing of a game. Pure.
import { regionAt, REGIONS, REGION_CORNERS, REGION_COUNT, REGION_WIDE, sameDice, SUN } from "./galaxyShape.js";

export const STARS_EACH = 12;
// (One name for each of the 5,760, and never the same twice: so many beginnings, middles and ends, gone through in a stride that meets them all.)
const FRONT = ["Al", "Ar", "Bel", "Cal", "Cor", "Da", "El", "Far", "Gal", "Hal", "Is", "Jor", "Kel", "Lor", "Mar", "Nor", "Or", "Per", "Quin", "Ral", "Sel", "Tal", "Ul", "Ver"], MIDDLE = ["a", "e", "i", "o", "u", "ae", "ia", "avo", "eri", "ilo", "ona", "uri", "ata", "eso", "imo", "ola", "ane", "ovi", "udi", "ebe"], END = ["n", "s", "x", "th", "l", "nd", "ra", "lis", "mar", "dor", "kos", "ven", "tis", "nos", "sa", "ne"];
const NAMES = FRONT.length * MIDDLE.length * END.length, STRIDE = 2971;
const nameOf = (n) => { const at = (n * STRIDE + 1213) % NAMES, rest = Math.floor(at / FRONT.length); return FRONT[at % FRONT.length] + MIDDLE[rest % MIDDLE.length] + END[Math.floor(rest / MIDDLE.length)]; };
const LOOKS = [["red", "red dwarf", 0.01, 0.3], ["orange", "orange star", 0.35, 0.8], ["yellow", "star like the Sun", 1, 1], ["yellow", "star like the Sun", 0.8, 0.92], ["white", "white star", 12, 1.9], ["orange", "orange star", 0.25, 0.75]];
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
    return Object.freeze({ key: `r${n}-${at + 1}`, name: nameOf((n - 1) * STARS_EACH + at), region: n, spot, ly: Math.hypot(spot.x - SUN.x, spot.y - SUN.y, spot.z), kind: it[1], look: it[0], bright: it[2], heavy: it[3], real: Object.freeze([]), ...(green ? { green: true } : {}) });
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
    if (region && Math.hypot(x - SUN.x, y - SUN.y) > 24) all.push(Object.freeze({ key: `m${id}-${n}`, name, region: region.n, spot: Object.freeze({ x, y, z: 0 }), x, y, ly: Math.hypot(x - SUN.x, y - SUN.y), kind, look, bright, heavy, real: Object.freeze([]), made: true, ...(green ? { green: true } : {}) }));
  }
  if (squares.size > 3000) squares.clear(); squares.set(id, all); return all;
};
const MADE = /^m(\d{1,4})-(\d{1,4})-([0-3])$/;
const madeStar = (key) => { const at = MADE.exec(key || ""); return at ? starsOfSquare(Number(at[1]) - MIDDLE_OF, Number(at[2]) - MIDDLE_OF).find((one) => one.key === key) || null : null; };
export const farStar = (key) => { const at = KEY.exec(key || ""); return at ? starsIn(Number(at[1]))[Number(at[2]) - 1] || null : madeStar(key); };
