/*! Open Historia — the cities whose cameras he has blanked © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "In a city you blank, police can't arrest you or break up your marches, the same cover a woman of yours in the police gives now" (the card
// HazePURPLEx said yes to, 2026-12-26 20:05). The cities are what the cameras he controls there are pointed at, by name (kept.js `at`), and policeDoor.js
// asks here beside what those women do. Pure.
import { citiesIn } from "../regions/provinces.js";
import { areaById } from "../turf/areas.js";
import { homeSpot, placeSaid, townPart } from "../webPlaces.js";
import { fold } from "./kept.js";
import { citiesOf } from "./power.js";
import { running } from "./running.js";

const nameOf = (id) => id.split("|")[1] || "";
const rowsOf = (world) => (world?.net ? running(world).filter((row) => row.system === "cameras" && row.use === "control" && row.at.length) : []);
const blankedIn = (world, country) => rowsOf(world).filter((row) => row.country === country).flatMap((row) => row.at.map(fold));
export const isBlanking = (world) => rowsOf(world).length > 0;
// The city a place is in: its town, the city its borough is of, or the one its province is called after. "" for none.
const cityOfPlace = (spot) => {
  const name = spot?.province ? areaById(spot.area)?.city.name || spot.town || nameOf(spot.province) : "";
  return name && citiesIn(spot.province).some((one) => fold(one.name) === fold(name)) ? name : "";
};
// How much of a province's people live where they are blank, 0 to 1, but for the towns in `beside`.
export const blankPart = (world, country, province, beside = []) => {
  const blank = blankedIn(world, country), others = beside.map(fold);
  return blank.length ? Math.min(1, citiesIn(province).filter(({ name }) => blank.includes(fold(name)) && !others.includes(fold(name))).reduce((sum, { name }) => sum + (fold(name) === fold(nameOf(province)) ? 1 : townPart({ province, town: name })), 0)) : 0;
};
// Whether a place, as his records say it, is in one of them. One with none, or that no map knows, is with him at home.
export const isBlank = (world, country, said) => {
  const blank = blankedIn(world, country);
  return blank.length > 0 && blank.includes(fold(cityOfPlace([placeSaid(world, said), homeSpot(world)].find((one) => one?.province && one.country === country))));
};
// The names of its cities in the order he is asked: the one he is in, and then the biggest.
export const citiesToBlank = (world, country) => {
  const here = fold(cityOfPlace([placeSaid(world, world?.person?.at), homeSpot(world)].find((one) => one?.province && one.country === country))), all = citiesOf(world, country).map((one) => one.name);
  return [...all.filter((name) => fold(name) === here), ...all.filter((name) => fold(name) !== here)];
};
