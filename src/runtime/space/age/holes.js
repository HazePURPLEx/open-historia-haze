/*! Open Historia — the black holes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No world goes round one and nobody can settle there; beside one, crystals can be grown (wares.js). The one in the middle of the galaxy and ten real ones near us
// are where they really are (Wikipedia, List of nearest known black holes, read 27 December 2026); one more stands in every ninth region, made up, always the
// same ones. `mass`: against the Sun. Knows nothing of a game. Pure.
import { regionAt, REGION_WIDE, REGIONS, sameDice, spotOf, SUN } from "./galaxyShape.js";
import { starsIn } from "./farStars.js";

const real = (name, ra, dec, ly, mass) => ({ name, ...spotOf(ra, dec, ly), ly, mass });
const REAL = [
  { name: "Sagittarius A*", x: 0, y: 0, ly: 27000, mass: 4.3e6, great: true },
  real("Gaia BH1", 17.4781, -0.581, 1560, 9.8), real("Gaia BH3", 19.6552, 14.932, 1840, 33), real("Gaia BH2", 13.838, -59.239, 3800, 8.9),
  real("V616 Monocerotis", 6.379, -0.346, 4700, 11), real("GU Muscae", 11.4407, -68.676, 5400, 7), real("XTE J1118+480", 11.303, 48.037, 5720, 6),
  real("Cygnus X-1", 19.9727, 35.202, 7300, 15), real("V404 Cygni", 20.4011, 33.867, 7800, 9), real("V518 Persei", 4.3619, 32.907, 8100, 4), real("QZ Vulpeculae", 20.0472, 25.236, 8800, 7.5),
];
const EACH = 9, taken = new Set(REAL.map(({ x, y }) => regionAt(x, y)?.n));
// (Well away from the twelve stars of its region that have names.)
const madeIn = (region) => {
  const dice = sameDice(region.n * 6151 + 29), stars = starsIn(region.n); let best = null, most = -1;
  for (let n = 0; n < 14; n += 1) { const turn = dice() * Math.PI * 2, r = Math.sqrt(dice()) * REGION_WIDE * 0.4, x = region.x + r * Math.cos(turn), y = region.y + r * Math.sin(turn), room = Math.min(...stars.map(({ spot }) => Math.hypot(spot.x - x, spot.y - y))); if (room > most) { most = room; best = { x, y }; } }
  return { name: `Black hole ${region.n}`, ...best, ly: Math.hypot(best.x - SUN.x, best.y - SUN.y), mass: Math.round(5 + 40 * dice() ** 2) };
};
export const HOLES = Object.freeze([...REAL, ...REGIONS.filter(({ n }) => n % EACH === 4 && !taken.has(n)).map(madeIn)].map((one, n) => {
  const dice = sameDice(n * 977 + 5);
  // `roll`, `rise`: how its disc lies when he comes to it (zoom/bend.js); `warm`: how hot the light of that is, 0 to 1.
  return Object.freeze({ great: false, ...one, key: `hole:${n}`, hole: true, look: "hole", region: regionAt(one.x, one.y)?.n || 0, roll: n ? (dice() - 0.5) * 1.5 : -0.3, warm: n ? dice() : 0.45, rise: n ? 0.14 + 0.6 * dice() : 0.227 });
}));
const BY_KEY = new Map(HOLES.map((one) => [one.key, one]));
export const holeNamed = (key) => BY_KEY.get(key) || null;
export const holesIn = (n) => HOLES.filter(({ region }) => region === n);
