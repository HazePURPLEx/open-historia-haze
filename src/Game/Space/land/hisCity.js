/*! Open Historia — a city of his as it is landed in, out of the save © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Stands in for walk/hisCity.js until that is here, with the same call and the same answer. The plots are those the map of space draws (SpaceMap.jsx useShows).
import { colonyOn } from "../../../runtime/space/age/colony.js";
import { landGround } from "../../../runtime/space/age/lands.js";
import { standsOn } from "../../../runtime/space/age/plots.js";
import { homesOn } from "../../../runtime/space/age/settled.js";
import { coloniesOf } from "../../../runtime/space/age/standing.js";
import { groundOf } from "../colonySaid.js";
import { campedOn } from "../groundSigns.js";
import { cityOf } from "../walk/plan.js";

/** `key`: the colony or base; `bars`: the four numbers of its world, 0 to 1. Gives { mark, city, seed, near }, `city` null where none of his stands. */
export const hisCity = (world, place, key, date, bars) => {
  const home = homesOn(world, place, date).find((one) => one.id === key && !one.left); if (!home) return { mark: null, city: null };
  const colony = home.colony ? coloniesOf(world, date).find((one) => one.id === key) : null, plots = (colony?.plots || []).map((one) => ({ at: one.at, what: standsOn(one, date) || "site" }));
  return { mark: { key, name: home.name, lng: home.lng, lat: home.lat }, city: cityOf({ plots: campedOn({ plots }, home, home.land, date).plots, bars, towers: Boolean(colony) && colonyOn(world, colony, date).stage.rings >= 3 }), ...(colony ? groundOf(colony) : landGround(place, home.land)) };
};
