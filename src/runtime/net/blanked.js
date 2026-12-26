/*! Open Historia — the cities whose cameras he has blanked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "In a city you blank, police can't arrest you or break up your marches, the same cover a woman of yours in the police gives now" (the card
// HazePURPLEx said yes to, 2026-12-26 20:05). The cities are what the cameras he controls there are pointed at, by name (kept.js `at`), and policeDoor.js
// asks here beside what those women do. Pure.
import { citiesIn, provinceTable } from "../regions/provinces.js";
import { countryNow } from "../countryNow.js";
import { areaById } from "../turf/areas.js";
import { homeSpot, placeSaid, townPart } from "../webPlaces.js";
import { fold } from "./kept.js";
import { running } from "./works.js";

const nameOf = (id) => id.split("|")[1] || "";
// The cities of a country as the map has them, the biggest first: [{ name, province }].
export const citiesOf = (world, country) => provinceTable().filter((one) => countryNow(world, one.from) === country).flatMap((one) => citiesIn(one.id).map(({ name, people }) => ({ name, province: one.id, people: people || 0 }))).sort((a, b) => b.people - a.people);
// Which of them a place is in: its town, the city its borough is of, or the city that is all of its province. { name, province } or null.
export const cityOfPlace = (spot) => {
  if (!spot?.province) return null;
  const name = areaById(spot.area)?.city.name || spot.town || nameOf(spot.province);
  return citiesIn(spot.province).some((one) => fold(one.name) === fold(name)) ? { name, province: spot.province } : null;
};
export const isBlanking = (world) => Boolean(world?.net) && running(world).some((row) => row.system === "cameras" && row.use === "control" && row.at.length);
// (Asked for every province of every day of a skip, and for the days ahead played to find where one stops: the same record gives the same cities.)
const known = new WeakMap();
const blankedIn = (world, country) => {
  if (!world?.net) return [];
  const last = known.get(world.net), kept = last && last.names === world.polityOverrides ? last : { names: world.polityOverrides, by: new Map() };
  if (kept !== last) known.set(world.net, kept);
  if (!kept.by.has(country)) {
    const names = running(world).filter((row) => row.system === "cameras" && row.use === "control" && row.country === country).flatMap((row) => row.at.map(fold));
    kept.by.set(country, names.length ? citiesOf(world, country).filter((one, at, all) => names.includes(fold(one.name)) && all.findIndex((other) => other.name === one.name) === at) : []);
  }
  return kept.by.get(country);
};
// How much of a province's people live where they are blank, 0 to 1, but for the towns in `beside`.
export const blankPart = (world, country, province, beside = []) => Math.min(1, blankedIn(world, country).filter((one) => one.province === province && !beside.some((name) => fold(name) === fold(one.name)))
  .reduce((sum, one) => sum + (fold(one.name) === fold(nameOf(province)) ? 1 : townPart({ province, town: one.name })), 0));
// Whether a place, as his records say it, is in one of them. One with none, or that no map knows, is with him at home.
export const isBlank = (world, country, said) => {
  const blank = blankedIn(world, country);
  if (!blank.length) return false;
  const at = cityOfPlace([placeSaid(world, said), homeSpot(world)].find((one) => one?.province && one.country === country));
  return Boolean(at) && blank.some((one) => one.province === at.province && fold(one.name) === fold(at.name));
};
// The names of its cities in the order he is asked: those he has blanked, the one he is in, and then the biggest.
export const blankFirst = (world, country, at = []) => {
  const here = [placeSaid(world, world?.person?.at), homeSpot(world)].map(cityOfPlace).filter(Boolean)[0], all = citiesOf(world, country);
  return [...new Set([...all.filter((one) => at.some((name) => fold(name) === fold(one.name))), ...all.filter((one) => here && one.province === here.province && fold(one.name) === fold(here.name)), ...all].map((one) => one.name))];
};
