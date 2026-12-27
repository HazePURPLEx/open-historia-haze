/*! Open Historia — the stars he can pick in every region of a galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A region has some 400 million of them, and nobody has a list: these are the twelve a map shows as he comes close, made up, and always the same ones, in
// every game and each time he looks. `r<region>-<n>` is one's key, and stars.js starNamed gives it as it gives one of the forty: so a world round it
// is `p:r123-4:3`, and ships, prices, colonies, soils and green worlds take that as they take any other. Knows nothing of a game. Pure.
import { galaxyOfRegion, regionNamed } from "./galaxies.js";
import { REGION_CORNERS, REGION_WIDE, sameDice } from "./galaxyShape.js";

export const STARS_EACH = 12;
// (One name for each of the 5,760, and never the same twice: so many beginnings, middles and ends, gone through in a stride that meets them all.)
const FRONT = ["Al", "Ar", "Bel", "Cal", "Cor", "Da", "El", "Far", "Gal", "Hal", "Is", "Jor", "Kel", "Lor", "Mar", "Nor", "Or", "Per", "Quin", "Ral", "Sel", "Tal", "Ul", "Ver"], MIDDLE = ["a", "e", "i", "o", "u", "ae", "ia", "avo", "eri", "ilo", "ona", "uri", "ata", "eso", "imo", "ola", "ane", "ovi", "udi", "ebe"], END = ["n", "s", "x", "th", "l", "nd", "ra", "lis", "mar", "dor", "kos", "ven", "tis", "nos", "sa", "ne"];
// (Andromeda's own 11,520 begin as none of ours does, so no two are ever alike between them either.)
const FRONT_THERE = ["Aum", "Bri", "Cy", "Dru", "Eo", "Eth", "Fen", "Gwy", "Hy", "Ib", "Io", "Ky", "Ly", "My", "Ny", "Oph", "Py", "Rho", "Sy", "Thy", "Umb", "Vy", "Wy", "Xan", "Yl", "Zeph"], MIDDLE_THERE = ["a", "e", "o", "u", "ae", "ora", "ela", "ido", "umi", "ane", "eri", "oma", "ule", "asi", "evo", "ona", "ira", "uva", "alo", "eshi", "oru", "ila", "aro", "emu"], END_THERE = ["n", "s", "th", "l", "r", "nde", "kis", "don", "gar", "dra", "kel", "vane", "tor", "nis", "sha", "ble", "go", "phon", "wen", "zar"];
const namesOf = (front, middle, end, stride, from) => { const all = front.length * middle.length * end.length; return (n) => { const at = (n * stride + from) % all, rest = Math.floor(at / front.length); return front[at % front.length] + middle[rest % middle.length] + end[Math.floor(rest / middle.length)]; }; };
const NAMES_IN = [namesOf(FRONT, MIDDLE, END, 2971, 1213), namesOf(FRONT_THERE, MIDDLE_THERE, END_THERE, 5003, 877)];
const LOOKS = [["red", "red dwarf", 0.01, 0.3], ["orange", "orange star", 0.35, 0.8], ["yellow", "star like the Sun", 1, 1], ["yellow", "star like the Sun", 0.8, 0.92], ["white", "white star", 12, 1.9], ["orange", "orange star", 0.25, 0.75]];
// (Inside its region's six sides, and not at the very edge.)
const within = (x, y) => REGION_CORNERS.every((a, n) => { const b = REGION_CORNERS[(n + 1) % 6]; return (b.x - a.x) * (y - a.y * 0.88) - (b.y - a.y) * (x - a.x * 0.88) > 0; });

const made = new Map();
export const starsIn = (n) => {
  if (made.has(n)) return made.get(n);
  const region = Number.isInteger(n) ? regionNamed(n) : null; if (!region) return [];
  const { home, regions, index, away } = galaxyOfRegion(n), nameOf = NAMES_IN[index], first = regions[0].n;
  const dice = sameDice(n * 7919 + 17), spots = [];
  // (Not two on top of each other: each is thrown until it has some room, a little less each time.)
  for (let k = 0, room = REGION_WIDE * 0.24; k < STARS_EACH; ) { const x = (dice() - 0.5) * REGION_WIDE * 1.16, y = (dice() - 0.5) * REGION_WIDE; if (within(x, y) && spots.every((one) => Math.hypot(one.x - x, one.y - y) > room) && Math.hypot(region.x + x - home.x, region.y + y - home.y) > 150) { spots.push({ x, y }); k += 1; } else room *= 0.995; }
  const all = Object.freeze(spots.map(({ x, y }, at) => {
    const [look, kind, bright, heavy] = LOOKS[Math.floor(dice() * LOOKS.length)], green = at % 4 === 0, spot = Object.freeze({ x: region.x + x, y: region.y + y, z: Math.round((dice() - 0.5) * 500) });
    // (Every fourth has a world with air and seas already, and none of those is a star that burns so hot that it wouldn't last.)
    const it = green && (look === "white" || look === "red") ? LOOKS[2] : [look, kind, bright, heavy];
    return Object.freeze({ key: `r${n}-${at + 1}`, name: nameOf((n - first) * STARS_EACH + at), region: n, spot, ly: away || Math.hypot(spot.x - home.x, spot.y - home.y, spot.z), kind: it[1], look: it[0], bright: it[2], heavy: it[3], real: Object.freeze([]), ...(green ? { green: true } : {}) });
  }));
  made.set(n, all); return all;
};
const KEY = /^r(\d{1,4})-(\d{1,2})$/;
export const farStar = (key) => { const at = KEY.exec(key || ""); return at ? starsIn(Number(at[1]))[Number(at[2]) - 1] || null : null; };
