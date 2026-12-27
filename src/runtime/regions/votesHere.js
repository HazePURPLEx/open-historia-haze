/*! Open Historia — a vote, province by province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a vote (votes.js) has provinces with real results of their own, each has its own shares: as it really voted, by how far the
// whole country stands from how it really went. They add up to the country's by the votes cast there. Pure.
import { getPoliticalProfile } from "../politicalActors.js";
import { sharesOf, votesOf, yearsOff } from "../votes.js";
import { compareGameDates, diffGameDays, isGameDate } from "../gameDates.js";
import { fitted, rowOf, seatsMoved, whole } from "../seatsVoted.js";
import { laterVote } from "../votesLater.js";
import { partyBackers } from "../movements.js";
import { regionsOf } from "./kept.js";
import { tableProvince } from "./provinces.js";
import { realCountries, realCountry, realProvince, realVote } from "./real.js";
import { list } from "./words.js";

const SHOWN = 30; // days a result stays on the map
// The country's own shares: its result's, or where it stands.
const nationalShares = (vote, world) => (vote.result ? vote.sides.map(({ name }) => ({ name, share: vote.result.shares[name] })) : sharesOf(vote, world));
// What a country's figures have of a vote: of one of the calendar's by its id, of a general election what its provinces voted last.
// (One of the big votes after 2016 has figures of its own there or none: never another year's, nor another country's.)
const realOf = (vote, from) => (vote.race && !vote.race.later ? (vote.race.kind === "country" ? realVote(from, "election") : null) : realVote(from, vote.id));
// (Whoever stands for a party in his own name has that party's figures.)
const partyOf = (vote, name) => (vote.race?.later && name === vote.race.who && vote.race.party) || name;
const isRest = (vote, side) => side.rest === true || Boolean(vote.race?.sides.some((one) => one.name === side.name && one.rest));
// What a province gave each side of a general election, by its parties' own figures (`of`: "parties", in %, or "seats"), everybody else
// together as whatever is left of `all`.
const partyIn = (world, vote, country, one, of, all) => {
  const parties = list(getPoliticalProfile(world, vote.country || country)?.parties), figures = one[of] || {};
  const at = (name) => { const party = parties.find((each) => each.name === name); return figures[party?.shortName] ?? figures[name] ?? 0; };
  const named = vote.sides.reduce((sum, side) => sum + (isRest(vote, side) ? 0 : at(side.name)), 0);
  return Object.fromEntries(vote.sides.map((side) => [side.name, isRest(vote, side) ? Math.max(0, all - named) : at(side.name)]));
};
const seatsIn = (one) => Object.values(one.seats || {}).reduce((sum, n) => sum + n, 0);
// { cast, at: Map(id → [{ name, share }]) } for a vote with results by province, or one held in some of them; null for any other. `shares`:
// the country's, where they are not to be the ones it has now.
export const voteByProvince = (world, vote, from, shares = null) => {
  const real = realOf(vote, from), country = realCountry(from), all = shares || nationalShares(vote, world), at = new Map(), cast = new Map();
  // (A seat of one place is voted on there and nowhere else.)
  if (vote.race?.place?.startsWith(`${from}|`)) { at.set(vote.race.place, all); return { at, cast, only: true }; }
  if (!real || !country) return null;
  if (real.only) { for (const name of real.only) at.set(`${from}|${name}`, all); return { at, cast, only: true }; }
  const rows = Object.entries(country.provinces).map(([name, one]) => ({ id: `${from}|${name}`, votes: real.parties ? counted(one, partyIn(world, vote, from, one, "parties", 100), real) : Object.fromEntries((vote.race ? vote.sides.map(({ name }) => [name, real.sides[partyOf(vote, name)]]) : Object.entries(real.sides)).map(([side, key]) => [side, one[key] || 0])) }))
    .map((one) => ({ ...one, cast: Object.values(one.votes).reduce((sum, n) => sum + (n || 0), 0) })).filter((one) => one.cast > 0);
  const everybody = rows.reduce((sum, one) => sum + one.cast, 0), then = Object.fromEntries(vote.sides.map(({ name }) => [name, real.whole?.[partyOf(vote, name)] ?? (100 * rows.reduce((sum, one) => sum + one.votes[name], 0)) / everybody])), stands = Object.fromEntries(vote.sides.map(({ name }) => [name, rows.reduce((sum, one) => sum + (one.votes[name] > 0 ? one.cast : 0), 0) / everybody]));
  // What was done in one place moves that place, and comes off the rest: the country's own number has it already.
  const pushed = localPushes(vote, from), pull = Object.fromEntries(vote.sides.map(({ name }) => [name, rows.reduce((sum, one) => sum + (pushed.get(one.id)?.[name] || 0) * one.cast, 0) / everybody]));
  const kept = regionsOf(world).votes[vote.id];
  // (A movement of his that is a party has its votes where the people behind it are.)
  const behind = vote.race?.kind === "country" ? partyBackers(world, vote.country || from) : null, live = (one) => tableProvince(one.id)?.people || 1;
  const dense = Object.fromEntries(vote.sides.filter(({ name }) => behind?.of(name) && !then[name]).map(({ name }) => { const share = (one) => behind.share(name, one.id, live(one)), usual = rows.reduce((sum, one) => sum + share(one) * one.cast, 0) / everybody; return [name, (one) => (usual ? share(one) / usual : 1)]; }));
  for (const one of rows) {
    cast.set(one.id, one.cast);
    const said = kept?.[one.id];
    const now = said ? vote.sides.map(({ name }) => ({ name, share: said[name] ?? 0 }))
      : all.map(({ name, share }) => ({ name, share: dense[name] ? share * dense[name](one) : !one.votes[name] && then[name] ? 0 : Math.max(0.5, (100 * one.votes[name]) / one.cast + (share - then[name]) / (stands[name] || 1) + (pushed.get(one.id)?.[name] || 0) - pull[name]) }));
    const sum = now.reduce((total, side) => total + side.share, 0) || 1;
    // (Seats go by the very numbers that are kept, so that they always come to the same.)
    at.set(one.id, now.map((side) => ({ name: side.name, share: real.parties ? Math.round((1000 * side.share) / sum) / 10 : (100 * side.share) / sum })));
  }
  return { at, cast, only: false };
};
const counted = (one, shares, real) => { const all = real.cast.reduce((sum, key) => sum + (one[key] || 0), 0); return Object.fromEntries(Object.entries(shares).map(([name, share]) => [name, (share * all) / 100])); };
// Pushes that were for one place alone, in points of that place's own vote: { "<id>": { "<side>": points } }.
const localPushes = (vote, from) => {
  const at = new Map();
  for (const push of list(vote.pushes)) if (push.in && realProvince(`${from}|${push.in}`)) {
    const id = `${from}|${push.in}`, mine = at.get(id) || {}, others = vote.sides.filter(({ name }) => name !== push.side);
    mine[push.side] = (mine[push.side] || 0) + push.local;
    for (const { name } of others) mine[name] = (mine[name] || 0) - push.local / others.length;
    at.set(id, mine);
  }
  return at;
};
// Where whoever is ahead in a province has all its electors, and most electors win: { "<side>": how many }, with `each`: Map(id → how many
// it sends) and `whose`: (its shares) → the side that has them. null for a vote that is won by votes.
export const electorsOf = (world, vote, from, shares = null) => {
  const real = realOf(vote, from);
  if (real?.parties) return seatsOf(world, vote, from, shares);
  if (!real?.electors) return null;
  const here = voteByProvince(world, vote, from, shares), count = Object.fromEntries(vote.sides.filter(({ rest }) => !rest).map(({ name }) => [name, 0])), each = new Map();
  for (const [id, now] of here.at) {
    const name = id.split("|")[1], electors = realCountry(from).provinces[name][real.electors], said = real.apart?.[name], sideFor = (party) => vote.sides.find((side) => partyOf(vote, side.name) === party)?.name || party, apart = said && { ...said, side: sideFor(said.side), over: sideFor(said.over) }, share = (side) => now.find((one) => one.name === side)?.share ?? 0;
    const own = !apart ? 0 : apart.electors, given = {};
    given[aheadIn(now).name] = electors - own;
    if (own) { const side = share(apart.side) - share(apart.over) + apart.by > 0 ? apart.side : apart.over; given[side] = (given[side] || 0) + own; }
    each.set(id, given);
    for (const [side, n] of Object.entries(given)) count[side] = (count[side] || 0) + n;
  }
  return { count, each, unit: "electors" };
};
// The same where every province sends many (`seats`), and whoever is ahead in a part of it has that part: a party with twice the votes of
// another has far more than twice the seats. As they went last time, by how each has done since: the cube of it, which is how seats
// with one winner each go. Voted as last time, it comes to last time's seats. One new since has what its votes would win anybody.
const CUBE = 3, TOUCH = 0.05;
const countOf = (vote, each) => { const count = Object.fromEntries(vote.sides.map(({ name }) => [name, 0])); for (const row of each.values()) for (const [name, n] of Object.entries(row)) count[name] += n; return count; };
// What an election of history's comes to in all, by its real seats (seatsVoted.js): { "<side>": how many }, or null for any other. A side with no real
// seats of its own there (a new party, one that won none) has what its votes win it by the regions, and everybody else is the rest.
const realTotals = (world, vote, count, shares) => {
  const row = vote.race?.later ? rowOf(vote.race.later) : null, real = row && laterVote(vote.race.later)?.sides, rest = row && vote.sides.find((side) => isRest(vote, side))?.name;
  if (!real || !rest) return null;
  const now = shares || nationalShares(vote, world), sideOf = (id) => { const one = real.find((each) => each.id === id); return one && vote.sides.find((side) => [one.party, one.short].includes(partyOf(vote, side.name)))?.name; };
  const moved = seatsMoved(row, (id) => { const one = real.find((each) => each.id === id), share = now.find(({ name }) => name === sideOf(id))?.share; return one?.start && Number.isFinite(share) ? share / one.start : 1; }), parts = {};
  for (const [id, n] of Object.entries(moved)) { const name = sideOf(id) || rest; parts[name] = (parts[name] || 0) + n; }
  for (const { name } of vote.sides) parts[name] ??= count[name];
  return whole(parts, Object.values(count).reduce((sum, n) => sum + n, 0));
};
const seatsOf = (world, vote, from, shares) => {
  const here = voteByProvince(world, vote, from, shares), each = new Map(), claims = new Map();
  for (const [id, now] of here.at) {
    const one = realCountry(from).provinces[id.split("|")[1]], all = seatsIn(one), votes = partyIn(world, vote, from, one, "parties", 100), won = partyIn(world, vote, from, one, "seats", all);
    const usual = all / (Object.values(votes).reduce((sum, share) => sum + share ** CUBE, 0) || 1);
    const pull = now.map(({ name, share }) => ({ name, by: share ** CUBE * (votes[name] > 0 ? (won[name] + TOUCH) / votes[name] ** CUBE : usual) })), sum = pull.reduce((total, row) => total + row.by, 0) || 1;
    const rows = pull.map(({ name, by }) => ({ name, n: Math.floor((all * by) / sum), left: ((all * by) / sum) % 1 })).sort((a, b) => b.left - a.left);
    for (let left = all - rows.reduce((total, row) => total + row.n, 0), at = 0; left > 0; left -= 1, at += 1) rows[at % rows.length].n += 1;
    each.set(id, Object.fromEntries(rows.filter((row) => row.n > 0).map((row) => [row.name, row.n])));
    claims.set(id, Object.fromEntries(pull.map(({ name, by }) => [name, (all * by) / sum])));
  }
  const count = countOf(vote, each), totals = realTotals(world, vote, count, shares), told = totals ? fitted(each, claims, totals) : each;
  return { count: totals ? countOf(vote, told) : count, each: told, unit: "seats" };
};
// The votes of a country with something to show on the map on a day: open, or not long over. The next one first. (`known`: the day on
// which it was plain who stands in it. Before that, only he has it on his map, once he has had a hand in it.)
export const votesHere = (world, country, from, { date = "", beats = [] } = {}) => (isGameDate(date) ? votesOf(world, beats) : [])
  .filter((vote) => vote.country === country && (vote.result ? (diffGameDays(vote.result.date, date) ?? 0) <= SHOWN : compareGameDates(vote.date, date) > 0 && !yearsOff(vote, date) && (!vote.known || vote.pushes.length > 0 || compareGameDates(vote.known, date) <= 0)))
  .sort((a, b) => Boolean(a.result) - Boolean(b.result) || compareGameDates(a.date, b.date))
  .map((vote) => ({ vote, here: voteByProvince(world, vote, from) })).filter(({ here }) => here);
export const aheadIn = (shares) => [...shares].sort((a, b) => b.share - a.share)[0];
// The colour a side is drawn in: its party's, where one of its name has one.
export const colourOf = (world, country, name) => list(getPoliticalProfile(world, country)?.parties).find((party) => party.name === name)?.color || "";

// The night of a vote, province by province: [{ id, name, shares, ahead, soFar }], the ones with fewer votes to count first, and after each
// how the whole country stands. The last of them is the result. [] for a vote nobody counted by province. One won by electors is called as
// they are on the night, the plain ones first and the closest last, each with `electors`: { "<side>": how many so far }.
export const voteNight = (world, voteId, { beats = [] } = {}) => {
  const vote = votesOf(world, beats).find((one) => one.id === voteId);
  if (!vote?.result) return [];
  for (const from of realCountries()) {
    const here = voteByProvince(world, vote, from);
    if (!here) continue;
    const electors = electorsOf(world, vote, from), won = electors && Object.fromEntries(Object.keys(electors.count).map((name) => [name, 0])), lead = ([one, two]) => one - (two || 0);
    const rows = [...here.at].map(([id, shares]) => ({ id, name: id.split("|")[1], shares, ahead: aheadIn(shares).name, cast: here.cast.get(id) || 1, by: lead(shares.map(({ share }) => share).sort((a, b) => b - a)) })).sort((a, b) => (electors ? b.by - a.by : a.cast - b.cast));
    const sum = Object.fromEntries(vote.sides.map(({ name }) => [name, 0]));
    let all = 0;
    return rows.map(({ cast, by: _by, ...row }, at) => {
      all += cast;
      for (const [name, n] of Object.entries(electors?.each.get(row.id) || {})) won[name] += n;
      for (const { name, share } of row.shares) sum[name] += (share * cast) / 100;
      const last = at === rows.length - 1;
      return { ...row, ...(won ? { electors: { ...won } } : {}), counted: Math.round((100 * all) / rows.reduce((total, one) => total + one.cast, 0)), unit: electors?.unit, soFar: vote.sides.map(({ name, short, rest }) => ({ name, ...(short ? { short } : {}), ...(rest ? { rest } : {}), share: last ? vote.result.shares[name] : (100 * sum[name]) / all })) };
    });
  }
  return [];
};
