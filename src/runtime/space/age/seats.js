/*! Open Historia — which worlds are a people's capital and which are colonies © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the signs on the map of space (Game/Space/zoom/seatsOn.js): one row for each world somebody has made his own, whoever that is. A capital is the home of a
// people (homes.js), the Earth, and the world he has made his own capital (nova.js). A colony is any other world with a colony on it: his, one of his that rules
// itself now (theirs.js), or one of another people (`theirs`). Nothing is said of a people he hasn't met: neither its home nor its colonies are in the list.
// Kept nowhere, and nothing here is told to the AI. Pure.
import { isGone } from "./gone.js";
import { GREAT_HOMES, homeWorldOf, homeWorlds, metOn } from "./homes.js";
import { peopleOn, youngId } from "./peoples.js";
import { ageOf } from "./record.js";
import { coloniesOf } from "./standing.js";
import { starOf } from "./stars.js";
import { leftWith } from "./theirs.js";

export const HIS = "his", EARTH = "earth", LEFT = "left", OTHER = "other:";
const row = (place, owner, rank, name) => ({ place, star: starOf(place) || "sun", owner, rank, name });

/** Every world with a sign on a day, the capitals first, and each world once: [{ place, star, owner: "his", "earth" (everybody's), "left" or "other:<people>", rank: "capital" or
    "colony", name }]. `theirs`: the colonies of the other peoples, [{ place, owner: "other:<people>", name, since }]. */
export const seatsSeen = (world, date, theirs = []) => {
  const { capital } = ageOf(world);
  const capitals = [
    row("orbit", EARTH, "capital", "Earth"),
    ...(capital?.place && capital.on <= date ? [row(capital.place, HIS, "capital", "")] : []),
    ...homeWorlds().flatMap((place) => { const lived = homeWorldOf(world, place, date); return lived ? [row(place, `${OTHER}${GREAT_HOMES[place]?.people || youngId(peopleOn(place))}`, "capital", lived.name)] : []; }),
  ];
  // (The Errant Moon goes about, and has a look and a name of its own on the map: weapons.js.)
  const his = coloniesOf(world, date).filter((one) => !one.moon).map((one) => row(one.place, leftWith(world, one.id) ? LEFT : HIS, "colony", one.name));
  // (A world where he has one himself is his, also where one of the others on it rules itself.)
  his.sort((a, b) => Number(a.owner === LEFT) - Number(b.owner === LEFT));
  const others = theirs.filter(({ owner, since }) => (!since || since <= date) && owner?.startsWith(OTHER) && metOn(world, owner.slice(OTHER.length), date)).map((one) => row(one.place, one.owner, "colony", one.name));
  const had = new Set(); return [...capitals, ...his, ...others].filter(({ place }) => { if (had.has(place) || isGone(world, place, date)) return false; had.add(place); return true; });
};
