/*! Open Historia — people in power © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Look at the quality of womens screens and then compare with politcans" (HazePURPLEx, 2026-12-23 02:37). Who matters in a country
// before he has met any of them, written as the women of his story are: where they stand, what they want and what is in the way,
// what they have been doing, and what he could ask of them (docs/integration/the-map/README.md).
//
// Two sorts. A REAL one has only what was public on the first day of the game: an office, a party, a law or a vote they were after.
// No doings, no secret, nothing private, and nothing to press but what anyone may ask of a politician. An INVENTED one has all of it.
//
//   { id, name, real, role, party, province, wants, stuck, opening, weight, doings, asks: [{ say, needs }], secret, leans }
//   party    by the name the country's own record has (or a power bloc's); "" for none
//   province where they are of: a province's name or a city's, read with placeNamed(province, country) (regions/provinces.js)
//   wants    what they are after, kept in the same two lines as anybody else's want (wants.js); `stuck` what is in the way
//   opening  the line under their name before he has met them
//   weight   1 to 5: how much they count where the inner circle decides
//   needs    "" anyone may ask it; "owes" only of someone who owes him; "his" only of someone who is his
//   leans    { "<vote id>": side }
//
// What they think of him, what they owe and whether they are his are kept on their own circle card once he has met them, never
// here. Once he has, this only says who they were. Pure.
import { addGameDays, diffGameDays, isGameDate } from "../gameDates.js";
import { AMERICA } from "./america.js";
import { BRITAIN } from "./britain.js";
import { CHINA } from "./china.js";
import { FRANCE } from "./france.js";
import { GERMANY } from "./germany.js";
import { RUSSIA } from "./russia.js";
import { SAUDI_ARABIA } from "./saudi.js";

const CASTS = Object.freeze({ "United Kingdom": BRITAIN, "United States": AMERICA, France: FRANCE, Germany: GERMANY, China: CHINA, Russia: RUSSIA, "Saudi Arabia": SAUDI_ARABIA });
export const COUNTRIES_WITH_A_CAST = Object.freeze(Object.keys(CASTS));
export const castOf = (country) => CASTS[country] || [];
export const inPowerNamed = (name) => { const said = String(name ?? "").trim().toLowerCase(); return said ? Object.values(CASTS).flat().find((one) => one.name.toLowerCase() === said) || null : null; };

// What they have been doing lately, newest first: [{ date, text }]. Worked out from the day, never stored: one thing every nine
// days or so, each once before any comes again, and the same however often it is read.
const EVERY = 9, BEGAN = "2015-12-20";
const seed = (text) => [...text].reduce((hash, letter) => Math.imul(hash ^ letter.codePointAt(0), 16777619) >>> 0, 2166136261);
const shuffled = (lines, by) => lines.map((line, index) => [seed(`${by}:${index}:${line}`), line]).sort((a, b) => a[0] - b[0]).map(([, line]) => line);
export const latelyOf = (person, date, most = 3) => {
  if (!person?.doings?.length || !isGameDate(date)) return [];
  const offset = seed(person.id) % EVERY, days = diffGameDays(BEGAN, date) - offset;
  if (days < 0) return [];
  const last = Math.floor(days / EVERY), size = person.doings.length, told = [];
  for (let n = last; n >= 0 && told.length < most; n -= 1) {
    const round = Math.floor(n / size);
    // (Once round, they have done nothing new worth telling: what he has seen is not told twice.)
    if (round > 0) continue;
    told.push({ date: addGameDays(BEGAN, offset + n * EVERY), text: shuffled(person.doings, person.id)[n % size] });
  }
  return told;
};
