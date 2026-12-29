/*! Open Historia — the player's own ship, left where it was © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It goes wherever the player goes, but for one way: a power that takes them somewhere at once (teleport.js) leaves it behind.
//
//   age.pilot.stays   { place, due }     the world it is at ("earth" or a key of places.js), from a day on (it flew on to where it was bound). Nothing while it is with the player
//
// It is theirs again as they come to that world, by whatever way, and `stays` goes as they leave it (withShipAlong). Pure.
import { isGone } from "./gone.js";
import { ageOf, withAge } from "./record.js";
import { heIsOn } from "./whereHe.js";

/** Where it was left: { place, due }, or null while it is with the player. (Nobody loses it with a world that is no more.) */
export const shipStays = (world) => { const { stays } = ageOf(world).pilot || {}; return stays?.place && !isGone(world, stays.place) ? stays : null; };
/** Whether the player has it at hand on a day. */
export const shipWithHim = (world, date) => { const stays = shipStays(world); return !stays || (stays.due <= date && heIsOn(world, date) === stays.place); };
/** They leave the world they are on: the ship that stood there comes along. */
export const withShipAlong = (world, date) => (ageOf(world).pilot?.stays && shipWithHim(world, date) ? withAge(world, ({ pilot: { stays: _stays, ...pilot } }) => ({ pilot })) : world);
/** It is left at a world, there from `due` on. */
export const withShipLeft = (world, place, due) => withAge(world, ({ pilot }) => (pilot?.ships?.length ? { pilot: { ...pilot, stays: { place, due } } } : {}));
