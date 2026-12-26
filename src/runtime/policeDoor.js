/*! Open Historia — what a woman of his in the police does for him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The police door of the Architect's web (docs/integration/the-architect/plan.md, part 4), over a demand of his (standoff.js). Each level has
// what those below it have, all over where it reaches:
//
//   local      he's warned a day before a march is broken up or a thing seized, and nothing is lost there
//   regional   arrested there, he's out the same day
//   national   he isn't arrested in that country, and a warrant there is lost
//   world      the same everywhere
//
// Nobody knows of it: the word she sends is his own, and no news says why the police found nobody. With no woman of his at that door it is
// all as it was.
//
// A city whose cameras he has blanked (net/blanked.js) is as safe as with a woman of his there, and there they can't arrest him either. Nobody sends
// word of it: what is hers alone is `sparedByHer` and `safeWithHer`. Pure.
import { doorAt, LOCAL, NATIONAL, openerOf, REGIONAL } from "./theWeb.js";
import { blankPart, isBlank, isBlanking } from "./net/blanked.js";
import { atDoor, homeSpot, placeSaid, spotOf, townPart, townsOf } from "./webPlaces.js";

const fold = (value) => String(value ?? "").trim().toLowerCase();
const inPolice = (world) => atDoor(world, "police");
export const hasPolice = (world) => inPolice(world).length > 0;

// Marches are counted by the province: (its id) => how much of those there lose nobody, 0 to 1. A town is as much of them as of the people.
export const sparedByHer = (world, country) => {
  if (!hasPolice(world)) return () => 0;
  const women = inPolice(world);
  return (province) => (doorAt(world, "police", { country, province }).level >= REGIONAL ? 1 : Math.min(1, townsOf(women, province).reduce((sum, town) => sum + townPart(town), 0)));
};
export const marchesSpared = (world, country) => {
  const hers = sparedByHer(world, country);
  if (!isBlanking(world)) return hers;
  return (province) => Math.min(1, hers(province) + blankPart(world, country, province, townsOf(inPolice(world), province).map((one) => one.town)));
};
// Whether what he has at a place is safe there, by the place as its record says it.
export const safeWithHer = (world, country, said) => {
  if (!hasPolice(world)) return false;
  const spot = spotOf(world, said);
  return doorAt(world, "police", spot.country === country ? spot : { country }).level >= LOCAL;
};
export const safeAt = (world, country, said) => safeWithHer(world, country, said) || isBlank(world, country, said);
// Whether anything keeps the police from what is his: a woman of his among them, or a city gone blank.
export const isCovered = (world) => hasPolice(world) || isBlanking(world);
// Arrested there, he's out the same day. `said`: where he is, as his record has it.
export const outSameDay = (world, country, said) => {
  if (!hasPolice(world)) return false;
  const at = placeSaid(world, said), spot = [at, homeSpot(world)].find((one) => one?.province && one.country === country);
  return doorAt(world, "police", spot || { country }).level >= REGIONAL;
};
// Nobody comes for him in that country at all, and no warrant there holds.
export const leftAlone = (world, country) => hasPolice(world) && doorAt(world, "police", { country }).level >= NATIONAL;
// Whoever of them sends him word: the highest of those who reach the country, or one of these provinces. Her name, or "".
export const whoWarns = (world, country, provinces = []) => inPolice(world).filter((one) => one.level > NATIONAL || (one.level === NATIONAL ? fold(one.place.country) === fold(country) : provinces.includes(one.place.province))).sort((a, b) => b.level - a.level)[0]?.name || "";
// The same of what he has at a place.
export const whoKeeps = (world, country, said) => { const spot = spotOf(world, said); return openerOf(world, doorAt(world, "police", spot.country === country ? spot : { country }).women[0])?.name || ""; };
