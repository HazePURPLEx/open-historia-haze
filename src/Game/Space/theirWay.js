/*! Open Historia — where one of his fleets is looked at, and the road of one he is about to send © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the cards beside the one map: `go` is given the first, `map.road` the second.
import { useEffect } from "react";
import { fleetAt, fleetsOf } from "../../runtime/space/age/fleets.js";
import { isFar, starOf } from "../../runtime/space/age/stars.js";
import { daySaid } from "./spaceView.js";

// Close to the world it is at; or from as far off as shows the road it is on. A part of `at` (SpaceMap.jsx).
export const whereFleet = (world, id, date) => {
  const now = fleetAt(world, id, date); if (!now) return {};
  const from = starOf(now.from) || "sun", to = now.state === "flying" ? starOf(now.to) || "sun" : from;
  if (now.state !== "flying") return { level: 1, star: from, place: now.from === "earth" ? "orbit" : now.from };
  return from === to ? { level: 2, star: from } : { level: [from, to].some(isFar) ? 4 : 3, star: from };
};
// The road a fleet is on, or is about to be, in a world where its order was tried: as shipsOn.js draws it, or null where it stays.
export const flightOf = (world, id, date) => { const leg = fleetsOf(world).find((one) => one.id === id)?.leg; return leg ? { from: leg.from, to: leg.to, engine: leg.engine, leaves: leg.left, arrives: leg.due, leavesSaid: leg.left <= date ? "Today" : daySaid(leg.left), arrivesSaid: daySaid(leg.due) } : null; };
// Shown on the map for as long as the card that asks for it is open.
export const useRoad = (map, plan) => {
  const as = plan ? JSON.stringify(plan) : "";
  useEffect(() => { map?.road?.(as ? JSON.parse(as) : null); }, [map, as]);
  useEffect(() => () => map?.road?.(null), [map]);
};
