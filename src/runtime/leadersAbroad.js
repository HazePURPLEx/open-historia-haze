/*! Open Historia — who takes over abroad, on the day they did © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// France, Germany, America and Britain change hands on the real day by themselves (votesLater.js, laterBritain.js). The rest of the world waited
// for the AI to remember: left alone, Renzi, Rajoy and Davutoğlu led their countries in 2021, and an election nobody told of was asked for at
// every skip after it (BUGS.md B-81; HazePURPLEx, 2026-12-24, "Do you think you can split the fixes with B").
//
// An office passes to whoever really took it, on that day, only while somebody who really held it before them still does: the one the record
// began with, or anybody since. With anybody else in it (him, one he put there, one the story made up or chose) nothing of this happens there
// again. A country he took is left alone, and nobody dead or gone takes over. An election's day is settled the same way, unless it is one the
// game counts itself.
//
// Nothing is told of any of it: no event, and not a letter to the AI. A day of the loop (countryDays.js), only where the calendar goes on after
// 2016 (votesLater.js goesOn). Pure.
//
// Dates: the REIGN list of leaders (to August 2021) and Wikipedia's lists of current leaders and of the transfers of power in 2022, rulers.org
// and governments' own pages for the rest, looked up on 24 December 2026. A leader none of those gave a day for is left out; whoever came next
// follows the one before.
import { addGameDays, compareGameDates, isGameDate } from "./gameDates.js";
import { electionObligationOf } from "./electionSchedule.js";
import { isKept } from "./leadersKept.js";
import { ABROAD, BY_PARTY } from "./leadersAbroadRows.js";
import { frontedFor, leaderOf, samePerson } from "./leadersChanged.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { getPoliticalProfile, getPoliticalProfileKey } from "./politicalActors.js";
import { officeChangeOps } from "./officeChanges.js";
import { countryNow, votedHere } from "./votes.js";
import { goesOn, isAbout, isGone, LATER_COUNTRIES } from "./votesLater.js";
import { takenByHim } from "./wars.js";

const list = (value) => (Array.isArray(value) ? value : []);
const nameOf = (holder) => String(holder?.name ?? holder ?? "").trim();
const STATE = "headOfState", HEAD = "headOfGovernment";

export { ABROAD };

// The elections the record has a day for: the day each was held, and the next one's where that is known. (The rest have no day in the record, so
// nobody is asked for them.) `beat`: the calendar's own event of it. `held` by whoever really led there, in either office.
export const VOTES_ABROAD = Object.freeze([
  { country: "Taiwan", date: "2016-01-16", beat: "cal-2016-01-16-tsai-ing-wen-wins-taiwan-s-presidency" },
  { country: "Portugal", date: "2016-01-24", next: "2021-01-24" }, { country: "Portugal", date: "2021-01-24" },
  { country: "Iran", date: "2016-02-26" }, { country: "Ireland", date: "2016-02-26", next: "2020-02-08" }, { country: "Ireland", date: "2020-02-08" },
  { country: "Peru", date: "2016-04-10", next: "2021-04-11" }, { country: "Peru", date: "2021-04-11" }, { country: "South Korea", date: "2016-04-13" },
  { country: "Austria", date: "2016-04-24" }, { country: "Philippines", date: "2016-05-09" }, { country: "Vietnam", date: "2016-05-22", next: "2021-05-23", held: ["Truong Tan Sang", "Tran Dai Quang", "Trần Đại Quang"] },
  { country: "Vietnam", date: "2021-05-23", held: ["Truong Tan Sang", "Tran Dai Quang", "Trần Đại Quang", "Nguyen Phu Trong", "Nguyễn Phú Trọng", "Nguyen Xuan Phuc", "Nguyễn Xuân Phúc"] },
  { country: "Australia", date: "2016-07-02", next: "2019-05-18" }, { country: "Australia", date: "2019-05-18" }, { country: "Japan", date: "2016-07-10" },
  { country: "Russia", date: "2016-09-18" }, { country: "Netherlands", date: "2017-03-15" }, { country: "Kenya", date: "2017-08-08" },
  { country: "Argentina", date: "2017-10-22" }, { country: "Italy", date: "2018-03-04" }, { country: "Colombia", date: "2018-03-11" },
  { country: "Egypt", date: "2018-03-28", held: ["Abdel Fattah el-Sisi"] }, { country: "Mexico", date: "2018-07-01" }, { country: "Pakistan", date: "2018-07-25" },
  { country: "Brazil", date: "2018-10-07" }, { country: "India", date: "2019-05-19", held: ["Narendra Modi"] }, { country: "Canada", date: "2019-10-21" },
]);
// (Australia went to the polls five weeks before the first day its record has.)
const EARLY_DAYS = 60;

const until = (date, to) => compareGameDates(date, to) <= 0;
const lost = (world, country) => !country || isGone(world, country) || takenByHim(world, country) || frontedFor(world).some((one) => one.country === country);
const left = (world, country) => LATER_COUNTRIES.includes(country) || lost(world, country);
const holderIn = (world, country, office) => nameOf(getPoliticalProfile(world, country)?.government?.[office]);
// Whether somebody who really held an office by then (`before` the row it is about to pass on) is still in it.
const really = (line, holder, before) => Boolean(holder) && [line.was, ...line.rows.slice(0, before).map((row) => row.name)].some((name) => samePerson(name, holder) || samePerson(holder, name));

// Who elects France's President is counted by the game (votesLater.js), so its Prime Ministers come only under the one who really named them.
// (Nor do the votes counted in Germany and Britain change who is their President, or who wears the Crown: the calendar has the Queen die, laterYears.js.)
const FRANCE = "France", BESIDE_THE_VOTE = Object.freeze({ France: HEAD, Germany: STATE, "United Kingdom": STATE }), namedBy = (row) => (compareGameDates(row.date, "2017-05-14") < 0 ? "François Hollande" : "Emmanuel Macron");

const withRow = (world, line, at) => {
  const row = line.rows[at], country = countryNow(world, line.country);
  // (Nor to anybody while one he kept in, or put up, has it: leadersKept.js.)
  if ((BESIDE_THE_VOTE[line.country] === line.office ? lost : left)(world, country) || isKept(world, country, line.office)) return world;
  if (line.country === FRANCE && !samePerson(holderIn(world, country, "headOfState"), namedBy(row))) return world;
  const holder = holderIn(world, country, line.office);
  if (samePerson(holder, row.name) || !really(line, holder, at) || !isAbout(world, country, row.name)) return world;
  const actor = getPoliticalProfile(world, country), government = actor.government || {}, next = { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity } } };
  // (Where the other office goes its own way here, it stays with whoever has it: Vučić had both of Serbia's for a month.)
  const alone = ABROAD.some((other) => other.country === line.country && other.office !== line.office);
  const ops = officeChangeOps(world, [{ polityKey: country, office: line.office, name: row.name }]).ops.filter((packed) => !alone || JSON.parse(packed.argsJson).office === line.office);
  // (Whoever leads it by the other office goes on leading it, under the title they had: Portugal's Prime Minister when its President changes, and
  // Mirziyoyev, who had both of Uzbekistan's until he named somebody to the second. Kim Jong Un leads North Korea by neither.)
  const other = line.office === STATE ? HEAD : STATE, led = leaderOf(world, country), byParty = (BY_PARTY[line.country] || []).some(([, name]) => samePerson(name, led.name)), stays = byParty || ops.every((packed) => JSON.parse(packed.argsJson).office === line.office) && samePerson(led.name, holderIn(world, country, other)) && (line.office === HEAD || led.office === HEAD);
  for (const packed of ops) {
    const args = JSON.parse(packed.argsJson);
    if (!applyPoliticalActorOperation(next, { ...args, ...(stays ? { leader: { name: row.name } } : {}), op: packed.op, polityKey: packed.polityKey }).applied) return world;
  }
  if (stays) { const key = getPoliticalProfileKey(next, country); next.politicalActors.byPolity[key] = { ...next.politicalActors.byPolity[key], leader: { ...(actor.leader?.name ? actor.leader : {}), name: led.name, ...(led.title ? { title: led.title } : {}), office: byParty ? "other" : other } }; }
  // (Their party governs, where it didn't lead the government before; none does where they are of no party the record has. Who sits beside it
  // isn't known here, so nobody is said to. A president or a monarch who doesn't govern changes none of it: a line with no party in it.)
  const governs = list(actor.parties).some((party) => party.id === row.party) ? row.party : "";
  if (line.rows.some((one) => one.party) && list(actor.parties).length && (list(government.rulingPartyIds)[0] || "") !== governs) applyPoliticalActorOperation(next, { op: "set-government", polityKey: country, patch: { rulingPartyIds: governs ? [governs] : [], coalitionPartyIds: [], coalitionName: null } });
  return next;
};
// Whoever takes over the party that leads a country (BY_PARTY), from whoever really led it before.
const withPartyRow = (world, name, at) => {
  const country = countryNow(world, name), actor = getPoliticalProfile(world, country), rows = BY_PARTY[name], [, next] = rows[at], led = leaderOf(world, country);
  if (!at || !actor || left(world, country) || samePerson(led.name, next) || !rows.slice(0, at).some(([, was]) => samePerson(was, led.name)) || !isAbout(world, country, next)) return world;
  const key = getPoliticalProfileKey(world, country);
  return { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: { ...actor, leader: { name: next, ...(led.title ? { title: led.title } : {}), office: "other" } } } } };
};
const withVote = (world, row, { beats, fired, date }) => {
  const country = countryNow(world, row.country);
  if (left(world, country) || fired?.[row.beat]?.outcome === "skipped") return world;
  const due = electionObligationOf(getPoliticalProfile(world, country)?.government);
  if (!due || compareGameDates(row.date, due.latestDate) > 0 || (Date.parse(due.earliestDate) - Date.parse(row.date)) / 86400000 > EARLY_DAYS || votedHere(world, country, due, beats, date)) return world;
  // (With somebody else leading there it is another country's election, and the story's to tell.)
  const lines = ABROAD.filter((line) => line.country === row.country), holders = ["headOfState", "headOfGovernment"].map((office) => holderIn(world, country, office));
  const same = row.held ? row.held.some((name) => holders.some((holder) => samePerson(name, holder) || samePerson(holder, name))) : lines.length > 0 && lines.every((line) => really(line, holderIn(world, country, line.office), line.rows.length));
  if (!same) return world;
  const nextElection = row.next ? { status: "scheduled", kind: due.kind, earliestDate: row.next, latestDate: row.next } : { status: "unknown", kind: "unspecified", reason: "Next election schedule was not established by this result." };
  const next = { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity } } };
  return applyPoliticalActorOperation(next, { op: "set-government", polityKey: country, patch: { nextElection }, electionResolution: { id: due.id, kind: due.kind, outcome: "held", reason: "Held on its day." } }).applied ? next : world;
};

// Whoever is to take over in a country within `days` of `date`, as things stand: [{ date, name, office }]. Only what the days would do (withRow).
export const takeOverSoon = (world, country, { date, beats, days }) => {
  if (!goesOn(beats) || !isGameDate(date) || !world?.politicalActors?.byPolity) return [];
  const to = addGameDays(date, days);
  return ABROAD.filter((line) => countryNow(world, line.country) === country).flatMap((line) => line.rows.map((row, at) => ({ row, at })).filter(({ row }) => compareGameDates(row.date, date) > 0 && until(row.date, to)).slice(0, 1)
    .filter(({ at }) => withRow(world, line, at) !== world).map(({ row }) => ({ date: row.date, name: row.name, office: line.office })));
};

// One day of the loop: the votes held on it, then whoever takes over on it. (What was done on the first day was done by the skip that ended on
// it. A game begun before this was here has what is behind it gone through once, `leadersAbroad` in the save.)
export const abroadDay = (state, { date, from, beats, fired = null }) => {
  if (!goesOn(beats) || !isGameDate(date) || !state.world?.politicalActors?.byPolity) return state;
  const first = compareGameDates(date, from) <= 0;
  if (first && state.world.leadersAbroad === true) return state;
  const falls = (row) => (first ? until(row.date, date) : row.date === date);
  let world = state.world;
  for (const row of VOTES_ABROAD) if (falls(row)) world = withVote(world, row, { beats, fired, date });
  for (const line of ABROAD) line.rows.forEach((row, at) => { if (falls(row)) world = withRow(world, line, at); });
  for (const name of Object.keys(BY_PARTY)) BY_PARTY[name].forEach(([day], at) => { if (falls({ date: day })) world = withPartyRow(world, name, at); });
  if (first) world = { ...world, leadersAbroad: true };
  return world === state.world ? state : { ...state, world };
};
