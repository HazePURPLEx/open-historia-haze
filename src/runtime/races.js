/*! Open Historia — standing for something himself, and his country's elections © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Stand and win: a seat, a party, a leadership, Number 10, won region by region on the map" (docs/integration/the-map/README.md, step
// 6; politics-rework/plan.md, "Four ways to the top"), and "a skip should stop on election days so it plays out" (HazePURPLEx,
// 2026-12-22): home's own general election is a day time stops for, from what the country's record says of the next one.
//
// Each is a vote like the calendar's (votes.js): sides that stand somewhere, what he does moves them, time stops on the day, and
// whoever is ahead has won. No dice, and nobody can be told he may not stand. What is different is only where the sides come from:
//
//   council     a seat on a town's council        him, or whoever he puts up, against the parties of that place; six weeks
//   parliament  a seat in parliament for a place  the same; eight weeks
//   party       to lead a party                   against its own people; ten weeks. Lead the one in power and the country is his that day
//   country     the general election              the parties as the record has them, on its own day. Its leader is the winner's
//   rule        a country, vote or no vote        he demands it of its government, with what he has behind him (takeover.js): it gives in
//                                                 within three days, or holds out for thirty
//
// Saved with the votes (world.votes), so going back, undoing and sharing keep it as they keep them:
//   { id, race: { kind, country, place, town, party, who, him, title, date, begun, sides, government, president, own, left, then }, pushes, result }
// `own`: a party of his own, his from the day he founded it. `left`: the day he gave the seat up. An election is saved only once it is
// touched or over; until then it is read from the record. What he holds is what he won and hasn't left: seatsOf. Pure.
import { readingWorld } from "./worldLookups.js";
import { addGameDays, compareGameDates, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { electionObligationOf } from "./electionSchedule.js";
import { doorsBehind, withBehind, withoutBehind } from "./fromBehind.js";
import { gripOf } from "./grip.js";
import { holdOf } from "./theHouse.js";
import { castOf } from "./inPower/index.js";
import { withThe } from "./hisOffice.js";
import { countriesHeLeads, frontedFor, HEADS, hisOffices, leaderOf, PLAIN, samePerson, withOfficeGivenUp, withOfficesLeft } from "./leadersChanged.js";
import { movementsNow } from "./movements.js";
import { personStatValue } from "./person.js";
import { getPoliticalProfile, getPoliticalProfileKey, isParliamentarySystem } from "./politicalActors.js";
import { applyPoliticalActorOperation, withOwnPolitics } from "./politicalActorOps.js";
import { withCountriesNow } from "./countryNow.js";
import { oneSaid } from "./countrySaid.js";
import { resolveScriptedPolityIdentity } from "./polityIdentity.js";
import { withSumsAt, withSumsBegun } from "./countrySums.js";
import { dayOf, figuresOf } from "./regions/figures.js";
import { citiesIn, placeNamed, provinceTable } from "./regions/provinces.js";
import { HIT_ON, allHandedBack, behindRace, withHimOut, withLawyer, threatKey, threatOpen, withCalledOff, withThreat, withThreatDone } from "./standoff.js";
import { THREATS, answerOf, behindHim, behindText, hiddenAs } from "./takeover.js";
import { VOTES } from "./votes.js";
import { goesOn, isAbout, isGone, laterElection, laterParty, laterVote, LATER_COUNTRIES, LATER_DAYS, partiesMissing, stillWho, takesOver, termsSpent } from "./votesLater.js";
import { takenByHim } from "./wars.js";

export const KINDS = Object.freeze(["council", "parliament", "party", "country", "rule"]);
const THEM = "The government"; // the other side of a demand
export const OTHERS = "Others"; // everybody else in a vote: nobody pushes for it, and it wins nothing
const DAYS = Object.freeze({ council: 42, parliament: 56, party: 70 });
// How much more a thing he does counts where fewer people vote.
const SCALE = Object.freeze({ council: 5, parliament: 3, party: 3, country: 1, rule: 1 });
const WEEKS_LEFT = 14;
const SIDES_MOST = 7, LEAST = 3, MOST = 75;
const TERM = Object.freeze({ "United States": 4, Germany: 4, Japan: 4, Australia: 3, "New Zealand": 3, Sweden: 4, Spain: 4, Netherlands: 4 }), TERM_USUAL = 5;
// What a seat is called there; anywhere else by plain words. i18n-ignore: titles, kept with the save.
const SEATS = Object.freeze({
  "United Kingdom": { parliament: ["MP", "Parliament"] }, "United States": { parliament: ["Member of Congress", "Congress"] }, France: { parliament: ["Deputy", "the National Assembly"] },
  Germany: { parliament: ["Member of the Bundestag", "the Bundestag"] }, Russia: { parliament: ["Member of the Duma", "the Duma"] },
});
const seatWords = (country, kind) => (kind === "council" ? ["Councillor", "the council"] : SEATS[country]?.parliament || ["Member of parliament", "parliament"]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 120) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const between = (value, least, most) => Math.max(least, Math.min(most, value));
const one = (value) => Math.round(value * 10) / 10;
const countryNow = (world, name) => (clean(name) ? resolveScriptedPolityIdentity(world, clean(name)) || getPoliticalProfileKey(world, clean(name)) || "" : "");
// The country a line is about: the one it names, or his home where it names none.
const aboutCountry = (world, name) => (clean(name) ? countryNow(world, name) : countryNow(world, world?.person?.home));
const partiesOf = (world, country) => list(getPoliticalProfile(world, country)?.parties);
// (A party by its name or its short one: "the Labour Party" is the Labour Party, and no new one beside it.)
const bare = (value) => fold(value).replace(/^the /, "");
const partyNamed = (world, country, name) => oneSaid(partiesOf(world, country), (party) => [party.name, party.shortName], name, country);
// Whether a country votes anybody in at all, by its own record.
export const elects = (world, country) => Boolean(country) && getPoliticalProfile(world, country)?.politicalSystem?.representation === "electoral";
export const governed = (world, country) => Boolean(country) && Boolean(getPoliticalProfile(world, country)?.politicalSystem?.representation);
const ruling = (world, country) => { const government = getPoliticalProfile(world, country)?.government || {}; return partiesOf(world, country).filter((party) => party.ruling || list(government.rulingPartyIds).includes(party.id)); };

// --- Saved ---------------------------------------------------------------------------------------------------------------
// What they took of his: robots and units by number, with what they were, where, and the day a court had them handed back; or a contract by its id.
const tookOf = (rows) => list(rows).flatMap((row) => {
  if (clean(row?.deal, 60)) return [{ deal: clean(row.deal, 60), ...(isGameDate(row.ends) ? { ends: row.ends } : {}), ...(row.loan === true ? { loan: true } : {}) }];
  const n = Math.max(0, Math.trunc(Number(row?.n) || 0)), name = clean(row?.name, 100);
  return name && n ? [{ name, ...(clean(row.id, 80) ? { id: clean(row.id, 80) } : {}), n, ...(row.unit === true ? { unit: true } : {}), ...(clean(row.at, 120) ? { at: clean(row.at, 120) } : {}), ...(isGameDate(row.back) ? { back: row.back } : {}), ...(row.was && typeof row.was === "object" ? { was: row.was } : {}) }] : [];
});
// Of a demand: what he says follows, whether he did it, whether he called it off, and what they did to him for it (standoff.js).
const standoffOf = (raw) => {
  const threat = threatKey(raw.threat), hits = list(raw.hits).filter((one) => isGameDate(one?.date) && HIT_ON.includes(one.on)).map((one) => ({ date: one.date, on: one.on, what: clean(one.what, 200), ...(tookOf(one.took).length ? { took: tookOf(one.took) } : {}), ...(one.missed === true ? { missed: true } : {}), ...(one.warrant === true ? { warrant: true } : {}), ...(one.warrant === true && isGameDate(one.lost) ? { lost: one.lost } : {}) })), held = raw.held && isGameDate(raw.held.from) && isGameDate(raw.held.until) ? { from: raw.held.from, until: raw.held.until, ...(isGameDate(raw.held.out) ? { out: raw.held.out } : {}) } : null;
  return { ...(threat ? { threat } : {}), ...(isGameDate(raw.done) ? { done: raw.done, did: clean(raw.did, 200) } : {}), ...(isGameDate(raw.off) ? { off: raw.off } : {}), ...(raw.moot === true ? { moot: true } : {}), ...(hits.length ? { hits } : {}), ...(held ? { held } : {}) };
};
export const normalizeRace = (raw) => {
  if (!raw || !KINDS.includes(raw.kind) || !clean(raw.country) || !isGameDate(raw.date)) return null;
  const sides = list(raw.sides).map((side) => ({ name: clean(side?.name), start: num(side?.start) ?? 0, ...(clean(side?.short, 40) ? { short: clean(side.short, 40) } : {}), ...(clean(side?.lead, 80) ? { lead: clean(side.lead, 80) } : {}), ...(side?.rest === true ? { rest: true } : {}) })).filter((side) => side.name).slice(0, SIDES_MOST + LED_MOST + 1);
  if (!sides.some((side) => !side.rest)) return null;
  return {
    kind: raw.kind, country: clean(raw.country), date: raw.date, begun: isGameDate(raw.begun) ? raw.begun : raw.date, title: clean(raw.title), who: clean(raw.who), sides,
    ...(raw.him === true ? { him: true } : {}), ...(clean(raw.place) ? { place: clean(raw.place) } : {}), ...(clean(raw.town) ? { town: clean(raw.town) } : {}), ...(clean(raw.party) ? { party: clean(raw.party) } : {}),
    ...(clean(raw.government) ? { government: clean(raw.government) } : {}), ...(raw.president === true ? { president: true } : {}), ...(clean(raw.front) ? { front: clean(raw.front) } : {}), ...(clean(raw.as) ? { as: clean(raw.as) } : {}), ...(raw.own === true ? { own: true } : {}),
    // (One of the big votes after 2016, votesLater.js; `takes`: who takes over from whom, and when.)
    ...(laterVote(raw.later) ? { later: raw.later } : {}), ...(isGameDate(raw.takes?.on) && clean(raw.takes.name) ? { takes: { on: raw.takes.on, name: clean(raw.takes.name), from: clean(raw.takes.from) } } : {}),
    ...(raw.kind === "rule" ? standoffOf(raw) : {}), ...(isGameDate(raw.left) ? { left: raw.left } : {}), ...(clean(raw.then, 200) ? { then: clean(raw.then, 200) } : {}),
  };
};
// The side of a race that is his, or whoever's he put up.
const mineIn = (race) => (race.sides.some((side) => side.name === race.who) ? race.who : race.sides.find((side) => side.name === race.party)?.name || "");

// --- As a vote -----------------------------------------------------------------------------------------------------------
const TOP = { council: "council seat", parliament: "seat" };
// i18n-ignore: a party's name in an English sentence ("the Labour Party", "New Dawn").
export const partyText = (name) => (!/^the\b/i.test(name) && /\b(?:Party|Democrats|Republicans|Front|Union|Movement|Alliance|League|Left|Greens)\b/.test(name) ? `the ${name}` : name);
const spokenOf = (race, country) => {
  if (race.later) { const { name, held } = laterVote(race.later); return { name, held }; }
  const { kind, town, party } = race;
  if (kind === "party") return { name: `Leader of ${partyText(party)}`, held: `the vote to lead ${partyText(party)}` };
  if (kind === "rule") return { name: `The demand for ${withThe(country)}`, held: `the standoff over ${withThe(country)}` };
  if (kind === "country") return race.president ? { name: "Presidential election", held: `the presidential election in ${withThe(country)}` } : { name: "General election", held: `the general election in ${withThe(country)}` };
  const body = seatWords(country, kind)[1];
  return kind === "council" ? { name: `${town} council seat`, held: `the ${TOP.council} in ${withThe(town)}` } : { name: `Seat for ${town}`, held: `the seat in ${body} for ${withThe(town)}` };
};
// What a result is called and means, said once it is known (votes.js resultEvent).
const upper = (text) => text.replace(/^./, (first) => first.toUpperCase());
const toldOf = (race, country) => Object.fromEntries(race.sides.filter((side) => !side.rest).map(({ name, short }) => {
  // (`says`: the whole of it, where "has won" would be the wrong words.)
  if (race.kind === "rule") return [name, name === THEM ? { title: `${upper(withThe(country))} holds out against ${race.as || race.who}`, then: race.threat ? `${race.as || race.who} had said that if they refused, ${THREATS[race.threat].said.replace(" will ", " would ")}${race.done ? ", and it was no bluff" : ""}` : "", says: `The day came and the government of ${withThe(country)} did not give in. Nothing changes hands.` } : { title: `${upper(withThe(country))} gives in to ${race.as || race.who}`, then: race.then || "", says: `The government of ${withThe(country)} has given in to ${race.as || race.who}.` }];
  if (race.later) return [name, { title: laterVote(race.later).won(short || name), half: laterVote(race.later).won(short || name, true), then: race.then || "" }];
  if (race.kind === "country") return [name, { title: race.president && name === race.who ? `${name} wins the presidential election` : `${short || name} win the ${race.president ? "presidential" : "general"} election`, then: race.then || "" }];
  const mine = name === race.who;
  return [name, mine ? { title: `${name} elected ${race.title}`, then: race.then || `${name} is now ${race.title}` } : { title: race.kind === "party" ? `${name} to lead ${partyText(race.party)}` : `${short || name} win in ${race.town}`, then: `${race.who} is not elected` }];
}));
// A race as votes.js reads any vote. `entry`: what is saved of it, or what the record says is coming.
export const raceVote = (entry, country = entry.race.country) => {
  const race = entry.race;
  return {
    id: entry.id, race, beat: "", beats: {}, country, date: race.date, sides: race.sides, scale: SCALE[race.kind], mine: mineIn(race), real: laterVote(race.later)?.real || mineIn(race) || race.sides[0].name,
    ...spokenOf(race, country), told: toldOf(race, country), ...(race.government ? { government: race.government } : {}), ...(race.president ? { president: true } : {}), ...(laterVote(race.later)?.known ? { known: laterVote(race.later).known } : {}),
  };
};

// --- The general election ------------------------------------------------------------------------------------------------
// Whether a vote for its parliament says who governs; else its own day says who is president.
const picks = (world, country, kind) => { const system = getPoliticalProfile(world, country)?.politicalSystem; return kind === "head-of-state" || kind === "head-of-government" ? "president" : isParliamentarySystem(system) ? "government" : ""; };
const WINDOW_MOST = 100; // an election only known to be some time in a year is on no day yet
// The parties as they stand now, and everybody else: the biggest, and one that he or somebody of his leads however small it is.
const LED_MOST = 2;
const standingIn = (world, country) => {
  const led = new Set(seatsOf(world).filter((seat) => seat.kind === "party" && seat.country === country).map((seat) => fold(seat.party)));
  const rows = partiesOf(world, country).map((party) => ({ name: party.name, ...(clean(party.shortName) && party.shortName !== party.name ? { short: clean(party.shortName, 40) } : {}), start: num(party.support?.percent) ?? 0 })).filter((row) => row.start > 0).sort((a, b) => b.start - a.start).filter((row, at) => at < SIDES_MOST || led.has(fold(row.name))).slice(0, SIDES_MOST + LED_MOST), sum = rows.reduce((all, row) => all + row.start, 0);
  if (!rows.length) return [];
  return sum >= 99.5 ? rows.map((row) => ({ ...row, start: one((100 * row.start) / sum) })) : [...rows, { name: OTHERS, start: one(100 - sum), rest: true }];
};
// (The party he leads has his own name behind it: up to six points more for somebody the whole world knows, off the others by their size.)
const KNOWN_FROM = 20, HIS_NAME = 0.08;
const withHisName = (world, country, sides) => {
  const led = hisSeats(world, country).find((seat) => seat.kind === "party")?.party, more = led ? Math.max(0, (Number(personStatValue(world, "Public profile")) || 0) - KNOWN_FROM) * HIS_NAME : 0, his = more ? sides.find((side) => fold(side.name) === fold(led)) : null;
  return his ? sides.map((side) => ({ ...side, start: one(side === his ? Math.min(99, side.start + more) : (side.start * (100 - Math.min(99, his.start + more))) / Math.max(1, 100 - his.start)) })) : sides;
};
// One of the big votes after 2016. A party that somebody of his leads there is in it too, with who backs it, off the others by their size.
const startedAs = (world, country) => LATER_COUNTRIES.find((name) => name === country) || LATER_COUNTRIES.find((name) => countryNow(world, name) === country) || "";
const laterRace = (world, country, { row, date, sides: usual }) => {
  // (By the name the party has in this vote, whatever it is called by now.)
  const inIt = (name) => usual.find((side) => side.name === name || (fold(laterParty(world, country, row, side.name)?.name) === fold(name)))?.name || name;
  const led = seatsOf(world).filter((seat) => seat.kind === "party" && seat.country === country).map((seat) => ({ ...seat, party: inIt(seat.party) })), sides = row.president ? usual : usual.map((side) => { const seat = led.findLast((one) => one.party === side.name); return seat ? { ...side, lead: seat.who } : side; }), more = row.president ? [] : partiesOf(world, country).filter((party) => led.some((seat) => fold(seat.party) === fold(party.name)) && !sides.some((side) => side.name === party.name) && num(party.support?.percent) > 0);
  const taken = more.reduce((sum, party) => sum + party.support.percent, 0), left = (100 - Math.min(90, taken)) / 100, stand = sides.map((side) => ({ ...side, start: taken ? one(side.start * left) : side.start }));
  const all = withHisName(world, country, [...stand, ...more.map((party) => ({ name: party.name, ...(clean(party.shortName) && party.shortName !== party.name ? { short: clean(party.shortName, 40) } : {}), start: one(party.support.percent) }))]);
  const rest = one(100 - all.reduce((sum, side) => sum + side.start, 0)), party = led.find((seat) => seat.him)?.party || "";
  return { id: row.id, pushes: [], race: { kind: "country", country, date, begun: date, title: headTitle(world, country), who: "", sides: rest > 0 ? [...all, { name: OTHERS, start: rest, rest: true }] : all, ...(row.president ? { president: true } : {}), ...(party ? { party } : {}), later: row.id } };
};
// The next general election of a country, from its record: null where it has none, no day for it, or the calendar has a vote of its own.
// `calendar`: whether this game's goes on past 2016, so that the big votes after it are held as they were (votesLater.js).
export const electionOf = (world, country, { calendar = false } = {}) => {
  const profile = country ? getPoliticalProfile(world, country) : null, due = profile?.politicalSystem?.representation === "electoral" ? electionObligationOf(profile.government) : null;
  const later = calendar ? laterElection(world, country, startedAs(world, country), due) : null;
  if (later) return laterRace(world, country, later);
  if (!due || (diffGameDays(due.earliestDate, due.latestDate) ?? WINDOW_MOST) >= WINDOW_MOST) return null;
  if (VOTES.some((vote) => vote.next && fold(vote.country) === fold(country) && vote.date >= due.earliestDate && vote.date <= due.latestDate)) return null;
  const sides = withHisName(world, country, standingIn(world, country));
  if (sides.length < 2) return null;
  const how = picks(world, country, due.kind), governs = ruling(world, country)[0]?.name, party = seatsOf(world).find((seat) => seat.kind === "party" && seat.country === country)?.party || "";
  return { id: `election:${country}:${due.latestDate}`, pushes: [], race: {
    kind: "country", country, date: due.latestDate, begun: due.latestDate, title: how === "president" ? presidentTitle(world, country) : headTitle(world, country), who: "", sides, ...(how === "president" ? { president: true } : {}), ...(party ? { party } : {}),
    ...(sides.some((side) => side.name === governs) ? { government: governs } : {}),
  } };
};
// A saved election as the record has it now: its day, and where each side starts. One that is over stays as it was.
const refreshed = (world, entry, country) => {
  if (entry.race.kind === "rule" && !entry.result) { const behind = behindRace(world, { ...entry.race, country }, dayOf(world)); return { ...entry, race: { ...entry.race, behind: behindText(behind), sides: [{ name: entry.race.who, ...(behind.hidden ? { short: entry.race.as } : {}), start: behind.share }, { name: THEM, start: one(100 - behind.share) }] } }; }
  if (entry.race.kind !== "country" || entry.result) return entry;
  const now = electionOf(world, country, { calendar: Boolean(entry.race.later) });
  if (entry.race.later && now?.id !== entry.id) {
    // (One he stands in goes with the record, where that has it on another day.)
    const due = entry.race.who ? electionObligationOf(getPoliticalProfile(world, country)?.government) : null;
    return due && (compareGameDates(entry.race.date, due.earliestDate) < 0 || compareGameDates(entry.race.date, due.latestDate) > 0) ? { ...entry, race: { ...entry.race, date: due.latestDate } } : entry;
  }
  if (!now) return entry;
  const ours = entry.race.sides.filter((side) => side.name === entry.race.who), rows = now.race.sides.filter((side) => side.name !== entry.race.party || !ours.length);
  // (A candidate of his for president stands where the party he stands for would, or takes from all of them.)
  const taken = ours.reduce((sum, side) => sum + side.start, 0), rest = rows.reduce((sum, side) => sum + side.start, 0) || 1;
  const sides = ours.length ? [...ours, ...rows.map((side) => ({ ...side, start: one((side.start * (100 - taken)) / rest) }))] : now.race.sides;
  return { ...entry, race: { ...now.race, ...(ours.length ? { who: entry.race.who, him: entry.race.him, party: entry.race.party } : {}), sides } };
};
// Whether any of them can fall on a day, by the days alone: asked on every day of a skip, and most have none.
export const raceDay = (world, on, { calendar = false } = {}) => {
  const dueOn = (country) => electionObligationOf(getPoliticalProfile(world, country)?.government)?.latestDate === on;
  return (calendar && LATER_DAYS.has(on)) || list(world?.votes).some((entry) => entry?.race && !entry.result && (entry.race.date === on || (entry.race.kind === "country" && dueOn(entry.race.country)))) || Boolean(clean(world?.person?.home) && dueOn(world.person.home));
};
// Every race there is: those saved, as votes, and home's next election. `kept`: normalizeVotes' own.
// `on`: only which are on that day is asked, and nothing is worked out for a demand on another.
// `calendar`: the big votes after 2016 are there too, each as its country's next.
export const racesOf = (world, kept, home, { on = "", calendar = false } = {}) => {
  // (One he had a hand in, of a country that has since become his: it holds no such vote.)
  const held = (entry) => !entry.race.later || entry.result || entry.race.who || electionOf(world, countryNow(world, entry.race.country), { calendar: true })?.id === entry.id;
  const mine = kept.filter((entry) => entry.race && !entry.race.own && !entry.race.off && held(entry)).map((entry) => { const country = countryNow(world, entry.race.country), now = on && entry.race.kind === "rule" && entry.race.date !== on ? entry : refreshed(world, entry, country); return { ...raceVote(now, country), pushes: entry.pushes, ...(entry.result ? { result: entry.result } : {}) }; });
  const asked = calendar && (!on || LATER_DAYS.has(on)) ? LATER_COUNTRIES.map((name) => countryNow(world, name)).filter((country) => country && country !== home) : [];
  const next = [home, ...asked].filter((country) => country && !mine.some((vote) => vote.race.kind === "country" && vote.country === country && !vote.result))
    .map((country) => [country, electionOf(world, country, { calendar })]).filter(([country, entry]) => entry && (country === home || entry.race.later) && !mine.some((vote) => vote.id === entry.id));
  return next.length ? [...mine, ...next.map(([country, entry]) => ({ ...raceVote(entry, country), pushes: [] }))] : mine;
};

// --- What he holds ----------------------------------------------------------------------------------------------------------
// The seats won and not left, his own and those of people he put up: [{ id, kind, country, place, town, party, title, who, him, since }].
export const seatsOf = (world) => [
  ...list(world?.votes).flatMap((entry) => {
    const race = entry?.result && normalizeRace(entry.race);
    return race && !["country", "rule"].includes(race.kind) && !race.left && race.who && entry.result.side === race.who ? [{ id: entry.id, kind: race.kind, country: race.country, place: race.place || "", town: race.town || "", party: race.party || "", title: race.title, who: race.who, him: race.him === true, since: entry.result.date }] : [];
  }),
  // (A council or Commons seat won in the days of the old career pages.)
  ...list(world?.domesticPolitics?.countries).flatMap((row) => list(row?.careers).filter((career) => career?.stage === "serving").map((career) => ({
    id: `career:${career.id || career.personId}`, kind: career.officeId === "council" ? "council" : "parliament", country: clean(row.polity), place: "", town: clean(career.jurisdiction || career.constituency), party: "", who: clean(career.name), him: true, since: "",
    title: `${seatWords(row.polity, career.officeId === "council" ? "council" : "parliament")[0]}, ${clean(career.jurisdiction || career.constituency)}`,
  }))),
];
export const hisSeats = (world, country = "") => seatsOf(world).filter((seat) => seat.him && (!country || fold(seat.country) === fold(country)));
// i18n-ignore: told to the AI. "" for one who holds nothing.
export const seatsText = (world) => { const seats = hisSeats(world); return seats.length ? `He is ${seats.map((seat) => `${seat.title}${seat.party && seat.kind !== "party" ? ` (${seat.party})` : ""}`).join(" and ")}.` : ""; };
// Those of a party who are still about, whoever counts for most first.
const peopleOf = (world, country, name, date) => {
  const gone = [...list(getPoliticalProfile(world, country)?.died), ...list(world?.circle?.people).filter((card) => card?.status === "dead" || card?.status === "retired").map((card) => card.name)];
  return castOf(country, date).filter((person) => fold(person.party) === fold(name) && !gone.some((other) => samePerson(other, person.name))).sort((a, b) => b.weight - a.weight);
};
// Who leads a party: him, or whoever he put there; the country's leader, of the one in power; whoever the record says; or as the people
// in power have it.
export const partyLeader = (world, country, name, date = "") => {
  const seat = seatsOf(world).findLast((each) => each.kind === "party" && fold(each.country) === fold(country) && bare(each.party) === bare(name));
  if (seat) return seat.who;
  const party = partyNamed(world, country, name), said = clean(party?.leader?.name || (typeof party?.leader === "string" ? party.leader : ""));
  return (ruling(world, country)[0]?.name === name && leaderOf(world, country).name) || (isAbout(world, country, said) ? said : "") || peopleOf(world, country, name, date).find((person) => person.leadsParty)?.name || "";
};
// What whoever leads a country is called, also while nobody does.
const headTitle = (world, country) => leaderOf(world, country).title || (picks(world, country, "legislative") ? HEADS[country] || "Prime Minister" : "President");
// Where a head of government leads the country, a vote for its president is for the other office (Austria's Chancellor, Portugal's Prime Minister).
// Where the record has no title for whoever is president, he isn't elected "Head of state" (Brazil, Kenya).
const besideHead = (world, country) => leaderOf(world, country).office === "headOfGovernment";
const presidentTitle = (world, country) => (besideHead(world, country) || headTitle(world, country) === PLAIN.headOfState ? "President" : headTitle(world, country));

// --- Standing ---------------------------------------------------------------------------------------------------------------
// How far a name carries by itself: how known he is, and how much of a say he has there. Of somebody he puts up, how much they count.
const FAME = 0.3, GRIP = 0.25;
const pullOf = (world, country, { him, who, date, beats, player }) => {
  const grip = gripOf(world, country, { date, beats, player }).value;
  return him ? (Number(personStatValue(world, "Public profile")) || 0) * FAME + grip * GRIP : 5 + (castOf(country, date).find((person) => samePerson(person.name, who))?.weight || 0) * 3 + grip * 0.15;
};
// Who the people of a place back; the country's own, where nobody has counted there.
const backing = (world, country, place, date) => {
  const from = place ? place.split("|")[0] : "", rows = from ? figuresOf(world, from, date).at.get(place)?.backs || [] : [];
  const short = (name) => { const said = clean(partyNamed(world, country, name)?.shortName, 40); return said && said !== name ? { short: said } : {}; };
  return (rows.length ? rows : standingIn(world, country).map(({ name, start }) => ({ name, share: start }))).map(({ name, share }) => ({ name, share, ...short(name) }));
};
// His side at `start`, and the rest by their size, the smallest of them together.
const sidesWith = (who, start, rows) => {
  const first = rows.filter((row) => row.name !== OTHERS && row.share > 0).sort((a, b) => b.share - a.share), shown = first.slice(0, 3), sum = rows.reduce((all, row) => all + row.share, 0) || 1, part = (share) => one(((100 - start) * share) / sum), few = part(rows.reduce((all, row) => all + (shown.includes(row) ? 0 : row.share), 0));
  return [{ name: who, start: one(start) }, ...shown.map((row) => ({ name: row.name, ...(row.short ? { short: row.short } : {}), start: part(row.share) })), ...(few > 0 ? [{ name: OTHERS, start: few, rest: true }] : [])];
};
// Whoever leads a party leads no other there, and a seat of his is that party's from then on.
const withPartyOf = (world, race, id, date) => ({ ...world, votes: list(world.votes).map((entry) => {
  const other = entry?.race, held = entry?.id !== id && entry?.result && other && !other.left && other.who === race.who && other.country === race.country && entry.result.side === other.who;
  return !held ? entry : other.kind === "party" ? { ...entry, race: { ...other, left: date } } : { ...entry, race: { ...other, party: race.party } };
}) });
const newId = (world, date) => { const used = new Set(list(world?.votes).map((entry) => entry?.id)); for (let n = 1; ; n += 1) { const id = `race:${date}:${n}`; if (!used.has(id)) return id; } };
const operated = (world, operation) => {
  const copy = withOwnPolitics(world), { op: _op, polityKey: _key, ...args } = operation;
  return applyPoliticalActorOperation(copy, { ...operation, argsJson: JSON.stringify(args) }).applied ? copy : world;
};
// A party's words in a sentence and an id for a new one.
const slug = (name) => fold(name).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 40) || "party";
const HIS_COLOUR = "#3fc9b0";

// Him, however a line says it: never somebody called "himself".
const HIM = /^(?:he|him|himself|i|me|myself|you|yourself|(?:the )?player)$/i;
// Another name of his a line does it in: the one on his list it means, "The Emperor" for "Emperor"; none for his own. One on no list is kept
// as it was said, and nobody they know (takeover.js hiddenAs).
const asWhom = (world, said, player) => {
  const name = clean(said), words = ` ${fold(name)} `;
  if (!name || HIM.test(name) || /^(?:none|nobody|-)$/i.test(name) || samePerson(name, player)) return "";
  const names = list(world?.character?.identities).map((one) => clean(one?.name)).filter(Boolean), near = names.filter((one) => ` ${fold(one)} `.includes(words) || words.includes(` ${fold(one)} `));
  return names.find((one) => fold(one) === fold(name)) || (near.length === 1 ? near[0] : name);
};
const namedFor = (row, player, world) => { const name = (value) => (HIM.test(clean(value)) ? clean(player) : /^(?:none|nobody|-)$/i.test(clean(value)) ? "" : value); return { ...row, ...(clean(row.who) ? { who: name(row.who) } : {}), ...(clean(row.front) ? { front: name(row.front) } : {}), ...(clean(row.as) ? { as: asWhom(world, row.as, player) } : {}) }; };
// (Where, for one who hasn't said and has no home there.)
const biggestTown = (country) => provinceTable().filter((one) => one.from === country).flatMap((one) => citiesIn(one.id)).sort((a, b) => (b.people || 0) - (a.people || 0))[0]?.name || country;
// What he would stand for, before he does: { race } or { problem }. The screen asks it for where he would begin.
export const raceFor = (world, row, { date = "", beats = [], player = "" } = {}) => {
  row = namedFor(row, player, world);
  const said = fold(row.for), kind = KINDS.includes(said) ? said : "", country = aboutCountry(world, row.country);
  if (!kind) return { problem: "What to stand for couldn't be read, so nothing was entered." };
  if (!country && clean(row.country)) return { problem: `"${clean(row.country)}" isn't a country there is.` };
  if (!country || !isGameDate(date)) return { problem: "There's no country to stand in yet." };
  if (kind === "rule") {
    if (row.who && !samePerson(row.who, player)) return { problem: "Only you can demand a country. Say who fronts it for you instead." };
    if (countriesHeLeads(world, player).includes(country)) return { problem: `${upper(withThe(country))} is yours already.` };
    if (list(world?.votes).some((entry) => entry?.race?.kind === kind && !entry.result && !entry.race.off && fold(entry.race.country) === fold(country))) return { problem: `You've made a demand of ${withThe(country)} already.` };
    const as = clean(row.as), said = threatKey(row.threat), behind = behindHim(world, country, { date, player, as, threat: said }), answer = answerOf(behind), threat = behind.can.includes(said) ? said : "";
    return { behind, answer, race: { kind, country, date: addGameDays(date, answer.days), begun: date, title: leaderOf(world, country).title || "Leader", who: clean(player), him: true, ...(clean(row.front) && !samePerson(row.front, player) ? { front: clean(row.front) } : {}), ...(as ? { as } : {}), ...(threat ? { threat } : {}), sides: [{ name: clean(player), ...(behind.hidden ? { short: as } : {}), start: behind.share }, { name: THEM, start: one(100 - behind.share) }] } };
  }
  if (!elects(world, country)) return { problem: `Nobody is voted in in ${withThe(country)}.` };
  const named = clean(row.who), him = !named || samePerson(named, player), who = him ? clean(player) : named, about = { him, who, date, beats, player };
  // (He stands for the party he leads, unless he says otherwise: "none" is on his own.)
  if (him && !clean(row.party) && kind !== "party") { const led = hisSeats(world, country).find((seat) => seat.kind === "party")?.party; if (led) return raceFor(world, { ...row, party: led }, { date, beats, player }); }
  if (fold(row.party) === "none") row = { ...row, party: "" };
  const party = partyNamed(world, country, row.party), open = list(world?.votes).filter((entry) => entry?.race && !entry.result && entry.race.who === who);
  if (kind === "council" || kind === "parliament") {
    if (open.some((entry) => entry.race.kind === kind)) return { problem: `${who} is already standing for ${open.find((entry) => entry.race.kind === kind).race.title}.` };
    const at = placeNamed(clean(row.in), country), home = placeNamed(clean(world?.schedule?.settings?.home).split(",")[0], country), place = at?.id || (clean(row.in) ? "" : home?.id || placeNamed(biggestTown(country), country)?.id || ""), town = clean(row.in) || (place ? place.split("|")[1] : biggestTown(country));
    const has = seatsOf(world).find((seat) => seat.kind === kind && seat.country === country && samePerson(seat.who, who));
    if (has && fold(has.town) === fold(town)) return { problem: `${who} is ${has.title} already.` };
    const rows = backing(world, country, place, date), theirs = party ? rows.find((each) => fold(each.name) === fold(party.name))?.share || 0 : 0, pull = pullOf(world, country, about);
    const start = between(party ? theirs * 0.85 + pull * 0.6 : LEAST + pull, LEAST, MOST), others = rows.filter((each) => !party || fold(each.name) !== fold(party.name));
    return { race: { kind, country, date: addGameDays(date, DAYS[kind]), begun: date, title: `${seatWords(country, kind)[0]} for ${withThe(town)}`, who, ...(him ? { him } : {}), ...(place ? { place } : {}), town, ...(party || clean(row.party) ? { party: party?.name || clean(row.party) } : {}), sides: sidesWith(who, start, others), ...(ruling(world, country)[0] && others.some((each) => each.name === ruling(world, country)[0].name) ? { government: ruling(world, country)[0].name } : {}) } };
  }
  if (kind === "party") {
    if (!clean(row.party)) return { problem: "Which party? Say its name, or the name of one of your own." };
    if (!party) return { race: { kind, country, date, begun: date, title: `Leader of ${partyText(clean(row.party))}`, who, ...(him ? { him } : {}), party: clean(row.party), own: true, sides: [{ name: who, start: 100 }] } };
    const leads = partyLeader(world, country, party.name, date);
    if (samePerson(leads, who)) return { problem: `${who} already leads ${partyText(party.name)}.` };
    if (open.some((entry) => entry.race.kind === kind)) return { problem: `${who} is already standing for ${open.find((entry) => entry.race.kind === kind).race.title}.` };
    const theirs = castOf(country, date).filter((person) => fold(person.party) === fold(party.name) && !samePerson(person.name, who)), his = list(world?.circle?.people).filter((card) => theirs.some((person) => samePerson(person.name, card?.name))).length;
    const pull = pullOf(world, country, about), start = between(8 + pull * 0.9 + his * 5 + (hisSeats(world, country).some((seat) => seat.kind === "parliament") && him ? 8 : 0), 5, MOST);
    const against = [...(leads ? [{ name: leads, share: 6 }] : []), ...theirs.filter((person) => !samePerson(person.name, leads) && person.weight >= 3).sort((a, b) => b.weight - a.weight).map((person) => ({ name: person.name, share: person.weight }))].slice(0, 3);
    return { race: { kind, country, date: addGameDays(date, DAYS.party), begun: date, title: `Leader of ${partyText(party.name)}`, who, ...(him ? { him } : {}), party: party.name, sides: sidesWith(who, start, against.length ? against : [{ name: "The party's own choice", share: 1 }]) } };
  }
  // The country: whoever leads a party goes into the election at its head. For president, he is a candidate.
  const next = electionOf(world, country, { calendar: goesOn(beats) });
  if (!next || compareGameDates(next.race.date, date) <= 0) return { problem: VOTES.some((vote) => vote.next && fold(vote.country) === fold(country) && vote.date > date) ? `The next election in ${withThe(country)} has its candidates already. Take a side in it instead.` : `No election has a day in ${withThe(country)} yet.` };
  if (!next.race.president) {
    if (next.race.party && him) return { problem: `You already lead ${partyText(next.race.party)} into the general election.` };
    return party || clean(row.party) ? raceFor(world, { ...row, for: "party" }, about) : { problem: "Which party will you lead into it? Say its name, or the name of one of your own." };
  }
  const saved = list(world?.votes).find((entry) => entry?.id === next.id && entry.race?.who);
  if (saved) return { problem: `${saved.race.who} is already standing for president.` };
  const its = next.race.sides.find((side) => !side.rest && fold(side.name) === fold(party?.name || row.party)) || (next.race.later && party ? next.race.sides.find((side) => laterParty(world, country, laterVote(next.race.later), side.name)?.id === party.id) : null);
  const theirs = its?.start || 0, pull = pullOf(world, country, about), start = between(its || party ? theirs * 0.9 + pull * 0.3 : 1 + pull * 0.6, 1, MOST);
  const rows = next.race.sides.filter((side) => side !== its && side.name !== party?.name).map((side) => ({ name: side.name, share: side.start, ...(side.short ? { short: side.short } : {}) }));
  return { id: next.id, race: { ...next.race, begun: date, title: next.race.title || "President", who, ...(him ? { him } : {}), ...(its || party || clean(row.party) ? { party: its?.name || party?.name || clean(row.party) } : { party: undefined }), sides: sidesWith(who, start, rows) } };
};
// A country he has already, as a demand that was met.
const taken = (world, country, player, date) => ({ id: newId(world, date), race: normalizeRace({ kind: "rule", country, date, begun: date, title: headTitle(world, country), who: clean(player), him: true, sides: [{ name: clean(player), start: 100 }, { name: THEM, start: 0 }] }), pushes: [], result: { date, side: clean(player), shares: { [clean(player)]: 100, [THEM]: 0 } } });
// His from behind, today and without a word to anybody: politics and five more doors are open to him all over it (fromBehind.js). `front`: who
// is to lead it in name, or "" for whoever does now. { world, note } or { world, problem }.
export const takeFromBehind = (world, { country: said = "", front = "" } = {}, { date = "", player = "" } = {}) => {
  const country = aboutCountry(world, said), leader = country ? leaderOf(world, country).name : "", name = samePerson(front, player) ? "" : clean(front) || leader;
  if (!country) return { world, problem: "There's no country of that name." };
  if (countriesHeLeads(world, player).includes(country)) return { world, problem: `${upper(withThe(country))} is yours already.` };
  const house = holdOf(world, country, { date }).his;
  if (!doorsBehind(world, country, { house }).ready) return { world, problem: "It takes politics and five more doors, open all over the country." };
  if (!name) return { world, problem: "Say who fronts it for you." };
  return { world: withBehind(samePerson(name, leader) ? world : withInFront(world, country, name, ""), country, name, date, { house }), note: `${upper(withThe(country))} is yours, with ${name} in front` };
};
// He stands, or puts somebody up, or steps down, or gives a seat up, or, leading the country, calls its election: { world, note } or { world, problem }. `row`: a [STAND] line's
// (powerLines.js) or the screen's. `mayWin`: from an Action of his, which may say that it is won.
export const withStand = (world, row, { date = "", beats = [], player = "", mayWin = false, after = "" } = {}) => {
  row = withCountriesNow(world, namedFor(row, player, world));
  const doing = fold(row.do), votes = list(world?.votes), who = clean(row.who) && !samePerson(row.who, player) ? clean(row.who) : clean(player), kind = KINDS.includes(fold(row.for)) ? fold(row.for) : "";
  if (doing === "call") {
    const led = countriesHeLeads(world, player).find((each) => !clean(row.country) || fold(each) === fold(row.country));
    return led ? withElectionCalled(world, led, { date }) : { world, problem: "You don't lead a country, so no election was called." };
  }
  // (A demand of his: what he threatened, done; one called off, which is not forgotten; and a threat made after it.)
  const demands = votes.filter((entry) => entry?.race?.kind === "rule" && entry.race.him && !entry.result && !entry.race.off && (!clean(row.country) || fold(entry.race.country) === fold(countryNow(world, row.country))));
  if (doing === "out") return withHimOut(world, date);
  if (doing === "lawyer") return withLawyer(world, row.who, date);
  if (doing === "act") { const about = (clean(row.country) && countryNow(world, row.country)) || votes.findLast((entry) => entry?.race?.kind === "rule" && entry.race.him && threatOpen(world, entry.race.country, date))?.race.country; return about ? withThreatDone(world, about, { date, beats }) : { world, problem: "You've no threat standing against anybody." }; }
  if (doing === "withdraw" && (kind === "rule" || (!kind && demands.length && !votes.some((entry) => entry?.race && !entry.result && entry.race.kind !== "rule" && samePerson(entry.race.who, who))))) {
    if (!demands.length) return { world, problem: "You've made no demand to call off." };
    if (demands.length > 1) return { world, problem: `Which one: the demand for ${demands.map((entry) => withThe(entry.race.country)).join(", or for ")}?` };
    return { world: withCalledOff(world, demands[0], date), note: `The demand for ${withThe(demands[0].race.country)} is called off` };
  }
  if (kind === "rule" && threatKey(row.threat) && demands.length === 1 && !demands[0].race.threat && fold(demands[0].race.country) === fold(aboutCountry(world, row.country))) return withThreat(world, demands[0], threatKey(row.threat), { date, beats });
  if (doing === "withdraw") {
    const gone = votes.filter((entry) => entry?.race && entry.race.kind !== "rule" && !entry.result && samePerson(entry.race.who, who) && (!kind || entry.race.kind === kind));
    if (!gone.length) return { world, problem: `${who} isn't standing for anything.` };
    return { world: { ...world, votes: votes.filter((entry) => !gone.includes(entry)) }, note: `${who} no longer stands for ${gone.map((entry) => entry.race.title).join(" or ")}` };
  }
  if (doing === "resign") {
    const held = seatsOf(world).filter((seat) => samePerson(seat.who, who) && (!kind || seat.kind === kind) && (!clean(row.party) || bare(seat.party) === bare(partyNamed(world, seat.country, row.party)?.name || row.party))), office = !kind || kind === "country" ? hisOffices(world, player).find((each) => !clean(row.country) || fold(each.country) === fold(row.country)) : null;
    if (office && samePerson(who, player)) return { world: withOfficeGivenUp(world, player, office.country), note: `${who} resigned as ${office.title}` };
    if (held.length !== 1) return { world, problem: held.length ? `Which one: ${held.map((seat) => seat.title).join(", or ")}?` : `${who} holds nothing to resign from.` };
    if (held[0].id.startsWith("career:")) return { world: { ...world, domesticPolitics: { ...world.domesticPolitics, countries: world.domesticPolitics.countries.map((row) => ({ ...row, careers: list(row.careers).map((career) => (`career:${career.id || career.personId}` === held[0].id ? { ...career, stage: "resigned" } : career)) })) } }, note: `${who} resigned as ${held[0].title}` };
    return { world: { ...world, votes: votes.map((entry) => (entry?.id === held[0].id ? { ...entry, race: { ...entry.race, left: date } } : entry)) }, note: `${who} resigned as ${held[0].title}` };
  }
  // (A country he took already, by a demand or with an army of his own: somebody else in front of it, or himself.)
  const country = kind === "rule" && clean(row.front) ? aboutCountry(world, row.country) : "", byArmy = () => (takenByHim(world, country) ? taken(world, country, player, date) : null);
  const took = country && countriesHeLeads(world, player).includes(country) ? votes.findLast((entry) => entry?.race?.kind === "rule" && entry.result?.side === entry.race.who && fold(entry.race.country) === fold(country)) || byArmy() : null;
  if (took) {
    const { front: _, ...race } = took.race, name = samePerson(row.front, player) ? clean(player) : clean(row.front), next = withInFront(world, country, name, "");
    return { world: { ...next, votes: [...votes.filter((entry) => entry !== took), { ...took, race: { ...race, ...(name === clean(player) ? {} : { front: name }) } }] }, note: `${name} leads ${withThe(country)} now` };
  }
  // (One that is his from behind: somebody else in front, and still nobody knows; or he steps out in front of it himself.)
  if (country && frontedFor(world).some((one) => one.behind && one.country === country)) {
    const name = samePerson(row.front, player) ? clean(player) : clean(row.front), next = withInFront(world, country, name, ""), note = `${name} leads ${withThe(country)} now`;
    return name === clean(player) ? { world: { ...withoutBehind(next, country), votes: [...votes, taken(world, country, player, date)] }, note } : { world: withBehind(next, country, name, date), note };
  }
  const { race, id, problem } = raceFor(world, row, { date, beats, player });
  if (!race) return { world, problem };
  const saved = { id: id || newId(world, date), race: normalizeRace(race), pushes: [] };
  if (race.own) {
    const start = one(between(1 + pullOf(world, race.country, { him: race.him, who, date, beats, player }) * 0.25, 1, 20));
    const founded = operated(world, { op: "create-party", polityKey: race.country, party: { id: `his-${slug(race.party)}`, name: race.party, color: HIS_COLOUR, founded: date, role: "opposition", support: { percent: start, basis: "generated-estimate" } } });
    if (founded === world) return { world, problem: `${race.party} couldn't be founded.` };
    // (A movement of that name is a party from today, with the votes of everybody behind it.)
    return { world: movementsNow(withPartyOf({ ...founded, votes: [...votes, { ...saved, result: { date, side: who, shares: { [who]: 100 } } }] }, race, saved.id, date), date), note: `${who} founded ${partyText(race.party)} and leads it` };
  }
  const wins = mayWin && fold(row.size) === "wins";
  if (wins) saved.race.date = date;
  // (Entered in the middle of a time skip, its day is after that skip: time stops for it, and he has some weeks to campaign.)
  // (A demand's days are counted from there too, so that nothing is done to him for it before he can answer.)
  else if (race.kind === "rule" && isGameDate(after) && compareGameDates(after, date) > 0) { saved.race.begun = after; saved.race.date = addGameDays(after, Math.max(1, diffGameDays(date, race.date) ?? 1)); }
  else if (!["country", "rule"].includes(race.kind) && isGameDate(after) && compareGameDates(race.date, addGameDays(after, WEEKS_LEFT)) < 0) saved.race.date = addGameDays(after, WEEKS_LEFT);
  // (Its numbers begin with it, for a country nobody was counting.)
  if (race.kind === "rule") world = withSumsBegun(world, race.country, date);
  return { world: { ...world, votes: [...votes.filter((entry) => entry?.id !== saved.id), wins ? { ...saved, pushes: [{ date, side: who, size: "wins", points: 0, what: "" }] } : saved] }, note: race.kind === "rule" ? `${race.as || who} demands ${withThe(race.country)}, by ${formatGameDateReadable(saved.race.date)}` : `${who} stands to be ${race.title}, ${formatGameDateReadable(saved.race.date)}` };
};

// --- Won --------------------------------------------------------------------------------------------------------------------
// Who governs once a vote for the country is counted: { party, leader, same } (`same`: the party in power stays).
const governsAfter = (world, vote) => {
  const side = vote.result.side, candidate = side === vote.race.who && vote.race.president;
  const party = candidate ? vote.race.party || "" : side, same = ruling(world, vote.country)[0]?.name === party;
  if (candidate) return { party, same, leader: side };
  // (A party that nobody is known to lead is led in by whoever counts for most in it. Who heads a party is not who it puts up for president.)
  // (Nor does a President with two terms behind them have a third: it is the next in their party, else who heads their government, and `spent` where nobody is known.)
  const date = vote.result.date, now = leaderOf(world, vote.country).name, done = (name) => Boolean(vote.president) && termsSpent(world, vote.country, name), most = () => peopleOf(world, vote.country, party, date).find((person) => (same || !samePerson(person.name, now)) && !done(person.name))?.name || "";
  const first = vote.president && !same ? "" : partyLeader(world, vote.country, party, date), head = getPoliticalProfile(world, vote.country)?.government?.headOfGovernment, beneath = clean(head?.name || head);
  const leader = (first && !done(first) ? first : "") || most() || (same && done(now) && !samePerson(beneath, now) && !done(beneath) ? beneath : "");
  return { party, same, leader, ...(!leader && done(now) ? { spent: now } : {}) };
};
// A party that loses the government is still led by whoever led it there, and the record says so: with nobody on it, its next win put in
// whoever counted for most in January 2016, David Cameron in 2022, long gone.
const withOutgoing = (world, country, winner, now = leaderOf(world, country).name) => {
  const first = ruling(world, country)[0];
  return !first || !now || first.id === winner?.id || seatsOf(world).some((seat) => seat.kind === "party" && seat.country === country && seat.party === first.name) || !picks(world, country, "legislative")
    ? world : operated(world, { op: "set-party-leader", polityKey: country, partyId: first.id, leader: { name: now } });
};
const withLeader = (world, country, name, offices, title) => offices.reduce((next, office) => operated(next, { op: "replace-leader", polityKey: country, office, leader: { name, title } }), world);
// The offices of whoever leads a country now, to somebody else.
const withInFront = (world, country, name, title) => {
  const now = leaderOf(world, country), government = getPoliticalProfile(world, country)?.government || {}, held = ["headOfGovernment", "headOfState"].filter((office) => samePerson(clean(government[office]?.name || government[office]), now.name));
  return withLeader(world, country, name, held.length ? held : [now.office || "headOfGovernment"], title || now.title || "Leader");
};
const yearsOn = (date, years) => { const [year, ...rest] = date.split("-"); const day = rest.join("-") === "02-29" ? "02-28" : rest.join("-"); return `${String(Number(year) + years).padStart(4, "0")}-${day}`; };
// What follows a race that is over, on its day: { world, then: a sentence for its event }.
export const afterRace = (world, vote) => {
  const { race, result, country } = vote;
  // (Nobody sits for two places at once.)
  if (race.kind === "council" || race.kind === "parliament") return { world: result.side !== race.who ? world : { ...world, votes: list(world.votes).map((entry) => (entry?.id !== vote.id && entry?.result?.side === race.who && entry.race?.kind === race.kind && entry.race.who === race.who && entry.race.country === race.country && !entry.race.left ? { ...entry, race: { ...entry.race, left: result.date } } : entry)) }, then: "" };
  const beside = Boolean(race.kind === "country" && race.president && besideHead(world, country)), title = race.kind === "country" && race.president ? presidentTitle(world, country) : headTitle(world, country);
  if (race.kind === "rule") {
    if (result.side !== race.who) return { world, then: "" };
    // (Whoever holds the offices of a country that nobody votes in rules it: its old titles were theirs.)
    const name = race.front || (hiddenAs(world, race.as) ? race.as : race.who), called = elects(world, country) ? title : "Ruler", next = withInFront(allHandedBack(world, vote), country, name, called);
    return { world: withSumsAt(next, country, result.date, [{ stat: "stability", way: "down", size: "large", kind: "heals", what: `${race.as || race.who} took over`, date: result.date }]), then: `${name} is its ${called || "leader"} now` };
  }
  if (race.kind === "party") {
    const party = partyNamed(world, country, race.party), first = ruling(world, country)[0];
    if (result.side === race.who) world = withPartyOf(world, race, vote.id, result.date);
    if (result.side !== race.who || !party || first?.id !== party.id || !picks(world, country, "legislative")) return { world, then: "" };
    return { world: withLeader(world, country, race.who, ["headOfGovernment"], title), then: `${race.who} is now ${race.title}, and ${title}` };
  }
  const later = laterVote(race.later);
  if (later && result.side !== race.who) return afterLater(world, vote, later);
  if (later) { world = partiesMissing(world, country, later, votedFor(race, result)).reduce((all, one) => operated(all, { op: "create-party", polityKey: country, party: one }), world); }
  // (Who leads a party there isn't who it puts up for president, and its government stays as it is.)
  const governs = governsAfter(world, vote), hisWin = result.side === race.who, { party, same } = governs, leader = beside && !hisWin ? "" : governs.leader, row = partyNamed(world, country, party) || (later && party ? laterParty(world, country, later, party) : null), government = getPoliticalProfile(world, country)?.government || {};
  let next = world;
  // How they voted is how they stand from now on.
  for (const side of vote.sides) if (!side.rest) { const theirs = partyNamed(world, country, side.name === race.who ? race.party : side.name); if (theirs) next = operated(next, { op: "set-party-support", polityKey: country, partyId: theirs.id, percent: Math.round(result.shares[side.name] || 0) }); }
  const decides = vote.president ? "president" : picks(world, country, "legislative");
  if (decides === "government" && row && !same) next = withOutgoing(next, country, row);
  if (decides && row && !same && (!beside || hisWin)) next = operated(next, { op: "form-coalition", polityKey: country, rulingPartyIds: [row.id], coalitionPartyIds: [row.id], coalitionName: `${row.shortName || row.name} government` });
  const nameOf = (holder) => clean(holder?.name || holder), offices = decides === "president" ? ["headOfState", ...(samePerson(nameOf(government.headOfGovernment), nameOf(government.headOfState)) ? ["headOfGovernment"] : [])] : ["headOfGovernment"], leads = beside ? nameOf(government.headOfState) : leaderOf(world, country).name;
  if (decides && leader && !samePerson(leader, leads)) next = withLeader(next, country, leader, offices, title);
  if (decides === "president" && governs.spent && samePerson(governs.spent, leads)) next = withOfficesLeft(next, country, (name) => samePerson(name, governs.spent));
  const due = electionObligationOf(government);
  if (later) next = withGovernment(next, country, { nextElection: { ...later.next } });
  else if (due) { const day = yearsOn(result.date, TERM[country] || TERM_USUAL); next = withGovernment(next, country, { nextElection: { status: "scheduled", kind: due.kind, earliestDate: day, latestDate: day } }); }
  const then = !decides || (beside && !hisWin) ? "" : leader ? (samePerson(leader, leads) ? `${leader} stays ${title}` : `${leader} becomes ${title}`) : governs.spent ? `${governs.spent} has had two terms, and who follows is not known yet` : `Its leader becomes ${title}`;
  // (Who a party put in as President is kept with its side: nobody has the office a third time.)
  return { world: next, then, ...(vote.president && leader && !hisWin && !beside ? { race: { sides: race.sides.map((side) => (side.name === result.side ? { ...side, lead: leader } : side)) } } : {}) };
};
// One of the big votes after 2016, won by anybody but him: how the parties stand from now on, when they vote again, and who takes over and
// when (withLaterIn). `race`: what is kept of that.
const votedFor = (race, result) => ({ ...result.shares, ...(race.who && race.party ? { [race.party]: result.shares[race.who] ?? 0 } : {}) });
const afterLater = (world, { result, race, country }, row) => {
  let next = partiesMissing(world, country, row, votedFor(race, result)).reduce((all, party) => operated(all, { op: "create-party", polityKey: country, party }), world);
  // (A party of his keeps who backs it: he had it when they really voted so.)
  const his = [race.party, ...seatsOf(world).filter((seat) => seat.kind === "party" && seat.country === country).map((seat) => seat.party)];
  if (row.first) for (const [name, percent] of Object.entries(row.first)) { const party = laterParty(next, country, row, name) || partyNamed(next, country, name); if (party && !his.some((one) => fold(one) === fold(party.name))) next = operated(next, { op: "set-party-support", polityKey: country, partyId: party.id, percent }); }
  if (!row.runoff) for (const side of race.sides) { const party = !side.rest && (laterParty(next, country, row, side.name) || partyNamed(next, country, side.name)); if (party) next = operated(next, { op: "set-party-support", polityKey: country, partyId: party.id, percent: Math.round(result.shares[side.name] || 0) }); }
  next = withGovernment(next, country, { nextElection: { ...row.next } });
  const won = race.sides.find((side) => side.name === result.side), now = leaderOf(world, country), title = headTitle(world, country);
  const name = won.lead || (race.president && won.short) || partyLeader(world, country, won.name, result.date) || peopleOf(world, country, won.name, result.date)[0]?.name || "", on = takesOver(row, result.date);
  if (!name) return { world: next, then: "" };
  if (samePerson(name, now.name)) return { world: next, then: `${name} stays ${title}` };
  return { world: next, then: `${name} becomes ${title} on ${formatGameDateReadable(on)}`, race: { takes: { on, name, from: now.name } } };
};
// Whoever one of them chose takes over on the day, with who governs beside them: only from the one who held it then, as he may have seen
// anybody into it since.
export const withLaterIn = (world, date) => list(world?.votes).filter((entry) => entry?.race?.takes?.on === date && entry.result && laterVote(entry.race.later)).reduce((next, { race, result }) => {
  const country = countryNow(next, race.country), row = laterVote(race.later), now = country ? leaderOf(next, country) : { name: "" };
  // (The story may have sworn them in itself: then it is their government that is still to come. Or whoever stands in by law has the office.)
  const name = stillWho(next, country, row, result.side, race.takes.name), there = samePerson(now.name, name);
  if (!now.name || !name || !(there || [race.takes.from, ...list(row.acting)].some((who) => samePerson(now.name, who))) || takenByHim(next, country) || isGone(next, country) || !elects(next, country)) return next;
  const party = laterParty(next, country, row, result.side) || partyNamed(next, country, result.side), beside = list(row.with?.[party?.id]).filter((id) => partiesOf(next, country).some((one) => one.id === id));
  if (party && !row.president) next = withOutgoing(next, country, party, race.takes.from);
  const led = there ? next : withInFront(next, country, name, now.title || headTitle(next, country));
  return party && ruling(next, country)[0]?.id !== party.id ? operated(led, { op: "form-coalition", polityKey: country, rulingPartyIds: [party.id], coalitionPartyIds: [party.id, ...beside], coalitionName: row.called?.[party.id] || (beside.length ? `Coalition led by ${party.shortName || party.name}` : `${party.shortName || party.name} government`) }) : led;
}, world);
// A country's record with somebody else's name in its leader's offices, and nothing else of it touched.
export const ledBy = (world, country, name) => {
  const byPolity = world?.politicalActors?.byPolity || {}, key = Object.keys(byPolity).find((one) => one === country || countryNow(world, one) === country), actor = byPolity[key], now = leaderOf(world, country).name;
  if (!actor || !now) return world;
  const swap = (held) => (typeof held === "string" ? (samePerson(held, now) ? name : held) : held && samePerson(held.name, now) ? { ...held, name } : held), swapped = (of, keys) => Object.fromEntries(keys.filter((one) => of?.[one]).map((one) => [one, swap(of[one])]));
  return { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...byPolity, [key]: { ...actor, ...swapped(actor, ["leader"]), government: { ...actor.government, ...swapped(actor.government, ["headOfState", "headOfGovernment"]) } } } } };
};
const withGovernment = (world, country, change) => {
  const byPolity = world?.politicalActors?.byPolity || {}, key = readingWorld(world, () => Object.keys(byPolity).find((name) => name === country || countryNow(world, name) === country));
  return key ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...byPolity, [key]: { ...byPolity[key], government: { ...byPolity[key].government, ...change } } } } } : world;
};
// The next election of a country, put on a day. One he has had a hand in goes to that day with what he did for it (where it is one of those
// after 2016, votesLater.js, it is that one from now on).
export const withElectionOn = (world, country, day) => {
  const due = electionObligationOf(getPoliticalProfile(world, country)?.government), next = withGovernment(world, country, { nextElection: { status: "scheduled", kind: due?.kind || "legislative", earliestDate: day, latestDate: day } });
  const now = electionOf(next, country, { calendar: true });
  if (!now?.race.later) return next;
  return { ...next, votes: list(next.votes).map((entry) => (entry?.race?.kind === "country" && !entry.result && !entry.race.later && countryNow(next, entry.race.country) === country ? { ...entry, id: now.id, race: { ...entry.race, date: day, later: now.race.later } } : entry)) };
};
// An election called for another day, by whoever leads the country: { world, note } or { world, problem }.
const CALLED = 42;
export const withElectionCalled = (world, country, { date = "" } = {}) => {
  const due = electionObligationOf(getPoliticalProfile(world, country)?.government);
  if (!due || !isGameDate(date)) return { world, problem: `No election has a day in ${withThe(country)} yet.` };
  const day = addGameDays(date, CALLED);
  if (compareGameDates(due.latestDate, day) <= 0) return { world, problem: "It's as good as here already." };
  return { world: withGovernment(world, country, { nextElection: { status: "scheduled", kind: due.kind, earliestDate: day, latestDate: day } }), note: `General election called for ${formatGameDateReadable(day)} (${country})` };
};

// What anyone can stand for in a country, for the screen: [{ kind, name, say, days }].
export const ladderOf = (world, country, { date = "", beats = [] } = {}) => {
  if (!elects(world, country)) return [];
  const next = electionOf(world, country, { calendar: goesOn(beats) }), title = headTitle(world, country);
  return [
    { kind: "council", name: seatWords(country, "council")[0], days: DAYS.council }, { kind: "parliament", name: seatWords(country, "parliament")[0], days: DAYS.parliament }, { kind: "party", name: "Leader of a party", days: DAYS.party },
    ...(next && isGameDate(date) && (diffGameDays(date, next.race.date) ?? 0) > 0 && title ? [{ kind: "country", name: next.race.president ? next.race.title : picks(world, country, "legislative") ? title : "General election", days: diffGameDays(date, next.race.date), date: next.race.date, president: Boolean(next.race.president) }] : []),
  ];
};
