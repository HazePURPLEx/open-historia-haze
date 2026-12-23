/*! Open Historia — what Britain's leaders did after 2016 © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Britain's elections after 2016 were called early, by a Prime Minister who was free to: 8 June 2017, 12 December 2019, 4 July 2024. Its
// record has the day the law had, 7 May 2020, so a game left alone had no election in Britain for four years, and Theresa May led it for
// good (BUGS.md B-67). Here is who called one, and on what day, and who followed whom between them. The elections themselves are
// votesLater.js's, as every other country's are.
//
// Each only happens while the one who did it leads the country by then: with anybody else in Downing Street (George Osborne, after a vote to
// stay), one he put there, him, or a country he took, none of it does, and the next election is on the day the record has.
//
// A day of the loop (countryDays.js), before that day's votes; and what is ahead is known to whoever stops time for a vote (votes.js),
// as a skip from April has to end on 8 June. Only where the calendar goes on after 2016 (votesLater.js goesOn). Pure.
import { compareGameDates, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { leaderOf, samePerson } from "./leadersChanged.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { electionObligationOf } from "./electionSchedule.js";
import { elects, withElectionOn } from "./races.js";
import { countryNow } from "./votes.js";
import { goesOn, isAbout, isGone } from "./votesLater.js";
import { takenByHim } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
export const BRITAIN = "United Kingdom";
// `leader`: who has to lead it on that day. `call`: the day they call an election for. `to`: who takes over from them.
export const BRITISH_DAYS = Object.freeze([
  { date: "2017-04-18", leader: "Theresa May", call: "2017-06-08" },
  { date: "2019-07-24", leader: "Theresa May", to: "Boris Johnson" },
  { date: "2019-10-29", leader: "Boris Johnson", call: "2019-12-12" },
  { date: "2022-09-06", leader: "Boris Johnson", to: "Liz Truss" },
  { date: "2022-10-25", leader: "Liz Truss", to: "Rishi Sunak" },
  { date: "2024-05-22", leader: "Rishi Sunak", call: "2024-07-04" },
]);
const said = (date) => formatGameDateReadable(date) || date;
// i18n-ignore: an event of the game's own, kept with the save in the words the story is told in.
const eventOf = (row, country) => ({
  date: row.date, title: row.call ? `${row.leader} calls an election for ${said(row.call)}` : `${row.to} becomes Prime Minister`,
  description: row.call ? `${row.leader} has called a general election. The United Kingdom votes on ${said(row.call)}.` : `${row.leader} has stepped down, and ${row.to}, whom the Conservatives chose to follow, is Prime Minister.`,
  importance: "major", kind: "world", tags: [], playerRelated: false, knownBy: [], life: "world", concerns: [country], impacts: {},
});
// The world after one of them, or null where it does not happen. `leads`: who leads the country that day, where the record is ahead of it.
const after = (world, row, leads = "") => {
  const country = countryNow(world, BRITAIN), leader = leads || (country ? leaderOf(world, country).name : "");
  if (!country || !samePerson(leader, row.leader) || isGone(world, country) || takenByHim(world, country) || !elects(world, country)) return null;
  if (row.call) { const due = electionObligationOf(getPoliticalProfile(world, country)?.government); return due && compareGameDates(due.latestDate, row.call) > 0 ? { country, world: withElectionOn(world, country, row.call) } : null; }
  if (!isAbout(world, country, row.to)) return null;
  const title = leaderOf(world, country).title || "Prime Minister", next = { ...world, politicalActors: structuredClone(world.politicalActors) }, args = { office: "headOfGovernment", leader: { name: row.to, title } };
  return applyPoliticalActorOperation(next, { op: "replace-leader", polityKey: country, argsJson: JSON.stringify(args), ...args }).applied ? { country, world: next } : null;
};

// One day of the loop. (What was done on the first day was done by the skip that ended on it.)
export const britishDay = (state, { date, from, beats, ahead = [] }) => {
  const rows = BRITISH_DAYS.filter((row) => row.date === date);
  if (!rows.length || !goesOn(beats) || compareGameDates(date, from) <= 0) return state;
  const country = countryNow(state.world, BRITAIN);
  return rows.reduce((now, row) => {
    const done = after(now.world, row, list(ahead).find((one) => one?.country === country)?.from);
    return done ? { ...now, world: done.world, events: [...now.events, { ...eventOf(row, done.country), life: done.country === countryNow(done.world, done.world?.person?.home) ? "country" : "world" }] } : now;
  }, state);
};
// What there is of it after `from` and up to `to` (all that is known, with no `to`): { world, rows }, `world` with every election called.
export const britishAhead = (world, { from = "", to = "", beats = [] } = {}) => (goesOn(beats) && isGameDate(from) ? BRITISH_DAYS : [])
  .filter((row) => compareGameDates(row.date, from) > 0 && (!isGameDate(to) || compareGameDates(row.date, to) <= 0))
  .reduce((now, row) => { const done = after(now.world, row); return done ? { world: done.world, rows: [...now.rows, row] } : now; }, { world, rows: [] });
// i18n-ignore: told to a skip, where one falls in it. The game's own events tell them.
export const britishText = (rows) => (rows.length ? `In Britain, and the game writes these events, so write none: ${rows.map((row) => `${said(row.date)}, ${row.call ? `${row.leader} calls an election for ${said(row.call)}` : `${row.to} follows ${row.leader} as Prime Minister`}`).join("; ")}.` : "");
