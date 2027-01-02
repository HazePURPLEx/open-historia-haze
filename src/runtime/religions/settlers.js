/*! Open Historia — what the people of his colonies believe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Settlers bring the religions of the country they come from: the one his rockets leave from (space/program.js siteOf), else his own. Where enough of them
// follow a religion he founded, they think better of him (space/age/factions.js). Pure.
import { homeNow } from "../countryNow.js";
import { provinceTable, citiesIn, provincesOf, mapKnown } from "../regions/provinces.js";
import { ruleNumber } from "../rules/numbers.js";
import { PADS } from "../space/places.js";
import { siteOf } from "../space/program.js";
import { kmApart } from "../warLand.js";
import { religionsOf } from "./kept.js";
import { hisShareIn, sharesIn } from "./religions.js";

const near = new Map();
// The place on the map a site is nearest to.
const at = ({ lng, lat }) => ({ x: lng, y: lat });
// (One of the launch sites there are stands in the country it says: the town nearest to Shetland's is in Norway.)
const placeBy = ({ lng, lat }) => {
  const key = `${lng},${lat}`, country = PADS.find((one) => one.lng === lng && one.lat === lat)?.country || "", inIt = country ? provinceTable().filter(({ from }) => from === country) : [];
  if (!near.has(key)) near.set(key, (inIt.length ? inIt : provinceTable()).flatMap(({ id }) => citiesIn(id).map((city) => ({ id, km: kmApart(at({ lng, lat }), at(city)) }))).reduce((best, one) => (one.km < best.km ? one : best), { id: "", km: Infinity }).id);
  return near.get(key);
};
export const settlersFrom = (world) => {
  const site = siteOf(world), id = site && mapKnown(world) ? placeBy(site) : "";
  return (id && provincesOf(world).find((one) => one.id === id)?.country) || homeNow(world);
};
export const settlersShares = (world, date) => sharesIn(world, settlersFrom(world), date)?.shares || null;
// How much better a colony's people think of him for it.
export const settlersMood = (world, date) => (religionsOf(world).founded.length && mapKnown(world) && hisShareIn(world, settlersFrom(world), date) >= ruleNumber(world, "r-colony") ? ruleNumber(world, "r-mood") : 0);
