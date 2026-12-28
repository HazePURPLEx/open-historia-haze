/*! Open Historia — what he can land at, round the world he flies over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the Earth, his launch site and his stations; anywhere else his colonies and bases there, and the open ground where he has none.
//   { key (as pilot.js withLanding takes it; "" the Earth's ground), name, lng, lat, dock (a station, over the ground), land (which of the world's lands, for the map) }
import { landsOn } from "../../../runtime/space/age/lands.js";
import { homesOn } from "../../../runtime/space/age/settled.js";
import { baseOn, normalizeSpace } from "../../../runtime/space/atWork.js";
import { groundName } from "../../../runtime/space/places.js";
import { siteOf } from "../../../runtime/space/program.js";

export const landingsOn = (world, place, date) => {
  if (place === "earth") {
    const site = siteOf(world), from = site || { lng: 0, lat: 0 }, up = normalizeSpace(world?.hisSpace).bases.filter((one) => one.place === "orbit" && baseOn(one, date));
    // (Stations go round and round, so where each hangs is ours: some way east of the launch site, one after the other.)
    return [...(site ? [{ key: "", name: site.name, lng: site.lng, lat: site.lat }] : []), ...up.map((one, n) => ({ key: one.id, name: one.name, lng: from.lng + 14 + 16 * n, lat: from.lat + (n % 2 ? -7 : 7), dock: true }))];
  }
  const homes = homesOn(world, place, date).filter((one) => !one.left).map((one) => ({ key: one.id, name: one.name, lng: one.lng, lat: one.lat, land: one.land })), free = landsOn(place).find(({ id }) => !homes.some((one) => one.land === id));
  return [...homes, ...(free || !homes.length ? [{ key: place, name: free?.name || groundName(place), lng: free?.lng ?? 0, lat: free?.lat ?? 10, land: free?.id || "" }] : [])];
};
