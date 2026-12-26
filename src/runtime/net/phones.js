/*! Open Historia — a country's phones, once they are his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do".) Controlled, he hears what its government will do next: all of it kept by the game already, as it
// stands today, and nothing asked of the AI. Pure, and nothing here changes anything.
import { compareGameDates, addGameDays } from "../gameDates.js";
import { takeOverSoon } from "../leadersAbroad.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { nextStop } from "../standoff.js";
import { nextElectionOf, votesToCome } from "../votes.js";
import { normalizeFight } from "../warFight.js";
import { leadsOf, liveWars, sideIn } from "../wars.js";
import { daySaid } from "./kept.js";
import { PHONES } from "./numbers.js";

const list = (value) => (Array.isArray(value) ? value : []);
// The calendar's own events that are a government's doing, and whose: the rest of them no government sees coming.
export const ITS_DOING = Object.freeze({
  "cal-2016-01-06-north-korea-s-fourth-nuclear-test": "North Korea", "cal-2016-01-16-sanctions-on-iran-lifted": "Iran", "cal-2016-06-10-euro-2016-opens-in-france": "France", "cal-2016-08-05-rio-olympics-open": "Brazil",
  "cal-2018-02-09": "South Korea", "cal-2019-01-03": "China", "cal-2020-01-23": "China", "cal-2020-03-23": "United Kingdom", "cal-2020-03-24": "Japan", "cal-2020-12-08": "United Kingdom", "cal-2021-02-18": "United States",
  "cal-2021-07-23": "Japan", "cal-2022-07-12": "United States", "cal-2023-08-23": "India", "cal-2024-07-26": "France",
});

// [{ key, title, lines }], what he hears of a country, what counts most first. `names`: a country's name as it is shown.
export const heardOf = (world, country, { date, beats = [], names = (name) => name }) => {
  const profile = getPoliticalProfile(world, country) || {}, on = (day) => daySaid(day, date);
  const against = list(world?.votes).filter((entry) => entry?.race?.country === country).map((entry) => nextStop(world, entry, date)).filter(Boolean).map((stop) => { const day = on(stop.day); return stop.on === "him" ? `They will come for you on ${day}.` : stop.on === "gives" ? `They will give you the country on ${day}.` : `They will hit back at you on ${day}.`; });
  const wars = liveWars(world).flatMap((war) => {
    const side = sideIn(war, country), fight = normalizeFight(war.fight);
    if (side < 0 || !fight || leadsOf(war)[side] !== country) return [];
    const enemy = names(leadsOf(war)[1 - side]), aim = fight.aims[side].do;
    return [aim === "attack" ? `They mean to attack ${enemy}.` : aim === "leave" ? `They mean to pull out of the war with ${enemy}.` : `They mean to hold what they have against ${enemy}.`];
  });
  const votes = votesToCome(world, country, { date, beats }), election = votes.length ? null : nextElectionOf(world, country, { date, beats });
  const to = addGameDays(date, PHONES.ahead);
  const coming = [
    ...takeOverSoon(world, country, { date, beats, days: PHONES.ahead }).map(({ date: at, name, office }) => { const day = on(at); return { date: at, text: office === "headOfState" ? `${name} takes over as head of state on ${day}.` : `${name} takes over as head of government on ${day}.` }; }),
    ...list(beats).filter((beat) => ITS_DOING[beat?.id] === country && compareGameDates(beat.date, date) > 0 && compareGameDates(beat.date, to) <= 0).map(({ date: at, title }) => { const day = on(at); return { date: at, text: `${title}, on ${day}.` }; }),
    ...votes.slice(0, PHONES.votes).map((vote) => {
      const day = on(vote.date), sides = [...vote.sides].sort((a, b) => b.share - a.share).slice(0, PHONES.sides).map((side) => `${side.name} ${side.share}%`).join(", ");
      return { date: vote.date, text: `${vote.name} on ${day}, as it stands: ${sides}.` };
    }),
  ].sort((a, b) => compareGameDates(a.date, b.date)).map((one) => one.text);
  return [
    { key: "against", title: "Against you", lines: against },
    { key: "wars", title: "In its wars", lines: wars },
    { key: "coming", title: "Coming", lines: [...coming, ...(election?.dated && election.when ? [`Next election: ${election.when}.`] : [])] },
    { key: "wants", title: "What it wants", lines: [...list(profile.goals), ...list(profile.ambitions)].slice(0, PHONES.wants) },
    { key: "fears", title: "What it is afraid of", lines: list(profile.fears).slice(0, PHONES.fears) },
  ].filter((one) => one.lines.length);
};
