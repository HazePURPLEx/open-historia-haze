/*! Open Historia — time-skip landing dates © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a time skip lands: the one rule the jump itself and the timeline's
// labels share, so a label can never promise a date the jump misses.
//
// The game clock has no time of day. A skip moves the date by whole days,
// ROUNDED — 6 hours keeps the date, 12 hours is tomorrow — and a skip that
// rounds to nothing keeps it. addGameDays on its own truncates instead, which
// is right for date arithmetic and wrong here: the timeline's custom row read
// "today" for a 12-hour skip that moved the date to tomorrow (#718).
//
// Built on gameDates.js, so BC dates step the same way AD ones do; import-free
// otherwise, so node --test can load it.
import { addGameDays, addGameMonths, diffGameDays } from "./gameDates.js";

// Whole days a skip of `days` moves the game date: rounded, never negative.
export const jumpDayStep = (days) => Math.max(0, Math.round(Math.max(0, Number(days) || 0)));

// The date a skip of `days` from `originDate` lands on. A date the arithmetic
// cannot move (not a game date, or past the supported range) comes back
// unchanged — simulateTimelineJump reports that case as out of range.
export const jumpTargetDate = (originDate, days) => {
  const step = jumpDayStep(days);
  return step >= 1 ? (addGameDays(originDate, step) || originDate) : originDate;
};

// How many days "2 months" or "1 year" is from this day, by the calendar: 1 January goes to 1 February, and the 31st to the
// last day of a shorter month (yes, the owner, 2026-12-30; a month was 30 days and a year 365 whatever the date). What is
// left of a broken number ("1.5 months") is counted in days after the whole months, as is every other unit.
const DAYS_IN = Object.freeze({ hours: 1 / 24, days: 1, weeks: 7, months: 30, years: 365 });
export const jumpDaysFor = (originDate, amount, unit) => {
  const many = Number(amount), flat = many * (DAYS_IN[unit] ?? 1);
  if (!(many > 0) || (unit !== "months" && unit !== "years")) return flat;
  const months = unit === "years" ? many * 12 : many, whole = Math.floor(months + 1e-9);
  const days = diffGameDays(originDate, addGameMonths(originDate, whole));
  return days === null ? flat : days + Math.round(Math.max(0, months - whole) * 30);
};

// The same length in days as the AI is told it, a month 30 and a year 365: "1 month" stays "1 month" to it whether it has
// 28 days or 31, and 31 days typed in as days stay "31 days" (AI/jumpSegments.js formatDurationLabel).
export const jumpDaysTold = (amount, unit) => Number(amount) * (DAYS_IN[unit] ?? 1);
