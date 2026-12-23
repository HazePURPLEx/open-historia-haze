/*! Open Historia — a vote, province by province © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where a vote (votes.js) has provinces with real results of their own, each has its own shares: as it really voted, by how far the
// whole country stands from how it really went. They add up to the country's by the votes cast there. Pure.
import { getPoliticalProfile } from "../politicalActors.js";
import { sharesOf, votesOf } from "../votes.js";
import { compareGameDates, diffGameDays, isGameDate } from "../gameDates.js";
import { regionsOf } from "./kept.js";
import { realCountries, realCountry, realProvince, realVote } from "./real.js";
import { list } from "./words.js";

const SHOWN = 30; // days a result stays on the map
// The country's own shares: its result's, or where it stands.
const nationalShares = (vote, world) => (vote.result ? vote.sides.map(({ name }) => ({ name, share: vote.result.shares[name] })) : sharesOf(vote, world));
// { cast, at: Map(id → [{ name, share }]) } for a vote with results by province, or one held in some of them; null for any other. `shares`:
// the country's, where they are not to be the ones it has now.
export const voteByProvince = (world, vote, from, shares = null) => {
  const real = realVote(from, vote.id), country = realCountry(from);
  if (!real || !country) return null;
  const all = shares || nationalShares(vote, world), at = new Map(), cast = new Map();
  if (real.only) { for (const name of real.only) at.set(`${from}|${name}`, all); return { at, cast, only: true }; }
  const rows = Object.entries(country.provinces).map(([name, one]) => ({ id: `${from}|${name}`, votes: Object.fromEntries(Object.entries(real.sides).map(([side, key]) => [side, one[key]])) }))
    .map((one) => ({ ...one, cast: Object.values(one.votes).reduce((sum, n) => sum + (n || 0), 0) })).filter((one) => one.cast > 0);
  const everybody = rows.reduce((sum, one) => sum + one.cast, 0), then = Object.fromEntries(vote.sides.map(({ name }) => [name, (100 * rows.reduce((sum, one) => sum + one.votes[name], 0)) / everybody]));
  // What was done in one place moves that place, and comes off the rest: the country's own number has it already.
  const pushed = localPushes(vote, from), pull = Object.fromEntries(vote.sides.map(({ name }) => [name, rows.reduce((sum, one) => sum + (pushed.get(one.id)?.[name] || 0) * one.cast, 0) / everybody]));
  const kept = regionsOf(world).votes[vote.id];
  for (const one of rows) {
    cast.set(one.id, one.cast);
    const said = kept?.[one.id];
    const now = said ? vote.sides.map(({ name }) => ({ name, share: said[name] ?? 0 }))
      : all.map(({ name, share }) => ({ name, share: Math.max(0.5, (100 * one.votes[name]) / one.cast + share - then[name] + (pushed.get(one.id)?.[name] || 0) - pull[name]) }));
    const sum = now.reduce((total, side) => total + side.share, 0) || 1;
    at.set(one.id, now.map((side) => ({ name: side.name, share: (100 * side.share) / sum })));
  }
  return { at, cast, only: false };
};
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
  const real = realVote(from, vote.id);
  if (!real?.electors) return null;
  const here = voteByProvince(world, vote, from, shares), count = Object.fromEntries(vote.sides.filter(({ rest }) => !rest).map(({ name }) => [name, 0])), each = new Map();
  for (const [id, now] of here.at) {
    const name = id.split("|")[1], electors = realCountry(from).provinces[name][real.electors], apart = real.apart?.[name], share = (side) => now.find((one) => one.name === side).share;
    const own = !apart ? 0 : apart.electors, given = {};
    given[aheadIn(now).name] = electors - own;
    if (own) { const side = share(apart.side) - share(apart.over) + apart.by > 0 ? apart.side : apart.over; given[side] = (given[side] || 0) + own; }
    each.set(id, given);
    for (const [side, n] of Object.entries(given)) count[side] = (count[side] || 0) + n;
  }
  return { count, each };
};
// The votes of a country with something to show on the map on a day: open, or not long over. The next one first. (`known`: the day on
// which it was plain who stands in it. Before that, only he has it on his map, once he has had a hand in it.)
export const votesHere = (world, country, from, { date = "", beats = [] } = {}) => (isGameDate(date) ? votesOf(world, beats) : [])
  .filter((vote) => vote.country === country && (vote.result ? (diffGameDays(vote.result.date, date) ?? 0) <= SHOWN : compareGameDates(vote.date, date) > 0 && (!vote.known || vote.pushes.length > 0 || compareGameDates(vote.known, date) <= 0)))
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
      return { ...row, ...(won ? { electors: { ...won } } : {}), counted: Math.round((100 * all) / rows.reduce((total, one) => total + one.cast, 0)), soFar: vote.sides.map(({ name }) => ({ name, share: last ? vote.result.shares[name] : (100 * sum[name]) / all })) };
    });
  }
  return [];
};
