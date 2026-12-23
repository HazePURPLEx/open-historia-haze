/*! Open Historia — how each province is doing, in numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A province's people, work, economy and mood on a day (docs/integration/regions/plan.md; HazePURPLEx, 2026-12-23). Two things make
// each number: how the province stood in January 2016 beside its country, and how the country does now (countrySums.js). So the country's
// fifteen numbers stay the one truth and its provinces follow by themselves; what happens to one province alone is kept as how
// far it has moved (kept.js), and comes off the others where the country's own number already has it in.
//
//   figuresOf(world, from, date)   { country, people, out, made, happy, at: Map(id → { people, out, made, happy, backs, damage }) }
//
// `from` is the country the provinces began in, as the table has it. null is "not known", and is left out wherever it would show.
// Pure.
import { startOf } from "../countryParts.js";
import { feelingOf, sumsOf } from "../countrySums.js";
import { diffGameDays, isGameDate } from "../gameDates.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { COUNTRY_FACTS } from "./countryFacts.js";
import { partyBackers } from "../movements.js";
import { keptOf, regionsOf } from "./kept.js";
import { peopleAt, provinceTable, provincesOf } from "./provinces.js";
import { realCountry, realProvince } from "./real.js";

export const START = "2016-01-01"; // the day every figure begins from
const POUNDS = 0.7406;      // a US dollar in pounds, the average of 2016 (the World Bank, PA.NUS.FCRF)
const PULL = 0.004;         // how much faster a year a place twice as well off as its country grows than the country does
const GOVERNED = 0.6;       // of how much better or worse those in power did there than in all of it, how much is how happy people are with them now
// What damage does, at 100: more out of work, and less made.
const DAMAGE_OUT = 11, DAMAGE_MADE = 0.45;
// Who works for him there: how many of a place's people are at work or looking for it, how much of those out of work he can take on
// before others move in for the jobs, and how many come with each who does.
const AT_WORK = 0.5, TAKES = 0.5, COMES = 1.6;

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const between = (value, least, most) => Math.max(least, Math.min(most, value));
const mean = (rows, of, weight) => { const all = rows.reduce((sum, row) => sum + weight(row), 0); return all ? rows.reduce((sum, row) => sum + of(row) * weight(row), 0) / all : 0; };

// The provinces of each country, as the table has them.
let groups = null;
export const provincesFrom = (from) => {
  if (!groups) { groups = new Map(); for (const one of provinceTable()) { if (!groups.has(one.from)) groups.set(one.from, []); groups.get(one.from).push(one); } }
  return groups.get(from) || [];
};
// The day the world stands on, as far as its own records tell.
export const dayOf = (world, date = "") => [date, world?.regions?.on, ...list(world?.countrySums).map((entry) => entry?.on)].find(isGameDate) || START;
const yearsTo = (date) => (diffGameDays(START, date) ?? 0) / 365.25;

// The country that began with these provinces, by the name it goes by now: whoever lawfully has most of their people.
const begun = new WeakMap();
export const countryNowOf = (world, from) => {
  const all = provincesOf(world);
  if (!begun.has(all)) {
    const by = new Map();
    for (const one of all) { const was = one.id.slice(0, one.id.indexOf("|")), mine = by.get(was) || new Map(); mine.set(one.country, (mine.get(one.country) || 0) + one.areas.reduce((sum, area) => sum + peopleAt(area), 1)); by.set(was, mine); }
    begun.set(all, new Map([...by].map(([was, mine]) => [was, [...mine].sort((a, b) => b[1] - a[1])[0][0]])));
  }
  return begun.get(all).get(from) || from;
};

const partyNamed = (parties, name) => parties.find((party) => [party.shortName, party.name].some((text) => fold(text) === fold(name)));
// Who the people of a province back, the most first: [{ name, share }]. As they voted there, by how each party has done since.
const backsOf = (one, parties, national, counted, behind, people) => {
  if (!one.real?.parties || !parties.length) return [];
  const rows = Object.entries(one.real.parties).map(([name, share]) => {
    const party = partyNamed(parties, name), now = party?.support?.percent;
    return { name: party?.name || name, share: Number.isFinite(now) && national[name] ? share * (now / national[name]) : share };
  });
  // (One the last election did not know has the same hold everywhere, but for a movement of his: that has whoever is behind it here.)
  for (const party of parties) if (!Object.keys(one.real.parties).some((name) => partyNamed([party], name)) && !counted.some((other) => Object.keys(other.real.parties || {}).some((name) => partyNamed([party], name))) && party.support?.percent > 0) rows.push({ name: party.name, share: behind?.of(party.name) ? behind.share(party.name, one.id, people) : party.support.percent });
  const all = Math.max(100, rows.reduce((sum, row) => sum + row.share, 0));
  return rows.map((row) => ({ ...row, share: (row.share / all) * 100 })).sort((a, b) => b.share - a.share);
};

export const figuresOf = (world, from, on = "") => {
  const date = dayOf(world, on), years = yearsTo(date), real = realCountry(from), facts = COUNTRY_FACTS[from] || {}, country = countryNowOf(world, from);
  const sums = sumsOf(world, country), feeling = feelingOf(world, country), state = regionsOf(world).countries[from];
  const provinces = provincesFrom(from).map((one) => ({ ...one, real: realProvince(one.id), kept: keptOf(world, one.id) }));
  const counted = provinces.filter((one) => one.real), rest = provinces.filter((one) => !one.real);
  // --- People: the country grows at its real rate, and a place better off than the rest of it a little faster than one worse off.
  const madeAll = mean(counted, (one) => one.real.made, (one) => one.real.people);
  const weigh = (one) => (one.real ? one.real.people * Math.exp(PULL * between(one.real.made / madeAll - 1, -1, 1) * years) : one.people);
  const born = (rows, of) => { const start = rows.reduce((sum, one) => sum + of(one), 0), now = start * (1 + (facts.growth || 0) / 100) ** years, all = rows.reduce((sum, one) => sum + weigh(one), 0); return (one) => (all ? (now * weigh(one)) / all : 0); };
  const natural = [born(counted, (one) => one.real?.people || 0), born(rest, (one) => one.people)];
  const hired = (one, crowd) => { const free = one.real ? crowd * AT_WORK * (one.real.out / 100) * TAKES : 0, taken = Math.min(one.kept.staff, free); return { taken, come: (one.kept.staff - taken) * COMES, points: crowd ? (100 * taken) / (crowd * AT_WORK) : 0 }; };
  const before = new Map(provinces.map((one) => [one.id, Math.max(0, natural[one.real ? 0 : 1](one) + one.kept.people)]));
  const jobs = new Map(provinces.map((one) => [one.id, one.kept.staff ? hired(one, before.get(one.id)) : { come: 0, points: 0 }]));
  // (Who comes for his jobs comes from the rest of the country: its total is as it was.)
  const come = [...jobs.values()].reduce((sum, one) => sum + one.come, 0), everybody = [...before.values()].reduce((sum, n) => sum + n, 0) || 1;
  const people = new Map(provinces.map((one) => [one.id, before.get(one.id) + jobs.get(one.id).come - (come * before.get(one.id)) / everybody]));
  const crowd = (one) => people.get(one.id);
  // --- Work and economy: the country's, and how far each stands from it.
  const growth = sums?.now.growth ?? (feeling ? startOf(country, feeling).growth : 50);
  const rate = Math.max(-0.2, ((growth - 40) / 7 - (facts.growth || 0)) / 100), index = state?.made ?? (1 + rate) ** Math.max(0, years);
  const worked = sums ? (sums.start.jobs - sums.now.jobs) / 6 : 0, support = feeling?.support ?? null;
  const parties = list(getPoliticalProfile(world, country)?.parties), national = real?.parties || {}, behind = partyBackers(world, country);
  const ruled = (one) => Object.entries(one.real?.parties || {}).reduce((sum, [name, share]) => { const party = partyNamed(parties, name); return sum + (party && (party.ruling || party.coalition) ? share : 0); }, 0);
  const ruledAll = mean(counted, ruled, crowd);
  const moved = { out: mean(counted, (one) => one.kept.out - (one.kept.alone.out || 0) - jobs.get(one.id).points, crowd), made: mean(counted, (one) => one.kept.made - (one.kept.alone.made || 0), crowd), happy: mean(counted, (one) => one.kept.happy - (one.kept.alone.happy || 0), crowd) };
  const at = new Map(provinces.map((one) => {
    const hurt = one.kept.damage;
    return [one.id, {
      people: people.get(one.id), damage: hurt,
      out: one.real ? between(one.real.out + worked + one.kept.out - jobs.get(one.id).points - moved.out + (hurt / 100) * DAMAGE_OUT, 0.3, 90) : null,
      made: one.real ? Math.max(0, one.real.made * index * ((100 + one.kept.made) / (100 + moved.made)) * (1 - (hurt / 100) * DAMAGE_MADE)) : null,
      happy: one.real && support !== null ? between(support + (ruled(one) - ruledAll) * GOVERNED + one.kept.happy - moved.happy, 0, 100) : null,
      backs: backsOf(one, parties, national, counted, behind, people.get(one.id)),
    }];
  }));
  const all = [...people.values()].reduce((sum, n) => sum + n, 0);
  return { country, from, date, at, people: all, out: Number.isFinite(facts.out) ? between(facts.out + worked, 0.1, 90) : null, made: facts.made ? facts.made * POUNDS * index : null, happy: support, real: Boolean(real), growth };
};
// How far a country's economy has come since January 2016, brought from one day to the next by how fast it grows.
export const madeAfter = (made, growth, from) => made * (1 + Math.max(-0.2, ((growth - 40) / 7 - (COUNTRY_FACTS[from]?.growth || 0)) / 100)) ** (1 / 365.25);
// The same reckoned at once from how fast it grows now, for one whose days nobody has kept.
export const madeBy = (world, from, date) => { const sums = sumsOf(world, countryNowOf(world, from)); return Math.max(0, yearsTo(date)) ? (1 + Math.max(-0.2, (((sums?.now.growth ?? 50) - 40) / 7 - (COUNTRY_FACTS[from]?.growth || 0)) / 100)) ** yearsTo(date) : 1; };
