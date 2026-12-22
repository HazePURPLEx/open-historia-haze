/*! Open Historia — where an event of the player's happens when it names no place © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { playerIsPerson } from "./groups.js";
import { homeOf } from "./person.js";
import { livingHomeOf } from "./character.js";

// An event that carries out one of his orders, or tells what he did, happens somewhere: one that names no place is
// where he is, his home city when he plays one person, else his own country (half his own events had no place, so
// the map could never show them: the owner's Fate game, 2026-12-20). By its order ids, never by its words.
export const ownPlaceFor = (world, player) => {
  if (!player) return "";
  if (!playerIsPerson(world, player)) return `country: ${player}`;
  const home = String(homeOf(world) ?? "").trim();
  if (!home) return "";
  // A home of his out at sea (placeProperty.js): by the town it is off, as the map knows no island of his.
  const lived = livingHomeOf(world?.character);
  if (lived?.near && lived.name === home) return `city: ${lived.near}`;
  return world?.politicalActors?.byPolity?.[home] || world?.countryStats?.[home] ? `country: ${home}` : `city: ${home}`;
};
