/*! Open Historia — what the Net's map is given to draw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `world.net` as the map reads it on a day. Pure.
//   servers    [{ id, at: [lng, lat], town, country, holds }]
//   home       [lng, lat] or null: where siphoned money goes, his oldest data centre, else where he lives
//   countries  a Map from the country's present name (countryNow.js) to { held: { banks: "" | "control" | "siphon" | "chaos" },
//              coming: [{ system, from, done, share }], notice, caught: null or { system, on, how } }: only those he is in, breaking into, or
//              whose Notice is above 0. `share`: how far along, 0 to 1. `how`: "" not answered yet, "hold" or "quiet"
import { livingHomeOf } from "../character.js";
import { countryNow } from "../countryNow.js";
import { diffGameDays } from "../gameDates.js";
import { citiesIn } from "../regions/provinces.js";
import { homeSpot } from "../webPlaces.js";
import { fold } from "./kept.js";
import { DATA_CENTRE } from "./numbers.js";
import { netOn } from "./program.js";

const at = (one) => (Number.isFinite(one?.lng) && Number.isFinite(one?.lat) ? [one.lng, one.lat] : null);
// Where he lives: where he put his home on the map, or lived till he does; else the town his days are spent in, or the biggest of its province.
const livesAt = (world) => {
  const home = livingHomeOf(world?.character), pinned = at(home) || at(home?.stay);
  if (pinned) return pinned;
  const { province = "", town = "" } = homeSpot(world), cities = province ? citiesIn(province) : [];
  return at(cities.find((one) => fold(one.name) === fold(town)) || cities[0]);
};
const shareOf = ({ from, done }, date) => Math.max(0, Math.min(1, (diffGameDays(from, date) || 0) / Math.max(1, diffGameDays(from, done))));

export const netView = (world, date = "") => {
  const { net } = netOn(world, date), now = date || net.on;
  return {
    servers: net.sites.map((one) => ({ id: one.id, at: at(one), town: one.town, country: countryNow(world, one.country) || one.country, holds: DATA_CENTRE.runs })),
    home: at(net.sites[0]) || livesAt(world),
    countries: new Map(net.countries.map((one) => [countryNow(world, one.name), one]).filter(([name]) => name).map(([name, one]) => [name, {
      held: { ...one.held }, coming: one.coming.map((each) => ({ ...each, share: shareOf(each, now) })), notice: one.notice, caught: one.caught && { system: one.caught.system, on: one.caught.on, how: one.caught.how },
    }])),
  };
};
