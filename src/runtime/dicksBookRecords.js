/*! Open Historia — Dick's little black book: the records © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Add section just for dick and all the pussys hes made secret agreements with lol a internal system, and he could have a
// section that focus on him" (HazePURPLEx, 2026-12-17). The voice of his that speaks in every reply (a Bedroom voice card)
// keeps a book of his own, household.dick:
//
//   pacts    his calls to each woman's, over his own long distance: { name, nick, voice, gives, gets, status, said, date }
//            (gives: what he promised to do to her; gets: what hers begged for; voice: its character, kept ever after)
//   names    the names he has given himself, each for something: { name, why, date }
//   reviews  what each of them had to say of him after a night: { name, says, first, date } (`first`: what she said the
//            first time she saw him)
//
// It is a joke between the two of them and him: the woman knows nothing of it, and it decides nothing for her. Only
// grown women whose age is known are in it. Import-free but for dates.
import { isGameDate, normalizeGameDate } from "./gameDates.js";

export const PACT_STATUSES = Object.freeze(["talking", "deal", "paid", "hung up"]);
const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const dateOf = (value) => (isGameDate(oneLine(value, 20)) ? normalizeGameDate(oneLine(value, 20)) : "");
const fold = (value) => oneLine(value, 80).toLowerCase();
// A call's words for the same statuses ("it is sex act lol not a business deal", HazePURPLEx, 2026-12-21): teasing is
// talking, promised is a deal, done is paid. The stored values stay, so older saves read the same.
const CALL_STATUS = Object.freeze({ teasing: "talking", teased: "talking", promised: "deal", promise: "deal", done: "paid", delivered: "paid" });
export const pactStatusOf = (value) => { const said = fold(value); return PACT_STATUSES.find((status) => status === said) || CALL_STATUS[said] || (/agree|signed|sealed|done deal/.test(said) ? "deal" : /paid|kept|honou?red|settled/.test(said) ? "paid" : /hung|refus|no deal/.test(said) ? "hung up" : /talk|haggl|open/.test(said) ? "talking" : ""); };
const byName = (rows) => [...new Map(rows.map((row) => [fold(row.name), row])).values()];
export const normalizeDick = (raw) => ({
  pacts: byName(list(raw?.pacts).map((entry) => (oneLine(entry?.name, 80) ? { name: oneLine(entry.name, 80), nick: oneLine(entry.nick, 60), ...(oneLine(entry.voice, 80) ? { voice: oneLine(entry.voice, 80) } : {}), gives: oneLine(entry.gives, 240), gets: oneLine(entry.gets, 240), status: pactStatusOf(entry.status) || "talking", said: oneLine(entry.said, 240), date: dateOf(entry.date) } : null)).filter(Boolean)).slice(-200),
  names: byName(list(raw?.names).map((entry) => (oneLine(entry?.name, 60) ? { name: oneLine(entry.name, 60), why: oneLine(entry.why, 160), date: dateOf(entry.date) } : null)).filter(Boolean)).slice(-60),
  reviews: byName(list(raw?.reviews).map((entry) => (oneLine(entry?.name, 80) ? { name: oneLine(entry.name, 80), says: oneLine(entry.says, 260), first: oneLine(entry.first, 260), date: dateOf(entry.date) } : null)).filter((entry) => entry && (entry.says || entry.first))).slice(-300),
});
export const withReview = (dick, { name, says = "", first = "", date = "" }) => {
  const now = normalizeDick(dick);
  const was = now.reviews.find((entry) => fold(entry.name) === fold(name));
  return normalizeDick({ ...now, reviews: [...now.reviews.filter((entry) => entry !== was), { name, says: says || was?.says, first: was?.first || first, date }] });
};
