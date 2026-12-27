/*! Open Historia — days as they are written © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The day a record's field gives, from the game's date: "2016-01-14", "January 14, 2016", "14 Jan" (the next one), and the day itself said: "today",
// "tomorrow", "Friday" or "next Friday" (the next one), "in two weeks". "" where there is none. Read by every record with a day in it. (A dinner
// written for "tomorrow" was dropped without a word, somebody away from "tomorrow" was away today, and a release for "3 March" came out at once.) Pure.
import { addGameDays, addGameMonths, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { monthOf, parseLooseDate } from "./household.js";

const tidy = (value) => String(value ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim().slice(0, 80);
const SAID_DAYS = Object.freeze({ today: 0, tonight: 0, "this morning": 0, "this afternoon": 0, "this evening": 0, tomorrow: 1, "tomorrow morning": 1, "tomorrow afternoon": 1, "tomorrow evening": 1, "tomorrow night": 1, "the day after tomorrow": 2, "day after tomorrow": 2 });
const COUNT_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, few: 3, couple: 2 };
const LENGTH = /(?:^|\s)(\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|few|couple)(?: of)? (day|week|month|year)s?(?:\s|$)/;
// So long from `ref`, wherever the words give a length: "in six weeks", "10 days", "a couple of months".
export const dayAfter = (value, ref) => {
  const said = isGameDate(ref) ? tidy(value).match(LENGTH) : null;
  if (!said) return "";
  const count = Number(said[1]) || COUNT_WORDS[said[1]];
  return said[2] === "month" || said[2] === "year" ? addGameMonths(ref, count * (said[2] === "year" ? 12 : 1)) : addGameDays(ref, count * (said[2] === "week" ? 7 : 1));
};
const named = (value, ref) => {
  if (!isGameDate(ref)) return "";
  const said = tidy(value), days = SAID_DAYS[said];
  if (days !== undefined) return addGameDays(ref, days);
  if (/^in /.test(said) || / from (now|today)$/.test(said)) return dayAfter(said, ref);
  const day = said.match(/^(?:on |this |next |the coming )?(mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?$/)?.[1];
  if (!day) return "";
  const ahead = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].indexOf(day.slice(0, 3)) - (((diffGameDays("2001-01-01", ref) % 7) + 7) % 7);
  return addGameDays(ref, ahead > 0 ? ahead : ahead + 7);
};
export const saidDay = (value, ref) => { const said = String(value ?? "").trim(); return isGameDate(said) ? normalizeGameDate(said) : parseLooseDate(said, ref) || named(said, ref); };
// A month or a week said for a launch, a release, a job or a deal, which need only a day to begin from: "in March", "March 2017", "early March",
// "the end of March", "next month", "next week" (its Monday). The first of it, or its middle or end where that is said; and where it is the month
// now, its last day, since its first has gone. `past`: the latest such month, not the next ("since December"). A plan in his diary never reads one
// (schedule.js): there a month is no day. "" for anything else, the whole of it: words round a month ("March or April", "after March") are none.
const MONTH = /^(?:in |by |for |from |this |next |the )*(?:(start|beginning|early|mid|middle|late|end)(?: of)? )?(?:the month of )?(\p{L}{3,9})(?: (\d{4}))?$/u;
const lastOf = (first) => addGameDays(addGameMonths(first, 1), -1);
export const saidMonth = (value, ref, { past = false } = {}) => {
  if (!isGameDate(ref)) return "";
  const said = tidy(value), first = `${ref.slice(0, -2)}01`;
  if (/^(?:in |for |from )?next week$/.test(said)) return named("monday", ref);
  if (/^(?:in |for |from )?next month$/.test(said)) return addGameMonths(first, 1);
  const [, part, word, year] = said.match(MONTH) || [], month = monthOf(word);
  if (!month) return "";
  const at = (years) => normalizeGameDate(`${years < 0 ? "-" : ""}${String(Math.abs(years)).padStart(4, "0")}-${String(month).padStart(2, "0")}-01`), now = Number(ref.slice(0, -6));
  const from = year ? at(Number(year)) : [now - 1, now, now + 1].map(at).filter((day) => (past ? diffGameDays(day, first) >= 0 : diffGameDays(first, day) >= 0)).at(past ? -1 : 0);
  if (!from) return "";
  if (["late", "end"].includes(part)) return lastOf(from);
  const day = ["mid", "middle"].includes(part) ? addGameDays(from, 14) : from;
  return !past && from === first && diffGameDays(day, ref) > 0 ? lastOf(from) : day;
};
// The day a launch, a release, a job or a deal is told for: a day, or a month or week to begin from.
export const saidWhen = (value, ref) => saidDay(value, ref) || saidMonth(value, ref);
