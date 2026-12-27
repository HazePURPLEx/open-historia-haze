/*! Open Historia — the years on Earth while he was away in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He stopped the Earth (stopped.js) and comes back to it a year, or a hundred, later. What the game works out by itself for those days, the votes, the
// countries' numbers, their provinces, the wars of others and who leads abroad, is worked out here, once, by the very loop every skip has
// (countryDays.js), before the story is asked for anything. The first years go by the day; after them only the days on which something is due, and the
// first of each month. His pay, his bills, his companies' takings and his people are the skip's own, as ever (gameplay.js).
//
// Nothing goes against him on Earth while he is away. So what is his is held (`held`): a war of his has no day, a vote he stands in, a demand of his and
// the election of a country he leads, or whose party he leads, wait as long as he was gone; a country he leads keeps the numbers he left; and what he has on
// the Net, his web, his movements and his cults are out of it, and put back as they were.
//
// Nobody he knows dies of old age, but nobody abroad stays in office past 85 (dials.js): `agedOut` says which offices need somebody new. Pure.
import { addGameDays, diffGameDays, isGameDate } from "../../gameDates.js";
import { ageOn } from "../../ages.js";
import { runDaysSlowly } from "../../countryDays.js";
import { countriesHeLeads, leaderOf, samePerson } from "../../leadersChanged.js";
import { getPoliticalProfile, getPoliticalProfileKey } from "../../politicalActors.js";
import { electionObligationOf } from "../../electionSchedule.js";
import { applyPoliticalActorOperation } from "../../politicalActorOps.js";
import { fromOf } from "../../regions/days.js";
import { provincesFrom } from "../../regions/figures.js";
import { BRITISH_DAYS } from "../../laterBritain.js";
import { ABROAD, VOTES_ABROAD } from "../../leadersAbroad.js";
import { LATER_DAYS, termsSpent } from "../../votesLater.js";
import { VOTES, votesOf } from "../../votes.js";
import { AWAY } from "./dials.js";

const list = (value) => (Array.isArray(value) ? value : []);
const nameOf = (holder) => String(holder?.name ?? holder ?? "").trim();
const OFFICES = Object.freeze(["headOfState", "headOfGovernment"]);
const LIVE = new Set(["active", "ceasefire"]);

// --- What is his, held ----------------------------------------------------------------------------------------------------------------------------------
// Every day written in a thing, so many days on: it waits as long as he was gone.
export const laterBy = (value, days) => (typeof value === "string" ? (isGameDate(value) ? addGameDays(value, days) : value) : Array.isArray(value) ? value.map((one) => laterBy(one, days))
  : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, one]) => [key, laterBy(one, days)])) : value);
const hisWar = (war, his) => war.own === true || [...list(war.fight?.help), ...list(war.part)].some((one) => one?.his && !one.to) || [...list(war.sideA), ...list(war.sideB)].some((who) => his.includes(who));
const withRecord = (world, country, change) => {
  const key = getPoliticalProfileKey(world, country), was = key && world.politicalActors?.byPolity?.[key];
  return was ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...world.politicalActors.byPolity, [key]: change(was) } } } : world;
};
// Its next election, as long after he is back as it was when he left.
const electionLater = (days) => (actor) => {
  const due = electionObligationOf(actor.government);
  return due ? { ...actor, government: { ...actor.government, nextElection: { status: "scheduled", kind: due.kind, earliestDate: addGameDays(due.earliestDate, days), latestDate: addGameDays(due.latestDate, days) } } } : actor;
};
const without = (world, keys) => Object.fromEntries(Object.entries(world).filter(([key]) => !keys.includes(key)));
const OUT_OF_IT = Object.freeze(["web", "net", "warOrders", "household"]);
// { world, back }: the world the days go through without him, and back(after) with what is his put in it again as he left it.
export const held = (world, player, { from, to, beats = [] }) => {
  const days = diffGameDays(from, to), led = countriesHeLeads(world, player), open = votesOf(world, beats).filter((vote) => !vote.result && (vote.mine || vote.race?.who || vote.race?.kind === "rule" || led.includes(vote.country)));
  let next = without(world, OUT_OF_IT);
  if (next.character) next.character = { ...next.character, movements: [] };
  if (list(next.hisSpace?.age?.fleets).some((one) => one.order)) next.hisSpace = { ...next.hisSpace, age: { ...next.hisSpace.age, fleets: next.hisSpace.age.fleets.map(({ order: _order, ...one }) => one) } };
  if (next.votes) next.votes = next.votes.map((entry) => (open.some((vote) => vote.id === entry?.id) ? { ...entry, race: laterBy(entry.race, days) } : entry));
  if (next.house?.votes) next.house = { ...next.house, votes: next.house.votes.map((one) => (one?.result ? one : laterBy(one, days))) };
  for (const country of new Set([...led, ...open.filter((vote) => vote.race?.kind === "country").map((vote) => vote.country)])) next = withRecord(next, country, electionLater(days));
  const wars = list(next.wars).filter((war) => LIVE.has(war.status) && hisWar(war, led)), away = wars.filter((war) => !war.fight);
  // (One whose day is done has no other: wars.js. What has not been fought yet is out of it altogether.)
  if (wars.length) next.wars = next.wars.filter((war) => !away.includes(war)).map((war) => (wars.includes(war) ? { ...war, fight: { ...war.fight, on: to } } : war));
  const quiet = next;
  const back = (after) => {
    let done = { ...without(after, OUT_OF_IT), ...Object.fromEntries(OUT_OF_IT.filter((key) => world[key] !== undefined).map((key) => [key, world[key]])) };
    if (world.character) done.character = world.character;
    if (world.hisSpace) done.hisSpace = world.hisSpace;
    if (away.length) done.wars = [...list(done.wars), ...away];
    for (const country of led) {
      const key = getPoliticalProfileKey(quiet, country), own = fromOf(world, country), kept = own ? new Set(provincesFrom(own).map((one) => one.id)) : null;
      if (key) done = withRecord(done, country, () => quiet.politicalActors.byPolity[key]);
      if (list(done.countrySums).some((entry) => entry.country === country)) done.countrySums = done.countrySums.flatMap((entry) => { if (entry.country !== country) return [entry]; const was = list(world.countrySums).find((one) => one.country === country); return was ? [{ ...was, on: entry.on }] : []; });
      if (kept && done.regions && world.regions) done.regions = { ...done.regions, countries: { ...done.regions.countries, ...(world.regions.countries?.[own] ? { [own]: world.regions.countries[own] } : {}) }, kept: { ...Object.fromEntries(Object.entries(done.regions.kept || {}).filter(([id]) => !kept.has(id))), ...Object.fromEntries(Object.entries(world.regions.kept || {}).filter(([id]) => kept.has(id))) } };
    }
    return done;
  };
  return { world: next, back, led, wars: wars.length, votes: open.map((vote) => vote.name) };
};

// --- The days ---------------------------------------------------------------------------------------------------------------------------------------------
// Every day on which something is written to happen somewhere, whoever it is about.
const KNOWN_DAYS = () => [...LATER_DAYS, ...VOTES.map((vote) => vote.date), ...BRITISH_DAYS.map((row) => row.date), ...ABROAD.flatMap((line) => line.rows.map((row) => row.date)), ...VOTES_ABROAD.map((row) => row.date)].filter(isGameDate);
const firstAfter = (date, months = 1) => { const [year, month] = date.split("-").map(Number), at = year * 12 + Math.floor((month - 1) / months) * months + months; return `${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}-01`; };
export const yearsOn = (date, years) => { const [year, ...rest] = date.split("-"), on = `${String(Number(year) + years).padStart(4, "0")}-${rest.join("-")}`; return isGameDate(on) ? on : `${on.slice(0, 7)}-28`; };
const calendarOf = ({ from, to, beats }) => {
  const daily = yearsOn(from, AWAY.byTheDay), wound = yearsOn(to, -AWAY.windsUp), known = [...new Set([...KNOWN_DAYS(), ...list(beats).map((beat) => beat?.date).filter(isGameDate)])].sort();
  // (Between the first years and the last few, a country and its provinces are as they come to rest: each day looked at is a day for them, and no more.)
  // (And the line a province's page draws, a point a month, begins again with the last few.)
  const begin = (world, date) => (date <= daily || date > wound || date > to ? world : { ...world,
    ...(world.countrySums ? { countrySums: world.countrySums.map((entry) => ({ ...entry, on: addGameDays(date, -1) })) } : {}), ...(world.regions?.on ? { regions: { ...world.regions, on: addGameDays(date, -1), kept: Object.fromEntries(Object.entries(world.regions.kept || {}).map(([id, { line: _line, ...one }]) => [id, one])) } } : {}) });
  const next = (date, world) => {
    if (date >= to || date < daily) return addGameDays(date, 1);
    const due = votesOf(world, beats).filter((vote) => vote.country && !vote.result && vote.date > date).map((vote) => vote.date);
    return [firstAfter(date, date > wound ? 1 : AWAY.looks), known.find((day) => day > date), ...due, to].filter(Boolean).reduce((soonest, day) => (day < soonest ? day : soonest));
  };
  return { next, begin };
};
const holdersOf = (world) => Object.entries(world?.politicalActors?.byPolity || {}).flatMap(([country, actor]) => OFFICES.map((office) => [`${country}|${office}`, nameOf(actor?.government?.[office])]).filter(([, name]) => name));

// What the game works out of the years by itself: { world, events, notes, held: { led, wars, votes }, old: [agedOut] }. `rest(day)` is waited for every so often.
export const yearsOnEarth = async (world, player, { from, to, beats = [], fired = null, land = null }, { rest } = {}) => {
  const mine = held(world, player, { from, to, beats }), { next: after, begin } = calendarOf({ from, to, beats }), since = new Map();
  let looked = "";
  // (Who came into an office when, for the first time: a look a year.)
  const look = (date, now) => { if (date.slice(0, 4) === looked) return; looked = date.slice(0, 4); for (const [key, name] of holdersOf(now)) if (!since.has(`${key}|${name}`)) since.set(`${key}|${name}`, date); };
  look(from, world);
  const ran = await runDaysSlowly(mine.world, { from, to, beats, fired, land, begin, next: (date, now) => { look(date, now); return after(date, now); } }, { rest });
  const next = mine.back(ran.world);
  return { world: next, events: ran.events, notes: ran.notes, held: { led: mine.led, wars: mine.wars, votes: mine.votes }, old: agedOut(next, player, { to, since }), ...votesDue(next, player, { to }) };
};

// --- Who is too old for it -------------------------------------------------------------------------------------------------------------------------------
const scoreOf = (world, country) => Number(world?.powerStatus?.byPolity?.[country]?.score) || 0;
// The offices abroad whose holder would be past the age, the greatest countries first, his own home before them: [{ country, offices, was, title }].
export const agedOut = (world, player, { to, since = new Map() }) => {
  const led = new Set(countriesHeLeads(world, player)), home = String(world?.person?.home || ""), people = list(world?.circle?.people);
  const old = (key, name) => {
    const born = people.find((one) => samePerson(one?.name, name))?.born, known = born ? ageOn(born, to) : null, came = since.get(`${key}|${name}`);
    return known !== null ? known > AWAY.oldest : Boolean(came) && AWAY.taken + diffGameDays(came, to) / 365.25 > AWAY.oldest;
  };
  return Object.entries(world?.politicalActors?.byPolity || {}).filter(([country]) => !led.has(country)).flatMap(([country, actor]) => {
    const offices = OFFICES.filter((office) => { const name = nameOf(actor?.government?.[office]); return name && !samePerson(name, player) && old(`${country}|${office}`, name); });
    return offices.length ? [{ country, offices, was: Object.fromEntries(offices.map((office) => [office, nameOf(actor.government[office])])), title: leaderOf(world, country).title || "" }] : [];
  }).sort((a, b) => (b.country === home) - (a.country === home) || scoreOf(world, b.country) - scoreOf(world, a.country) || (a.country < b.country ? -1 : 1));
};
// --- Whose term is over ------------------------------------------------------------------------------------------------------------------------------------
// What the game knows of a vote it doesn't count: the last day the country's own record gives it. Once that is past, whoever won twice as President, by the
// votes this game settled, is out for certain (`spent`, as `agedOut` has them); of the rest it knows only that there was a vote (`due`: [{ country, on, was }],
// the soonest first), and who won it is the story's to say. Read only where the story is told of it (dials.js TOLD.offices).
export const votesDue = (world, player, { to }) => {
  const led = new Set(countriesHeLeads(world, player)), spent = [], due = [];
  for (const [country, actor] of Object.entries(world?.politicalActors?.byPolity || {})) {
    const vote = led.has(country) ? null : electionObligationOf(actor?.government);
    if (!vote || vote.latestDate >= to) continue;
    const holds = (office) => nameOf(actor.government[office]), name = (vote.kind === "head-of-state" ? holds("headOfState") : vote.kind === "unspecified" ? "" : holds("headOfGovernment")) || leaderOf(world, country).name;
    if (!name || samePerson(name, player)) continue;
    if (vote.kind === "head-of-state" && termsSpent(world, country, name)) {
      const offices = OFFICES.filter((office) => samePerson(holds(office), name));
      if (offices.length && addGameDays(vote.latestDate, AWAY.handsOver) <= to) spent.push({ country, offices, was: Object.fromEntries(offices.map((office) => [office, holds(office)])), title: leaderOf(world, country).title || "" });
    } else due.push({ country, on: vote.latestDate, was: name });
  }
  return { spent, due: due.sort((a, b) => (a.on < b.on ? -1 : a.on > b.on ? 1 : a.country < b.country ? -1 : 1)) };
};
// Those nobody gave a name to: whoever had the office has it no more, and no name is made up. The country's own record says who comes, once somebody does.
export const withOfficesPassed = (world, rows) => list(rows).reduce((next, { country, was }) => {
  const actor = getPoliticalProfile(next, country), gone = OFFICES.filter((office) => was[office] && samePerson(nameOf(actor?.government?.[office]), was[office]));
  if (!gone.length) return next;
  const copy = { ...next, politicalActors: { ...next.politicalActors, byPolity: { ...next.politicalActors.byPolity } } }, key = getPoliticalProfileKey(next, country);
  if (!applyPoliticalActorOperation(copy, { op: "set-government", polityKey: country, patch: Object.fromEntries(gone.map((office) => [office, null])) }).applied) return next;
  const left = copy.politicalActors.byPolity[key];
  if (gone.some((office) => samePerson(nameOf(left?.leader), was[office]))) copy.politicalActors.byPolity[key] = { ...left, leader: null };
  return copy;
}, world);
