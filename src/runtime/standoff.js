/*! Open Historia — a country that fights back when he demands it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "yes they should fight back but threats should amtter, try to make it seem realistic" (HazePURPLEx, 2026-12-23, 14:58). While a demand
// of his stands (takeover.js, races.js kind "rule"), a government he worries and does not frighten goes for what he has: on the 5th, 13th
// and 21st day after he made it, whatever counts most first, each thing once.
//
//   people   the police break up his movements' marches: some stay away, and the government is liked a little less for it
//   guns     soldiers seize some of his robots, or of the units he designed. They are his again if he takes the country, or calls it off
//   guards   his guards are kept off the streets: worth half as long as it lasts
//   need     the biggest contract is torn up       money    they stop paying one loan
//   inside   his people there are kept out of the room: worth half as long as it lasts
//   him      once they have gone for something of his, they come for him: "lets make it realistic as possible they can try to arrest but
//            ovb you have a lawyner" (15:37). His lawyer has him out in a day or a few, longer where nobody can vote them out, sooner with
//            crowds outside; one of his own he has named is quicker than an ordinary one. More people are behind him for it. If he is
//            abroad there is a warrant, and it waits for him. Nobody arrests a man who leads a country, or one they can't name.
//
// A woman of his in the police, the law or an army takes some of it off him, where she reaches (policeDoor.js, fourDoors.js).
//
// A demand in a name nobody has found out to be his leads them to the crowds and the machines they can see, and to nothing else of his.
// What he threatened he can do while it stands, or within thirty days of being refused: then it is done to the country, and they have
// nothing left to be afraid of. EVERY SIZE HERE IS A FIRST GUESS. Pure, and no chance in it.
import { normalizeCharacter } from "./character.js";
import { normalizeCircle, worksForHim } from "./circle.js";
import { withSumsAt, withSumsBegun } from "./countrySums.js";
import { normalizeDeals, walkAway, withDealsChanged } from "./deals.js";
import { runDays } from "./countryDays.js";
import { caseFalls, COMES_BACK, contractStands, handsBack, neverSeized, outInHalf } from "./fourDoors.js";
import { addGameDays, compareGameDates, diffGameDays, isGameDate } from "./gameDates.js";
import { withThe } from "./hisOffice.js";
import { countriesHeLeads, samePerson } from "./leadersChanged.js";
import { awayOf, canMarchOn, forcesOf, withWarOrder } from "./hisPart.js";
import { behindIt, movementsOf, withFewer } from "./movements.js";
import { isBlank } from "./net/blanked.js";
import { hasPolice, isCovered, leftAlone, marchesSpared, outSameDay, safeAt, safeWithHer, sparedByHer, whoKeeps, whoWarns } from "./policeDoor.js";
import { CONTRACT_SIZES, contractsOf } from "./stateContracts.js";
import { elects } from "./races.js";
import { upThere } from "./schedule.js";
import { behindHim, hiddenAs, GIVES_IN, THREATS, TO_DO_IT } from "./takeover.js";
import { countryNow, homeNow, openVotes, sharesOf } from "./votes.js";
import { normalizeUnits, unitNamed } from "./units.js";
import { withUnitsGone } from "./unitsMade.js";
import { europeIsHis, quietIn } from "./theUnion.js";
import { fleetsOver, needsFromSpace } from "./space/age/aloft.js";
import { dealsOf, withDealsCut } from "./space/age/programmes.js";
import { withFleetsIn } from "./space/age/fleets.js";
import { withSalesCut } from "./space/age/sales.js";
import { armyOf } from "./warForces.js";
import { applyWorkerOp, workersOf } from "./workers.js";

const HIT_DAYS = [5, 13, 21]; // (one they think twice about comes on the last two)
const TAKES = 0.15, HARDER = 0.25, SEIZE_FROM = 10; // of a crowd, and of his robots of a kind; the same where nobody votes them out; how many of a kind there must be
export const HIT_ON = Object.freeze(["people", "guns", "guards", "need", "money", "inside", "him"]);
const OUT_IN = Object.freeze({ votes: { own: 1, ordinary: 3 }, none: { own: 5, ordinary: 14 } }), CROWD = 0.04, RALLY = 0.1; // days held; how many behind him halve it; how many more come

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const count = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)} million` : Math.round(n).toLocaleString("en-GB"));
const named = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
// How hard they go at it: a government nobody can vote out goes further.
const partOf = (world, country) => (elects(world, country) ? TAKES : HARDER);
const isOpen = (entry) => entry?.race?.kind === "rule" && !entry.result && !entry.race.off;
const withRace = (world, id, change) => ({ ...world, votes: list(world.votes).map((entry) => (entry?.id === id ? { ...entry, race: { ...entry.race, ...change } } : entry)) });
export const behindRace = (world, race, date, ahead = 0) => behindHim(world, race.country, { date, player: race.who, as: race.as, threat: race.threat, done: race.done, hits: race.hits, ahead });

// --- What they do ------------------------------------------------------------------------------------------------------------
// Each: (world, race, date) → { world, title, says, what, took? } or null where there is nothing of that to go for.
const HITS = {
  people: (world, race, date) => {
    const most = movementsOf(world).map((one) => ({ one, n: behindIt(world, one, race.country, date).n })).sort((a, b) => b.n - a.n)[0];
    if (!most?.n) return null;
    const fewer = withFewer(world, race.country, partOf(world, race.country), marchesSpared(world, race.country)), there = (now) => movementsOf(now).reduce((sum, one) => sum + behindIt(now, one, race.country, date).n, 0);
    if (isCovered(world) && there(fewer) === there(world)) return { world, title: `Police find nobody at ${most.one.name}'s marches`, says: "They closed the streets and waited all day, and no march came.", what: `police went to ${most.one.name}'s marches and found nobody`, missed: true };
    const next = withSumsAt(fewer, race.country, date, [{ stat: "support", way: "down", size: "small", kind: "heals", what: `Police broke up ${most.one.name}'s marches`, date }]), left = behindIt(next, movementsOf(next).find((one) => one.name === most.one.name), race.country, date).n;
    return { world: next, title: `Police break up ${most.one.name}'s marches`, says: `Hundreds are arrested, and many stay at home after it: ${count(left)} are behind ${most.one.name} now, where ${count(most.n)} were.`, what: `police broke up ${most.one.name}'s marches` };
  },
  guns: (world, race, date) => {
    const about = forcesOf(world, { date }).filter((one) => one.kind !== "guards" && one.free >= SEIZE_FROM), kept = neverSeized(world, race.country), units = about.some((one) => one.kind === "units");
    const took = about.filter((one) => !kept && !safeAt(world, race.country, placeOf(world, one))).map((one) => ({ name: one.name, id: one.id, n: Math.max(1, Math.round(one.free * partOf(world, race.country))), ...(one.kind === "units" ? { unit: true } : {}), ...(placeOf(world, one) ? { at: placeOf(world, one) } : {}), was: wasOf(world, one) }));
    if (about.length && !took.length) return { world, title: units ? "Soldiers come for his fighters and find nobody" : "Soldiers come for his robots and find none", says: "They came at dawn, to empty buildings. The government won't say where it had looked.", what: units ? "soldiers came for the fighters and found nobody" : "soldiers came for the robots and found none" };
    if (!took.length) return null;
    // (Some of his own making may be people.)
    const many = took.reduce((sum, one) => sum + one.n, 0).toLocaleString("en-GB"), fighters = took.some((one) => one.unit), kinds = took.map((one) => one.name), called = named(kinds);
    return { world: withForces(world, took, -1, date), title: fighters ? `Soldiers round up ${many} fighters` : `Soldiers seize ${many} robots`, says: `They came at dawn for the ones called ${called}. The government says it will hold on to them until this is over.`, what: fighters ? `soldiers rounded up ${many} fighters` : `soldiers seized ${many} robots`, took };
  },
  guards: (world, race, date) => (forcesOf(world, { date }).some((one) => one.kind === "guards" && one.free > 0) && !hiddenAs(world, race.as)
    ? { world, title: `${race.as || race.who}'s guards are kept off the streets`, says: "Their licences are suspended for as long as this goes on.", what: "the guards' licences are suspended" } : null),
  need: (world, race, date) => tornUp(world, race, date, false),
  money: (world, race, date) => tornUp(world, race, date, true),
  inside: (world, race) => (hiddenAs(world, race.as) ? null
    : { world, title: `The government looks for whoever is helping ${race.as || race.who}`, says: "Ministers and officials are told to say nothing to anybody. Whoever would speak up for it keeps quiet for now.", what: "whoever would help from inside is kept out of the room" }),
};
// Where those of a kind are, as their job says it: "" for with him.
const placeOf = (world, one) => (one.kind === "robots" ? clean(workersOf(normalizeCharacter(world.character)).find((each) => (each.id || each.name) === one.id)?.job?.place) : "");
// Where he is now, and his lawyer: one of his people he has named, while they are his and well, or an ordinary one ("").
// (On a day before he moved, where he lived then: the days of a turn are gone through once more from where it leaves him.)
const movedLater = (world, date) => list(world?.person?.moves).filter((move) => isGameDate(move?.date) && compareGameDates(move.date, date) > 0 && clean(move.from)).sort((a, b) => compareGameDates(a.date, b.date))[0];
// (Up in space he is in none of them: nobody can take him there. space/age/him.js.)
const whereHeIs = (world, date) => {
  if (upThere(world, date)) return "";
  const later = movedLater(world, date);
  return (later && countryNow(world, later.from)) || countryNow(world, clean(world?.person?.at)) || homeNow(world);
};
const outToday = (world, country, date) => hasPolice(world) && outSameDay(world, country, movedLater(world, date)?.from || world?.person?.at);
export const lawyerOf = (world) => { const name = clean(world?.character?.lawyer), card = name && normalizeCircle(world?.circle).people.find((one) => samePerson(one.name, name)); return card && worksForHim(card) && card.status === "active" ? card.name : ""; };
const crowdsIn = (world, country, date) => movementsOf(world).reduce((sum, one) => sum + behindIt(world, one, country, date).share, 0);
const heldFor = (world, country, date) => { if (outToday(world, country, date)) return 0; const days = OUT_IN[elects(world, country) ? "votes" : "none"][lawyerOf(world) ? "own" : "ordinary"], sooner = [crowdsIn(world, country, date) >= CROWD, outInHalf(world, country, movedLater(world, date)?.from || world?.person?.at)].filter(Boolean).length; return Math.ceil(days / 2 ** sooner); };
// Nobody comes for him there: a woman of his in the police sees to it, or all Europe is his and it is one of the members (theUnion.js).
const nobodyComes = (world, country) => leftAlone(world, country) || quietIn(world, country);
// Nor can they find him where the cameras are blank.
const unseen = (world, country, date) => whereHeIs(world, date) === country && isBlank(world, country, movedLater(world, date)?.from || world?.person?.at);
const cameForHim = (world, race, date) => {
  if (hiddenAs(world, race.as) || !list(race.hits).length || countriesHeLeads(world, race.who).length) return null;
  const { country, who } = race;
  if (nobodyComes(world, country) || unseen(world, country, date)) return null;
  if (whereHeIs(world, date) !== country) return { world, title: `${upper(withThe(country))} puts out a warrant for ${who}`, says: "He'll be arrested the moment he sets foot there, the government says.", what: "there is a warrant out for him", warrant: true };
  const more = crowdsIn(world, country, date) > 0, next = more ? withSumsAt(withFewer(world, country, -RALLY), country, date, [{ stat: "support", way: "down", size: "small", kind: "heals", what: `${who} was arrested`, date }]) : world, days = heldFor(world, country, date);
  return { world: next, title: days ? `${who} is arrested` : `${who} is arrested, and out the same day`, says: `Police take him in for questioning over his demand, and his lawyer ${days ? "is on the way" : "has him home by the evening"}.${more ? " Crowds gather outside, and there are more of them by the hour." : ""}`, what: "police arrested him", held: { from: date, until: addGameDays(date, days) } };
};
HITS.him = cameForHim;
const withHeld = (world, id, change) => ({ ...world, votes: list(world.votes).map((entry) => (entry?.id === id ? { ...entry, race: { ...entry.race, held: { ...entry.race.held, ...change } } } : entry)) });
// (Nobody holds the man who has just been handed the country.)
const isHeld = ({ race, result } = {}, date) => race?.kind === "rule" && Boolean(race.held) && !race.held.out && result?.side !== race.who && compareGameDates(race.held.until, date) > 0;
// While they have him: { from, until, lawyer, country, id }, or null. And out of it before then, by an Action or his word.
export const heldNow = (world, date) => { const entry = list(world?.votes).findLast((one) => isHeld(one || {}, date)); return entry ? { ...entry.race.held, lawyer: lawyerOf(world), country: entry.race.country, id: entry.id } : null; };
export const withHimOut = (world, date) => { const held = heldNow(world, date); return held ? { world: withHeld(world, held.id, { until: date, out: date }), note: "He's out" } : { world, problem: "Nobody is holding you." }; };
// What a country has against him over a demand of his: a warrant that stands, or the police holding him today. [{ id, country, held }]
export const againstHim = (world, date) => list(world?.votes).flatMap((entry) => { const { race, result } = entry || {}, held = isHeld(entry || {}, date); return race?.kind === "rule" && result?.side !== race.who && (held || (!race.off && list(race.hits).some((one) => one.warrant && !one.lost))) ? [{ id: entry.id, country: race.country, held }] : []; });
// And one of them gone today: he is out, and no warrant of theirs is left.
export const withCaseGone = (world, id, date) => {
  const entry = list(world?.votes).find((one) => one?.id === id), out = entry && isHeld(entry, date) ? withHeld(world, id, { until: date, out: date }) : world;
  return entry ? withRace(out, id, { hits: list(entry.race.hits).map((one) => (one.warrant && !one.lost ? { ...one, lost: date } : one)) }) : world;
};
// The lawyer he names, who is on it from today if they are holding him. "": an ordinary one.
export const withLawyer = (world, name, date) => {
  const card = clean(name) && normalizeCircle(world?.circle).people.find((one) => samePerson(one.name, name));
  if (clean(name) && !(card && worksForHim(card))) return { world, problem: `${clean(name)} isn't one of your people, so they can't be your lawyer.` };
  const next = { ...world, character: { ...normalizeCharacter(world.character), lawyer: card ? card.name : "" } }, held = heldNow(next, date);
  const until = held && addGameDays(date, heldFor(next, held.country, date));
  return { world: held && compareGameDates(until, held.until) < 0 ? withHeld(next, held.id, { until }) : next, note: card ? `${card.name} is your lawyer` : "An ordinary lawyer looks after you" };
};
// The biggest of the contracts, or of the loans. Where they pull out nobody goes short: they had somebody else (stateContracts.js).
const tornUp = (world, race, date, loan) => {
  const deal = hiddenAs(world, race.as) ? null : contractsOf(world?.deals, date, race.country).filter((one) => (one.state.does === "loan") === loan).sort((a, b) => CONTRACT_SIZES[b.state.size] - CONTRACT_SIZES[a.state.size])[0];
  if (!deal) return null;
  if (!loan && contractStands(world, race.country)) return { world, title: `${upper(withThe(race.country))} has to honour its contract with ${deal.venture || race.who}`, says: "The government tried to tear it up, and a court said no the same day.", what: `they tried to tear up the contract for their ${deal.state.does}, and a court said no` };
  const took = [{ deal: deal.id, ...(deal.ends ? { ends: deal.ends } : {}), loan }], deals = normalizeDeals({ ...world.deals, deals: world.deals.deals.map((one) => (one.id === deal.id ? { ...one, status: "off", ends: date, history: [...list(one.history), { date, text: loan ? "They stopped paying" : "They tore it up" }] } : one)) }), whose = deal.venture || race.who;
  return loan ? { world: withDealsChanged(world, deals, date), title: `${upper(withThe(race.country))} stops paying ${whose}`, says: "The money it owes won't be paid while this goes on, the government says.", what: `they stopped paying what they owe ${whose}`, took }
    : { world: withDealsChanged(world, deals, date), title: `${upper(withThe(race.country))} tears up its contract with ${whose}`, says: `Somebody else will look after its ${deal.state.does}, the government says.`, what: `they tore up the contract for their ${deal.state.does}`, took };
};
// Robots and units of his taken, or handed back. What was taken remembers what it was: renamed since, they are the same ones; all sold
// since, those handed back are what he has.
const withForces = (world, rows, way, date) => list(rows).filter((one) => one.name).reduce((next, { name, id, n, unit, was }) => {
  if (unit) {
    const units = normalizeUnits(next.hisUnits), mine = unitNamed(units, id) || unitNamed(units, name);
    if (way < 0) return withUnitsGone(next, name, String(n), { away: awayOf(next, name) }).world;
    return { ...next, hisUnits: mine ? units.map((one) => (one.id === mine.id ? { ...one, made: [...one.made, { count: n, ready: date }] } : one)) : normalizeUnits([...units, { ...was, id, name, made: [{ count: n, ready: date }] }]) };
  }
  const character = normalizeCharacter(next.character), had = workersOf(character).find((one) => one.id === id) || workersOf(character).find((one) => one.name === name);
  if (had) return { ...next, character: applyWorkerOp(character, "count", { name: had.name, quantity: String(Math.max(1, (had.count || 1) + way * n)) }, { date }).character };
  return way < 0 ? next : { ...next, character: normalizeCharacter({ ...character, builds: [...list(character.builds), { ...was, id, name, count: n, status: "ready", worker: true }] }) };
}, world);
const WAS = ["what", "way", "does", "size", "mark", "kind", "badge", "good", "can", "since"];
const wasOf = (world, one) => { const own = one.kind === "units" ? normalizeUnits(world.hisUnits).find((each) => each.id === one.id) : normalizeCharacter(world.character).builds?.find((each) => each.id === one.id || each.name === one.name); return own ? Object.fromEntries(WAS.filter((key) => own[key] !== undefined).map((key) => [key, own[key]])) : {}; };
// A contract or a loan they stopped, running again; one he has ended or signed anew since is left as it is.
const withDealsBack = (world, rows, date, loansOnly) => {
  const back = list(rows).filter((one) => one.deal && (one.loan || !loansOnly));
  if (!back.length || !world.deals) return world;
  return withDealsChanged(world, normalizeDeals({ ...world.deals, deals: list(world.deals.deals).map((deal) => { const one = back.find((each) => each.deal === deal.id); if (!one || deal.status !== "off") return deal; const { ends: _, ...rest } = deal; return { ...rest, status: "accepted", ...(one.ends ? { ends: one.ends } : {}), history: [...list(deal.history), { date, text: "It runs again" }] }; }) }), date);
};
const handedBack = (world, race, date, loansOnly = false) => { const took = list(race.hits).flatMap((one) => list(one.took)).filter((one) => !one.back); return withDealsBack(withForces(world, took, 1, date), took, date, loansOnly); };
// The country is his: so is everything it seized since it last was.
export const allHandedBack = (world, vote) => {
  const made = list(world.votes).filter((entry) => entry?.race?.kind === "rule" && entry.race.country === vote.country && entry.id !== vote.id), last = made.findLastIndex((entry) => entry.result?.side === entry.race.who);
  return [...made.slice(last + 1).filter((entry) => !entry.race.off), vote].reduce((back, entry) => handedBack(back, entry.race, vote.result.date), world);
};

// What they would go for next: what counts most that they haven't gone for and can get at.
const nextHit = (world, race, date) => {
  const rows = behindRace(world, race, date).rows, went = new Set(list(race.hits).map((one) => one.on)), got = (key) => rows.find((one) => one.key === key)?.got || 0;
  // (After that they come for the man himself.)
  const him = went.has("him") ? null : cameForHim(world, race, date);
  if (him) return { on: "him", did: him };
  return HIT_ON.filter((on) => on !== "him" && !went.has(on) && got(on === "guards" ? "guns" : on) > 0).sort((a, b) => got(b === "guards" ? "guns" : b) - got(a === "guards" ? "guns" : a))
    .map((on) => ({ on, did: HITS[on](world, race, date) })).find((one) => one.did) || null;
};
// Whether he is in a country that has a warrant out for him, over a demand that stands or that they refused.
const isWanted = (world, { race, result } = {}, date) => race?.kind === "rule" && !race.off && !race.held && result?.side !== race.who && list(race.hits).some((one) => one.warrant && !one.lost) && whereHeIs(world, date) === race.country && !nobodyComes(world, race.country) && !unseen(world, race.country, date) && !countriesHeLeads(world, race.who).length;
// The days on which they do something, as they take it now.
const daysOf = (race, how) => (how === "fights" ? HIT_DAYS : how === "wavers" ? HIT_DAYS.slice(1) : []).map((n) => addGameDays(race.begun, n));
// The next day time stops for a demand, in a skip from `from`: the first time they hit back, the day they come for him, or the day they
// give in, if any is before its own. { day, on } or null. Found by playing the days ahead as they stand, so that what grows meanwhile
// counts; the same question of the same world is answered once.
const asked = new WeakMap();
export const nextStop = (world, entry, from) => {
  if (!isOpen(entry) || !isGameDate(from) || compareGameDates(entry.race.date, from) <= 0) return null;
  if (!asked.has(world)) asked.set(world, new Map());
  const known = asked.get(world), key = `${entry.id}|${from}`;
  if (!known.has(key)) known.set(key, played(world, entry, from));
  return known.get(key);
};
const STRIDE = 7;
const played = (world, { id, race: was }, from) => {
  let now = world;
  for (let at = from; compareGameDates(at, was.date) < 0;) {
    const week = addGameDays(at, STRIDE), to = compareGameDates(week, was.date) > 0 ? was.date : week;
    now = runDays(now, { from: at, to }).world;
    const entry = list(now.votes).find((one) => one?.id === id), hit = list(entry?.race.hits).slice(list(was.hits).length).find((one, n) => (!list(was.hits).length && n === 0) || (one.on === "him" && !one.warrant));
    if (hit) return { day: hit.date, on: hit.on };
    if (entry?.result) return compareGameDates(entry.result.date, was.date) < 0 ? { day: entry.result.date, on: "gives" } : null;
    at = to;
  }
  return null;
};
const eventOf = (world, race, date, title, description) => ({ date, title, description, importance: "major", kind: "world", tags: [], playerRelated: true, knownBy: [], life: race.country === homeNow(world) ? "country" : "world", concerns: [race.country], impacts: {}, standoff: true });
// What a woman of his in the police tells him, and nobody else.
const wordOfHers = (world, race, date, who, description) => ({ ...eventOf(world, race, date, `A word from ${who}`, description), life: "life", importance: "minor", knownBy: [who] });
// The day before they go for his marches or what he has: she says so, where any of it is safe with her. { who, says }, or null.
const warning = (world, id, date, beats) => {
  const day = addGameDays(date, 1), { race } = list(world.votes).find((entry) => entry.id === id);
  if (!hasPolice(world) || compareGameDates(race.date, day) <= 0 || !HIT_DAYS.some((n) => addGameDays(race.begun, n) === day) || !daysOf(race, howNow(world, id, date, beats)).includes(day)) return null;
  const { on } = nextHit(world, race, day) || {};
  if (on === "people") {
    const spared = sparedByHer(world, race.country), most = movementsOf(world).map((one) => ({ one, n: behindIt(world, one, race.country, date).n })).sort((a, b) => b.n - a.n)[0];
    const kept = movementsOf(world).flatMap((one) => Object.entries(one.backers?.by || {}).flatMap(([province, n]) => (n > 0 && spared(province) > 0 ? [province] : [])));
    return kept.length ? { who: whoWarns(world, race.country, kept), says: `The police go for ${most.one.name}'s marches tomorrow. Wherever she could reach, everybody has been told to stay in.` } : null;
  }
  if (on !== "guns") return null;
  const safe = forcesOf(world, { date }).filter((one) => one.kind !== "guards" && one.free >= SEIZE_FROM && safeWithHer(world, race.country, placeOf(world, one)));
  return safe.length ? { who: whoKeeps(world, race.country, placeOf(world, safe[0])), says: `Soldiers come tomorrow for whatever of his they can find. ${named(safe.map((one) => one.name))} will be somewhere else by then.` } : null;
};
// Held where one of them can have him out, or with a warrant where one can lose it: both today.
const freedToday = (world, date) => list(world?.votes).reduce((done, entry) => {
  const { race } = entry || {}, yesterday = addGameDays(date, -1);
  if (race?.kind !== "rule") return done;
  if (isHeld(entry, date) && isHeld(entry, yesterday) && compareGameDates(race.held.from, date) < 0 && (nobodyComes(world, race.country) || outToday(world, race.country, date))) done.world = withHeld(done.world, entry.id, { until: date });
  if (list(race.hits).some((one) => one.warrant && !one.lost) && nobodyComes(world, race.country)) {
    const hers = leftAlone(world, race.country);
    done.world = withRace(done.world, entry.id, { hits: race.hits.map((one) => (one.warrant && !one.lost ? { ...one, lost: date } : one)) });
    done.events.push(hers ? wordOfHers(world, race, date, whoWarns(world, race.country), `The warrant for him in ${withThe(race.country)} is lost. Nobody there can find it, and nobody is looking.`)
      : eventOf(world, race, date, `${upper(withThe(race.country))} takes back its warrant for ${race.who}`, "No member of the European Union has anything against him any more, the government says."));
  }
  return done;
}, { world, events: [] });
// What was seized, handed back by a court where a woman of his in the law reaches it, a week after or once she does; and another country's warrant for
// him thrown out.
const judgedToday = (world, date) => list(world?.votes).reduce((done, { id, race, result } = {}) => {
  if (race?.kind !== "rule" || race.off || result?.side === race.who) return done;
  const due = (hit) => hit.on === "guns" && compareGameDates(addGameDays(hit.date, COMES_BACK), date) <= 0, by = (row) => (row.name && !row.back ? handsBack(done.world, race.country, row.at) : "");
  const rows = list(race.hits).filter(due).flatMap((hit) => list(hit.took)).filter(by), warrant = list(race.hits).find((one) => one.warrant && !one.lost && compareGameDates(one.date, date) < 0), who = warrant && caseFalls(done.world, race.country);
  if (rows.length) {
    const her = by(rows[0]);
    done.world = withForces(withRace(done.world, id, { hits: race.hits.map((hit) => (due(hit) ? { ...hit, took: list(hit.took).map((row) => (rows.includes(row) ? { ...row, back: date } : row)) } : hit)) }), rows, 1, date);
    done.events.push(wordOfHers(done.world, race, date, her, `A judge says it was never lawful. ${named(rows.map((one) => one.name))} ${rows.length > 1 || rows[0].n > 1 ? "are" : "is"} yours again.`));
  }
  if (who) {
    const now = list(done.world.votes).find((entry) => entry.id === id).race;
    done.world = withRace(done.world, id, { hits: now.hits.map((one) => (one.warrant && !one.lost ? { ...one, lost: date } : one)) });
    done.events.push(wordOfHers(done.world, race, date, who, `The case against him in ${withThe(race.country)} has fallen. No judge there would hear it, and the warrant went with it.`));
  }
  return done;
}, { world, events: [] });
// One day of every demand there is, for the loop (countryDays.js): what they do that day, and the day they give in once he is ahead.
export const standoffsDay = (state, { date, from, beats }) => {
  if (compareGameDates(date, from) <= 0) return state;
  let { world } = state;
  const events = [], notes = [];
  if (hasPolice(world) || europeIsHis(world)) { const freed = freedToday(world, date); world = freed.world; events.push(...freed.events); }
  if (world?.web) { const judged = judgedToday(world, date); world = judged.world; events.push(...judged.events); }
  // (Out, whatever became of the demand meanwhile.)
  for (const { race, result } of list(world?.votes)) if (race?.held?.until === date && isHeld({ race, result }, addGameDays(date, -1))) events.push(eventOf(world, race, date, `${race.who} is out`, "His lawyer has him home, on bail. He says nothing to the cameras on the way."));
  for (const { id } of list(world?.votes).filter((entry) => (isOpen(entry) && compareGameDates(entry.race.date, date) > 0) || isWanted(world, entry, date))) {
    const { race } = list(world.votes).find((entry) => entry.id === id);
    // (One made in the middle of a time skip begins with its end: races.js `after`.)
    if (compareGameDates(date, race.begun) <= 0) continue;
    // (His by another way before the day came: his own army, an election, an Action.)
    if (countriesHeLeads(world, race.who).includes(race.country)) {
      const back = handedBack(world, race, date);
      world = { ...back, votes: back.votes.flatMap((entry) => (entry.id !== id ? [entry] : race.threat ? [{ ...entry, race: { ...race, off: date, ...(race.done ? {} : { moot: true }) } }] : [])) };
      continue;
    }
    // (Back in a country that has a warrant out for him.)
    const back = isWanted(world, { race }, date);
    if (back || (HIT_DAYS.some((n) => addGameDays(race.begun, n) === date) && daysOf(race, howNow(world, id, date, beats)).includes(date))) {
      const hit = back ? { on: "him", did: cameForHim(world, race, date) } : nextHit(world, race, date);
      if (hit?.did) {
        world = withRace(hit.did.world, id, { hits: [...list(race.hits), { date, on: hit.on, what: hit.did.what, ...(hit.did.took ? { took: hit.did.took } : {}), ...(hit.did.warrant ? { warrant: true } : {}), ...(hit.did.missed ? { missed: true } : {}) }], ...(hit.did.held ? { held: hit.did.held } : {}) });
        // (They went for the very thing he threatened them with: nobody calls that a bluff.)
        const now = list(world.votes).find((entry) => entry.id === id).race;
        if (now.threat && !now.done && ["cut", "debt"].includes(now.threat) && !canDo(world, now, date)) world = withRace(world, id, { moot: true });
        events.push(eventOf(world, race, date, hit.did.title, hit.did.says));
        notes.push(`${upper(withThe(race.country))} hits back: ${hit.did.what}`);
      }
    }
    const told = warning(world, id, date, beats);
    if (told) events.push(wordOfHers(world, race, date, told.who, told.says));
    // (They look at where they stand once a week, and on the 1st, when his movements have grown. What he does himself they feel at once.)
    if (date.endsWith("-01") || (diffGameDays(race.begun, date) ?? 1) % 7 === 0) world = soonIfAhead(world, id, date, beats);
  }
  return world === state.world && !events.length ? state : { ...state, world, events: [...state.events, ...events], notes: [...state.notes, ...notes] };
};
// How they are taking one he has made: "gives" once he is ahead, by what he has done as well as by what he has.
export const howNow = (world, id, date, beats = []) => {
  const vote = openVotes(world, { date, beats }).find((one) => one.id === id);
  if (!vote) return "";
  // (What he has done since moves them as what he has does: a nobody who talks half the country round is laughed at no more.)
  const { share } = sharesOf(vote, world)[0], behind = behindRace(world, vote.race, date), stands = (share / Math.max(1, 100 - share)) * behind.takes;
  return share > 50 ? "gives" : behindRace(world, vote.race, date, Math.max(0, stands - behind.sum)).how;
};
// Once he is ahead they have three days left in them, however many there were.
export const soonIfAhead = (world, id, date, beats = []) => {
  const vote = openVotes(world, { date, beats }).find((one) => one.id === id), soon = addGameDays(date, GIVES_IN);
  return vote && compareGameDates(date, vote.race.begun) >= 0 && compareGameDates(vote.date, soon) > 0 && sharesOf(vote, world)[0].share > 50 ? withRace(world, id, { date: soon }) : world;
};

// --- What he said he would do ------------------------------------------------------------------------------------------------
// The demand whose threat he can still carry out in a country: the one that stands, or the last they refused. null for none.
export const threatOpen = (world, country, date) => list(world?.votes).findLast((entry) => entry?.race?.kind === "rule" && entry.race.him && entry.race.country === country && entry.race.threat && !entry.race.done && !entry.race.off && canDo(world, entry.race, date)
  && (!entry.result || (entry.result.side !== entry.race.who && (diffGameDays(entry.result.date, date) ?? 0) <= TO_DO_IT))) || null;
// (What he supplies from space, which no contract is: power, metal, rides, and room at his base.)
const fromAbove = (world, country, date) => needsFromSpace(world, country, date).length > 0 || dealsOf(world, country, date).length > 0;
const canDo = (world, { threat, country }, date) => !["cut", "debt"].includes(threat) || (threat === "cut" && fromAbove(world, country, date)) || contractsOf(world?.deals, date, country).some((deal) => (deal.state.does === "loan") === (threat === "debt"));
const CROWDS = [[0.1, "huge"], [0.04, "large"], [0.01, "medium"], [0, "small"]];
const LESS = Object.freeze({ huge: "large", large: "medium", medium: "small", small: "small" });
const biggest = (deals) => ["huge", "large", "medium", "small"].find((size) => deals.some((deal) => deal.state.size === size)) || "small";
const DO = {
  strike: (world, { country }, date) => {
    const share = movementsOf(world).reduce((sum, one) => sum + behindIt(world, one, country, date).share, 0), size = CROWDS.find(([least]) => share >= least)[1], what = "A strike, and crowds in the streets";
    return { world: withSumsAt(world, country, date, [{ stat: "stability", way: "down", size, kind: "heals", what, date }, { stat: "growth", way: "down", size: LESS[size], kind: "heals", what, date }]), did: "his people are out on strike and in the streets" };
  },
  army: (world, { country, who, as }, date) => {
    // (His fleets over it come down on it with the rest, or by themselves.)
    const ships = fleetsOver(world, country, date).filter((one) => one.do === "stand");
    if (ships.length && canMarchOn(world).includes(country) && !armyOf(world, country).nuclear && !forcesOf(world, { date }).some((one) => one.free > 0)) return { world: withFleetsIn(world, country, date, as || who), did: "his army is on its way in" };
    if (canMarchOn(world).includes(country) && !armyOf(world, country).nuclear) { const sent = withWarOrder(world, { do: "march", country, ...(as ? { as: `${as}'s army` } : {}) }, { date, player: who }); return sent.problem ? { problem: sent.problem } : { world: ships.length ? withFleetsIn(sent.world, country, date, as || who) : sent.world, did: "his robots and guards are on their way in" }; }
    // (Taking over a country with nuclear weapons is no war: they come out onto its streets, where they are. A war with one is his to order under Wars.)
    const soldiers = forcesOf(world, { date }).reduce((sum, one) => sum + (one.free * one.each) / 1000, 0) + ships.reduce((sum, one) => sum + one.soldiers, 0) / 1000, part = soldiers / Math.max(0.1, armyOf(world, country).size), size = part >= 0.5 ? "huge" : part >= 0.1 ? "large" : "medium", what = "Robots and guards on the streets";
    return { world: withSumsAt(world, country, date, [{ stat: "stability", way: "down", size, kind: "heals", what, date }, { stat: "safety", way: "down", size: LESS[size], kind: "heals", what, date }]), did: "his robots and guards hold the streets round the government" };
  },
  cut: (world, { country }, date) => {
    const mine = contractsOf(world?.deals, date, country).filter((deal) => deal.state.does !== "loan");
    const above = fromAbove(world, country, date);
    if (above) world = withDealsCut(withSalesCut(world, country, date), country, date);
    if (!mine.length && above) return { world: withSumsAt(world, country, date, [{ stat: "stability", way: "down", size: "medium", kind: "heals", what: "They went without what he supplied", date }]), did: "he cut off what he supplied" };
    if (!mine.length) return { problem: "There's nothing of yours left there to cut off." };
    const next = withDealsChanged(world, mine.reduce((deals, deal) => walkAway(deals, deal.id, { date }), world.deals), date);
    return { world: withSumsAt(next, country, date, [{ stat: "stability", way: "down", size: LESS[biggest(mine)], kind: "heals", what: "They went without what he supplied", date }]), did: `he cut off their ${[...new Set(mine.map((deal) => deal.state.does))].join(" and ")}` };
  },
  debt: (world, { country }, date) => {
    const mine = contractsOf(world?.deals, date, country).filter((deal) => deal.state.does === "loan");
    if (!mine.length) return { problem: "They owe you nothing now." };
    const size = biggest(mine), what = "What it owes was called in";
    return { world: withSumsAt(world, country, date, [{ stat: "money", way: "down", size, kind: "heals", what, date }, { stat: "stability", way: "down", size: LESS[size], kind: "heals", what, date }]), did: "he called in what they owe, and nobody else will lend to them" };
  },
};
// He does what he said: { world, note } or { world, problem }.
export const withThreatDone = (world, country, { date = "", beats = [] } = {}) => {
  const entry = threatOpen(world, country, date);
  if (!entry) return { world, problem: `You've no threat standing against ${withThe(country)}.` };
  const done = DO[entry.race.threat](withSumsBegun(world, country, date), entry.race, date);
  if (done.problem) return { world, problem: done.problem };
  return { world: soonIfAhead(withRace(done.world, entry.id, { done: date, did: done.did }), entry.id, date, beats), note: `${entry.race.as || entry.race.who} did it: ${done.did}` };
};
// He says what follows, of a demand he made already without a word of it.
export const withThreat = (world, entry, threat, { date = "", beats = [] } = {}) => {
  if (!behindRace(world, entry.race, date).can.includes(threat)) return { world, problem: "You've nothing there to do that with, so they wouldn't believe it." };
  return { world: soonIfAhead(withRace(world, entry.id, { threat }), entry.id, date, beats), note: `${entry.race.as || entry.race.who} says that if they refuse, ${THREATS[threat].said}` };
};
// Called off. What they seized is handed back, and they pay what they owe again. A threat he made is remembered, done or not, and so is
// the cell he is in.
export const withCalledOff = (world, entry, date) => {
  const { race } = entry, next = handedBack(world, race, date, true), kept = race.threat || isHeld(entry, date);
  return { ...next, votes: list(next.votes).flatMap((one) => (one?.id !== entry.id ? [one] : kept ? [{ ...one, race: { ...race, off: date } }] : [])) };
};
export const threatKey = (said) => { const key = clean(said).toLowerCase(); return Object.hasOwn(THREATS, key) ? key : ""; };
// What the AI is told of it, beside what is behind him. i18n-ignore.
export const standoffText = (race) => [
  race.threat ? ` He says that if they refuse, ${THREATS[race.threat].said}${race.done ? `; since ${race.done} it is so` : ""}.` : "",
  list(race.hits).length ? ` They've hit back: ${race.hits.map((one) => one.what).join("; ")}.` : "", " What they do to him for it is the game's to tell.",
].join("");
// He is in a country that has a warrant out for him, over a demand they refused: they come for him the next day. The day, or "".
export const wantedOn = (world, from) => (isGameDate(from) && list(world?.votes).some((entry) => entry?.result && isWanted(world, entry, from)) ? addGameDays(from, 1) : "");
// The same of him in a cell, wherever the demand stands. "" where he is free.
export const heldText = (world, date, { chat = false } = {}) => { const held = heldNow(world, date); return held ? `[In custody] The police in ${withThe(held.country)} have had him since ${held.from}${held.lawyer ? `; ${held.lawyer} is his lawyer` : "; he has an ordinary lawyer"}, who has him out on ${held.until}, on bail. Till then he goes nowhere, sees his lawyer and has his calls, and his people carry on without him.${chat ? " If something in this chat gets him out sooner: [STAND] do: out. If he takes one of his own people for his lawyer: [STAND] do: lawyer | who: <their name>." : ""}` : ""; };

// --- As it was told -----------------------------------------------------------------------------------------------------------
// A turn tells what they did before all that his Actions change is on the record: he may have left the country, or doubled his robots.
// `events`, the turn's, with what they did put right by the days as the record has them: `told` the first telling's, `real` the last's.
// `made`: a new event as the turn keeps one.
export const isStandoff = (event) => event?.standoff === true;
export const standoffsPutRight = (events, told, real, made = (event) => event) => {
  const is = (a, b) => a.date === b.date && a.title === b.title, same = (a, b) => is(a, b) && a.description === b.description, wrong = list(told).filter((one) => !list(real).some((each) => same(one, each)));
  let right = list(real).filter((one) => !list(told).some((each) => same(one, each)));
  if (!wrong.length && !right.length) return events;
  const next = events.flatMap((event) => {
    if (!wrong.some((one) => is(one, event))) return [event];
    const instead = right.find((one) => one.date === event.date);
    right = right.filter((one) => one !== instead);
    return instead ? [{ ...event, title: instead.title, description: instead.description }] : [];
  });
  // (Each in its place by its day.)
  for (const event of right.map(made)) next.splice(next.findLastIndex((one) => !isGameDate(one?.date) || compareGameDates(one.date, event.date) <= 0) + 1, 0, event);
  return next;
};
