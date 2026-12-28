/*! Open Historia — what the Power screen shows © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The world as each tab wants it (docs/integration/politics-rework/plan.md, "The Power screen, as code"). Nothing here is sent to the
// AI or saved, and a tab with nothing behind it is not there. Pure.
import { readingWorld } from "../../../runtime/worldLookups.js";
import { compareGameDates, diffGameDays, isGameDate } from "../../../runtime/gameDates.js";
import { gripOf, listens } from "../../../runtime/grip.js";
import { COUNTRIES_WITH_A_CAST } from "../../../runtime/inPower/index.js";
import { hisInOffice, peopleInPower } from "../../../runtime/inPower/known.js";
import { countriesHeLeads, leaderOf, samePerson } from "../../../runtime/leadersChanged.js";
import { directLawCountries } from "../../../runtime/domesticPoliticsContext.js";
import { carriesLaw } from "../../../runtime/politicsDoor.js";
import { nextElectionOf, voteCards, votesOf } from "../../../runtime/votes.js";
import { landsHeld } from "../../../runtime/wars.js";

const clean = (value) => String(value ?? "").trim();
const DONE = 5, SOON = 3, FAR = 366; // further off than this, a date says more than the days left

// The next election as its record has it: { days (null where only a month or a year is known), when }.
const electionOf = (world, place, { date, beats }) => {
  const { day, when, dated } = nextElectionOf(world, place, { date, beats }), days = day && isGameDate(date) ? diffGameDays(date, day) : null;
  return !dated || (days !== null && days <= 0) ? null : { day, days: days > FAR ? null : days, when };
};

// (Whom everybody listens to, who leads what and how each vote stands go by the same index of every country: one for the whole of it.)
export const powerView = (world, place, options) => readingWorld(world, () => viewOf(world, place, options));
const viewOf = (world, place, { date = "", beats = [], player = "" } = {}) => {
  const home = clean(world?.person?.home), leader = leaderOf(world, place).name, posts = hisInOffice(world, place, { date }), yours = (one) => !one.his && posts.some((post) => samePerson(post.name, one.name));
  // (A woman of his web who holds an office there is his on this screen too, whether or not she works in his circle: B-186.)
  const people = peopleInPower(world, place, { date, beats, player }).map((one) => ({ ...one, ...(yours(one) ? { his: true, stands: "Yours" } : {}), leads: samePerson(one.name, leader) })), grip = gripOf(world, place, { date, beats, player, people });
  const cards = voteCards(world, { date, beats, far: true, at: place }).filter((vote) => vote.country === place), next = electionOf(world, place, { date, beats });
  // (The one there is a card of already isn't said again as the next: America's President, twice over, B-107.)
  const election = next && !cards.some((vote) => !vote.won && (vote.kind === "country" || vote.date === next.day)) ? next : null;
  const all = votesOf(world, beats).filter((vote) => vote.country === place);
  const leaning = Object.fromEntries(cards.map((vote) => [vote.id, people.reduce((sum, one) => { const side = one.leans.find((lean) => lean.vote === vote.name)?.side; return side ? { ...sum, [side]: (sum[side] || 0) + one.weight } : sum; }, {})]));
  const open = cards.filter((vote) => !vote.won);
  const coming = [
    ...open.map((vote) => ({ id: vote.id, name: vote.name, say: vote.sides.map((side) => `${side.name} ${side.share}`).join(", "), days: vote.called ? vote.days : null, when: vote.called ? "" : "No date yet" })),
    ...(election ? [{ id: "election", name: "The next election", say: "", ...election }] : []),
  ].slice(0, SOON);
  // What he has done there: his pushes for a side, the last first.
  const done = all.flatMap((vote) => vote.pushes.filter((push) => clean(push.what)).map((push) => ({ date: isGameDate(push.date) ? push.date : "", what: `${clean(push.what)} (${vote.sides.find((side) => side.name === push.side)?.short || push.side})` }))).sort((a, b) => compareGameDates(b.date || "0001-01-01", a.date || "0001-01-01")).slice(0, DONE);
  // (And any he leads or his army holds some of, which stood nowhere but in the long list: BUGS.md B-580.)
  const places = [...new Set([home, ...COUNTRIES_WITH_A_CAST, ...countriesHeLeads(world, player), ...landsHeld(world).map((one) => one.country)])].filter((country) => country && country !== place);
  return {
    place, home, people, grip, cards, leaning, coming, done,
    later: election ? [{ id: "election", name: "The next election", when: election.when }] : [],
    elsewhere: places.map((country) => { const there = gripOf(world, country, { date, beats, player }); return { country, value: there.value, title: there.title, foothold: there.foothold }; }).sort((a, b) => b.value - a.value),
    // Those who would stand because he says so.
    mine: people.filter((one) => one.his).map((one) => one.name),
    carriers: people.filter((one) => one.his || one.owes).map((one) => one.name), carries: carriesLaw(world, place),
    own: place === home || directLawCountries(world, [player]).includes(place),
    wars: true, // (A unit can be designed with no war on, and nobody to send yet.)
    listensTo: (person) => listens(person, grip, world),
  };
};
