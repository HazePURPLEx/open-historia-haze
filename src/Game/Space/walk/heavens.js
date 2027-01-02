/*! Open Historia — what hangs in the sky of each world, by where it is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every world has a sky of its own. Where there is no air it is space itself, by day too: stars, the band of the galaxy, clouds of gas. Its sun is as large
// and as red as its star is and as near as it goes round it, with the other one beside it where there are two. Over a moon hangs the giant it goes round,
// with its rings if the map has drawn it any. And the air has a colour of its own. All of it comes from the place and its star, so it is the same each time and
// nothing is kept. Pure: heavensOn.js draws it. x east, y up, z south.
import { placeAt } from "../../../runtime/space/places.js";
import { seedOf } from "../../../runtime/space/age/madeGround.js";
import { GLASS } from "../../../runtime/space/age/glassWorld.js";
import { NOVA } from "../../../runtime/space/age/novaWorld.js";
import { spotOf, SUN, GREAT_PLACES, sameDice } from "../../../runtime/space/age/galaxyShape.js";
import { themeOf } from "../../../runtime/space/age/worldThemes.js";
import { starNamed, starOf, worldsRound } from "../../../runtime/space/age/stars.js";
import { step } from "../ground/land.js";
import { ordinaryOf } from "../open/ordinary.js";
import { typeOf } from "../world/worldTypes.js";
import { NEAR_STARS } from "../zoom/levels.js";

const DEG = Math.PI / 180, dirOf = (up, round) => [Math.cos(up) * Math.sin(round), Math.sin(up), -Math.cos(up) * Math.cos(round)];
// The light of each kind of star (as zoom/sky.js has it, whiter, for an eye that stands in it), and how wide it is against the Sun.
const TINT = Object.freeze({ red: [1, 0.66, 0.42], orange: [1, 0.80, 0.58], yellow: [1, 0.95, 0.86], white: [0.90, 0.95, 1], dead: [0.86, 0.93, 1], giant: [1, 0.58, 0.34],
  // (The stars like no other: runtime/space/age/oddStars.js.)
  ember: [1, 0.52, 0.28], pulsar: [0.78, 0.9, 1], magnet: [0.74, 1, 0.95], hyper: [1, 0.54, 0.3], blue: [0.72, 0.86, 1], spiral: [0.86, 0.95, 1], touching: [1, 0.88, 0.68], jewel: [0.80, 1, 0.98], flat_: [0.9, 0.95, 1] }), WIDE = Object.freeze({ orange: 0.8, yellow: 1, white: 1.9, dead: 0.02, giant: 45, ember: 0.1, pulsar: 0.01, magnet: 0.01, hyper: 900, blue: 75, spiral: 2, touching: 1.6, jewel: 1.6, flat_: 9 });
// Which great body hangs over those of the Sun's: [skin, half its width as seen from there, in degrees, how far up, its rings]. A picture on a screen makes
// everything in a sky look smaller than an eye sees it, so they are drawn NEARER times as wide.
const OVER = Object.freeze({
  moon: [["earth", 0.95, 17]], jupiter: [["jupiter", 2.13, 27], ["ganymede", 0.19, 21], ["io", 0.13, 35]], saturn: [["saturn", 2.83, 30, [[0.86, 0.76, 0.58], 1.24, 2.27, 1]]], uranus: [["uranus", 3.36, 28]], neptune: [["neptune", 4.0, 24]],
});
const NEARER = 2.4;
const AU = Object.freeze({ moon: 1, mercury: 0.387, venus: 0.723, mars: 1.524, ceres: 2.77, jupiter: 5.2, saturn: 9.54, uranus: 19.2, neptune: 30.1, pluto: 39.5 });
// Air of their own colour: [near the ground, overhead]. The Sun's two that have thick air lose it as they are made liveable; a world of another star keeps its own.
// Where the light is paler than its suns' own colour, so that its ground looks as it does from space: the moons of the violet giant and of the three other giants made from the owner's models, and the world of glass.
const PALE = Object.freeze({ "p:r165-8:5": [0.97, 0.95, 0.96], "p:barnards-star:5": [0.9, 0.95, 1], "p:wolf-359:5": [1, 0.96, 0.9], "p:epsilon-indi:3": [1, 0.96, 0.92], "p:kapteyns-star:4": [1, 0.98, 0.93], [GLASS]: [0.93, 0.94, 1] });
const OWN = Object.freeze({ venus: ["#efd9a6", "#cfa45c"], saturn: ["#d08a42", "#8f5420"] });
const AIRS = Object.freeze([["#c4e2dc", "#3d8b98"], ["#f0dcb4", "#b98f56"], ["#f0ccb8", "#a8675a"], ["#b4cdec", "#2456a4"], ["#dde8c6", "#7c9c78"], ["#e6e0d2", "#8a94a0"], ["#cfe6ee", "#2f7fb4"]]), FIRE = ["#c9714a", "#4c2c24"], COLD = ["#c2dcf0", "#2f64a8"]; // (COLD: over ordinary worlds of ice. Under a pale sky of another colour their snow had no shadows, and its mountains no shape.)

// The rings the map draws round a giant of another star (zoom/zoomView.js ofStar: the same throws in the same order).
const RINGS = [[[0.86, 0.78, 0.62], 1.34, 2.3, 1.05], [[0.62, 0.56, 0.5], 1.5, 2.15, 0.62], [[0.72, 0.8, 0.86], 1.85, 2.3, 0.9], [[0.8, 0.6, 0.44], 1.34, 1.8, 1]];
export const ringsOver = (place) => { const star = starOf(place), dice = sameDice(seedOf(star) + 6); for (const row of worldsRound(star)) { const rings = row.kind === "giant" && dice() < 0.62 ? RINGS[Math.floor(dice() * RINGS.length)] : null; if (row.key === place) return rings; } return null; };

// A moon with a picture of its own keeps one side turned to its world, as ours does: how far it has to be turned for the middle of that picture to look down (as heavensOn.js BODY counts round it).
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], fronts = (dir, pole) => { const x = norm(cross(pole, [0.31, 0.2, 0.93])), z = cross(pole, x); return 0.5 - Math.atan2(-dot(dir, z), -dot(dir, x)) / (2 * Math.PI); };

/** `bars`: its four numbers now, 0 to 1; `over`: { dir, wide, pole, spin, rings } of the great body over it, where something else has set it already (fly/); `twin`: { skin, dir, wide, pole, spin, rim } of the other of two worlds that go round each other (fly/twins.js), the first of its bodies then, or { dir, wide, faced: true } where its picture is given (land/skies.js). Gives { suns, bodies, band, gas, air, bare (it is found without air, round another star, and has none of a theme's own by now) }: what each is stands beside it below. */
export const heavensOf = (place, bars, { over = null, twin = null } = {}) => {
  const world = placeAt(place), star = starNamed(starOf(place)), dice = sameDice(seedOf(place) + 31), look = star?.look || "yellow", near = star && NEAR_STARS.find((one) => one.key === star.key), pair = star?.pair || near?.pair || "";
  const au = star ? Math.cbrt((star.heavy || 1) * ((world?.year || 365) / 365.25) ** 2) : AU[place] || 1, wide = (kind) => Math.min(0.11, Math.max(0.0036, (0.00465 * NEARER * (kind === "red" ? Math.max(0.12, star.heavy) : WIDE[kind] || 1)) / au));
  // Suns: [{ look, tint, wide (half, in radians), off (from the first: how far round and up, in radians), power }]. Where the first stands is the hour's.
  const suns = [{ look, tint: TINT[look] || TINT.yellow, wide: wide(look), off: [0, 0], power: 1 }]; if (pair) { const side = dice() < 0.5 ? -1 : 1, much = pair === look ? 0.8 : 0.35; suns.push({ look: pair, tint: TINT[pair], wide: Math.max(0.0036, wide(pair === "red" ? "orange" : pair) * (pair === "red" ? 0.5 : 0.8)), off: [side * (9 + 24 * dice()) * DEG, (dice() * 12 - 4) * DEG], power: much }); }
  suns[0].wide = Math.min(0.11, suns[0].wide * (themeOf(place, bars)?.sky.near || 1));
  // Bodies: [{ skin, dir, wide (half, in radians), pole, spin, rings: null or [colour, from, to, how thick] }].
  const round = dice() * 6.283, own = (OVER[place] || []).map(([skin, half, up, rings = null], n) => ({ skin, wide: half * NEARER * DEG, dir: dirOf(up * DEG, round + n * (0.22 + 0.16 * n)), rings, seed: n + 3 }));
  if (world?.star && world.kind === "giant") { const { globe, bare } = typeOf(world), rings = bare ? null : ringsOver(place), half = (rings ? 5 : 6.5) + 5.5 * dice() ** 1.5; own.push({ skin: globe, wide: half * DEG, dir: dirOf((16 + half + 14 * dice()) * DEG, round), rings, seed: seedOf(place) % 97 }); }
  const theme = themeOf(place, bars); for (const [skin, half, up, rings, tint, picture = null, side = 0] of theme?.over || []) own.push({ skin, wide: half * DEG, dir: dirOf(up * DEG, round + side * DEG), rings, tint, picture, seed: 5 });
  const bodies = own.map((one) => { const a = dice() * 6.283, tilt = 0.14 + (one.rings ? 0.10 : 0.35) * dice(); const pole = norm([Math.sin(a) * tilt, 1, Math.cos(a) * tilt]), spin = dice(); return { ...one, pole, spin: one.picture ? fronts(one.dir, pole) : spin }; }); if (over && bodies[0]) Object.assign(bodies[0], over); if (twin) bodies.unshift({ rings: null, seed: 7, faint: 0.012, ...twin });
  // The galaxy: how it lies across the sky, which way its middle is, and how much of it there is: more from further in.
  const spot = star ? star.spot || spotOf(star.ra, star.dec, star.ly) : { x: SUN.x, y: SUN.y, z: 0 }, out = Math.hypot(spot.x, spot.y) / Math.hypot(SUN.x, SUN.y), a = dice() * 6.283, lie = (0.45 + 0.75 * dice()) * (dice() < 0.5 ? -1 : 1), pole = norm([Math.cos(a) * Math.sin(lie), Math.cos(lie), Math.sin(a) * Math.sin(lie)]), any = norm([Math.cos(round + 1.1), 0.35, Math.sin(round + 1.1)]), middle = norm(less(any, times(pole, dot(any, pole))));
  const band = { pole, middle, much: Math.min(2.6, 0.9 + 0.8 / Math.max(0.25, out)), heart: Math.min(1.6, 0.9 / Math.max(0.3, out)) };
  // A cloud of gas: every star has one behind it, and near one of the great ones it fills a good part of the sky.
  const great = GREAT_PLACES.filter(({ key }) => ["eagle", "carina", "perseus", "crab"].includes(key)).reduce((best, one) => Math.min(best, Math.hypot(one.x - spot.x, one.y - spot.y)), 1e9), close = 1 - step(400, 3200, great), hues = [[[1, 0.34, 0.26], [0.30, 0.62, 0.86]], [[0.95, 0.52, 0.22], [0.22, 0.62, 0.62]], [[0.40, 0.70, 0.95], [0.9, 0.42, 0.34]], [[0.95, 0.72, 0.42], [0.66, 0.28, 0.22]]][Math.floor(dice() * 4)];
  const gas = { dir: dirOf((18 + 34 * dice()) * DEG, round + 2.2 + 1.6 * dice()), wide: 0.34 + 0.24 * dice() + 0.45 * close, much: star ? 0.30 + 0.45 * dice() + 1.0 * close : 0.16, a: hues[0], b: hues[1], seed: dice() * 7 }; if (theme?.sky.gas) { [gas.a, gas.b] = theme.sky.gas; band.much *= 0.3; }
  // Air of its own colour, or null for the one every sky has (air.js): dusty while it is thin, and blue as ours once he has made it so.
  let air = null; if (OWN[place]) air = { low: OWN[place][0], high: OWN[place][1], ours: step(0.12, 0.62, bars.warmth), thick: true }; else if (world?.star && place !== NOVA && bars.air >= 0.1) { const set = world.kind === "lava" ? FIRE : AIRS[Math.floor(dice() * AIRS.length)]; air = world.kind === "ice" && ordinaryOf(place) ? { low: COLD[0], high: COLD[1], ours: 0.75 } : { low: set[0], high: set[1], ours: 0 }; }
  if (PALE[place]) for (const one of suns) one.tint = PALE[place];
  if (theme && (bars.air >= 0.1 || theme.sky.thin)) { const { sky } = theme; air = { ...sky, ours: 0 }; suns[0].tint = sky.sun; }
  if (theme?.sky.stars) { [gas.a, gas.b, band.tint] = theme.sky.stars; band.heart *= 0.3; } // (All of it is of one piece there: worldThemes.js.)
  return { suns, bodies, band, gas, air, bare: Boolean(world?.star) && world.bars[0] < 5 && !air?.haze && !theme?.sky.thin };
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], times = (a, k) => a.map((v) => v * k), less = (a, b) => a.map((v, n) => v - b[n]), norm = (a) => times(a, 1 / (Math.hypot(...a) || 1));
