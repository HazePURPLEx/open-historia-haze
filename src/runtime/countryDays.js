/*! Open Historia — a skip's days, one at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one loop of the rise to power (docs/integration/THE-PLAN.md; HazePURPLEx said yes to it, 2026-12-22): what the game works
// out in a skip by itself, a day at a time and in this order, so each thing reads the others as they stand that day and the
// same time cut into other skips comes to the same:
//
//   business on its books days (B-49, businessDays.js, before the loop) · wars (wars.js) · the country's numbers (countrySums.js) · a country he has demanded (standoff.js) · votes due (votes.js)
//   · its provinces (regions/days.js), those who follow him in each (regions/his/faith.js), and his movements (movements.js)
//
// Somebody new leading a country, by a vote of that day or in the story, starts afresh there and then (leadersChanged.js).
//
// `given`: what the skip's answer and his Actions did, each on its own day: { stands, pushes, stats, leaders, staff, wars, told, settled }. `leaders`:
// who came to lead a country in the story. `stands`: what he stands for, or gives up (races.js). `staff`: who works for him after each count of his companies' books (businessDays.js). `wars`: what it did to a war (wars.js); `regions`: to one place alone, and what it
// built, took away and bombed (regions/days.js); `land` is the map's own, for them. `told`: results the AI was already given as facts, which stay as they were told unless
// a line of his Action names that very vote. `settled`: results this skip's own events have told, which stay whatever else.
// One before the first day counts from it, and one with no day, or past the last, on the last. `fired`: the game's record of its
// scenario's events, for those that put somebody in an office. `at`: the world as it stood on `from`, where `world` is a turn's end.
//
// It is run once before the story is asked for, to have the facts, and again with what the story did. Pure, and no chance in it:
// the finish of a skip and its saving both run it and get the same.
//
// `books`: his companies' books, done in their place among these days (businessDays.js `days`): (date, the countries' numbers) → who
// works for him from it on. `wars`: false where no war can reach what is asked.
//
// A system joins with a step of its own, from its own file: (state, { date, from, to, beats, given }) → state, where state is
// { world, events, settled, notes } and `given` is that day's.
import { calendarNewsOn } from "./calendarNews.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { movementsDay } from "./movements.js";
import { normalizeSums, statsDay, withSumsYours } from "./countrySums.js";
import { leaderOf, leadersChanged, withNewLeader } from "./leadersChanged.js";
import { faithDay } from "./regions/his/faith.js";
import { faithMap, regionsDay } from "./regions/days.js";
import { standoffsDay } from "./standoff.js";
import { landOf } from "./ventureAbroad.js";
import { normalizeVentures } from "./ventures.js";
import { votesBegun, votesDay } from "./votes.js";
import { liveWars, warsDay } from "./wars.js";

// (Those who follow him, by province: his alone, and never told to a skip.)
const followersDay = (state, { date }) => { const world = faithDay(state.world, date, faithMap(state.world, date)); return world === state.world ? state : { ...state, world }; };
const STEPS = [warsDay, statsDay, standoffsDay, votesDay, regionsDay, followersDay, movementsDay];
const BY_DAY = ["stands", "pushes", "stats", "leaders", "staff", "wars", "regions"];
const NONE = Object.freeze({ stands: [], pushes: [], stats: [], leaders: [], staff: [], wars: [], regions: [] });
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();

export const runDays = (world, { from = "", to = "", beats = [], fired = null, given = {}, at = world, land = null, books = null, wars = true } = {}) => {
  let state = { world, events: [], settled: [], notes: [] };
  const steps = wars ? STEPS : STEPS.filter((step) => step !== warsDay);
  const days = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : null;
  if (days === null || days < 0) return state;
  state = votesBegun(state, { from, beats });
  // His companies as they stood when it began (`at`): what they became in it counts from its end (gameplay.js).
  for (const { country } of normalizeSums(state.world?.countrySums)) state = { ...state, world: withSumsYours(state.world, country, at) };
  const dayOf = (row) => (!isGameDate(row?.date) || compareGameDates(row.date, to) > 0 ? to : compareGameDates(row.date, from) < 0 ? from : row.date);
  const due = new Map();
  for (const part of BY_DAY) for (const row of list(given[part])) {
    const date = dayOf(row);
    if (!due.has(date)) due.set(date, { stands: [], pushes: [], stats: [], leaders: [], staff: [], wars: [], regions: [] });
    due.get(date)[part].push({ ...row, date });
  }
  for (let n = 0; n <= days; n += 1) {
    const date = n ? addGameDays(from, n) : from;
    // (`world` may hold who leads it at the skip's end: on a day before they took over, it is whoever they took over from.)
    const leads = (country) => list(given.leaders).find((one) => one?.country === country && one.from && isGameDate(one.date) && compareGameDates(one.date, date) > 0)?.from || leaderOf(state.world, country).name;
    const today = { date, from, to, beats, fired, land, given: { ...NONE, ...due.get(date), told: list(given.told), settled: list(given.settled), named: list(given.pushes) } };
    // (What the calendar did on the first day was counted by the skip that ended on it.)
    const news = n ? calendarNewsOn(state.world, date, { beats, fired, leads }) : [];
    if (news.length) today.given = { ...today.given, stats: [...news, ...today.given.stats] };
    // (Before the day moves anything: a week of theirs goes by the country as it stood when the day came.)
    if (books) today.given = { ...today.given, staff: [...today.given.staff, ...books(date, state.world.countrySums)] };
    const before = state.world;
    today.before = before;
    for (const step of steps) state = step(state, today);
    for (const change of [...today.given.leaders, ...leadersChanged(before, state.world)]) state = { ...state, world: withNewLeader(state.world, { ...change, date }) };
  }
  return state;
};
// The days beside his companies' books: what settleBusiness (businessDays.js) takes as `days`. null where he has no business, and
// nothing is to be read. The wars are gone through too only where one is, or could be, in a country he trades in: they are most of
// the work, and move no other country's numbers.
export const daysBeside = (world, options = {}) => {
  const trades = normalizeVentures(world?.ventures).ventures.filter((venture) => venture.stage !== "closed").map((venture) => fold(landOf(venture, world?.person?.home)));
  if (!trades.length) return null;
  const wars = list(options.given?.wars).length > 0 || list(world?.warOrders).length > 0 || liveWars(world).some((war) => [...list(war.sideA), ...list(war.sideB)].some((name) => trades.includes(fold(name))));
  return (books) => runDays(world, { ...options, books, wars });
};
