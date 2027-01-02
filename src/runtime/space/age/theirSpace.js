/*! Open Historia — whose space a world lies in, and why nobody can found a colony there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// No colony is founded in the space of another people (HazePURPLEx, 2026-12-31), met or not: not on their homes (homes.js), and not on any world in a region of the galaxy they hold. Who holds which is
// powers.js's, the same rows the map colours its regions by (heldSeen), so what they lose is open from that day and what they gain is closed. A region he has already stays his, and so does every colony
// that stands. Whatever founds a colony asks `noColony` first; whatever brings his people to a region asks `noRegion`, or leaves out `closedTo`. Of a people he hasn't met no name is said. Kept nowhere. Pure.
import { placeName } from "../places.js";
import { CALLED, livedOn } from "./homes.js";
import { hasMet } from "./others.js";
import { regionsOfPower } from "./powerGoods.js";
import { powersOn } from "./powers.js";
import { ageOf } from "./record.js";
import { regionOfStar, starOf } from "./stars.js";

/** Every region another people holds on a day and he doesn't, met or not: { <n>: who }. */
export const closedTo = (world, date) => { const { regions } = ageOf(world), all = {}; for (const [id, now] of Object.entries(powersOn(world, date).who)) for (const n of regionsOfPower(now)) if (!regions[n]) all[n] = id; return all; };
/** Who holds a region that isn't his, as he knows it on a day: { id, name }, "" for one he hasn't met, or null. */
export const heldBy = (world, n, date) => { const id = closedTo(world, date)[n]; return id ? { id, name: hasMet(world, id, date) ? CALLED[id] : "" } : null; };
/** Why his people can't go on to a region, or "" where they can. */
export const noRegion = (world, n, date) => { const held = heldBy(world, n, date); return !held ? "" : held.name ? `This is ${held.name} space: your people can't settle it.` : "A people you haven't met holds this region: your people can't settle it."; };
/** Why no new colony can be founded on a world, or "" where one can. */
export const noColony = (world, place, date) => {
  const lived = livedOn(world, place, date); if (lived) return lived.name ? `${placeName(place)} is the home of the ${lived.name}: no colony can be founded there.` : `Somebody lives on ${placeName(place)} already: no colony can be founded there.`;
  const star = starOf(place), held = star ? heldBy(world, regionOfStar(star), date) : null; return !held ? "" : held.name ? `${placeName(place)} is in ${held.name} space: no colony can be founded there.` : `${placeName(place)} is in the space of a people you haven't met: no colony can be founded there.`;
};
