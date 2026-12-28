/*! Open Historia — the European Union: where the countries he has won come together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "can we also include the european union?" (HazePURPLEx, 2026-12-25 19:42; docs/integration/the-architect/countries/README.md on plan/architect).
// It is a House of its own (theHouse.js keeps its votes with the others, the Union in place of a country), and two things have to say yes:
//
//   the Parliament         by its groups, and his women who sit there with their friends
//   the countries' table   one vote each: 55% of the countries with 65% of the people. A country he leads, or runs from behind, or has half the House
//                          or the circle of, votes as he asks; the rest go by one word (`lean`), as parties do
//
// A woman of his at the Commission brings a law; with none there the table asks for 72% of the countries. Four countries of his with more than 35% of
// the people stop one. What needs everybody (tax, foreign policy, sanctions, a new member) goes through when half the table is his, each of his
// bringing one more round, and one country against it is enough to stop it.
//
// Who is a member is the game's own record (world.institutions, "eu"): 28 and 751 seats while Britain is in it, 27 and 705 when it isn't, whatever
// history did. Nothing in the story writes Britain out of it once Leave has won, so a day of a skip does (unionDay). Its groups' seats are public results (results.elections.europa.eu), counted by Claude C; no member is named. Pure.
import { compareGameDates, isGameDate } from "./gameDates.js";
import { withStatPushes } from "./countrySums.js";
import { withThe } from "./hisOffice.js";
import { applyInstitutionMembershipResolution } from "./institutions.js";
import { countriesHeLeads } from "./leadersChanged.js";
import { countryNow } from "./countryNow.js";
import { leavingBy } from "./scenarioVotes.js";
import { armyOf } from "./warForces.js";

// --- Every figure of it -------------------------------------------------------------------------------------------------------------------------
export const EUROPE = "European Union", PARLIAMENT = "European Parliament", COMMISSION = "European Commission", TABLE = "The countries' table";
export const TABLE_NEEDS = Object.freeze({ countries: 0.55, people: 0.65, noCommission: 0.72, stopBy: 4, stopPeople: 0.35 });
export const LEANS = Object.freeze({ most: 0.75, split: 0.5, few: 0.25 });
const WITH_BRITAIN = 751, WITHOUT = 705, UK = "United Kingdom";
const TERMS = Object.freeze([
  { from: "2016-01-01", of: 751, seats: { epp: 216, sd: 185, ecr: 77, alde: 69, left: 52, greens: 52, efdd: 42, enf: 36, others: 20 } }, // (two empty)
  { from: "2019-07-02", of: 751, seats: { epp: 182, sd: 154, renew: 108, greens: 74, id: 73, ecr: 62, left: 41, others: 57 } },
  { from: "2020-02-01", of: 705, seats: { epp: 187, sd: 148, renew: 97, id: 76, greens: 68, ecr: 62, left: 40, others: 27 } },
  { from: "2024-07-16", of: 720, seats: { epp: 188, sd: 136, patriots: 84, ecr: 78, renew: 77, greens: 53, left: 46, esn: 25, others: 33 } },
]);
export const GROUPS = Object.freeze({
  epp: ["EPP", "#4f86c6"], sd: ["S&D", "#d0504d"], alde: ["ALDE", "#e3b23c"], renew: ["Renew", "#e3b23c"], ecr: ["ECR", "#3fa0a8"], greens: ["Greens", "#5aa35a"], left: ["The Left", "#9c2f2f"],
  efdd: ["EFDD", "#5bb5c9"], enf: ["ENF", "#8a6a45"], id: ["ID", "#8a6a45"], patriots: ["Patriots", "#8a6a45"], esn: ["ESN", "#5d7285"],
});

// What it can be asked for. `everybody`: always needs every country; `of`: the country it is about, "his", "member" or "outside".
export const EU_KINDS = Object.freeze({
  law: {}, money: { of: "his" }, sanctions: { of: "outside", everybody: true }, lift: { of: "outside", everybody: true },
  member: { of: "outside", everybody: true }, president: {}, other: {},
});
// What it does to a country's numbers (countrySums.js). Sanctions as the calendar has them lifted from Iran, the other way round; the money is my figure.
const MOVES = Object.freeze({
  sanctions: { what: "Europe's sanctions", moves: [["trade", "down", "large", "lasts"], ["friends", "down", "medium", "lasts"]] },
  lift: { what: "Europe's sanctions were lifted", moves: [["trade", "up", "large", "lasts"], ["friends", "up", "medium", "lasts"]] },
  money: { what: "Money from Europe", moves: [["money", "up", "large", "heals"], ["growth", "up", "medium", "heals"]] },
});

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase();
const now = (world, name) => countryNow(world, name) || name;
export const isEurope = (country) => country === EUROPE;
const unionOf = (world) => { const union = world?.institutions?.byId?.eu; return union && union.status !== "dissolved" ? union : null; };

// --- Who is in it ---------------------------------------------------------------------------------------------------------------------------------
export const membersNow = (world) => [...new Set(list(unionOf(world)?.members).filter((one) => fold(one?.status || "member") === "member").map((one) => now(world, one.polity)).filter(Boolean))];
export const inEurope = (world, country) => Boolean(country) && membersNow(world).some((one) => fold(one) === fold(now(world, country)));
const peopleOf = (country) => armyOf(null, country).people;
// Britain is out on the day it truly left, if Leave won in this game and nothing since says otherwise: a record of its joining again, or being let back
// in, after the vote. Where its scenario had votes of its own on how, the last of them says the day, or that it stays (scenarioVotes.js). As a step of a skip's days (countryDays.js), so one long skip and many short ones come to the same (B-196).
const REFERENDUM = "eu-referendum-2016", OUT_ON = "2020-01-31", BACK_IN = new Set(["joined", "reinstated"]);
// i18n-ignore: an event of the game's own, kept with the save in the words the story is told in.
const leftOn = (world, date) => { const country = now(world, UK) || UK; return { date, title: "Britain leaves the European Union", description: "From tonight Britain is out of the European Union, as its votes had it.", importance: "major", kind: "world", tags: [], playerRelated: false, knownBy: [], life: country === now(world, world?.person?.home) ? "country" : "world", concerns: [country], impacts: {} }; };
export const unionDay = (state, { date }) => {
  const { world } = state, britain = (name) => fold(now(world, name)) === fold(now(world, UK)), says = leavingBy(world, "eu", britain), on = says ? says.on : OUT_ON;
  if (!on || compareGameDates(date, on) < 0) return state;
  const vote = list(world?.votes).find((one) => one?.id === REFERENDUM)?.result, union = unionOf(world);
  const member = vote?.side === "Leave" ? list(union?.members).find((one) => britain(one.polity)) : null;
  if (!member || list(union.membershipHistory).some((one) => BACK_IN.has(one.action) && britain(one.polity) && isGameDate(one.date) && compareGameDates(one.date, vote.date) > 0)) return state;
  const out = applyInstitutionMembershipResolution({ world, institutionId: "eu", op: "leave", polity: member.polity, date: on });
  return out.error ? state : { ...state, world: { ...world, institutions: out.world.institutions }, ...(says && on === date ? { events: [...state.events, leftOn(world, on)] } : {}) };
};
// His: he leads it, or runs it from behind, or has its House or its circle. `holds(country)`: whether he has those (theHouse.js `holdOf`).
export const hisInEurope = (world, { player = "", holds = () => false } = {}) => {
  const leads = countriesHeLeads(world, player || world?.person?.name || "").map((one) => fold(now(world, one)));
  return membersNow(world).filter((one) => leads.includes(fold(one)) || holds(one));
};

// --- The Parliament -------------------------------------------------------------------------------------------------------------------------------
// Its seats on a day: { of, seats }. History's own number of seats goes with Britain in it or out of it, so a term that was counted the other way
// keeps its groups' shares. `share`: seats to whole ones that add up (theHouse.js).
export const parliamentOn = (world, date, share) => {
  const britain = inEurope(world, UK), past = TERMS.filter((term, at) => at === 0 || (isGameDate(date) && compareGameDates(term.from, date) <= 0)), last = past.at(-1);
  // (Britain in it still after 2020: the groups as they were elected with it, till the next term.)
  const term = britain && last.of === WITHOUT ? past.at(-2) : last, of = britain ? WITH_BRITAIN : term.of === WITH_BRITAIN ? WITHOUT : term.of;
  return { of, seats: of === term.of ? term.seats : share(term.seats, of) };
};

// --- The countries' table -------------------------------------------------------------------------------------------------------------------------
export const needsAll = (vote) => Boolean(EU_KINDS[vote.kind]?.everybody || vote.everybody);
// How the table stands: { house, of, need, for, against, away, people (of a hundred, for), passes, stopped, everybody, his: [{ country, people, ask }], without }.
// `askOf(country)`: what he asks of a country of his; `commission`: whether a woman of his there brings it.
export const tableOn = (world, vote, { his = [], askOf = () => "for", commission = false } = {}) => {
  const all = membersNow(world), rest = all.filter((one) => !his.includes(one)), sum = (rows) => rows.reduce((total, one) => total + peopleOf(one), 0), everyone = sum(all) || 1, share = LEANS[vote.lean] ?? LEANS.split;
  const says = (ask) => his.filter((one) => askOf(one) === ask), yes = says("for"), no = says("against"), away = says("away"), everybody = needsAll(vote);
  const rows = his.map((country) => ({ country, people: peopleOf(country), ask: askOf(country) }));
  if (everybody) {
    // Each of his that is for it brings one more round to it.
    const rounds = yes.length * 2, forIt = Math.min(all.length - no.length - away.length, rounds);
    return { house: TABLE, of: all.length, need: all.length, for: forIt, against: all.length - forIt - away.length, away: away.length, passes: all.length > 0 && !no.length && rounds >= all.length, stopped: no.length > 0, everybody, his: rows, without: { for: 0, against: all.length } };
  }
  const need = Math.ceil(all.length * (commission ? TABLE_NEEDS.countries : TABLE_NEEDS.noCommission) - 1e-9), forIt = yes.length + Math.floor(rest.length * share), people = (sum(yes) + share * sum(rest)) / everyone;
  const stopped = no.length >= TABLE_NEEDS.stopBy && sum(no) / everyone > TABLE_NEEDS.stopPeople, bare = Math.floor(all.length * share);
  return { house: TABLE, of: all.length, need, for: forIt, against: all.length - forIt - away.length, away: away.length, people: Math.round(1000 * people) / 10, passes: all.length > 0 && forIt >= need && people >= TABLE_NEEDS.people && !stopped, stopped, everybody, his: rows, without: { for: bare, against: all.length - bare } };
};
// The table is his when his own countries are enough for a law, with nobody else's.
export const tableHis = (world, his) => { const all = membersNow(world), sum = (rows) => rows.reduce((total, one) => total + peopleOf(one), 0); return all.length > 0 && his.length >= Math.ceil(all.length * TABLE_NEEDS.countries - 1e-9) && sum(his) / sum(all) >= TABLE_NEEDS.people; };

// --- All of it his ---------------------------------------------------------------------------------------------------------------------------------
// With the table and the Parliament both his (theHouse.js `withHeld` says so, every day), no member makes trouble for him: none arrests him or keeps a
// warrant for him (standoff.js), and when he goes for one no other comes to its side (wars.js, by way of fourDoors.js). The one he goes for still
// answers for itself. It ends the day either is his no more.
export const europeIsHis = (world) => list(world?.house?.holds).some((one) => isEurope(one.country));
export const quietIn = (world, country) => europeIsHis(world) && inEurope(world, country);

// --- What may be asked, and what comes of it --------------------------------------------------------------------------------------------------------
export const aboutProblem = (world, kind, of, his) => {
  const row = EU_KINDS[kind], country = row?.of ? countryNow(world, of) : "";
  if (!row) return "Say what is voted on.";
  if (!row.of) return "";
  if (!country) return "Say which country it's about.";
  if (row.of === "his" && !his.includes(country)) return "Only a country of yours there gets money from it.";
  return row.of === "outside" && inEurope(world, country) ? `${withThe(country).replace(/^./, (one) => one.toUpperCase())} is a member already.` : "";
};
export const titleFor = (kind, of, next) => ({ money: `Money for ${withThe(of)}`, sanctions: `Sanctions on ${withThe(of)}`, lift: `An end to the sanctions on ${withThe(of)}`, member: `${withThe(of).replace(/^./, (one) => one.toUpperCase())} joins the European Union`, president: `${next} to lead the European Commission` })[kind] || "";
// A vote of it won, all but a law (theHouse.js files that): { world, then }.
export const unionDone = (world, vote, date) => {
  const country = countryNow(world, vote.of), push = MOVES[vote.kind];
  if (push && country) return { world: withStatPushes(world, push.moves.map(([stat, way, size, kind]) => ({ country, stat, way, size, kind, what: push.what, date })), date), then: vote.kind === "money" ? `The money goes to ${withThe(country)} from today.` : vote.kind === "lift" ? "They end today." : "They begin today." };
  if (vote.kind === "member" && country) { const done = applyInstitutionMembershipResolution({ world, institutionId: "eu", op: "join", polity: country, date, note: "Voted in by every member." }); return done.error ? { world, then: "" } : { world: done.world, then: `${withThe(country).replace(/^./, (one) => one.toUpperCase())} is a member from today.` }; }
  return { world, then: vote.kind === "president" ? `${vote.next} leads the Commission from today.` : "" };
};
// The Advisor's word on the rest of the table: "most for", "split" or "most against".
export const leanSaid = (text) => (/most\s+against|against/i.test(text) ? "few" : /split|half/i.test(text) ? "split" : /most|for/i.test(text) ? "most" : "");
