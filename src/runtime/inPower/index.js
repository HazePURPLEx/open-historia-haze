/*! Open Historia — people in power © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Look at the quality of womens screens and then compare with politcans" (HazePURPLEx, 2026-12-23 02:37). Who matters in a country
// before he has met any of them, written as the women of his story are: where they stand, what they want and what is in the way,
// what they have been doing, and what he could ask of them (docs/integration/the-map/README.md).
//
// They are written as they were on the first day; later.js says what has moved on since (asOf).
//
// Two sorts, and the same page for both (people.js). Of a REAL one only what was public is written: an office, a party, a law or a vote they were
// after, and days at work (doings.js `office`); no secret and nothing private. `real` is shown nowhere.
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
import { plainName } from "../circle.js";
import { addGameDays, diffGameDays, isGameDate } from "../gameDates.js";
import { AMERICA } from "./america.js";
import { BRITAIN } from "./britain.js";
import { CHINA } from "./china.js";
import { DOINGS, tradeOf } from "./doings.js";
import { FRANCE } from "./france.js";
import { GERMANY } from "./germany.js";
import { asOf } from "./later.js";
import { WOMEN } from "./people.js";
import { RUSSIA } from "./russia.js";
import { SAUDI_ARABIA } from "./saudi.js";

// Who leads a party there, as they did on the first day (`leadsParty`). Whoever leads the country leads its own; and once the record, or a
// vote of his, says somebody else does, they do (races.js partyLeader).
const LEAD = new Set(["gb-corbyn", "gb-farage", "gb-sturgeon", "gb-farron", "fr-lepen", "fr-melenchon", "fr-bayrou", "de-merkel", "de-gabriel", "de-petry", "de-wagenknecht", "fr-sarkozy", "ru-medvedev", "ru-zyuganov", "ru-zhirinovsky"]);
// Who headed a government under somebody else on the first day (`heads`): their title goes to whoever the record has there now (known.js).
const HEADED = new Set(["fr-valls", "ru-medvedev", "cn-li"]);
const marked = (cast) => Object.freeze(cast.map((one) => (LEAD.has(one.id) || HEADED.has(one.id) ? { ...one, ...(LEAD.has(one.id) ? { leadsParty: true } : {}), ...(HEADED.has(one.id) ? { heads: true } : {}) } : one)));
const CASTS = Object.freeze({ "United Kingdom": marked(BRITAIN), "United States": AMERICA, France: marked(FRANCE), Germany: marked(GERMANY), China: marked(CHINA), Russia: marked(RUSSIA), "Saudi Arabia": SAUDI_ARABIA });
export const COUNTRIES_WITH_A_CAST = Object.freeze(Object.keys(CASTS));
// Everyone in a country as they are on a day; as they were on the first, for no day. `votes`: { "<vote id>": the side that won }.
export const castOf = (country, date = "", votes = {}) => { const cast = CASTS[country] || []; return date ? cast.map((one) => asOf(one, date, votes)) : cast; };
// Where somebody of that name is in power, "" for nobody.
export const inPowerWhere = (name) => { const said = String(name ?? "").trim().toLowerCase(); return (said && Object.entries(CASTS).find(([, cast]) => cast.some((one) => one.name.toLowerCase() === said))?.[0]) || ""; };
export const inPowerNamed = (name) => { const said = String(name ?? "").trim().toLowerCase(); return said ? Object.values(CASTS).flat().find((one) => one.name.toLowerCase() === said) || null : null; };

// TEMPORARY: put back on 28 December 2026 only so that the game builds, as six files still use it. It goes when the owner's own system is in.
// The real politicians among them, of every country: they get a portrait or a photo, and are in no scene of the scene maker (page/portrait.js). It goes by this
// list's own names and by nothing else: nobody guesses who is real (his word, 2026-12-25). `realPolitician`: whoever has that name, with or without a title
// in front of it, as { id, name, who: "him" | "her", country }, or null.
const REAL = new Map(Object.entries(CASTS).flatMap(([country, cast]) => cast.filter((one) => one.real).map((one) => [one.name.toLowerCase(), Object.freeze({ id: one.id, name: one.name, who: WOMEN.includes(one.id) ? "her" : "him", country })])));
export const REAL_POLITICIANS = REAL.size;
export const realPolitician = (name) => { const said = String(name ?? "").replace(/\s+/g, " ").trim(); return REAL.get(said.toLowerCase()) || REAL.get(plainName(said).toLowerCase()) || null; };

// What they have been doing lately, newest first: [{ date, text }]. Worked out from the day, never stored, and the same however often
// it is read: one thing a fortnight. Their own lines come first and then every third time while there are any, their trade's between
// (doings.js), so none comes round again in under eight months. `voted`: [{ date, text }] the game itself has of them.
const EVERY = 14, BEGAN = "2015-12-20";
const seed = (text) => [...text].reduce((hash, letter) => Math.imul(hash ^ letter.codePointAt(0), 16777619) >>> 0, 2166136261);
const shuffled = (lines, by) => lines.map((line, index) => [seed(`${by}:${index}:${line}`), line]).sort((a, b) => a[0] - b[0]).map(([, line]) => line);
const lines = new Map();
const linesOf = (person) => { if (!lines.has(person.id)) lines.set(person.id, { own: shuffled(person.doings || [], person.id), trade: shuffled(DOINGS[tradeOf(person.id, person.real)], person.id) }); return lines.get(person.id); };
const FIRST = 2;
const doingAt = (person, n) => {
  const { own, trade } = linesOf(person), ownSoFar = (at) => Math.min(own.length, at < FIRST ? at : FIRST + Math.ceil((at - FIRST) / 3)), used = ownSoFar(n);
  return ownSoFar(n + 1) > used ? own[used] : trade[(n - used) % trade.length];
};
export const latelyOf = (person, date, most = 3, { voted = [] } = {}) => {
  if ((!person?.doings?.length && !person?.real) || !isGameDate(date)) return [];
  const offset = seed(person.id) % EVERY, days = diffGameDays(BEGAN, date) - offset, told = [];
  for (let n = Math.floor(days / EVERY); n >= 0 && told.length < most; n -= 1) told.push({ date: addGameDays(BEGAN, offset + n * EVERY), text: doingAt(person, n) });
  return [...voted.filter((one) => isGameDate(one?.date) && one.date <= date && (diffGameDays(one.date, date) ?? 0) <= EVERY * most), ...told].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, most);
};
