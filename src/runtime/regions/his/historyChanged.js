/*! Open Historia — how far the world has left the history he remembers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "yes to both" (HazePURPLEx, 2026-12-23 02:31: docs/integration/regions/plan.md, "What only he sees"). A player whose
// protagonist remembers the future (foresight.js) sees on the map how much of it still holds, place by place, and his Advisor
// gives him odds where it does not. A layer for him alone: nothing of it is ever told to a skip.
//
// Counted from records, never written by the AI, out of 100:
//   10  a vote that went the other way, wherever it counted
//   10  somebody else leading a country than history had by then (only where the calendar says who that is)
//   10  a false identity of his the world knows of, where he lives
//   30  at most, what works there that nobody had yet: his robots, by how many
//   30  at most, those who follow him there, by their share of the people
// Every number is a first guess. Pure.
import { compareGameDates, isGameDate } from "../../gameDates.js";
import { leaderOf, samePerson } from "../../leadersChanged.js";
import { VOTES } from "../../votes.js";
import { laterLeaders, laterVote, wentElse } from "../../votesLater.js";
import { BRITAIN, BRITISH_DAYS } from "../../laterBritain.js";

const list = (value) => (Array.isArray(value) ? value : []);
const KNOWN_FAME = 50;
export const HISTORY_WORDS = Object.freeze([[15, "As you remember it"], [40, "Changing"], [Infinity, "Unwritten"]]);
export const historyWord = (value) => HISTORY_WORDS.find(([most]) => value < most)[1];

// Who history had leading a country on a day, by the calendar's own events for an office; "" where it says nothing.
export const leaderInHistory = (country, date, held = null) => {
  const moves = VOTES.filter((vote) => vote.country === country).flatMap((vote) => Object.entries(vote.beats).flatMap(([id, beat]) => {
    const on = /^cal-(\d{4}-\d{2}-\d{2})-/.exec(id)?.[1];
    return beat.office?.office === "headOfGovernment" && isGameDate(on) ? [{ on, from: beat.office.from, to: beat.office.to }] : [];
  }).concat(vote.takes ? [{ on: vote.takes.on, from: vote.takes.from, to: vote.real }] : [])).concat(laterLeaders(country, held), country === BRITAIN ? BRITISH_DAYS.filter((row) => row.to).map((row) => ({ on: row.date, from: row.leader, to: row.to })) : []).sort((a, b) => compareGameDates(a.on, b.on));
  if (!moves.length || !isGameDate(date)) return "";
  return moves.reduce((who, move) => (compareGameDates(move.on, date) <= 0 ? move.to : who), moves[0].from);
};

// What has gone another way in a country as a whole: [{ what, by }].
export const historyOfCountry = (world, country, date) => {
  const why = [];
  for (const kept of list(world?.votes)) {
    const later = laterVote(kept?.race?.later);
    if (later?.country === country && wentElse(kept)) why.push({ what: `${later.name}: ${list(kept.race.sides).find((side) => side.name === kept.result.side)?.short || kept.result.side} won`, by: 10 });
    const vote = VOTES.find((one) => one.id === kept?.id);
    if (vote?.country === country && kept.result?.side && kept.result.side !== vote.real) why.push({ what: `${vote.name}: ${kept.result.side} won`, by: 10 });
  }
  const real = leaderInHistory(country, date, list(world?.votes)), now = real ? leaderOf(world, country).name : "";
  if (now && !samePerson(now, real)) why.push({ what: `${now} leads, not ${real}`, by: 10 });
  return why;
};

// The same for one province: `robots` of his at work there, `followers` of his among its `people`, and whether he `lives` there.
export const historyOfProvince = (world, { country, robots = 0, followers = 0, people = 0, lives = false } = {}, date = "") => {
  const why = historyOfCountry(world, country, date);
  const known = lives ? list(world?.character?.identities).find((one) => one?.status !== "retired" && Number(one?.fame) >= KNOWN_FAME) : null;
  if (known) why.push({ what: `${known.name} was seen here`, by: 10 });
  const built = Math.min(30, Math.round(10 * Math.log10(1 + Math.max(0, robots))));
  if (built) why.push({ what: "Your robots", by: built });
  const share = people > 0 ? Math.max(0, followers) / people : 0;
  const faith = Math.min(30, Math.round(30 * Math.sqrt(share / 0.1)));
  if (faith) why.push({ what: "Those who follow you", by: faith });
  return { value: Math.min(100, why.reduce((sum, one) => sum + one.by, 0)), why };
};

// What his Advisor is told, where any of `places` ([{ name, why }]) has left the history it knows: it always knows how things went
// the first time, and gives odds on what follows from what has changed. "" for a player who remembers nothing (foresight.js), and
// where all has gone as it did. The Advisor's alone: a skip is never told that anybody remembers another way.
export const historyLine = (places, { remembers = false } = {}) => {
  const moved = remembers ? list(places).filter((place) => list(place?.why).length).slice(0, 3) : [];
  if (!moved.length) return "";
  return `[History Changed] ${moved.map((place) => `${place.name}: ${place.why.slice(0, 3).map((one) => one.what).join("; ")}`).join(" · ")}. You both know how it went the first time, and that still holds for everything these don't touch. For what follows from them, say how it went then and give odds now, not a promise.`;
};
export const advisorHistoryBlock = (world, { date = "", home = "", remembers = false } = {}) => (remembers && home ? historyLine([{ name: home, why: historyOfCountry(world, home, date) }], { remembers }) : "");
