/*! Open Historia — whose ships travel about the world he comes to © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read from the save each time and never kept there. Today the peoples have their homes only; a list of their colonies goes in here as more rows (peoples.js travelAt), and nothing else has to change.
import { GREAT_HOMES, homeWorldOf } from "../../../../runtime/space/age/homes.js";
import { lissOpen } from "../../../../runtime/space/madeSwitch.js";
import { WORLDS } from "../../made/system/stands.js";
import { travelAt } from "./peoples.js";
/** What travels about `place` on a day, or null: only in a game in which the Liss can be visited (`on`), and only where one of the great peoples lives that he has met. (At the home of the Liss it is the ships of their ring instead, through their portal and all: made/planet/ring/sailing.js.) */
export const travelHere = (world, place, date, on = lissOpen()) => (on && Object.hasOwn(GREAT_HOMES, place) && place !== WORLDS.portal && homeWorldOf(world, place, date) ? travelAt([{ place, owner: `other:${GREAT_HOMES[place].people}`, calling: "capital" }], place) : null);
/** On another day another part of their round begins as he comes. */
export const partOf = (date) => Math.max(0, Math.floor((Date.parse(date) || 0) / 864e5)) % 8;
