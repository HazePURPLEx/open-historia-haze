/*! Open Historia — whether he sits in a prison, and until when © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only the reading of it, for whoever has to know (him.js: he can't leave); what puts him there and gets him out is prison.js. Kept in the people's row of the one record (others.js):
//
//   prison   { on: since when, till: the day his years are over, killed, arms: [his weapons, in their store], ways: { <how>: the last time he tried to get out that way } }
//            out of there without leave: { out: the day, left: how many days he had left, killed, ways }
//
// Pure.
import { diffGameDays } from "../../gameDates.js";
import { othersOf } from "./others.js";

const object = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
/** What a people's row says of him: { people, on, till, out, left, killed, arms, ways }, or null. */
export const prisonOf = (row) => (object(row?.prison) ? { people: row.id, on: row.prison.on || "", till: row.prison.till || "", out: row.prison.out || "", left: Math.max(0, Number(row.prison.left) || 0), killed: Math.max(0, Number(row.prison.killed) || 0), arms: Array.isArray(row.prison.arms) ? row.prison.arms : [], ways: object(row.prison.ways) ? row.prison.ways : {} } : null);
/** Where he sits on a day: as above, with `days`: how many he has left. Null where he sits nowhere, and from the day his years are over. */
export const heldOn = (world, date) => { for (const row of othersOf(world)) { const one = prisonOf(row); if (one && !one.out && one.till > date) return { ...one, days: diffGameDays(date, one.till) }; } return null; };
/** Whoever he got away from, and hasn't been caught by again. */
export const fledFrom = (world, people) => { const one = prisonOf(othersOf(world).find(({ id }) => id === people)); return one?.out ? one : null; };
/** Why he can't leave by himself, or "". (A power of his asks nobody: teleport.js.) */
export const cantLeave = (world, date) => (heldOn(world, date) ? "You are in prison. You get out when your years are over, or when you escape." : "");
