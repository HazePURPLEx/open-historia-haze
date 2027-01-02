/*! Open Historia — what somebody has seen of the galaxy © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The galaxy starts dark, with only the nearest stars known, and has to be discovered (HazePURPLEx, 2027-01-01). The one place that says how much of a star or a region is known to whoever's
// book is open (`world.hisSpace`): the map, the cards, the search and every list ask here, and draw or name nothing that is "dark".
//
//   "dark"    nothing: no name, no point that can be pressed, no worlds, no owner
//   "known"   its name, its look and its lanes: one of the forty near stars, one a lane away from where he has been, one on a chart he has, one of a region that is his,
//             or the home star of a people he has met; and the regions such a people holds, by name
//   "been"    its worlds, and what they are good for: a ship of his has been, or his people live there
//
// What has no lane, the black holes and the real odd suns from Luhman 16 to Vela, is known together with its region.
//
// A star is kept as seen where it was before (`age.stars`, `seen`, and `age.charts`): nothing new is in the save. Nothing is told to the AI. Pure.
import { realOddIn, starsIn } from "../age/farStars.js";
import { holeNamed } from "../age/holes.js";
import { homeOf } from "../age/homes.js";
import { heldSeen } from "../age/powers.js";
import { NOVA_STAR } from "../age/novaWorld.js";
import { ageOf } from "../age/record.js";
import { coloniesOf } from "../age/standing.js";
import { regionOfStar, STARS, starNamed, starOf } from "../age/stars.js";
import { FIRST_MAP, lanesFrom } from "./lanes.js";

const NEAR = new Set(["sun", ...STARS.map(({ key }) => key)]), ODD = new Map(realOddIn().map(({ key, region }) => [key, region]));
// Worked out once for each record and day, as a map asks it for thousands of stars.
const kept = new WeakMap();
const seenBy = (world, date) => {
  const age = ageOf(world), had = kept.get(age); if (had?.date === date) return had;
  const been = new Set(["sun"]), known = new Set(NEAR);
  for (const [star, { seen }] of Object.entries(age.stars)) if (seen && (!date || seen <= date)) been.add(star);
  for (const { place } of coloniesOf(world, date)) if (starOf(place)) been.add(starOf(place));
  for (const star of been) { known.add(star); for (const { to } of lanesFrom(star)) if (to !== NOVA_STAR.key) known.add(to); }
  for (const star of Object.keys(age.charts)) known.add(star);
  const at = new Set([...been].map(regionOfStar)); for (const [n, { begun }] of Object.entries(age.regions)) if (begun && (!date || begun <= date)) { at.add(Number(n)); for (const { key } of starsIn(Number(n))) known.add(key); }
  // (Whom he has met told him where they live, and how far their space goes.)
  const met = heldSeen(world, date); for (const { id } of met) { const star = starOf(homeOf(id)); if (star) known.add(star); }
  const now = { date, been, known, in: new Set([...[...known].map(regionOfStar), ...met.flatMap(({ regions }) => regions)]), at }; kept.set(age, now); return now;
};
export const SIGHTS = Object.freeze(["dark", "known", "been"]);
export const sightOf = (world, star, date = "") => { const key = star || "sun", { been, known, in: near } = seenBy(world, date); return been.has(key) ? "been" : known.has(key) || near.has(ODD.get(key) ?? holeNamed(key)?.region) ? "known" : "dark"; };
export const sightOfRegion = (world, n, date = "") => { const now = seenBy(world, date); return now.at.has(Number(n)) ? "been" : now.in.has(Number(n)) ? "known" : "dark"; };
/** The keys of every star on his lanes that isn't dark. */
export const allKnown = (world, date = "") => seenBy(world, date).known;
/** The stars of a region that may be drawn and named. */
export const starsKnown = (world, n, date = "") => { const { known } = seenBy(world, date); return [...(regionOfStar("sun") === Number(n) ? FIRST_MAP.filter((key) => key !== "sun" && known.has(key)).map(starNamed) : []), ...starsIn(Number(n)).filter(({ key }) => known.has(key))]; };
