/*! Open Historia — what he can land at, round the world he flies over © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Over the Earth, his launch site, his space port and his stations; anywhere else his colonies and bases there, and the open ground where he has none.
//   { key (as pilot.js withLanding takes it; "" the Earth's ground), name, lng, lat, dock (a station, over the ground, whoever owns it) and its size (age/stations.js), `ships`: which ships go round that one (age/onDuty.js), land (which of the world's lands, for the map), `port`: his space port (age/port.js), what there is to be seen of it (port/plan.js seenOf), `launch`: a launch site of his own, "lands" where his rockets come back and land, else "burns", `watch`: which ship of a people he has met goes round over it, where it is their home and no station of theirs is there }
import { GREAT_HOMES, homeWorldOf } from "../../../runtime/space/age/homes.js";
import { freightersLanding } from "../../../runtime/space/age/aloft.js";
import { portOf } from "../../../runtime/space/age/port.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { homesOn } from "../../../runtime/space/age/settled.js";
import { partyRef } from "../../../runtime/space/age/parties.js";
import { shipsRound } from "../../../runtime/space/age/onDuty.js";
import { shipOf } from "../../../runtime/space/age/races.js";
import { stationsOn } from "../../../runtime/space/age/stations.js";
import { groundName } from "../../../runtime/space/places.js";
import { besidePort, seenOf } from "../port/plan.js";
import { siteOf, wayOf } from "../../../runtime/space/program.js";

// (Stations go round and round, so where each hangs is ours: some way east of the first place to land at there, one after the other. On a small world they stand further apart.)
const stationsAt = (world, place, date, from) => stationsOn(world, date, { place }).map((one, n) => ({ key: one.id, name: one.name, size: one.size, ...(one.look ? { look: one.look } : {}), lng: from.lng + (place === "earth" ? 14 + 16 * n : 24 + 40 * n), lat: Math.max(-55, Math.min(55, from.lat + (n % 2 ? -7 : 7))), dock: true, ships: shipsRound(world, one, date) }));
// (The ships of a people keep watch over their home: round their station, or where they have none, over the first ground of it.)
const watchOver = (world, place, date) => { const owner = homeWorldOf(world, place, date) && GREAT_HOMES[place] ? partyRef("other", GREAT_HOMES[place].people) : ""; return owner && !stationsOn(world, date, { place }).some((one) => one.owner === owner) ? shipOf(owner) : ""; };
// (The key of his port. He is on the Earth there, as at his launch site, and at no place of his up there.)
export const PORT = "port";
export const landingsOn = (world, place, date) => {
  if (place === "earth") {
    const own = siteOf(world), port = portOf(world), site = own?.own && port ? { ...own, ...besidePort(own, port) } : own, from = site || { lng: 0, lat: 0 }, up = stationsAt(world, place, date, from);
    return [...(site ? [{ key: "", name: site.name, lng: site.lng, lat: site.lat, ...(site.own ? { launch: wayOf(world, date) === "reuse" ? "lands" : "burns" } : {}) }] : []), ...(port ? [{ key: PORT, name: port.name, lng: port.lng, lat: port.lat, port: seenOf(freightersLanding(world)) }] : []), ...up];
  }
  const homes = homesOn(world, place, date).filter((one) => !one.left).map((one) => ({ key: one.id, name: one.name, lng: one.lng, lat: one.lat, land: one.land })), free = landsOn(place).find(({ id }) => !homes.some((one) => one.land === id));
  const grounds = [...homes, ...(free || !homes.length ? [{ key: place, name: free?.name || groundName(place), lng: free?.lng ?? 0, lat: free?.lat ?? 10, land: free?.id || "" }] : [])];
  const watch = watchOver(world, place, date); if (watch) grounds[0] = { ...grounds[0], watch };
  return [...grounds, ...stationsAt(world, place, date, grounds[0])];
};
