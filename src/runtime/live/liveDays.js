/*! Open Historia — Earth's days with no story asked for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Time that runs by itself (HazePURPLEx, 28 December 2026: "should we just remove skips and events alltogather and let it just play out").
// What the game works out of a period by itself, his money, his companies, the votes, the countries, his people, is worked out here, with no
// request to the AI. It is what a skip does with an answer that has nothing in it, by the same functions and in the same order (Game/AI/gameplay.js
// applySimulationResult), so a month that ran and a month skipped quietly come to the same: tools/live-time/same-as-a-skip.mjs compares the two on a real game. A step
// added there that needs no AI is added here.
//
//   liveDays(bundle, { to, beats, ... })  → { world, game, events }
//     bundle    { world, game }, the game as it stands
//     events    what the days brought, in order, as the timeline keeps them
//
// Pure: it may run in a worker (liveWorker.js).
import { diedOn } from "../heirs/end.js";
import { flattenStatSheetRows } from "../../../server/statIndexDefinitions.js";
import { turnAgreements } from "../../Game/AI/agreementEngine.js";
import { commitScriptedEventPlan, planScriptedEvents } from "../../Game/AI/scriptedEventResolution.js";
import { turnWarAndPeace } from "../../Game/AI/warAndPeace.js";
import { allowancesFor } from "../affairs.js";
import { aiTakings } from "../ais.js";
import { withTraining } from "../appearance.js";
import { nextBooks, settleBusiness } from "../businessDays.js";
import { chargeProjectSpending, fortuneOf, noteResearchPaid, settleCharacterPeriod, settleTaxes, withBuildsDone, withCompanyWorths, withMoneyIn } from "../character.js";
import { withMetByPlans } from "../circle.js";
import { settleCommitments } from "../commitments.js";
import { daysBeside, runDays } from "../countryDays.js";
import { withSumsOnRecord, withSumsSaid, withSumsYours } from "../countrySums.js";
import { dealsWorth, keepsDeals, withDealsPaid } from "../deals.js";
import { settleExpecting } from "../expecting.js";
import { settleFamily } from "../family/livingOn.js";
import { addGameDays, daysSaid, diffGameDays, isGameDate } from "../gameDates.js";
import { grown } from "../growing.js";
import { advanceProjectsInWorld, applyProjectOutcomesToWorld } from "../gameState.js";
import { keepsHousehold, settleArrangements, withContactsTexted, withHouseholdStats } from "../household.js";
import { leaderOf } from "../leadersChanged.js";
import { activateNativeEvents, landNativeEvents } from "../nativeEvents/host/session.js";
import { landLifeCards, soonDay } from "../lifeCards/deal.js";
import { settleFreight } from "../freight.js";
import { landSchemes } from "../schemes/deal.js";
import { settleInvestors } from "../investors.js";
import { advanceInstitutionLifecycleCore } from "../institutionLifecycleCore.js";
import { settleMirrors } from "../mirrors.js";
import { netStop, settleNet } from "../net/program.js";
import { settleUses } from "../net/works.js";
import { giftRoyaltiesFor } from "../paragonsLedger.js";
import { settleAges } from "../people.js";
import { keepsPerson, settlePersonDrift } from "../person.js";
import { owesInAll } from "../payday.js";
import { isPersonOwner, personProjectSpending } from "../personFunds.js";
import { normalizePhone } from "../phoneTexts.js";
import { settleBuilding, settleRent } from "../plots.js";
import { withSameMap } from "../polityIdentity.js";
import { refreshPowerStatusForTurn } from "../powerStatus.js";
import { settlePress } from "../press.js";
import { withRecordChange } from "../recordChanges.js";
import { buildRecap, withBarsAgain, withRecap, withVotesTold } from "../recap.js";
import { apartOn, awayDays, settleSchedule, trainingKept } from "../schedule.js";
import { breakthroughLead, breakthroughTag, effectWords, holdRivals, keepsScience, normalizeScience, settleResearch, statBoundsFrom } from "../science.js";
import { withGamePosts } from "../links/posts.js";
import { settleSpaceOnly, stoppedOf } from "../space/age/stopped.js";
import { settleSpace } from "../space/program.js";
import { readIn } from "../space/readIn.js";
import { settleCults } from "../threeForms.js";
import { tidyLife } from "../tidyLife.js";
import { settleFights } from "../turf/ground.js";
import { settleSuppliers } from "../turf/suppliers.js";
import { settleTrade } from "../turf/trade.js";
import { keepsVentures } from "../ventures.js";
import { VOTES, beatsAfterVotes, dayThatStops, numbersSaid, votesBegun } from "../votes.js";
import { turfPaymentsFor } from "../warlordsLedger.js";
import { withSpaceChanged, withWhatChanged } from "../whatChanged.js";
import { dueStop } from "../dueStops.js";
import { withUnpaid } from "../yourStats.js";
import { zoneWeatherFor } from "../zoneWeather.js";

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").trim();
const named = (text) => clean(text).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
// How a real event is told to the AI, in brackets at the end of its words: not for the player to read.
const TOLD_TO_AI = /\s*\[[^[\]]*\]\s*$/;

// --- Where a stretch ends ------------------------------------------------------------------------------------------------------------------------------
// His companies do their books on set days of the month, so a stretch runs to the next of them, or to a day that needs him (a vote of his, the police at
// his door) where that comes first; at the fast speed (`month`) to the first of the next month, the books within it done on their own days as a skip does: { to, stops: { date, name, vote } | null }.
const monthAfter = (day) => { const [year, month] = String(day).split("-").map(Number); return `${month === 12 ? year + 1 : year}-${String((month % 12) + 1).padStart(2, "0")}-01`; };
// `until`: no further than that day (a flight that ends on it). While the Earth is stopped no day of it needs him.
// An event of the scenario's that changes the map or begins a war itself is for a skip to play: a stretch ends the day before it.
export const nextStretch = (world, { from, beats = [], player = "", month = false, until = "", fired = {}, rolls = {}, start = "" }) => {
  // (He has died of old age, and nobody carries on yet: runtime/heirs/end.js.)
  if (diedOn(world, { date: from, player, start })) return { to: from, stops: { date: from, name: "You have died of old age. Choose who carries on", vote: false } };
  const far = month ? monthAfter(from) : nextBooks(from);
  let end = until && until < far ? until : far;
  // (A card he has only days to answer is not run past.)
  const soon = stoppedOf(world) ? "" : soonDay(world, { from, to: end });
  if (soon) end = soon;
  const written = stoppedOf(world) ? null : decided(world, beats.filter((beat) => changesMap(beat) && beat.date > from && beat.date <= end && !fired[beat.id]), { fired, rolls, player }).eligible.find(changesMap);
  if (written) end = addGameDays(written.date, -1);
  if (end <= from) return { to: from, stops: { date: from, name: `${written.title} is next, and only a skip can play it. Skip a day to go on`, vote: false } };
  // (With the Earth stopped only what is his up there can fall due.)
  const needs = stoppedOf(world) ? null : dayThatStops(world, { from, to: end, beats, player, start }), due = dueStop(stoppedOf(world) ? { hisSpace: world.hisSpace, spaceOwners: world.spaceOwners, spaceShared: world.spaceShared, builtInRules: world.builtInRules } : world, { from, to: needs ? addGameDays(needs.date, -1) : end, runs: true, player, start }), stop = due || needs;
  return { to: stop?.date || end, stops: stop ? { date: stop.date, name: stop.name, vote: stop.id !== "net" && !stop.due } : null };
};
// The scenario's own rules for its events (Game/AI/scriptedEventResolution.js), as a skip goes by them: conditions, chance and which way one goes. `rolls`
// keeps what chance has said, so that days worked out again come out the same.
const decided = (world, beats, { fired, rolls, player }) => { const plan = planScriptedEvents(beats, { world, playerPolities: [player], resolvedState: fired, pendingState: rolls }); Object.assign(rolls, plan.pendingState); return plan; };
const changesMap = (beat) => Boolean(beat?.impacts) || list(beat?.outcomes).some((one) => one?.impacts);

// What only a skip can settle, or "": a project that ends in these days and would move a border is found on the map by its name, which takes the page; the
// units of a war that doesn't play out by itself (`playsOut`), and a country's treasury, are moved and paid by the skip alone.
export const cantRun = ({ world, game }, to, { playsOut = true } = {}) => {
  if (stoppedOf(world)) return "";
  if (!playsOut && (list(world?.wars).some((war) => war?.status === "active") || list(world?.pendingUnitOrders).length)) return "Time can't run by itself while a war is fought here. Skip instead.";
  if (world?.nationalTreasury) return "Time can't run by itself while the country keeps a treasury. Skip instead.";
  if ( !list(world?.projects).some((project) => project?.status === "active")) return "";
  const run = advanceProjectsInWorld({ baseWorld: world, world, fromDate: game.gameDate, toDate: to, host: clean(game.country), round: Number(game.round) || 0 });
  return applyProjectOutcomesToWorld({ world: run.world, outcomes: run.outcomes, date: to, round: Number(game.round) || 0, host: clean(game.country) }).territory.length ? "A project of yours is about to move a border. Skip a day to finish it." : "";
};

// --- The days ------------------------------------------------------------------------------------------------------------------------------------------
// The real events of the calendar on these days, by the game alone: { events, fired }. One a vote decided comes out as the vote did.
const calendarOn = (world, { from, to, beats, fired, rolls, before, player }) => {
  const due = beats.filter((beat) => isGameDate(beat?.date) && beat.date > from && beat.date <= to && !fired[beat.id]);
  const plan = decided(before, beatsAfterVotes(due, world), { fired, rolls, player }), done = commitScriptedEventPlan(fired, plan, { throughDate: to }), told = done.fired;
  const record = Object.fromEntries(plan.resolutions.map(({ event }) => [event.id, done.state[event.id]]));
  return {
    fired: record,
    events: told.map((beat) => ({ id: `live-${beat.id}`, date: beat.date, title: clean(beat.title), description: clean(String(beat.text ?? "").replace(TOLD_TO_AI, "")), importance: "major", kind: "world", life: "world", tags: [], playerRelated: false, knownBy: [], impacts: {}, source: "calendar", scriptedBeat: beat.id })).filter((event) => event.title),
  };
};
// The one entry a round has in the game's history: these days go on in it, with their events.
const withRow = (history, { from, to, round, events, mode = "live" }) => {
  const [last, ...earlier] = list(history), goesOn = last?.mode === mode && (last.round === round || mode === "space"), ids = events.map((event) => event.id).filter(Boolean);
  const row = { date: to, eventIds: [...(goesOn ? last.eventIds : []), ...ids], fallbackReason: "", fromDate: goesOn ? last.fromDate : from, mode, plannedActions: [], rawResponse: "", round, source: "game", storylineIds: [], summary: "", toDate: to };
  return [row, ...(goesOn ? earlier : list(history))].slice(0, 12);
};
const money = (world, player, { amount, text, date, ...how }) => withMoneyIn(world, player, { amount, text, date, ...how }).world;

// The days while the Earth is stopped (space/age/stopped.js): space alone, as a skip of space only has them (Game/AI/spaceSkip.js), and one entry for all of
// them. It may end sooner than `to`: something up there needs him, or he is home. `births`, `ofAge`: what these days brought since the round began.
const spaceAlone = ({ world: before, game, births = [], ofAge = [] }, { to, round = (Number(game.round) || 1) + 1, since = null }) => {
  const from = clean(game.gameDate), done = settleSpaceOnly(before, clean(game.country), from, to, { round }), born = [...births, ...done.births], grownUp = [...ofAge, ...list(done.ofAge)];
  const world = withSpaceChanged(since?.world || before, done.world, { from: since?.date || from, to: done.to, round, births: born, ofAge: grownUp });
  return { world: { ...world, simulationHistory: withRow(world.simulationHistory, { from, to: done.to, round, events: [], mode: "space" }) }, game: { ...game, gameDate: done.to, round }, events: [], births: born, ofAge: grownUp };
};

// options: { to, beats, land, bounds, life, social, native, cards, playsOut, campaignId, round, since }
//   land     the ground the wars are fought over (warLand.js), where there is one
//   bounds   the stats' own ranges (science.js statBoundsFrom)
//   life     whether the game keeps to his life (Game/AI/lifeFocus.js lifeFocusOn)
//   social   whether the game has Rostra
//   playsOut whether the game's wars play out by themselves (gameFeatures.js warsPlayOut)
//   native   whether it deals event cards (nativeEvents/host/switch.js)
//   cards    whether it deals the small ones of daily life (lifeCards/deal.js), and lets people have plans of their own (schemes/deal.js); `ai`: whether the game is played with the AI
//   round    the round these days belong to: one from restore point to restore point, however many stretches it takes
//   since    { world, date } where that round began, for "What changed"; else where these days do
const daysOf = ({ world: before, game }, { to, beats = [], land = null, bounds = {}, life = true, social = true, native = false, cards = false, ai = false, playsOut = true, rolls = {}, round = (Number(game.round) || 1) + 1, campaignId = "", since = null } = {}) => {
  const from = clean(game.gameDate), player = clean(game.country), days = diffGameDays(from, to), fired = game.scriptedEventState || {};
  if (!(days > 0)) return { world: before, game, events: [] };
  let world = { ...before, zoneWeather: zoneWeatherFor(before, { seed: campaignId, date: to }) }, bills = false;
  // How weary the wars leave each country, what is paid after them, and what the agreements in force do.
  world = turnWarAndPeace({ world, baseWorld: before, days, date: to, round, players: [player], playsOut });
  world = turnAgreements({ world, days, date: to, round }).world;
  // What the days themselves bring, once: who wins, who leads, the wars. (Told now; the numbers are worked out again at the end, on what his own days left.)
  const calendar = { from, to, beats };
  const first = runDays(before, { ...calendar, fired, land }), real = calendarOn(first.world, { ...calendar, fired, rolls, before, player }), allFired = { ...fired, ...real.fired };
  const given = { wars: [], settled: list(first.settled), standoffs: [], web: list(first.web), ...(first.house?.length ? { house: first.house } : {}) };
  // The projects he pays for.
  if (list(world.projects).length) {
    const had = world.projects, run = advanceProjectsInWorld({ baseWorld: before, world, fromDate: from, toDate: to, host: player, round });
    world = applyProjectOutcomesToWorld({ world: run.world, outcomes: run.outcomes, date: to, round, host: player }).world;
    if (isPersonOwner(world, player)) world = chargeProjectSpending(world, player, personProjectSpending(had, world.projects, player, player), to).world;
  }
  // His streets, then his pay and his bills.
  world = settleSuppliers(settleFights(world, to).world, to).world;
  for (const one of turfPaymentsFor(world.character, from, to)) world = money(world, player, { amount: one.amount, text: `Turf: ${one.name}, ${daysSaid(one.days)}`, date: to, to: one.to, cash: true });
  const trade = settleTrade(world, from, to);
  world = trade.world;
  for (const one of trade.payments) world = money(world, player, { amount: one.amount, text: `${one.text}, ${daysSaid(days)}`, date: to, to: one.to, cash: true });
  world = settleRent(world, player, from, to);
  const paid = settleCharacterPeriod(world, player, from, to), owed = (paid.upkeep || 0) + (paid.regular || 0) + (paid.mortgages || 0), unpaid = Number(paid.unpaid) || 0;
  world = paid.world;
  const billsUnpaid = fortuneOf(world, player) !== null ? unpaid : 0;
  bills = !(unpaid > 0) && owed > 0;
  if (unpaid > 0) world = withUnpaid(world, paid.unpaidOn);
  if (keepsPerson(world)) world = settlePersonDrift(world, { from, to, behind: paid.behind }).world;
  world = settleAges(world, to);
  if (keepsHousehold(world)) for (const one of allowancesFor(world.household, from, to)) world = money(world, player, { amount: one.amount, text: `From ${one.name}, ${daysSaid(one.days)}`, date: to, to: one.to });
  for (const one of giftRoyaltiesFor(world.character, from, to)) world = money(world, player, { amount: one.amount, text: `Royalties: ${one.name}, ${daysSaid(one.days)}`, date: to, to: one.to });
  if (world.character?.builds?.length) world = { ...world, character: withBuildsDone(world.character, to) };
  world = settleCommitments(world, from, to, { player, lines: [] }).world;
  // His days, by his own diary.
  const week = settleSchedule(world, from, to, { events: first.events, leader: leaderOf(world, player), lines: [], player });
  const trained = week.world.character ? withTraining(week.world.character, trainingKept(world, week, from, to), { date: to }) : {};
  world = withMetByPlans(world, trained.character && trained.character !== week.world.character ? { ...week.world, character: trained.character } : week.world);
  const away = week.days.length ? awayDays(world, from, to) : null;
  // His companies, on the days they do their books, and what he has signed.
  const totals = new Map(), takings = aiTakings(world.character, days);
  let staff = [];
  if (keepsVentures(world)) {
    const done = settleBusiness(world, player, { from, to, lines: [], orders: [], days: daysBeside(before, { ...calendar, fired: allFired, land, given }, world) });
    world = done.world;
    staff = done.staffDays;
    for (const [id, pence] of done.totals) totals.set(id, pence);
  }
  for (const one of takings) world = money(world, player, { amount: one.amount, text: `${one.name}, ${daysSaid(one.days)}`, date: to, to: one.identity || "", cash: Boolean(one.cash), company: one.company || "", taxable: !one.cash });
  if (keepsDeals(world)) {
    world = withDealsPaid(world, player, from, to, { leader: leaderOf(world, player) || player }).world;
    world = settlePress(world, to, { before, player }).world;
  }
  // (His companies' tax. His own is taken once, when all of these days is in.)
  world = settleTaxes(world, player, { date: to, own: false }).world;
  world = withCompanyWorths(world, { date: to, deals: (company) => dealsWorth(world, company, { date: to, leader: leaderOf(world, player) || player }) }).world;
  world = settleInvestors(world, from, to, { before, leader: leaderOf(before, player) || player }).world;
  // His research.
  const found = settleResearch(world, player, from, to, { round: round - 1, bounds: normalizeScience(world.science).research.length || keepsScience(world) ? bounds : {} });
  world = holdRivals(found.own ? noteResearchPaid(found.world, found.spent, to, found.days) : found.world, player).world;
  // Space, the Net, and the builders last, when all that came in is in.
  const { world: flown, research } = settleSpace(world, player, from, to, { round });
  world = flown;
  const net = settleNet(world, player, from, to, { unseen: true });
  world = settleUses(net.world, player, from, to, { before: world }).world;
  world = settleTaxes(world, player, { date: to, from }).world;
  world = settleBuilding(world, player, from, to).world;
  // His people.
  const nights = settleArrangements(world.household, from, to, { skip: away, apart: apartOn(world) });
  if (nights.nights.length) world = { ...world, household: nights.household };
  if (world.household && world.phone) world = { ...world, household: withContactsTexted(world.household, normalizePhone(world.phone).threads) };
  if (keepsPerson(world)) world = settleMirrors(settleCults(world, from, to).world, from, to, { round }).world;
  world = withHouseholdStats(settleFamily(settleExpecting(world, from, to).world, from, to, { player }), player);
  // What it made of him, and his own summary of it.
  const growing = { to, player };
  world = grown(before, world, { ...growing, from, bills, wars: false, away: false }).world;
  const grownThrough = world;
  world = withRecordChange(before, world, { source: "Time", undoable: false, date: to, round: round - 1, player });
  const recap = buildRecap({ before, after: world, ventureTotals: totals, unpaid: Math.min(billsUnpaid, owesInAll(world.character)), research, from, to });
  if (recap) world = { ...world, schedule: withRecap(world.schedule, recap) };
  if (life) world = tidyLife(world, to);
  if (native) {
    const options = { campaignId, activeId: campaignId, shared: false };
    const begun = world.nativeEvents ? world : activateNativeEvents(world, { ...game, gameDate: from }, options);
    world = landNativeEvents(begun, { ...game, gameDate: to, round }, from, { ...options, before }).world;
  }
  world = settleFreight(world, to);
  if (cards) world = landLifeCards(world, { player, from, to, seed: campaignId, before, beats, ai }).world;
  if (cards) world = landSchemes(world, { player, from, to, seed: campaignId });
  const lifecycle = advanceInstitutionLifecycleCore({ world, date: to, playerCountry: player, people: [player] });
  world = lifecycle.world;
  // The countries, the votes and the wars, on the world as his days left it.
  if (!world.countrySums) world = { ...world, countrySums: votesBegun({ world: before }, { from, beats }).world.countrySums };
  world = runDays(world, { ...calendar, fired: allFired, land, given: { ...given, staff }, at: before }).world;
  for (const { country } of list(world.countrySums)) world = withSumsYours(withSumsOnRecord(withSumsSaid(world, country, numbersSaid(world, [], country), to), country), country);
  if (world.countrySums === undefined) delete world.countrySums;
  const all = grown({ ...grownThrough, wars: before.wars }, world, growing);
  world = all.grew.length ? { ...all.world, schedule: withBarsAgain(all.world.schedule, before, all.world, { from, to }) } : all.world;
  world = withVotesTold(world, before, { from, to });
  // Big moments of his on Rostra, written by the game.
  if (social) world = withGamePosts(before, world, { from, to, round });
  world = refreshPowerStatusForTurn(world, { date: to, round });
  world = withWhatChanged(since?.world || before, world, { from: since?.date || from, to, round, player });
  const breakthroughs = found.discovered.filter((one) => !one.secret).map((one) => ({
    id: `science-${round}-${named(one.name)}`, date: one.date, title: `${player} learns ${one.name}`,
    description: [breakthroughLead({ ...one, player }, { person: true }), one.description, one.unlocks?.length ? `It opens the way to ${one.unlocks.join(", ")}.` : "", one.effects?.length ? `In effect: ${effectWords(one.effects)}.` : ""].filter(Boolean).join(" "),
    importance: one.tier >= 4 ? "major" : "minor", kind: "world", tags: [breakthroughTag(one)], notable: one.tier >= 3, playerRelated: true, source: "science",
  }));
  // (A vote of the calendar's is known by its id afterwards, as its other events are: the map shows where it was, PoliticalMap/alive/calendar.js.)
  const ofCalendar = ({ vote }) => Boolean(vote) && (VOTES.some(({ id }) => id === vote) || beats.some((beat) => beat?.vote && beat.id === vote));
  const events = [...real.events, ...first.events, ...breakthroughs, ...lifecycle.events].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map((event) => (event.id ? event : { ...event, id: ofCalendar(event) ? `live-vote-${event.vote}` : `live-${event.date}-${named(event.title)}` }));
  return { world: { ...world, simulationHistory: withRow(world.simulationHistory, { from, to, round, events }) }, game: { ...game, gameDate: to, round, ...(Object.keys(real.fired).length ? { scriptedEventState: allFired } : {}) }, events };
};
export const liveDays = (bundle, options) => withSameMap(() => { readIn(bundle.world, bundle.game); return stoppedOf(bundle.world) && options.to > bundle.game.gameDate ? spaceAlone(bundle, options) : daysOf(bundle, options); });
export { statBoundsFrom, flattenStatSheetRows, addGameDays };
