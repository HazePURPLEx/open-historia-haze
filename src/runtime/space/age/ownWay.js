/*! Open Historia — the player's own ship on the map of space, as a fleet is there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map draws and presses it as it does a fleet (Game/Space/zoom/shipsOn.js), with an id of its own. Pure.
import { flownShip, shipIsAt } from "./pilot.js";
import { OWN_HELM } from "./helm.js";

export const OWN_SHIP = "own-ship";
/** { id, name, colour, ships, own, at, leg }: `at` the world it is at ("earth" or a key of places.js), "" on its way; `leg` its road then, as a fleet has it. Null where there is none, or where nobody can say where it is. */
export const ownAsFleet = (world, date) => {
  if (!flownShip(world)) return null;
  const at = shipIsAt(world, date), road = at ? null : OWN_HELM.road(world, date); if (!at && !road) return null;
  const its = { id: OWN_SHIP, name: "Your ship", colour: "gold", ships: { scout: 1 }, own: true, at, leg: null }; if (!road) return its;
  const { from, to, left, due, engine, by, had } = road;
  return { ...its, leg: { from, to, left, due, engine, ...(by ? { by } : {}), ...(had !== undefined ? { had, on: left } : {}) } };
};
