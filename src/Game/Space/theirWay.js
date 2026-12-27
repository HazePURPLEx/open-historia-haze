/*! Open Historia — where one of his fleets is looked at, and the road of one he is about to send © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For the cards beside the one map: `go` is given the first, `map.road` the second.
import { useEffect } from "react";
import { fleetAt, fleetsOf } from "../../runtime/space/age/fleets.js";
import { isFar, starOf } from "../../runtime/space/age/stars.js";
import { daySaid } from "./spaceView.js";

// As far off as shows all of a road between two worlds. A part of `at` (SpaceMap.jsx).
export const roadFrom = (from, to) => { const a = starOf(from) || "sun", b = starOf(to) || "sun"; return a === b ? { level: 2, star: a } : { level: [a, b].some(isFar) ? 4 : 3, star: a }; };
// Close to the world it is at; or from as far off as shows the road it is on.
export const whereFleet = (world, id, date) => {
  const now = fleetAt(world, id, date); if (!now) return {};
  return now.state === "flying" ? roadFrom(now.from, now.to) : { level: 1, star: starOf(now.from) || "sun", place: now.from === "earth" ? "orbit" : now.from };
};
// The road a fleet is on, or is about to be, in a world where its order was tried: as shipsOn.js draws it, or null where it stays.
export const flightOf = (world, id, date) => { const leg = fleetsOf(world).find((one) => one.id === id)?.leg; return leg ? { from: leg.from, to: leg.to, engine: leg.engine, leaves: leg.left, arrives: leg.due, leavesSaid: leg.left <= date ? "Today" : daySaid(leg.left), arrivesSaid: daySaid(leg.due) } : null; };
// Which road the map has gone out to show, if any, for the button that asked (SeeWay.jsx): "level:star", or "".
export const createSeen = () => { let its = ""; const told = new Set(); return { now: () => its, on: (one) => { told.add(one); return () => told.delete(one); }, set: (next) => { if (next !== its) { its = next; for (const one of told) one(); } } }; };
// Shown on the map for as long as the card that asks for it is open.
export const useRoad = (map, plan) => {
  const as = plan ? JSON.stringify(plan) : "";
  useEffect(() => { map?.road?.(as ? JSON.parse(as) : null); }, [map, as]);
  useEffect(() => () => map?.road?.(null), [map]);
};
