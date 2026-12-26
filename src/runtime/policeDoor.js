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
// all as it was. Pure.
import { placeNamed, placeWithin, tableProvince } from "./regions/provinces.js";
import { doorAt, LOCAL, NATIONAL, openDoors, placeFrom, REGIONAL, womanOf } from "./theWeb.js";
import { areaById } from "./turf/areas.js";
import { homeNow } from "./votes.js";

const UNCOUNTED = 0.01; // of its province, a town nobody has counted (as regions/provinces.js takes it)
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();
const inPolice = (world) => openDoors(world).filter((one) => one.door === "police");
export const hasPolice = (world) => Boolean(world?.web) && inPolice(world).length > 0;

// Where he lives, as the game has it: his town, or no more than his country.
export const homeSpot = (world) => placeFrom(clean(world?.schedule?.settings?.home), homeNow(world)) || { country: homeNow(world) };
// A place as his records say it. One with none, or that no map knows, is with him at home.
export const spotOf = (world, said) => (clean(said) && placeFrom(clean(said), homeNow(world))) || homeSpot(world);
// How much of a province's people a town or a borough of it has.
const townPart = ({ country, province, area, town }) => {
  const all = tableProvince(province)?.people || 0;
  if (!all) return 0;
  if (area) return 1 / Math.max(1, areaById(area)?.city.areas.length || 1);
  const at = placeWithin(town, country) || placeNamed(town, country);
  return Math.min(1, at?.id === province && at.people ? at.people / all : UNCOUNTED);
};
// Marches are counted by the province: (its id) => how much of those there lose nobody, 0 to 1. A town is as much of them as of the people.
export const marchesSpared = (world, country) => {
  if (!hasPolice(world)) return () => 0;
  const towns = inPolice(world).filter((one) => one.level === LOCAL).map((one) => one.place);
  return (province) => {
    if (doorAt(world, "police", { country, province }).level >= REGIONAL) return 1;
    const there = new Map(towns.filter((one) => one.province === province).map((one) => [one.area || fold(one.town), townPart(one)]));
    return Math.min(1, [...there.values()].reduce((sum, part) => sum + part, 0));
  };
};
// Whether what he has at a place is safe there, by the place as its record says it.
export const safeAt = (world, country, said) => {
  if (!hasPolice(world)) return false;
  const spot = spotOf(world, said);
  return doorAt(world, "police", spot.country === country ? spot : { country }).level >= LOCAL;
};
// Arrested there, he's out the same day. `said`: where he is, as his record has it.
export const outSameDay = (world, country, said) => {
  if (!hasPolice(world)) return false;
  const at = clean(said) && placeFrom(clean(said), homeNow(world)), spot = [at, homeSpot(world)].find((one) => one?.province && one.country === country);
  return doorAt(world, "police", spot || { country }).level >= REGIONAL;
};
// Nobody comes for him in that country at all, and no warrant there holds.
export const leftAlone = (world, country) => hasPolice(world) && doorAt(world, "police", { country }).level >= NATIONAL;
// Whoever of them sends him word: the highest of those who reach the country, or one of these provinces. Her name, or "".
export const whoWarns = (world, country, provinces = []) => inPolice(world).filter((one) => one.level > NATIONAL || (one.level === NATIONAL ? fold(one.place.country) === fold(country) : provinces.includes(one.place.province))).sort((a, b) => b.level - a.level)[0]?.name || "";
// The same of what he has at a place.
export const whoKeeps = (world, country, said) => { const spot = spotOf(world, said); return womanOf(world, doorAt(world, "police", spot.country === country ? spot : { country }).women[0])?.name || ""; };
