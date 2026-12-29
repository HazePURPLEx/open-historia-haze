/*! Open Historia — what of the game he plays is to be seen round his ship © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whatever flies about out there and belongs to somebody is really in the save: ships come and go where he has people living, his fleets lie where they are that day, a station that was ordered stands half built.
// Only read, never written; and nothing of it is told to the AI. Pure.
import { diffGameDays } from "../../../../runtime/gameDates.js";
import { fleetsOf, whereIs } from "../../../../runtime/space/age/aloft.js";
import { coloniesOf } from "../../../../runtime/space/age/standing.js";
import { fightsHere } from "../../../../runtime/space/age/bands.js";
import { ageOf } from "../../../../runtime/space/age/record.js";
import { worldOf } from "../../../../runtime/space/age/whereHe.js";
import { normalizeSpace } from "../../../../runtime/space/atWork.js";

const adds = (into, key, one) => { if (key) (into[key] ||= []).push(one); };
/** On a day: { homes: { world: how many places people live at }, fleets: { world: [{ name, ships }] }, building: { world: [{ size, done }] } (`done`: 0 to 1), raid: whether pirates are at the star he is at }. A world is "earth" or a key of places.js. */
export const seenOf = (world, date) => {
  const { stations = [] } = ageOf(world), homes = {}, fleets = {}, building = {}, lives = (place) => { if (place) homes[place] = (homes[place] || 0) + 1; };
  for (const one of coloniesOf(world, date)) lives(one.place); for (const one of normalizeSpace(world?.hisSpace).bases) if (one.since <= date) lives(one.place === "orbit" ? "earth" : one.place);
  for (const one of stations) if (one.since <= date) lives(one.place); else adds(building, one.place, { size: one.size, done: one.begun ? Math.max(0.05, Math.min(0.95, diffGameDays(one.begun, date) / Math.max(1, diffGameDays(one.begun, one.since)))) : 0.5 });
  for (const one of fleetsOf(world)) { const now = whereIs(one, date); if (now.state !== "flying") adds(fleets, worldOf(world, now.from, date), { name: one.name, ships: one.ships }); }
  // (Whatever lives anywhere else is supplied from the Earth.)
  const others = Object.entries(homes).filter(([place]) => place !== "earth").reduce((sum, [, many]) => sum + many, 0); if (others) homes.earth = (homes.earth || 0) + others;
  return { homes, fleets, building, raid: fightsHere(world, date).some(({ kind }) => kind === "raid") };
};
