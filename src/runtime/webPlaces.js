/*! Open Historia — where a thing of his is, for the doors of the Architect's web © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A door works in a place (theWeb.js `doorAt`), and most of what the game counts is counted by the province or the country. Here a place is
// read off a record, and how much of a province or a country it is, by its people. Pure.
import { placeNamed, placeWithin, provinceTable, tableProvince } from "./regions/provinces.js";
import { doorAt, LOCAL, openDoors, placeFrom, REGIONAL } from "./theWeb.js";
import { areaById } from "./turf/areas.js";
import { countryNow, homeNow } from "./countryNow.js";

const UNCOUNTED = 0.01; // of its province, a town nobody has counted (as regions/provinces.js takes it)
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase();

export const atDoor = (world, door) => (world?.web ? openDoors(world).filter((one) => one.door === door) : []);
// A place as somebody of a country says it, its country by the name that has now; null where no map knows it.
export const placeSaid = (world, said, home = homeNow(world)) => { const at = clean(said) ? placeFrom(clean(said), home) : null; return at && { ...at, country: countryNow(world, at.country) || at.country }; };
// Where he lives, as the game has it: his town, or no more than his country.
export const homeSpot = (world) => placeSaid(world, world?.schedule?.settings?.home) || { country: homeNow(world) };
// A place as his records say it. One with none, or that no map knows, is with him at home.
export const spotOf = (world, said) => placeSaid(world, said) || homeSpot(world);
// How much of a province's people a town or a borough of it has.
export const townPart = ({ province, area, town }) => {
  const [country] = province.split("|");
  const all = tableProvince(province)?.people || 0;
  if (!all) return 0;
  if (area) return 1 / Math.max(1, areaById(area)?.city.areas.length || 1);
  const at = placeWithin(town, country) || placeNamed(town, country);
  return Math.min(1, at?.id === province && at.people ? at.people / all : UNCOUNTED);
};
// The towns of a province where one of them has a door of her own and no more, each once: [{ country, province, area, town }].
export const townsOf = (women, province) => [...new Map(women.filter((one) => one.level === LOCAL && one.place.province === province).map((one) => [one.place.area || fold(one.place.town), one.place])).values()];
const provincePart = (id) => { const own = tableProvince(id), all = own ? provinceTable().filter((one) => one.from === own.from).reduce((sum, one) => sum + one.people, 0) : 0; return all ? own.people / all : 0; };

// What a door adds to something counted over a whole country, 0 for nothing: `adds({ level, strength })` for a place, each place by its part of
// the people, so that a town's woman moves a country by her town. `spot`: a thing done in one province or town alone, and then all of it there.
export const addedBy = (world, door, country, adds, spot = null) => {
  const women = atDoor(world, door), worth = (place) => { const at = doorAt(world, door, place); return at.level ? adds(at) : 0; };
  if (!women.length) return 0;
  const inProvince = (province) => { const all = worth({ country, province }); return all + townsOf(women, province).reduce((sum, town) => sum + townPart(town) * (worth({ ...town, country }) - all), 0); };
  if (spot?.town || spot?.area) return worth({ ...spot, country });
  if (spot?.province) return inProvince(spot.province);
  const all = worth({ country }), provinces = new Set(women.filter((one) => one.level <= REGIONAL && fold(one.place.country) === fold(country)).map((one) => one.place.province).filter(Boolean));
  return [...provinces].reduce((sum, province) => sum + provincePart(province) * (inProvince(province) - all), all);
};
