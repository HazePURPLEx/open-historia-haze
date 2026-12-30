/*! Open Historia — a skip's days, one at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The one loop of the rise to power (docs/integration/THE-PLAN.md; HazePURPLEx said yes to it, 2026-12-22): what the game works
// out in a skip by itself, a day at a time and in this order, so each thing reads the others as they stand that day and the
// same time cut into other skips comes to the same:
//
//   business on its books days (B-49, businessDays.js, before the loop) · wars (wars.js) · the country's numbers (countrySums.js) · a country he has demanded (standoff.js) · an election called in Britain, and who follows whom there (laterBritain.js) · the headlines he writes for a side (net/headlines.js), then votes due (votes.js)
//   · who leads abroad by his doing (leadersKept.js), and history abroad (leadersAbroad.js) · its provinces (regions/days.js), those who follow him in each (regions/his/faith.js), his movements (movements.js), religions (religions/religions.js), Britain's leaving Europe (theUnion.js), what is voted on in a house where his women sit (theHouse.js), and what those of his web do for him (webWorks.js)
//
// Somebody new leading a country, by a vote of that day or in the story, starts afresh there and then (leadersChanged.js).
//
// `given`: what the skip's answer and his Actions did, each on its own day: { stands, pushes, stats, leaders, staff, wars, told, settled }. `leaders`:
// who came to lead a country in the story. `stands`: what he stands for, or gives up (races.js). `staff`: who works for him after each count of his companies' books (businessDays.js). `wars`: what it did to a war (wars.js); `regions`: to one place alone, and what it
// built, took away and bombed (regions/days.js); `religions`: who joined or left one, and a law on it (religions/religions.js); `land` is the map's own, for them. `told`: results the AI was already given as facts, which stay as they were told unless
// a line of his Action names that very vote. `settled`: results this skip's own events have told, which stay whatever else. `web`: what those of his web did, as this skip's own events have told it; `house`: what a house came to, the same.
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
import { religionsDay } from "./religions/religions.js";
import { normalizeSums, statsDay, withSumsYours } from "./countrySums.js";
import { leaderOf, leadersChanged, withNewLeader } from "./leadersChanged.js";
import { faithDay } from "./regions/his/faith.js";
import { faithMap, regionsDay } from "./regions/days.js";
import { standoffsDay } from "./standoff.js";
import { britishDay } from "./laterBritain.js";
import { abroadDay } from "./leadersAbroad.js";
import { keptDay } from "./leadersKept.js";
import { landOf } from "./ventureAbroad.js";
import { normalizeVentures } from "./ventures.js";
import { votesBegun, votesDay } from "./votes.js";
import { houseDay } from "./theHouse.js";
import { unionDay } from "./theUnion.js";
import { headlinesDay } from "./net/headlines.js";
import { withNetOrders } from "./net/kept.js";
import { netDays } from "./net/works.js";
import { webDay } from "./webWorks.js";
import { skiesSteps } from "./space/age/skies.js";
import { toldToFight } from "./space/age/aloft.js";
import { liveWars, warsDay } from "./wars.js";
import { besideThePage, withSameMap } from "./polityIdentity.js";
import { whereSaid } from "./regions/whereSaid.js";

// (Those who follow him, by province: his alone, and never told to a skip.)
const followersDay = (state, { date }) => { const world = faithDay(state.world, date, faithMap(state.world, date)); return world === state.world ? state : { ...state, world }; };
// (Asked for when a day is run, not as this file loads: some of them play days ahead with this very loop, standoff.js.)
const stepsOf = () => [warsDay, statsDay, standoffsDay, britishDay, headlinesDay, votesDay, keptDay, abroadDay, regionsDay, followersDay, movementsDay, religionsDay, unionDay, houseDay, webDay];
const BY_DAY = ["stands", "pushes", "stats", "leaders", "staff", "wars", "regions", "kept", "religions"];
const NONE = Object.freeze({ stands: [], pushes: [], stats: [], leaders: [], staff: [], wars: [], regions: [], kept: [], religions: [] });
const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/^the /, "");

// A country whose numbers began today (a contract, a war, enough people of his) has those who work for him as last counted, not as
// they were when the skip began: so however it is cut, they are the same people.
const withBegunToday = (state, before, counted, date) => {
  const had = new Set(list(before.countrySums).map((entry) => fold(entry?.country))), home = fold(state.world?.person?.home);
  if (!counted || list(state.world?.countrySums).length <= had.size) return state;
  const world = list(state.world.countrySums).filter((entry) => !had.has(fold(entry.country)))
    .reduce((next, { country }) => withSumsYours(next, country, next, Math.max(0, Number(fold(country) === home ? counted.staff : counted.abroad?.[country]) || 0), date, counted.does?.[country] || {}), state.world);
  return world === state.world ? state : { ...state, world };
};

export const runDays = (world, options) => withSameMap(() => { const days = daysOf(world, options); let at = days.next(); while (!at.done) at = days.next(); return at.value; });
// The same with the page left free between them, for a skip and for the years he was away in space (space/age/awayYears.js): `rest(day)` is waited for every so often.
export const runDaysSlowly = (world, options, { rest, most } = {}) => besideThePage(daysOf(world, options), rest, most);
// (`next`: what day is looked at after one, in a period too long for every one of them: (day, world) => day; and `begin`: the world as such a day finds
// it, (world, day) => world. Every day, and as the one before left it, for a skip.)
const daysOf = function* (world, { from = "", to = "", beats = [], fired = null, given = {}, at = world, land = null, books = null, dayCache, wars = true, next = null, begin = null } = {}) {
  let state = { world, events: [], settled: [], notes: [] };
  const steps = stepsOf().filter((step) => wars || step !== warsDay);
  const days = isGameDate(from) && isGameDate(to) ? diffGameDays(from, to) : null;
  if (days === null || days < 0) return state;
  // (What he has on the Net as it stood on each day, for the countries' numbers and the wars. What the skip leaves of it is not these days' to say.)
  const nets = netDays(withNetOrders(at, given.net, from), from, to), onNet = (net) => { if (state.world.net !== net) { const { net: _was, ...rest } = state.world; state = { ...state, world: net ? { ...rest, net } : rest }; } };
  if (nets) onNet(nets(from));
  // (And what of his is over the countries on each day: space/age/skies.js.)
  const looks = skiesSteps(at, from, to); let sky = looks.next(); while (!sky.done) { yield from; sky = looks.next(); }
  const skies = sky.value, onSpace = (hisSpace) => { if (state.world.hisSpace !== hisSpace) state = { ...state, world: { ...state.world, hisSpace } }; };
  if (skies) onSpace(skies(from));
  state = votesBegun(state, { from, beats });
  // His companies as they stood when it began (`at`): what they became in it counts from its end (gameplay.js).
  for (const { country } of normalizeSums(state.world?.countrySums)) state = { ...state, world: withSumsYours(state.world, country, at) };
  const dayOf = (row) => (!isGameDate(row?.date) || compareGameDates(row.date, to) > 0 ? to : compareGameDates(row.date, from) < 0 ? from : row.date);
  const due = new Map();
  let counted = null;
  for (const part of BY_DAY) for (const row of list(given[part])) {
    const date = dayOf(row);
    if (!due.has(date)) due.set(date, Object.fromEntries(BY_DAY.map((key) => [key, []])));
    due.get(date)[part].push({ ...row, date });
  }
  for (let n = 0, date = from; n <= days; date = next ? next(date, state.world) : addGameDays(from, n + 1), n = next ? diffGameDays(from, date) : n + 1) {
    if (begin) state = { ...state, world: begin(state.world, date) };
    // (`world` may hold who leads it at the skip's end: on a day before they took over, it is whoever they took over from.)
    const leads = (country) => list(given.leaders).find((one) => one?.country === country && one.from && isGameDate(one.date) && compareGameDates(one.date, date) > 0)?.from || leaderOf(state.world, country).name;
    const today = { date, from, to, beats, fired, land, dayCache, ahead: list(given.leaders).filter((one) => one?.country && one.from && isGameDate(one.date) && compareGameDates(one.date, date) > 0), given: { ...NONE, ...due.get(date), told: list(given.told), settled: list(given.settled), named: list(given.pushes), web: given.web ?? null, house: list(given.house) } };
    // (What the calendar did on the first day was counted by the skip that ended on it.)
    const news = n ? calendarNewsOn(state.world, date, { beats, fired, leads }) : [];
    if (news.length) today.given = { ...today.given, stats: [...news, ...today.given.stats] };
    // (Before the day moves anything: a week of theirs goes by the country as it stood when the day came.)
    if (books) today.given = { ...today.given, staff: [...today.given.staff, ...books(date, state.world.countrySums)] };
    if (nets) onNet(nets(date));
    if (skies) onSpace(skies(date));
    const before = state.world;
    today.before = before;
    for (const step of steps) state = step(state, today);
    counted = today.given.staff.at(-1) ?? counted;
    state = withBegunToday(state, before, counted, date);
    for (const change of [...today.given.leaders, ...leadersChanged(before, state.world)]) state = { ...state, world: withNewLeader(state.world, { ...change, date, was: at, before }) };
    yield date;
  }
  if (nets) onNet(world.net);
  if (skies) onSpace(world.hisSpace);
  return state;
};
// The days beside his companies' books: what settleBusiness (businessDays.js) takes as `days`. null where he has no business, and
// nothing is to be read. The wars are gone through too only where one is, or could be, in a country he trades in: they are most of
// the work, and move no other country's numbers. `as`: the world whose books they are, where the skip has done something to it
// already (a home he moved from, a company it opened): a country he is to open in counts too.
export const daysBeside = (world, options = {}, as = world) => {
  const trades = [world, as].flatMap((one) => normalizeVentures(one?.ventures).ventures.filter((venture) => venture.stage !== "closed")
    .flatMap((venture) => [landOf(venture, one?.person?.home), ...list(venture.openIn).map((said) => whereSaid(said)?.country)])).map(fold).filter(Boolean);
  if (!trades.length) return null;
  const wars = list(options.given?.wars).length > 0 || list(world?.warOrders).length > 0 || toldToFight(world, trades) || liveWars(world).some((war) => [...list(war.sideA), ...list(war.sideB)].some((name) => trades.includes(fold(name))));
  // (And its `steps`: the same a day at a time.)
  return Object.assign((books) => runDays(world, { ...options, books, wars }), { steps: (books) => daysOf(world, { ...options, books, wars }) });
};
