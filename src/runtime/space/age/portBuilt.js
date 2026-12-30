/*! Open Historia — building his port, and moving it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He presses a place on the Earth's map (Game/Map/placingPort.js), on land, and it is there that day. There is one: another press moves it, for the same
// price. What it does is port.js's to say. Pure.
import { withThe } from "../../withThe.js";
import { pay } from "../program.js";
import { EARTH_DIALS } from "./dials.js";
import { landOfPort, portOf } from "./port.js";
import { withAgeOn } from "./record.js";

export const priceOfPort = () => EARTH_DIALS.port;
const four = (value) => Math.round(Number(value) * 1e4) / 1e4;
// `spot`: { lng, lat, name (its town), country, province }.
export const withPort = (world, player, spot, { date }) => {
  if (!Number.isFinite(spot?.lng) || !Number.isFinite(spot?.lat) || !spot.country) return { world, problem: "Choose a place on land." };
  const port = { name: spot.name || spot.country, lng: four(spot.lng), lat: four(spot.lat), ...(spot.province ? { province: spot.province } : {}), country: spot.country, since: date };
  const done = pay(world, player, priceOfPort(), `A port for goods from space, ${port.name}`, date);
  return done.problem ? { world, problem: done.problem } : { world: withAgeOn(done.world, date, () => ({ port })) };
};
const at = (age) => portOf({ hisSpace: { age } });
export const portSaid = (world) => { const port = portOf(world), land = landOfPort(world); return port ? `${port.name}${land && land !== port.name ? `, ${land}` : ""}` : ""; };
export const portPart = {
  key: "port",
  moved: (was, now) => {
    const before = at(was), after = at(now); if (JSON.stringify(before) === JSON.stringify(after)) return [];
    return [!after ? `Your port in ${withThe(before.country)} is gone` : before ? `Your port moved from ${before.name} to ${after.name}, in ${withThe(after.country)}` : `You built a port at ${after.name}, in ${withThe(after.country)}`];
  },
};
