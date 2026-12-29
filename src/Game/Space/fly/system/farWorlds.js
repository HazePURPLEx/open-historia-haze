/*! Open Historia — the worlds round another star, as large and as far apart as they are © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What BODIES of worlds.js is for the Sun: the star first, then its worlds by the year each has (runtime/space/age/stars.js), which with how heavy the star is says how far out it goes. Where on its way round
// one stands isn't known of any: it is the same in every game. A giant has the moon he lands on, and twin worlds go round each other. No picture, for the tests.
import { AU_KM } from "../../../../runtime/space/orbits.js";
import { seedOf } from "../../../../runtime/space/age/madeGround.js";
import { sameDice } from "../../../../runtime/space/age/galaxyShape.js";
import { starNamed, starOf, starWorld, worldsRound } from "../../../../runtime/space/age/stars.js";
import { starWide } from "./amongStars.js";

const YEAR = 365.25, EARTH_KM = 6371, /* As fly/places.js has them. */ GIANT_KM = 60000, MOON_KM = EARTH_KM * 0.35, /* How far out that moon is, in kilometres, and its days round. */ MOON_OFF = 600000, MOON_ROUND = 6;
const DOTS = { rock: [0.9, 0.76, 0.62], lava: [1, 0.55, 0.32], ice: [0.86, 0.94, 1], sea: [0.55, 0.75, 1], green: [0.6, 0.85, 0.75], giant: [1, 0.88, 0.7] };

/** Whether a place is a world of another star that he can steer a ship to from the others there: one with a way of its own round it. */
export const roundAStar = (place) => { const one = starOf(place) ? starWorld(place) : null; return Boolean(one) && !one.moonship && !one.twinOf && one.year > 0; };
/** How far out a world goes round its star, in kilometres. */
export const outFrom = (star, year) => Math.cbrt((star.heavy || 1) * (year / YEAR) ** 2) * AU_KM;
/** The star and all that goes round it, as worlds.js createWorlds takes them. */
export const bodiesRound = (key) => {
  const star = starNamed(key), rows = worldsRound(key).filter(({ year }) => year > 0), nearest = Math.min(...rows.map(({ year }) => outFrom(star, year)));
  const worlds = rows.filter(({ twinOf }) => !twinOf).flatMap((row) => {
    const dice = sameDice(seedOf(row.key) + 88), giant = row.kind === "giant", twin = rows.find(({ twinOf }) => twinOf === row.key), km = giant ? GIANT_KM : EARTH_KM * Math.cbrt(row.heavy || 0.3), dot = DOTS[row.kind] || DOTS.rock;
    const own = { key: row.key, name: row.name, place: row.key, ...(giant ? { giant: true } : {}), km, pole: [dice() * 360, 90 - 25 * dice()], day: giant ? 0.45 : 0.7 + dice(), path: { off: outFrom(star, row.year), year: row.year, turn: dice() }, dot };
    return [own, ...(giant ? [{ key: `${row.key}/moon`, name: `the moon of ${row.name}`, place: row.key, km: MOON_KM, of: row.key, off: MOON_OFF, round: MOON_ROUND, dot: DOTS.rock }] : []), ...(twin ? [{ key: twin.key, name: twin.name, km: km * 0.86, of: row.key, off: km * 2.5, round: 2, dot: DOTS[twin.kind] || DOTS.rock }] : [])];
  });
  // (Never so wide that its nearest world would be in its fire.)
  return [{ key, name: star.name, light: star.look, km: Math.min(starWide(star), nearest / 4), pole: [0, 90], day: 25.4, dot: [1, 0.95, 0.85] }, ...worlds];
};
