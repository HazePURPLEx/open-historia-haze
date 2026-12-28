/*! Open Historia — the black holes on the one map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Something to look at and to fly to, and nothing else: no world goes round one, nobody can settle there, no sum of the game asks for them and the AI is told
// nothing of them. The one in the middle of the galaxy and ten real ones near us are where they really are (Wikipedia, List of nearest known black holes, read
// 27 December 2026); one more stands in every ninth region, made up, always the same ones. `mass`: against the Sun. Pure.
import { regionAt, REGION_WIDE, REGIONS, sameDice, spotOf, SUN } from "../../../runtime/space/age/galaxyShape.js";
import { starsIn } from "../../../runtime/space/age/farStars.js";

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
  // `roll`: how its disc lies in the picture; `warm`: how hot the light of that is, 0 to 1.
  return Object.freeze({ great: false, ...one, key: `hole:${n}`, hole: true, look: "hole", region: regionAt(one.x, one.y)?.n || 0, roll: n ? (dice() - 0.5) * 1.5 : -0.3, warm: n ? dice() : 0.45 });
}));
const BY_KEY = new Map(HOLES.map((one) => [one.key, one]));
export const holeNamed = (key) => BY_KEY.get(key) || null;
export const holesIn = (n) => HOLES.filter(({ region }) => region === n);

// How large the dark of one is: in light years as it is come close to. A small one is never less than so many points of a picture `h` high, or nobody would find
// it. The great one keeps to its size at every distance (the owner, 28 December 2026: "it should be to real scale"): on the galaxy map it is far less than a
// point, there is only the light of the galaxy's middle, and it grows out of nothing on the way in. (Close by both are larger than life, as every star and
// planet of the map is: see levels.js.)
const WIDE = 0.0042;
export const NEAREST = 0.055;
// How near he is to one, for its hum: 1 as near as he comes, 0 from two light years off.
export const nearHole = (far) => Math.min(1, Math.max(0, Math.log(2 / far) / Math.log(2 / NEAREST)));
export const holeSize = (one, far, k, h) => {
  const least = one.great ? 0 : h * (0.0046 - 0.0026 * Math.min(1, Math.max(0, Math.log(far / 200) / Math.log(75))));
  return Math.max(((one.great ? WIDE * 1.25 : WIDE) / far) * k, least);
};
// How much of one is seen: one smaller than a point fades away instead of flickering.
export const holeSeen = (size) => { const t = Math.min(1, Math.max(0, (size - 0.2) / 1)); return t * t * (3 - 2 * t); };
// How far off the great one is looked at when he flies to it: as large there as it always was.
export const GREAT_FROM = 0.061;

// How far a point of the picture is from a star of the map (a row of `starsNow`: where it is drawn and how large). A black hole is as wide as it is drawn, with
// the light close round it: a point on that is on the hole, and not on a star or a region behind it.
export const LIGHT_WIDE = 1.6;
export const offIt = ({ one, at, size }, px, py) => { const d = Math.hypot(at.x - px, at.y - py); return one.hole ? Math.max(0, d - size * LIGHT_WIDE) : d; };
export const holeUnder = (rows, px, py) => rows.find((row) => row.one.hole && !offIt(row, px, py)) || null;
// The hole whose dark a point is on. (High over the galaxy, where a region is what is pressed: the light round the great one lies over the whole of its region,
// which has to be pressed there too.)
export const darkUnder = (rows, px, py) => rows.find(({ one, at, size }) => one.hole && Math.hypot(at.x - px, at.y - py) <= size) || null;
