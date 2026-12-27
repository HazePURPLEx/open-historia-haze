/*! Open Historia — the days he is up in space, as his schedule keeps them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// `world.schedule.there` [{ date, until, where, with, lives }], written by space/age/him.js. Pure, and asks for nothing but the dates.
import { compareGameDates, isGameDate } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
export const thereOn = (schedule, date) => list(schedule?.there).findLast((one) => compareGameDates(one.date, date) <= 0 && (!one.until || compareGameDates(date, one.until) <= 0)) || null;
// Whether anything else is on his schedule: then its own lines say where he is.
const hasMore = ({ entries, away, plans, settings } = {}) => Boolean(list(entries).length || list(away).length || list(plans).length || settings?.home);
// The place, for the one line that says where he lives, in a game that keeps no schedule beside it; "" where the schedule says it, and on the Earth.
export const whereInstead = (world, date) => (world?.schedule && !hasMore(world.schedule) && isGameDate(date) ? thereOn(world.schedule, date)?.where || "" : "");
