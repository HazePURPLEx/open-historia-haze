/*! Open Historia — whose ships travel about the world he comes to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read from the save each time and never kept there. Today the peoples have their homes only; a list of their colonies goes in here as more rows (peoples.js travelAt), and nothing else has to change.
import { GREAT_HOMES, homeWorldOf } from "../../../../runtime/space/age/homes.js";
import { PORTAL, WORLDS } from "../../made/system/stands.js";
import { travelAt } from "./peoples.js";
/** What travels about `place` on a day, or null: only where one of the great peoples lives that he has met. */
export const travelHere = (world, place, date) => (Object.hasOwn(GREAT_HOMES, place) && homeWorldOf(world, place, date) ? travelAt([{ place, owner: `other:${GREAT_HOMES[place].people}`, calling: "capital", door: place === WORLDS.portal ? PORTAL : null }], place) : null);
/** On another day another part of their round begins as he comes. */
export const partOf = (date) => Math.max(0, Math.floor((Date.parse(date) || 0) / 864e5)) % 8;
