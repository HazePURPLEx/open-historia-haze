/*! Open Historia — going somewhere on the Earth himself © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Go there" on the card of a place on the Earth's maps (Game/Getting/): he is there the same day, for as long as he says. It is one entry of his schedule (schedule.js, a
// place, every day), so his plans, dates and routines go on where he is, and his texts, the map and the story know where that is as they always have. Nothing else is kept.
// From up in space he sets off home first, by his own way back (space/age/him.js), and is there on the day he lands. Pure.
import { addGameDays, diffGameDays, isGameDate } from "./gameDates.js";
import { dayPlan, normalizeSchedule, withoutScheduleEntry, withScheduleEntry, withScheduleHome } from "./schedule.js";
import { himOn, withHimHome } from "./space/age/him.js";

export const GONE = "gone-there";
const goneNow = (world) => normalizeSchedule(world?.schedule).entries.find((one) => one.id === GONE) || null;
/** Where he is on the Earth that day: { where, went, until }, `went` when he went there himself; or null while he is up there. */
export const earthNow = (world, date) => { const plan = dayPlan(world, date); if (plan.there) return null; const row = goneNow(world), went = Boolean(row) && plan.where === row.what; return { where: plan.where, went, until: went ? row.until : "" }; };
/** The day he would be there: today, or the day he lands. { on } or { problem }. */
export const onEarthBy = (world, date) => { const up = himOn(world, date); if (!up) return { on: date }; if (up.state === "coming") return { on: up.back.due }; const home = withHimHome(world, { date }); return home.problem ? { problem: home.problem } : { on: himOn(home.world, date)?.back?.due || date }; };
/** He goes. `stay`: a number of days, "open" (till he says) or "lives" (his home from then on). { world, on } or { world, problem }. */
export const withHimGoing = (world, { where = "", stay = "open" } = {}, { date }) => {
  const to = String(where).trim(); if (!to || !isGameDate(date)) return { world, problem: "There is nowhere to go to." };
  const by = onEarthBy(world, date); if (by.problem) return { world, problem: by.problem };
  const up = himOn(world, date), down = up && up.state !== "coming" ? withHimHome(world, { date }).world : world, days = Math.trunc(Number(stay)) || 0;
  const schedule = stay === "lives" ? withScheduleHome(withoutScheduleEntry(down.schedule, GONE), to) : withScheduleEntry(down.schedule, { id: GONE, kind: "place", what: to, every: "daily", from: by.on, until: days > 0 ? addGameDays(by.on, days - 1) : "" });
  return { world: { ...down, schedule }, on: by.on };
};
/** He goes home, or where his plans have him. */
export const withHimBack = (world) => (goneNow(world) ? { world: { ...world, schedule: withoutScheduleEntry(world.schedule, GONE) } } : { world, problem: "You are where your plans have you." });
/** How many days he still stays, or 0 where he didn't say. */
export const daysLeft = (world, date) => { const now = earthNow(world, date); return now?.until ? Math.max(1, diffGameDays(date, now.until) + 1) : 0; };
