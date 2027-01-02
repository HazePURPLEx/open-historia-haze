/*! Open Historia — votes he can swing © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "a skip should stop on election days so it plays out" (HazePURPLEx, 2026-12-22, and yes to docs/integration/THE-PLAN.md that
// evening). The great votes of 2016 were written into the scenario to go as they really did, and nothing he did could be
// counted for either side.
//
// A vote has a name, a day, two or more sides and where each stands. It starts from what really happened, so left alone it
// goes that way. What he does for a side moves it: the AI says how big it was, by one of four words (powerLines.js), and the
// game does the sum. A skip that would pass the day ends on it, the game settles the vote (countryDays.js), and whoever is
// ahead has won. No dice. What the scenario had written for the other way does not happen.
//
// Saved: world.votes [{ id, pushes: [{ date, side, size, points, what, as, secret, chat }], result: { date, side, shares } }], begun
// when a vote is first touched. The vote itself is the calendar's (VOTES below for 6.6; the scenario's own to write from 6.7),
// known by the scenario's own event for it, so a game without that event has no such vote. One he stands in himself, and his country's
// own next election, are votes too (races.js): their entry has a `race` that says what the calendar would. Pure.
import { compareGameDates, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { LEFT_THE_EU, feelingOf, statPushOf, supportMoved, withNewsCapped, withSumsAt, withSumsBegun } from "./countrySums.js";
import { WITH_FIGURES } from "./countryParts.js";
import { electionObligationOf, electionWhen } from "./electionSchedule.js";
import { jumpTargetDate } from "./jumpDates.js";
import { personStatValue } from "./person.js";
import { techAtWork } from "./techAtWork.js";
import { statsAtWork } from "./yourStats.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { applyPoliticalActorOperation, withOwnPolitics } from "./politicalActorOps.js";
import { leaderOf, leadersInEvents, samePerson } from "./leadersChanged.js";
import { seenColour } from "./partyColour.js";
import { isPowerLine, readPowerLine } from "./powerLines.js";
import { mapKnown, placeNamed } from "./regions/provinces.js";
import { withThe } from "./hisOffice.js";
import { castIn } from "./regions/real.js";
import { electorsOf } from "./regions/votesHere.js";
import { keptOf } from "./leadersKept.js";
import { countryNow, homeNow, withCountriesNow } from "./countryNow.js";
import { oneSaid } from "./countrySaid.js";
import { spaceInVote } from "./links/inTheVote.js";
import { pushedBy } from "./politicsDoor.js";
import { ruleNumber } from "./rules/numbers.js";
import { areaNamed, CITIES } from "./turf/areas.js";
import { cityGround } from "./turf/ground.js";
import { houseLines, houseStops } from "./theHouse.js";
import { netStop } from "./net/program.js";
import { dueStop } from "./dueStops.js";
import { heldText, nextStop, soonIfAhead, standoffText, wantedOn } from "./standoff.js";
import { afterRace, governed, ledBy, normalizeRace, partyText, raceDay, racesOf, raceVote, seatsText, withLaterIn, withStand } from "./races.js";
import { britishAhead, britishText } from "./laterBritain.js";
import { goesOn, laterVote, LATER_COUNTRIES, wentElse } from "./votesLater.js";
import { forSave, isHeld, keptVote, writtenVotes } from "./scenarioVotes.js";
import { readingWorld } from "./worldLookups.js";
import { withSameMap } from "./polityIdentity.js";

export const VOTE_SIZES = Object.freeze({ small: 0.5, medium: 1, large: 2, huge: 4 });
// Of its government's Support, how much moves its side by one point.
const SUPPORT_A_POINT = 10;
const PUSHES_MOST = 60;
// How long a result that went as it really did is still told, and how long any is shown on its card.
const RESULT_TOLD_DAYS = 90;
const RESULT_SHOWN_DAYS = 30;
// (What he holds since is told in a line of its own: races.js seatsText.)
const RACE_TOLD_DAYS = 21;

// The 2016 calendar's votes, for 6.6. `held`: the vote in a sentence. `announced`: the day it was called, before which it has no
// date. `beats`: the scenario's own events that go with it, by id: the side one belongs to, with words that fit whatever the
// numbers were, and who must still lead the country for it to happen (`otherwise`: what does where somebody else leads it), or `told` where the result's own event already tells it.
// A side that is only everybody else is its `rest`: nobody pushes for it, and no card has it. `next`: when its country votes on this again.
// `stepIn`: he may step in from its card, for a price that is said (stepIn.js), as into any its scenario wrote.
// `takes`: the day its winner takes over from who held it, in which offices, and with which party.
export const VOTES = Object.freeze([{
  // The final round: Khan 1,310,143, Goldsmith 994,614 (London Elects, final results, 2016).
  id: "london-mayor-2016", beat: "cal-2016-05-07-sadiq-khan-elected-mayor-of-london",
  name: "Mayor of London", held: "the race for Mayor of London", country: "United Kingdom", city: "London", date: "2016-05-05",
  sides: [{ name: "Sadiq Khan", start: 56.8 }, { name: "Zac Goldsmith", start: 43.2 }], government: "Zac Goldsmith", real: "Sadiq Khan",
  told: {
    "Sadiq Khan": { title: "Sadiq Khan is elected Mayor of London", then: "He is the first Muslim mayor of a major Western capital" },
    "Zac Goldsmith": { title: "Zac Goldsmith is elected Mayor of London", then: "The Conservatives keep City Hall" },
  },
  beats: { "cal-2016-05-07-sadiq-khan-elected-mayor-of-london": { told: true } },
}, {
  id: "eu-referendum-2016", stepIn: true, beat: "cal-2016-06-24-britain-votes-to-leave-the-eu",
  name: "EU referendum", held: "the EU referendum in the United Kingdom", country: "United Kingdom", date: "2016-06-23", announced: "2016-02-20",
  sides: [{ name: "Remain", start: 48.1 }, { name: "Leave", start: 51.9 }], government: "Remain", real: "Leave",
  told: {
    Remain: { title: "Britain votes to stay in the European Union", then: "Britain stays in the European Union", stays: "David Cameron" },
    Leave: { title: "Britain votes to leave the European Union", then: "Britain is to leave the European Union" },
  },
  // (Six points of Stability, and what it does to business and to the country's name. First guesses, as every size is.)
  moves: { Leave: [
    { stat: "stability", way: "down", size: "large", kind: "lasts" }, { stat: "growth", way: "down", size: "medium", kind: "heals" }, { stat: "friends", way: "down", size: "medium", kind: "lasts" },
  ].map((move) => ({ ...move, what: LEFT_THE_EU })) },
  beats: {
    "cal-2016-06-24-britain-votes-to-leave-the-eu": {
      side: "Leave", leader: "David Cameron", title: "Cameron to Resign After the Leave Vote",
      text: "The morning after Leave won the EU referendum by {Leave}% to {Remain}%, David Cameron announces he will resign. The pound falls to its lowest level since 1985 and markets shake.",
      otherwise: { title: "The Pound Falls After the Leave Vote", text: "The morning after Leave won the EU referendum by {Leave}% to {Remain}%, the pound falls to its lowest level since 1985 and markets shake." },
    },
    // (Who holds an office is the record's, and the calendar's own event only told it: after it the record still had Cameron.)
    "cal-2016-07-13-theresa-may-becomes-prime-minister": { side: "Leave", leader: "David Cameron", office: { office: "headOfGovernment", from: "David Cameron", to: "Theresa May", title: "Prime Minister" } },
  },
}, {
  // By state: regions/america.js, which has the official results. Whoever has most electors wins, not most votes. The government's Support
  // moves nothing here: Michigan went by 0.2 points, and left alone this goes as it did.
  id: "us-president-2016", beat: "cal-2016-11-08-donald-trump-wins-the-us-election",
  name: "US presidential election", held: "the presidential election in the United States", country: "United States", date: "2016-11-08", known: "2016-07-26",
  sides: [{ name: "Hillary Clinton", start: 48.2 }, { name: "Donald Trump", start: 46.1 }, { name: "Others", start: 5.7, rest: true }], real: "Donald Trump", colours: ["#4f9bea", "#e0604f"],
  told: {
    "Hillary Clinton": { title: "Hillary Clinton wins the US election", then: "She will be the first woman to lead the United States, from 20 January 2017" },
    "Donald Trump": { title: "Donald Trump wins the US election", then: "He takes office on 20 January 2017" },
  },
  next: { status: "scheduled", kind: "head-of-state", earliestDate: "2020-11-03", latestDate: "2020-11-03" },
  takes: { on: "2017-01-20", from: "Barack Obama", offices: ["headOfState", "headOfGovernment"], title: "President", party: { "Hillary Clinton": ["democratic-party", "Democratic"], "Donald Trump": ["republican-party", "Republican"] } },
  beats: { "cal-2016-11-08-donald-trump-wins-the-us-election": { told: true } },
}]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
// (A vote or a side as somebody says it: "the EU referendum", "the Liberal Democrats".)
const bare = (value) => fold(value).replace(/^the /, "");
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
// The calendar's own, one its scenario wrote (scenarioVotes.js), or one of races.js, both by what is saved of it.
const defOf = (entry) => VOTES.find((vote) => vote.id === entry?.id) || keptVote(entry?.def) || (entry?.race && normalizeRace(entry.race) ? raceVote({ id: entry.id, race: normalizeRace(entry.race) }) : null);
const sideOf = (vote, name) => oneSaid(list(vote?.sides).filter((side) => !side.rest), (side) => [side.name, side.short, side.lead], name, vote?.country || vote?.race?.country)?.name || "";
// A side as it is said: a party by its short name.
const sayOf = (vote, name) => vote.sides.find((side) => side.name === name)?.short || name;
// The country a vote began in, by the name its figures have.
const bornIn = (vote) => (VOTES.find((one) => one.id === vote.id) || laterVote(vote.race?.later) || vote.race || keptVote(vote)).country;
const standing = (vote) => vote.sides.filter((side) => !side.rest);
export { countryNow, homeNow };

const normalizePush = (vote, raw) => {
  const side = sideOf(vote, raw?.side), size = fold(raw?.size), points = num(raw?.points);
  if (!side || !(size === "wins" || Object.hasOwn(VOTE_SIZES, size)) || points === null) return null;
  return { date: isGameDate(raw.date) ? raw.date : "", side, size, points, what: clean(raw.what), ...(clean(raw.as, 80) ? { as: clean(raw.as, 80) } : {}), ...(clean(raw.in, 60) && num(raw.local) !== null ? { in: clean(raw.in, 60), local: num(raw.local) } : {}), ...(raw.secret === true ? { secret: true } : {}), ...(raw.net === true ? { net: true } : {}), ...(raw.chat === true ? { chat: true } : {}), ...(clean(raw.how, 120) ? { how: clean(raw.how, 120) } : {}), ...(num(raw.pounds) > 0 ? { pounds: raw.pounds } : {}), ...(num(raw.mps) > 0 ? { mps: raw.mps } : {}) };
};
export const normalizeVotes = (raw) => list(raw).map((entry) => {
  const vote = defOf(entry);
  if (!vote) return null;
  const side = sideOf(vote, entry.result?.side);
  return {
    id: vote.id, ...(vote.race ? { race: vote.race } : {}), ...(vote.written ? { def: entry.def } : {}), pushes: list(entry.pushes).map((push) => normalizePush(vote, push)).filter(Boolean).slice(-PUSHES_MOST),
    ...(side && isGameDate(entry.result.date) ? { result: { date: entry.result.date, side, shares: Object.fromEntries(vote.sides.map(({ name }) => [name, num(entry.result.shares?.[name]) ?? 0])) } } : {}),
  };
}).filter(Boolean);

// The votes this game has, by their days: those its scenario's calendar holds (`beats`: its scripted events), and any already
// begun. Each as its calendar tells it, with what is saved of it and its country by its name now ("" where that is gone).
// (Every country is looked up by its name in an index of all of them: built once for one reading, runtime/worldLookups.js.)
export const votesOf = (world, beats = []) => readingWorld(world, () => {
  const kept = normalizeVotes(world?.votes);
  const ids = new Set(list(beats).map((beat) => clean(beat?.id, 200)));
  const calendar = VOTES.filter((vote) => ids.has(vote.beat) || kept.some((one) => one.id === vote.id))
    .map((vote) => ({ ...vote, pushes: [], ...kept.find((one) => one.id === vote.id), country: countryNow(world, vote.country) }));
  // (Those the scenario wrote: only one that is to be held as things stand, or was.)
  const wrote = writtenVotes(beats), written = [...wrote, ...kept.filter((one) => one.def && !wrote.some((vote) => vote.id === one.id)).map((one) => keptVote(one.def))].map((vote) => { const { def: _def, ...had } = kept.find((one) => one.id === vote.id) || {}; return { ...vote, pushes: [], ...had, country: countryNow(world, vote.country) }; })
    .filter((vote) => vote.result || isHeld(world, vote, { beats }));
  const races = [...written, ...racesOf(world, kept, homeNow(world), { calendar: goesOn(beats) })];
  return races.length ? [...calendar, ...races].sort((a, b) => compareGameDates(a.date, b.date)) : calendar;
});
// Those still to come after `date`. (One whose day had passed before the game had votes went as it really did.) One of the big votes after
// 2016 that is years off, and that he has had no hand in, is none yet: only from some months before it, or in a period to `to` that reaches them.
// (One the scenario wrote is known from the day it is called; `mps`: with those only its country's MPs vote in, which asks for those too: who only shows or moves what the country votes on doesn't.)
const isCalled = (vote, by) => !vote.opens || compareGameDates(vote.opens, by) <= 0;
export const openVotes = (world, { date = "", to = "", beats = [], mps = false } = {}) => votesOf(world, beats).filter((vote) => vote.country && !vote.result && isGameDate(date) && compareGameDates(vote.date, date) > 0 && (mps || !vote.of) && isCalled(vote, isGameDate(to) ? to : date) && !(vote.race?.later && !vote.mine && vote.country !== homeNow(world) && yearsOff(vote, isGameDate(to) ? to : date)));
// When a country votes next, for a reader: { day, when, dated }. The day itself once one of the big votes after 2016 is months off, else as its
// record has it ("April or May 2017", with no day).
export const nextElectionOf = (world, country, { date = "", beats = [] } = {}) => {
  const near = openVotes(world, { date, beats }).find((vote) => vote.country === country && vote.race?.later && vote.race.kind === "country" && !yearsOff(vote, date));
  if (near) return { day: near.date, when: formatGameDateReadable(near.date), dated: true };
  const government = getPoliticalProfile(world, country)?.government || {}, due = electionObligationOf(government);
  // (One whose day has gone by, with no new one written yet, is not the next: a game in 2069 was told of 7 May 2020.)
  if (due && isGameDate(date) && isGameDate(due.latestDate) && compareGameDates(due.latestDate, date) < 0) return { day: "", when: "", dated: false };
  return { day: due?.precision === "day" && isGameDate(due.earliestDate) ? due.earliestDate : "", when: electionWhen(government), dated: Boolean(due) };
};
// Whether a vote is his to follow: in the country he lives in, or one he has had a hand in.
const his = (home, vote) => (Boolean(home) && vote.country === home) || vote.pushes.length > 0 || Boolean(vote.race && vote.mine);

const whole = (sides) => { const all = sides.reduce((sum, side) => sum + side.share, 0) || 1; return sides.map((side) => ({ ...side, share: (100 * side.share) / all })); };
const withShare = (sides, name, share) => { const rest = sides.reduce((sum, side) => sum + (side.name === name ? 0 : side.share), 0) || 1; return sides.map((side) => ({ name: side.name, share: side.name === name ? share : ((100 - share) * side.share) / rest })); };
// A vote without what the headlines he writes do for a side (net/news.js, `net`): what anybody else may be told he did. Where each side stands is told as it is.
const besideNet = (vote) => (vote.pushes.some((push) => push.net) ? { ...vote, pushes: vote.pushes.filter((push) => !push.net) } : vote);
// Of a vote its scenario wrote the AI is told in the list of votes alone, where it is his to follow, while it is open and for a while after it is counted
// (HazePURPLEx's yes to the lines, 28 December 2026: docs/integration/live-time/brexit.md); never among those abroad, nor anywhere else it reads of votes.
export const isAuthored = (vote) => vote.written === true;
// Where each side stands: its start, what was done for it, and its government's Support since the game began. Each point
// a side gains comes off the others by their size. In the calendar's order. [{ name, share }].
export const sharesOf = (vote, world) => {
  const gained = Object.fromEntries(vote.sides.map(({ name }) => [name, 0]));
  for (const push of vote.pushes) gained[push.side] += push.points;
  if (vote.government) gained[vote.government] += supportMoved(world, vote.country) / SUPPORT_A_POINT;
  const now = vote.sides.map(({ name, start }) => ({
    name, share: Math.max(0, start + gained[name] - vote.sides.reduce((sum, other) => sum + (other.name === name ? 0 : gained[other.name] * (start / (100 - other.start))), 0)),
  }));
  // An Action that says a side wins: it does, whatever the numbers were.
  const said = vote.pushes.filter((push) => push.size === "wins").at(-1)?.side;
  const saidShare = now.find((side) => side.name === said)?.share;
  if (said && electorsNow(vote, world, whole(now))) {
    // (By electors, as many more votes as it takes.)
    for (let share = saidShare; share < 75; share += 0.25) { const more = withShare(now, said, share); if (winnerOf(vote, world, more) === said) return more; }
  }
  if (said && now.some((side) => side.name !== said && side.share >= saidShare)) {
    const rest = now.reduce((sum, side) => sum + (side.name === said ? 0 : side.share), 0) || 1;
    return now.map((side) => ({ name: side.name, share: side.name === said ? 51 : (49 * side.share) / rest }));
  }
  return whole(now);
};
const shown = (share) => (Math.round(share * 10) / 10).toFixed(1);
export const sharesText = (vote, world) => (vote.result ? vote.sides.map(({ name }) => ({ name, share: vote.result.shares[name] })) : sharesOf(vote, world)).map((side) => `${sayOf(vote, side.name)} ${shown(side.share)}`).join(", ") + electorsText(vote, world);
// Whoever is ahead; level to the last decimal, the way it really went.
const aheadOf = (vote, shares) => shares.filter(({ name }) => sideOf(vote, name)).sort((a, b) => b.share - a.share || (a.name === vote.real ? -1 : b.name === vote.real ? 1 : 0))[0].name;
// The electors each side would have by those shares, { "<side>": how many }, for a vote won by them; null for any other.
// (Where only MPs vote, how many of them.)
export const mpsText = (n) => `${n} ${n === 1 ? "MP" : "MPs"}`;
const mpsOf = (vote, shares) => { const [first, second] = shares, n = Math.round((first.share * vote.seats) / 100); return { count: { [first.name]: n, [second.name]: vote.seats - n }, unit: "MPs" }; };
const tallyOf = (vote, world, shares = null) => { if (vote.of) return mpsOf(vote, shares || (vote.result ? vote.sides.map(({ name }) => ({ name, share: vote.result.shares[name] })) : sharesOf(vote, world))); const own = VOTES.find((one) => one.id === vote.id); return electorsOf(world, own ? { ...vote, sides: own.sides } : vote, bornIn(vote), shares); };
const electorsNow = (vote, world, shares = null) => tallyOf(vote, world, shares)?.count || null;
const winnerOf = (vote, world, shares) => { const electors = electorsNow(vote, world, shares); return aheadOf(vote, electors ? Object.entries(electors).map(([name, share]) => ({ name, share })) : shares); };
const electorsText = (vote, world) => { const tally = tallyOf(vote, world), electors = tally?.count; return electors ? vote.of ? `. Only its MPs vote: ${Object.entries(electors).map(([name, n]) => `${name} ${n}`).join(", ")}` : `. It is won by ${tally.unit === "seats" ? "seats, region by region" : "electors, state by state"}: ${Object.entries(electors).map(([name, n]) => `${sayOf(vote, name)} ${n}`).join(", ")}` : ""; };

// How far what he does carries: half where nobody knows him, double where everybody does. By his Public profile, or by the
// fame of the identity he does it as.
export const reachOf = (world, as = "") => {
  const identity = clean(as) ? list(world?.character?.identities).find((one) => fold(one?.name) === fold(as)) : null;
  const known = Math.max(0, Math.min(100, Number(identity ? identity.fame : personStatValue(world, "Public profile")) || 0));
  return 0.5 + (known / 100) * 1.5;
};

// What a change to his votes was, for the list of recent changes (recordChanges.js).
export const votesMoved = (before, after) => normalizeVotes(after).flatMap((vote) => {
  const old = normalizeVotes(before).find((one) => one.id === vote.id), was = old?.pushes.length || 0, race = vote.race;
  if (race?.who && !old) return [race.own ? `${race.who} founded ${partyText(race.party)}` : race.kind === "rule" ? `${race.as || race.who} demands ${withThe(race.country)}` : `${race.who} stands to be ${race.title}`];
  if (race?.off && !old?.race?.off) return race.moot ? [] : [`${race.as || race.who} called off the demand for ${withThe(race.country)}`];
  if (race?.done && !old?.race?.done) return [`${race.as || race.who} did it: ${race.did}`];
  if (race?.threat && !old?.race?.threat) return [`${race.as || race.who} threatens ${withThe(race.country)}`];
  if (race?.left && !old.race.left) return [`${race.who} resigned as ${race.title}`];
  if (race?.kind === "rule" && old?.result && vote.result && (race.front || "") !== (old.race.front || "")) return [`${race.front || race.who} leads ${withThe(race.country)} now`];
  // (More of what he had done from its card already is on the line it was: stepIn.js.)
  const more = vote.pushes.slice(0, was).flatMap((push, at) => { const { points, mps = 0 } = old.pushes[at]; return push.how && push.points > points ? [{ ...push, points: Math.round((push.points - points) * 100) / 100, ...(push.mps ? { mps: push.mps - mps } : {}), what: `${push.what} in all` }] : []; });
  return [...more, ...vote.pushes.slice(was)].map((push) => `${defOf(vote).name}: ${sayOf(defOf(vote), push.side)}${push.size === "wins" ? "" : ` +${push.mps ? mpsText(push.mps) : push.points}`}${push.what ? ` (${push.what})` : ""}`);
});

const saved = (world, vote) => ({ ...world, votes: [...normalizeVotes(world?.votes).filter((one) => one.id !== vote.id), { id: vote.id, ...(vote.race ? { race: normalizeRace(vote.race) } : {}), ...(vote.written ? { def: forSave(keptVote(vote)) } : {}), pushes: vote.pushes.slice(-PUSHES_MOST), ...(vote.result ? { result: vote.result } : {}) }] });

// (`web`: a woman of his in politics, where she is: politicsDoor.js.)
// --- What he did for a side ------------------------------------------------------------------------------------------------
const pointsOf = (world, row) => Math.round((VOTE_SIZES[row.size] ?? 0) * reachOf(world, row.as) * techAtWork(world).votes * statsAtWork(world).votes * (row.scale || 1) * (row.web || 1) * (row.streets || 1) * 100) / 100;
// How much more it counts for the streets he holds: something for each borough in that country, and more in a race for a seat in one of his.
export const streetsBehind = (world, vote) => {
  const his = CITIES.filter((city) => city.country === vote.country).flatMap((city) => cityGround(world, city)).filter((one) => one.his); if (!his.length) return 1;
  const seat = ["council", "parliament"].includes(vote.race?.kind) && his.some((one) => one.id === areaNamed(vote.race.town)?.id);
  return 1 + (his.length * ruleNumber(world, "l-borough") + (seat ? ruleNumber(world, "l-seat") : 0)) / 100;
};
// A skip's pushes weighed by how known he was as it began, once, for its result to be told and saved by the same numbers.
export const weighed = (world, pushes) => list(pushes).map((row) => ({ ...row, points: row.size === "wins" ? 0 : pointsOf(world, row), starts: statsAtWork(world).sideStarts }));
// One done in one place alone (`in: Yorkshire`): it counts for the whole country what it would have, and all of it from there, by how
// many of the votes are cast there; what more a place cannot hold comes from everywhere. {} for a vote nobody counts by place.
const LOCAL_MOST = 15;
const placedIn = (vote, row, points) => {
  const from = bornIn(vote), id = clean(row.in) ? placeNamed(row.in, from)?.id : "", name = id ? id.split("|")[1] : "", part = name ? castIn(from, vote.race?.kind === "country" ? "election" : vote.id, name) : 0;
  return part ? { in: name, local: Math.round(Math.min(LOCAL_MOST, points / part) * 100) / 100 } : {};
};
// The vote a line names. Unnamed, it is the one there is, where there is one.
const voteNamed = (votes, name) => votes.find((vote) => bare(vote.name) === bare(name)) || (clean(name) ? null : (votes.length === 1 ? votes[0] : null));
// A push counted for one of `open`, the votes still to come. { world, note } or { world, problem }. `mayWin`: from his Action,
// which may say that a side wins.
export const withPush = (world, row, { date = "", open = [], mayWin = false } = {}) => {
  const vote = voteNamed(open, row.vote);
  if (!vote) return { world, problem: `No vote called "${clean(row.vote) || "?"}" is still to come, so nothing moved.` };
  const side = sideOf(vote, row.side);
  if (!side) return { world, problem: `${vote.name} has no side called "${clean(row.side) || "?"}", so nothing moved.` };
  const wins = row.size === "wins" && mayWin;
  if (!wins && !Object.hasOwn(VOTE_SIZES, row.size ?? "")) return { world, problem: `How much that counted for ${sayOf(vote, side)} (${vote.name}) couldn't be read, so nothing moved.` };
  // (The side he backs first starts so many points up, once his Influence is among the best: yourStats.js.)
  const starts = besideNet(vote).pushes.length ? 0 : num(row.starts) ?? statsAtWork(world).sideStarts;
  const points = wins ? 0 : (num(row.points) ?? pointsOf(world, { ...row, scale: vote.scale, web: pushedBy(world, vote, row.in), streets: streetsBehind(world, vote) })) + starts;
  const push = normalizePush(vote, { date, side, size: row.size, what: row.what, as: row.as, secret: row.secret, chat: row.chat, points, ...(wins ? {} : placedIn(vote, row, points)) });
  // The same thing told twice is one.
  if (push.what && vote.pushes.some((one) => one.date === push.date && one.side === push.side && fold(one.what) === fold(push.what))) return { world };
  const next = saved(world, { ...vote, pushes: [...vote.pushes, push] });
  return { world: vote.race?.kind === "rule" && isGameDate(date) ? soonIfAhead(next, vote.id, date) : next, note: wins ? `${vote.name}: ${sayOf(vote, side)} is to win` : `${vote.name}: ${sayOf(vote, side)} +${push.points} (${push.size}${push.what ? `, ${push.what}` : ""})` };
};

// What is still to be voted on in a country, for a side of it to be chosen: [{ id, name, date, sides: [{ name, said, share }] }], the next first.
// What he does from its card (stepIn.js), by numbers already worked out there: `points`, `what` in words, `how` it was done, and how many `mps` or
// `pounds`. More of the same for a side is one line that grows. { world, note }.
export const withStep = (world, id, step, { date = "", open = [] } = {}) => {
  const vote = open.find((one) => one.id === id), side = sideOf(vote, step.side);
  if (!vote || !side) return { world, problem: "That vote is over." };
  const again = step.grows ? vote.pushes.findIndex((one) => one.how === step.how && one.side === side && Boolean(one.secret) === Boolean(step.secret)) : -1, had = vote.pushes[again];
  const starts = step.wins || vote.of || besideNet(vote).pushes.length ? 0 : statsAtWork(world).sideStarts, points = step.wins ? 0 : Math.round((step.points + starts + (had?.points || 0)) * 10000) / 10000;
  const pounds = (step.pounds || 0) + (had?.pounds || 0), mps = (step.mps || 0) + (had?.mps || 0);
  const size = step.wins ? "wins" : Object.entries(VOTE_SIZES).filter(([, least]) => points >= least).at(-1)?.[0] || "small";
  const push = normalizePush(vote, { date, side, size, points, what: step.what({ pounds, mps }), how: step.how, secret: step.secret, pounds, mps });
  return { world: saved(world, { ...vote, pushes: had ? vote.pushes.map((one, at) => (at === again ? push : one)) : [...vote.pushes, push] }), note: `${vote.name}: ${push.what}` };
};
// Where each side of one stands, in votes where MPs vote: { count: { "<side>": n } }; null for any other.
export const mpsNow = (vote, world) => (vote.of ? tallyOf(vote, world) : null);
// How many of them have to change sides for the one behind to win, { side, mps }: as many for as against goes the way it really went.
export const mpsToTurn = (vote, world) => {
  const count = mpsNow(vote, world)?.count; if (!count) return null;
  const [ahead, behind] = Object.keys(count).sort((a, b) => count[b] - count[a] || (a === vote.real ? -1 : 1)), apart = count[ahead] - count[behind];
  return { side: behind, mps: apart % 2 ? (apart + 1) / 2 : apart / 2 + (ahead === vote.real ? 1 : 0) };
};
export const votesToCome = (world, country, { date = "", beats = [] } = {}) => openVotes(world, { date, beats }).filter((vote) => vote.country === country && vote.race?.kind !== "rule" && standing(vote).length > 1)
  .map((vote) => { const shares = new Map(sharesOf(vote, world).map((one) => [one.name, one.share])); return { id: vote.id, name: vote.name, date: vote.date, sides: standing(vote).map(({ name }) => ({ name, said: sayOf(vote, name), share: shown(shares.get(name)) })) }; })
  .sort((a, b) => compareGameDates(a.date, b.date));
// A day of the headlines he writes for a side: one line of what he did for it, which grows by the day.
export const withHeadlines = (world, { id, side, points, what }, { date, beats = [] }) => {
  const vote = openVotes(world, { date, beats }).find((one) => one.id === id);
  if (!vote || !sideOf(vote, side)) return world;
  const had = vote.pushes.find((push) => push.net && push.side === side), push = { date: had?.date || date, side, size: "small", what, secret: true, net: true, points: Math.round(((had?.points || 0) + points) * 1e4) / 1e4 };
  return saved(world, { ...vote, pushes: had ? vote.pushes.map((one) => (one === had ? push : one)) : [...vote.pushes, push] });
};

// The countries whose numbers are kept for a vote of theirs: not for one of the big ones after 2016, which nothing of theirs moves.
const countedIn = (world, beats, home) => votesOf(world, beats).filter((vote) => vote.country && (!vote.race?.later || vote.country === home)).map((vote) => vote.country);
// (A law's line is hisOffice.js's, and an army's hisPart.js's.)
const isMine = (line) => isPowerLine(line) && !["law", "army", "leads"].includes(readPowerLine(line).kind);
// The chief Advisor's reply: its [PUSH], [COUNTRY] and [STAND] lines counted and taken out. One that counts for nothing says so in the
// reply. { world, changed, notes, reply, stats: [a country's pushes, for the caller to count] }.
export const fileVoteReply = (world, reply, { date = "", beats = [], player = "" } = {}) => {
  const text = String(reply ?? "");
  const lines = text.split("\n");
  if (!lines.some(isMine)) return { world, changed: false, notes: [], reply: text, stats: [] };
  const kept = [], notes = [], missed = [], stats = [];
  const home = homeNow(world), law = lines.some((line) => isPowerLine(line) && readPowerLine(line).kind === "law");
  let next = world;
  for (const line of lines) {
    if (!isMine(line)) { kept.push(line); continue; }
    const row = readPowerLine(line);
    const done = row.kind === "stand" ? withStand(next, row, { date, beats, player }) : row.kind === "push" ? withPush(next, { ...row, chat: true }, { date, open: openVotes(next, { date, beats, mps: true }) })
      : statPushOf(withCountriesNow(next, row, ["place"]), { date, home, chat: true, law, places: [...new Set(countedIn(next, beats, home))] });
    if (done.push) stats.push(done.push);
    if (done.world) next = done.world;
    if (done.note) notes.push(done.note);
    if (done.problem) missed.push(done.problem);
  }
  const left = kept.join("\n").trimEnd();
  return { world: next, changed: next !== world || stats.length > 0, notes, stats, reply: missed.length ? `${left}${left ? "\n\n" : ""}${[...new Set(missed)].join(" ")}` : left };
};

// A skip's record lines apart: what moves a vote or a country, and the rest. A vote is moved only by a line that names one of
// his Actions that an event of the answer carries out (`orders`: their ids): left alone, history goes as it did. `refused`:
// [{ line, why, his }], `his` where it named such an Action, so he can be told.
export const splitVoteLines = (world, lines, { events = [], orders = [], from = "", to = "", beats = [], player = "" } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [clean(id, 80), clean(event.date, 12)])));
  const ordered = new Set(list(orders).map((id) => clean(id, 80)));
  const home = homeNow(world), stands = [];
  const pushes = [], stats = [], rest = [], refused = [], kept = [];
  // What he stands for by an Action comes first, so that what another did for it counts in the same answer. (`race`: the one it opened.)
  let entered = world;
  for (const line of list(lines).map(String)) {
    const row = readPowerLine(line);
    if (row?.kind !== "stand") continue;
    const done = Boolean(row.action) && ordered.has(row.action) && dates.has(row.action), date = done ? dates.get(row.action) : "";
    const tried = done ? withStand(entered, row, { date, beats, player, mayWin: true }) : { problem: "It names no Action of his that was carried out." };
    if (tried.problem) refused.push({ line, why: tried.problem, his: done }); else { entered = tried.world; stands.push({ ...row, date, player }); }
  }
  const open = openVotes(entered, { date: from, to, beats, mps: true });
  for (const line of list(lines).map(String)) {
    const row = readPowerLine(line);
    if (row?.kind === "stand") continue;
    if (!row || row.kind === "law") { rest.push(line); continue; }
    const done = Boolean(row.action) && ordered.has(row.action) && dates.has(row.action);
    const date = done ? dates.get(row.action) : isGameDate(row.on) ? row.on : "";
    if (row.kind === "push") {
      const vote = voteNamed(open, row.vote), why = done ? withPush(entered, row, { date, open, mayWin: true }).problem : "It names no Action of his that was carried out.";
      const web = why ? 1 : pushedBy(entered, vote, row.in), streets = why ? 1 : streetsBehind(entered, vote);
      if (why) refused.push({ line, why, his: done }); else pushes.push({ ...row, date, vote: vote.name, ...(vote.scale ? { scale: vote.scale } : {}), ...(web !== 1 ? { web } : {}), ...(streets !== 1 ? { streets } : {}) });
      continue;
    }
    // Who leads a country abroad by an Action of his (leadersKept.js).
    if (row.kind === "leads") {
      const { row: one, problem } = done ? keptOf(entered, row, { date, home }) : { problem: "It names no Action of his that was carried out." };
      if (problem) refused.push({ line, why: problem, his: done }); else kept.push({ ...one, date });
      continue;
    }
    // (The news a skip tells of is his home's: the one country it was told the numbers of.)
    const { push, problem } = statPushOf(withCountriesNow(entered, row, ["place"]), { date, home, places: home ? [home] : [], his: done });
    if (push) stats.push({ ...push, line, ...(done ? { his: true } : {}) }); else refused.push({ line, why: problem, his: done });
  }
  const news = withNewsCapped(stats);
  for (const { line } of news.dropped) refused.push({ line, why: "Two larger ones moved the same number.", his: false });
  return { pushes, stands, kept, stats: news.stats.map(({ line: _line, ...push }) => push), rest, refused };
};

// What an event of the answer sets a country's numbers to outright, by the record's own operation: in his game only one that
// carries out an Action of his, or an election due, may (lifeOrderLevers.js). { support, stability }, those it names.
export const numbersSaid = (world, events, country) => {
  const said = {};
  for (const event of list(events)) for (const packed of list(event?.impacts?.politicalActorOps)) {
    let args = packed;
    if (typeof packed?.argsJson === "string") { try { args = { ...packed, ...JSON.parse(packed.argsJson) }; } catch { continue; } }
    if (fold(args?.op) !== "set-government" || !country || countryNow(world, args.polityKey) !== country) continue;
    const patch = args.patch || {};
    if (num(patch.approval) !== null) said.support = patch.approval;
    if (num(patch.stability) !== null) said.stability = patch.stability;
  }
  return said;
};

// --- The day itself --------------------------------------------------------------------------------------------------------
// The vote a skip from `from` to `to` ends on, where it would pass its day: the first at home, or of those he has had a hand
// in ("abroad only where he has taken a side": his yes, 2026-12-22 21:59). null for none.
export const voteThatStops = (world, options) => withSameMap(() => soonestStop(world, options));
const soonestStop = (world, { from = "", to = "", beats = [] } = {}) => {
  const home = homeNow(world);
  // (One not called yet, that will be on the way there.)
  world = britishAhead(world, { from, to, beats }).world;
  // (Time stops too on the day a country first hits back at him, and the day its police come for him, so that he can answer it: standoff.js.)
  const open = openVotes(world, { date: from, to, beats, mps: true }).filter((vote) => his(home, vote)).map((vote) => { const stop = vote.race?.kind === "rule" ? nextStop(world, vote, from) : null; return stop ? { ...vote, date: stop.day, name: stop.on === "him" ? "The police come for you" : stop.on === "gives" ? vote.name : `${withThe(vote.country).replace(/^./, (first) => first.toUpperCase())} hits back` } : vote; });
  const wanted = wantedOn(world, from);
  // (And for one a woman of his has brought in a house, or in a circle: theHouse.js.)
  open.push(...houseStops(world, { from, to }));
  if (wanted) open.push({ id: "wanted", name: "The police come for you", date: wanted, country: home, sides: [], pushes: [] });
  return open.sort((a, b) => compareGameDates(a.date, b.date)).find((vote) => !to || compareGameDates(vote.date, to) <= 0) || null;
};
// What a skip ends on, where it would pass it: that vote, or the day a country catches him on the Net (net/program.js), whichever is first. (The skip's own
// text goes by voteThatStops: nothing it is sent has the Net in it.)
// Or a day on which something he has to answer for falls due (dueStops.js), where that is sooner still.
export const dayThatStops = (world, options) => withSameMap(() => { const stop = dayOfStop(world, options), due = dueStop(world, options); return due && (!stop || compareGameDates(due.date, stop.date) < 0) ? due : stop; });
const dayOfStop = (world, { from = "", to = "", beats = [], player = "" } = {}) => {
  const vote = voteThatStops(world, { from, to, beats }), net = netStop(world, { from, to: vote?.date || to, player });
  return net && (!vote || compareGameDates(net.date, vote.date) < 0) ? { id: "net", name: `${withThe(net.country).replace(/^./, (first) => first.toUpperCase())} catches you on the Net`, date: net.date, country: net.country, sides: [], pushes: [] } : vote;
};
// How many days a skip of `days` runs, where `vote` is the next to stop for: to its day, where it would reach it. The time panel
// shows where each length lands by this.
export const daysBefore = (vote, { from = "", days = 0 } = {}) => (vote && days > 0 && compareGameDates(vote.date, jumpTargetDate(from, days)) <= 0 ? diffGameDays(from, vote.date) : days);
// The same for a skip about to run: { vote, days }, `vote` the one it ends on, or null.
export const daysToVote = (world, { from = "", days = 0, beats = [], player = "", start = "" } = {}) => {
  const vote = days > 0 ? dayThatStops(world, { from, to: jumpTargetDate(from, days), beats, player, start }) : null;
  return { vote, days: daysBefore(vote, { from, days }) };
};

// The results a run of the loop came to before the story was asked for, which the story is told as facts: [{ id, side, shares }].
export const votesTold = (world, before) => {
  const had = new Set(normalizeVotes(before?.votes).filter((vote) => vote.result).map((vote) => vote.id));
  return normalizeVotes(world?.votes).filter((vote) => vote.result && !had.has(vote.id)).map((vote) => ({ id: vote.id, side: vote.result.side, shares: vote.result.shares }));
};
// What a side won by, the winner first: "51.9 to 48.1", or "290 electors to 248".
export const wonByText = (world, { id, side, shares }) => {
  const found = votesOf(world).find((one) => one.id === id), vote = VOTES.find((one) => one.id === id) || found, tally = tallyOf(found || { ...vote, pushes: [] }, world, vote.sides.map(({ name }) => ({ name, share: shares[name] ?? 0 }))), electors = tally?.count;
  return standing(vote).map(({ name }) => name).sort((a, b) => (b === side) - (a === side) || (electors ? electors[b] - electors[a] : (shares[b] ?? 0) - (shares[a] ?? 0))).slice(0, 3).map((name, at) => (electors ? `${electors[name]}${at ? "" : ` ${tally.unit}`}` : shown(shares[name] ?? 0))).join(" to ");
};
// The votes of a skip that he stood in, put somebody up for or did something for, as his own summary tells them (recap.js): one he lost
// was in no part of it (B-555). [{ name, won, by, his: "won" | "lost" | absent where he worked for no one side, stood }].
export const votesRecap = (before, after) => {
  const had = new Set(normalizeVotes(before?.votes).filter((vote) => vote.result).map((vote) => vote.id));
  return normalizeVotes(after?.votes).filter((vote) => vote.result && !had.has(vote.id) && !vote.race?.left).flatMap((kept) => {
    const vote = { ...defOf(kept), ...kept }, given = new Map();
    // (What was done over the Net is a secret of its own page.)
    for (const push of besideNet(vote).pushes) given.set(push.side, (given.get(push.side) || 0) + (push.size === "wins" ? 1000 : push.points));
    const [first, second] = [...given.entries()].sort((a, b) => b[1] - a[1]), side = vote.mine || (first && first[1] > (second?.[1] || 0) ? first[0] : "");
    if (!vote.mine && !given.size) return [];
    return [{ name: vote.name, won: sayOf(vote, vote.result.side), by: wonByText(after, { id: vote.id, ...vote.result }), ...(side ? { his: side === vote.result.side ? "won" : "lost" } : {}), ...(vote.race?.him ? { stood: true } : {}) }];
  });
};
// A loop's start (countryDays.js): the numbers of the countries that vote, begun from their records.
export const votesBegun = (state, { from, beats }) => {
  const home = homeNow(state.world);
  // (And those with real figures of their own: France stood still for good, whatever happened to it, until he had something to do with it. HazePURPLEx,
  // 2026-12-24: "Make sure stats corectly update for natons".)
  const world = [...new Set([...countedIn(state.world, beats, home), ...(home ? WITH_FIGURES : [])])].reduce((next, country) => withSumsBegun(next, country, from), state.world);
  return world === state.world ? state : { ...state, world };
};
// One day of it: who a vote before it put in an office, what was done for a side that day, then every vote whose day it is.
// (`ahead`: the changes of leader the story told of later days. They are on the record from the first: on this day it is still whoever they
// took over from, for one of the big votes after 2016 and whoever it puts in.)
export const votesDay = (state, today) => {
  const early = goesOn(today.beats) ? list(today.ahead).filter((one, at, all) => LATER_COUNTRIES.some((name) => countryNow(state.world, name) === one.country || name === one.country) && all.findIndex((other) => other.country === one.country) === at)
    .map(({ country, from }) => ({ country, from, to: leaderOf(state.world, country).name })).filter(({ from, to }) => to && !samePerson(from, to)) : [];
  if (!early.length) return votesOn(state, today);
  const done = votesOn({ ...state, world: early.reduce((next, one) => ledBy(next, one.country, one.from), state.world) }, today);
  const his = done.settled.slice(state.settled.length).filter(({ race, result }) => race?.kind === "country" && race.who && result.side === race.who).map((vote) => vote.country);
  return { ...done, world: early.reduce((next, one) => (his.includes(one.country) ? next : ledBy(next, one.country, one.to)), done.world) };
};
const votesOn = (state, { date, from, to, beats, fired, given }) => {
  const arriving = withVoteOffices(state.world, fired, date);
  // (Most days have none of it.)
  const raced = () => raceDay(arriving, date, { calendar: goesOn(beats) }) && racesOf(arriving, normalizeVotes(arriving.votes), homeNow(arriving), { on: date, calendar: goesOn(beats) }).some((vote) => vote.date === date && !vote.result);
  if (!given.pushes.length && !given.stands.length && !VOTES.some((vote) => vote.date === date) && !writtenVotes(beats).some((vote) => vote.date === date) && !raced()) return arriving === state.world ? state : { ...state, world: arriving };
  let world = arriving;
  const notes = [...state.notes], events = [...state.events], settled = [...state.settled], won = new Set();
  const open = () => openVotes(world, { date: from, to, beats, mps: true }).filter((vote) => compareGameDates(vote.date, date) >= 0);
  for (const row of given.stands) {
    const had = new Set(list(world.votes).map((one) => one?.id)), done = withStand(world, row, { date, beats, player: row.player, mayWin: true, after: to });
    world = done.world;
    for (const one of list(world.votes)) if (!had.has(one.id) && one.race?.date === date && !one.result) won.add(one.id);
    if (done.note || done.problem) notes.push(done.note || done.problem);
  }
  for (const row of given.pushes) {
    const done = withPush(world, row, { date, open: open(), mayWin: true });
    world = done.world;
    if (done.note || done.problem) notes.push(done.note || done.problem);
  }
  for (const vote of votesOf(world, beats).filter((one) => one.country && !one.result && one.date === date && (compareGameDates(date, from) > 0 || won.has(one.id)))) {
    if (vote.written && !isHeld(world, vote, { counting: true })) continue;
    const told = given.settled.find((one) => one?.id === vote.id && sideOf(vote, one.side)) || given.told.find((one) => one?.id === vote.id && sideOf(vote, one.side) && !given.named.some((row) => fold(row.vote) === fold(vote.name)));
    const shares = sharesOf(vote, world), said = shares.map((one) => ({ name: one.name, share: Math.round(one.share * 10) / 10 }));
    // (By electors, from the very numbers that are kept, so the map of it always comes to the same.)
    const result = told ? { date, side: sideOf(vote, told.side), shares: told.shares }
      : { date, side: electorsNow(vote, world, said) ? winnerOf(vote, world, said) : aheadOf(vote, shares), shares: Object.fromEntries(said.map((one) => [one.name, one.share])) };
    let done = { ...vote, result };
    if (vote.race) { const after = afterRace(world, done); world = after.world; done = { ...raceVote({ id: vote.id, race: { ...vote.race, ...(after.then ? { then: after.then } : {}), ...after.race } }, vote.country), pushes: vote.pushes, result }; }
    world = withNextElection(saved(world, done), vote);
    for (const move of list(vote.moves?.[result.side])) world = withSumsAt(world, vote.country, date, [{ ...move, date }]);
    settled.push(done);
    events.push(resultEvent(done, world));
    notes.push(`${vote.name} settled: ${sharesText(done, world)}`);
  }
  return { ...state, world, notes, events, settled };
};
// What a result means, in a sentence. (Who stays on is said only of the one in office: he may have put himself there. And whoever wins
// takes over only from the one the vote was to follow, withWinnersIn: anybody else in the office stays in it.)
const thenText = (vote, world) => {
  const { then, stays } = vote.told[vote.result.side], now = vote.takes ? leaderOf(world, vote.country).name : "";
  if (now && !samePerson(now, vote.takes.from)) return `${now} stays ${vote.takes.title}`;
  return stays && samePerson(leaderOf(world, vote.country).name, stays) ? `${then}, and ${stays} stays Prime Minister` : then;
};
// (One the scenario wrote is told in the scenario's words, with the real numbers in them.)
const writtenEvent = (vote, world) => {
  const { side, shares } = vote.result, count = tallyOf(vote, world)?.count, home = homeNow(world);
  return {
    date: vote.date, title: vote.told[side].title, description: vote.told[side].text.replace(/\{([^}]+)\}/g, (whole, name) => (Object.hasOwn(shares, name) ? (count ? String(count[name]) : `${shown(shares[name])}%`) : whole)),
    importance: "major", kind: "world", tags: [], playerRelated: false, knownBy: [], life: vote.country === home ? "country" : "world", concerns: [vote.country], impacts: {}, vote: vote.id,
  };
};
// The result in the game's own words, dated to the day. The numbers only: what he did for a side is never made public here.
const resultEvent = (vote, world) => {
  if (vote.written) return writtenEvent(vote, world);
  const { side, shares } = vote.result, told = vote.told[side], tally = tallyOf(vote, world), electors = tally?.count, beaten = standing(vote).filter(({ name }) => name !== side).sort((a, b) => (electors ? electors[b.name] - electors[a.name] : (shares[b.name] ?? 0) - (shares[a.name] ?? 0))).slice(0, 3), say = (name) => sayOf(vote, name);
  const and = (rows) => (rows.length > 2 ? `${rows.slice(0, -1).join(", ")} and ${rows.at(-1)}` : rows.join(" and "));
  const others = and(beaten.map(({ name }) => `${shown(shares[name])}% for ${say(name)}`)), more = electors && beaten.find(({ name }) => shares[name] > shares[side])?.name;
  const how = !electors ? `with ${shown(shares[side])}% to ${others}` : `with ${electors[side]} ${tally.unit} to ${and(beaten.map(({ name }) => `${electors[name]} for ${say(name)}`))}${more ? `, though ${say(more)} had more votes, ${shown(shares[more])}% to ${shown(shares[side])}%` : ` and ${shown(shares[side])}% of the votes to ${others}`}`;
  // (By seats, whether that is more than half of them.)
  const all = tally?.unit === "seats" ? [...tally.each.values()].flatMap((row) => Object.values(row)).reduce((sum, n) => sum + n, 0) : 0, half = !all ? "" : electors[side] > all / 2 ? ` It has more than half of the ${all}.` : ` Nobody has more than half of the ${all}.`, then = thenText(vote, world);
  return {
    date: vote.date, title: (electors?.[side] > all / 2 && told.half) || told.title, description: told.says ? `${told.says}${then ? ` ${then}.` : ""}` : `${say(side)} ${vote.race && side !== vote.race.who && !(vote.race.later && vote.president) ? "have" : "has"} won ${vote.held}, ${how}.${half}${then ? ` ${then}.` : ""}`,
    importance: "major", kind: "world", tags: [], playerRelated: vote.race?.him === true, knownBy: [], life: vote.country === homeNow(world) ? "country" : "world", concerns: [vote.country], impacts: {}, vote: vote.id,
  };
};

// The scenario's own events as its votes left them: one that belongs to the other way is out, and so is one the result's own
// event tells already, and one that belongs to the way it went is told with the real numbers. Those of a vote still to come are
// left for its day; those of a vote in a country that is no more are out.
export const beatsAfterVotes = (beats, world) => {
  beats = list(beats).filter((beat) => !beat?.vote); // (Counted, never told beside it.)
  const every = votesOf(world, beats), votes = every.filter((vote) => vote.result || !vote.country);
  return list(beats).flatMap((beat) => {
    const id = clean(beat?.id, 200), vote = votes.find((one) => Object.hasOwn(one.beats, id));
    // (One that only tells the result, on the very day of the vote: the count that evening tells it.)
    if (!vote && every.some((one) => one.beats[id]?.told && one.date === beat.date)) return [];
    if (!vote) return [beat];
    const mine = vote.beats[beat.id];
    if (!vote.result || mine.side !== vote.result.side) return [];
    const said = !mine.leader || samePerson(leaderOf(world, vote.country).name, mine.leader) ? mine : mine.otherwise;
    if (!said) return [];
    const text = said.text?.replace(/\{([^}]+)\}/g, (_, name) => shown(vote.result.shares[name] ?? 0));
    return [{ ...beat, ...(said.title ? { title: said.title } : {}), ...(text ? { text: `${text}${String(beat.text ?? "").match(/\s*\[[^[\]]*\]\s*$/)?.[0] || ""}` } : {}) }];
  });
};
// The scenario's own events of a vote that the same answer made untrue: a new Prime Minister of the calendar's, where somebody else
// had taken the office from the one who was to hand it over, by an event before it. Their ids.
export const beatsUntrue = (world, events) => VOTES.flatMap((vote) => Object.entries(vote.beats).flatMap(([id, { office }]) => {
  const told = office && list(events).find((event) => clean(event?.scriptedBeat, 200) === id), country = told && countryNow(world, vote.country);
  if (!country) return [];
  const before = list(events).filter((event) => event !== told && compareGameDates(event?.date, told.date) <= 0);
  const leads = leadersInEvents(world, before).findLast((one) => one.country === country)?.to || leaderOf(world, country).name;
  return leads && !samePerson(leads, office.from) && !samePerson(leads, office.to) ? [id] : [];
}));
// The record of a country with a change to its government; the same world for a country with no record.
const withGovernment = (world, country, change) => {
  const byPolity = world?.politicalActors?.byPolity || {}, key = Object.keys(byPolity).find((one) => one === country || countryNow(world, one) === country);
  return key && byPolity[key]?.government ? { ...world, politicalActors: { ...world.politicalActors, byPolity: { ...byPolity, [key]: { ...byPolity[key], government: { ...byPolity[key].government, ...change } } } } } : world;
};
// A vote that was that country's own next election is held: the one after it is next. (One called for another day since stays.)
const withNextElection = (world, vote) => {
  const due = vote.next && electionObligationOf(getPoliticalProfile(world, vote.country)?.government);
  return due && due.earliestDate <= vote.date && due.latestDate >= vote.date ? withGovernment(world, vote.country, { nextElection: { ...vote.next } }) : world;
};
const operated = (world, country, operation) => {
  const copy = withOwnPolitics(world), { op: _op, polityKey: _key, ...args } = operation;
  return applyPoliticalActorOperation(copy, { ...operation, polityKey: country, argsJson: JSON.stringify(args) }).applied ? copy : world;
};
// Whoever a vote chose takes over on the day (`takes`), with their party: only from the one who held it then, as he may have seen anybody
// into it since.
const withWinnersIn = (world, date) => {
  world = withLaterIn(world, date);
  if (!VOTES.some((vote) => vote.takes?.on === date)) return world;
  let next = world;
  for (const vote of votesOf(world).filter((one) => one.takes?.on === date && one.result && one.country)) {
    const { from, offices, title, party } = vote.takes, name = vote.result.side, before = next;
    for (const office of offices) { const held = getPoliticalProfile(next, vote.country)?.government?.[office]; if (samePerson(held?.name ?? held, from)) next = operated(next, vote.country, { op: "replace-leader", office, leader: { name, title } }); }
    const [id, called] = party?.[name] || [];
    if (next !== before && id && list(getPoliticalProfile(next, vote.country)?.parties).some((one) => one.id === id)) next = operated(next, vote.country, { op: "form-coalition", rulingPartyIds: [id], coalitionPartyIds: [id], coalitionName: `${called} Administration` });
  }
  return next;
};
// The election of a country that a vote here decides on that day: the story is asked for no other (electionObligations.js).
// (`on`: one whose day had gone before the game had it, unsettled, is the story's still.)
export const votedHere = (world, country, { earliestDate = "", latestDate = "" } = {}, beats = [], on = "") => votesOf(world, beats).some((vote) => (vote.next || vote.race?.kind === "country") && vote.country === country && vote.date >= earliestDate && vote.date <= latestDate && !(vote.race?.later && !vote.result && isGameDate(on) && compareGameDates(vote.date, on) <= 0));
// Who a vote's own events put in an office on `date` (`fired`: the game's record of its scenario's events). Only from the one
// who held it: anyone he has seen into it since stays there.
const arrives = (id, beat, fired, date) => Boolean(beat.office) && fired?.[id]?.outcome === "fired" && fired[id].date === date;
export const withVoteOffices = (world, fired, date) => {
  world = withWinnersIn(world, date);
  if (!VOTES.some((vote) => Object.entries(vote.beats).some(([id, beat]) => arrives(id, beat, fired, date)))) return world;
  let next = world;
  for (const vote of votesOf(world).filter((one) => one.result && one.country)) for (const [id, beat] of Object.entries(vote.beats)) {
    if (!arrives(id, beat, fired, date) || beat.side !== vote.result.side) continue;
    const { office, from, to, title } = beat.office;
    const held = getPoliticalProfile(next, vote.country)?.government?.[office];
    if (fold(held?.name ?? held) !== fold(from)) continue;
    const leader = { name: to, title };
    const copy = withOwnPolitics(next);
    if (applyPoliticalActorOperation(copy, { op: "replace-leader", polityKey: vote.country, argsJson: JSON.stringify({ office, leader }), office, leader }).applied) next = copy;
  }
  return next;
};

// --- What the AI is told ---------------------------------------------------------------------------------------------------
const day = (date) => formatGameDateReadable(date) || date;
// When it is held, as anyone would know on `from`, or by `to` in a period that ends then.
const whenText = (vote, from, to = from) => (!vote.announced || compareGameDates(vote.announced, from) <= 0 ? day(vote.date)
  : compareGameDates(vote.announced, to) <= 0 ? `called on ${day(vote.announced)} for ${day(vote.date)}` : "promised, no date yet");
const pushText = (vote) => (push) => `${sayOf(vote, push.side)}, ${push.size}: ${push.what || "no word of what"}${push.secret ? " (nobody knows it was him)" : push.as ? ` (as ${push.as})` : ""}`;
// The results a skip and the Advisor still need: one that went another way than it really did, for good; one of his a while;
// and any that falls inside the period being told, which the game's own event tells.
// (Nothing in real life went one way or the other in a race of his.)
const otherwise = (vote) => (vote.race ? wentElse(vote) : vote.result.side !== vote.real);
// (The big ones after 2016 that are nothing to him, in a few words: who won and who is in office for it. In the period, and for good where
// it went another way than anybody would think.)
const officeText = ({ race, result }) => { const won = race.sides.find((side) => side.name === result.side), said = won?.short || result.side, lead = race.takes?.name || won?.lead || ""; return `${said}${!lead ? "" : race.takes ? `, ${samePerson(lead, said) ? "" : `${lead} `}in office from ${day(race.takes.on)}` : samePerson(lead, said) ? ", who stays" : `, and ${lead} stays`}`; };
const abroadSettled = (votes, date, home) => {
  const far = votes.filter((vote) => vote.result && vote.race?.later && (!his(home, besideNet(vote)) || longOver(vote, date))), now = far.filter((vote) => compareGameDates(vote.result.date, date) > 0), gone = far.filter((vote) => !now.includes(vote) && wentElse(vote));
  return [now.length ? `Settled abroad, and the game writes these events, so write none: ${now.map((vote) => `${day(vote.result.date)}, ${vote.name}, ${officeText(vote)}`).join("; ")}.` : "", gone.length ? `Not as in real life: ${gone.map((vote) => `${vote.result.date.slice(0, 4)}, ${vote.name}, ${sayOf(vote, vote.result.side)} won`).join("; ")}.` : ""].filter(Boolean);
};
const longOver = (vote, date) => (diffGameDays(vote.result.date, date) ?? 0) > RESULT_TOLD_DAYS;
const resultsTold = (every, world, date, home) => [...abroadSettled(every, date, home), ...resultsOf(every.filter((vote) => !vote.race?.later || (his(home, besideNet(vote)) && !(vote.result && longOver(vote, date)))), world, date, home)];
const resultsOf = (votes, world, date, home) => votes.filter((vote) => vote.result && !(isAuthored(vote) && (!his(home, besideNet(vote)) || longOver(vote, date))) && (otherwise(vote) || compareGameDates(vote.result.date, date) > 0
  || (his(home, besideNet(vote)) && (diffGameDays(vote.result.date, date) ?? 0) <= (vote.race && vote.race.kind !== "country" ? RACE_TOLD_DAYS : RESULT_TOLD_DAYS))))
  .map((vote) => `Settled on ${day(vote.result.date)}, ${vote.name}: ${sharesText(vote, world)}.${thenText(vote, world) ? ` ${thenText(vote, world)}.` : ""}${otherwise(vote) ? " What followed the other way in real life does not happen." : ""}${compareGameDates(vote.result.date, date) > 0 ? " The game writes this event: write none for it." : ""}`);
const sidesText = (open) => (open.length > 1 ? "<its name>" : standing(open[0]).map(({ name }) => sayOf(open[0], name)).join(" or "));
// (A vote abroad is his once he takes a side in it, and this is how the story learns that he could.)
const orText = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} or ${names.at(-1)}` : names[0]);
const abroadText = (votes) => (votes.length ? [`Abroad, if what he does is about it: ${votes.map((vote) => `${vote.name}, ${formatGameDateReadable(vote.date, "D MMMM")}, ${orText(standing(vote).map(({ name }) => sayOf(vote, name)))}`).join("; ")}.`] : []);

// Whose race it is, where it is one of his.
const hisText = ({ race, mine }) => (!race || !mine ? "" : race.kind === "rule" ? ` ${race.as || "He"} demands it hand itself over${race.front ? `, to ${race.front} in front` : ""}. Behind him: ${race.behind || "nothing yet"}.${standoffText(race)}` : race.who ? ` ${race.him ? "He" : race.who} stands in it${race.party ? ` for ${partyText(race.party)}` : " on his own"}.` : ` He leads ${partyText(race.party)} into it.`);
// An election years off that he has had no hand in is no news yet.
const ELECTION_TOLD_DAYS = 120;
export const yearsOff = (vote, date) => vote.race?.kind === "country" && !vote.pushes.length && (diffGameDays(date, vote.date) ?? 0) > ELECTION_TOLD_DAYS;
const tooFar = (vote, date) => !vote.mine && yearsOff(besideNet(vote), date);
// How he, or somebody he puts up, comes to stand for something (races.js).
const STAND_PARTS = "for: council, parliament, party (to lead it), country (to lead it) or rule (he demands a country be handed to him, vote or no vote) | in: <town or region> | party: <name, or a new one of his own> | who: <only somebody he puts up> | country: <only one that isn't his home> | front: <who fronts it for him, for rule> | as: <for rule, another name of his he does it in> | threat: <for rule, only what he says follows if they refuse: strike, army, cut (what he supplies) or debt>";

// i18n-ignore: model instructions, for a skip. `orders`: whether he has Actions in it.
// `british`: what is ahead of Britain's leaders in it (laterBritain.js britishAhead).
export const skipVotesBlock = (world, { from = "", to = "", beats = [], orders = true, british = [] } = {}) => {
  const votes = votesOf(world, beats), home = homeNow(world);
  const open = openVotes(world, { date: from, to, beats, mps: true }).filter((vote) => his(home, besideNet(vote)));
  const lines = [seatsText(world), heldText(world, from), ...resultsTold(votes, world, from, home), britishText(british)].filter(Boolean);
  for (const vote of open) {
    const last = isGameDate(to) && compareGameDates(vote.date, to) <= 0;
    if (tooFar(vote, isGameDate(to) ? to : from)) continue;
    lines.push(`${vote.name}, ${whenText(vote, from, to)}: ${sharesText(vote, world)}.${hisText(vote)}${last ? (vote.race?.kind === "rule" ? " It ends the day they answer: tell the run-up, never the answer." : " It ends that day, polls open: tell the run-up, never who won.") : ""}`);
  }
  lines.push(...houseLines(world, { date: from }));
  const abroad = orders ? openVotes(world, { date: from, to, beats }).filter((vote) => !isAuthored(vote) && !his(home, besideNet(vote))) : [], all = [...open, ...abroad];
  lines.push(...abroadText(abroad));
  if (orders && all.length) lines.push(`An Action of his that moved a side: characterUpdates line push | ${all.length > 1 ? "vote: <its name> | " : ""}side: ${sidesText(all)} | size: small, medium, large or huge (wins, if the Action says so) | what: … | action: <id>, and in: <region> if it was done in one alone`);
  if (orders && governed(world, home)) lines.push(`An Action to stand for office: stand | ${STAND_PARTS} | size: wins, only if it says so | action: <id>. The game counts. To step down, resign or call the election early: stand | do: withdraw, resign or call (or act: he does what he threatened; out: he is out of custody; lawyer, with who:) | for: … | action: <id>`);
  // (Only where history abroad runs by itself: leadersAbroad.js.)
  if (orders && goesOn(beats)) lines.push("An Action of his that leaves another country led by somebody history didn't have there (one kept in, another winner): leads | country: … | leader: … | from: <YYYY-MM-DD, if they take over later> | action: <id>");
  if (orders && mapKnown(world)) lines.push("An Action that founds a movement of his: movement add | name: … | creed: … | place: <the town it begins in> | action: <id>");
  return lines.length ? ["[Votes]", ...lines].join("\n") : "";
};
// i18n-ignore: model instructions, for the chief Advisor.
export const advisorVotesBlock = (world, { date = "", beats = [] } = {}) => {
  const votes = votesOf(world, beats), home = homeNow(world);
  const open = openVotes(world, { date, beats, mps: true }).filter((vote) => his(home, besideNet(vote)));
  const lines = [seatsText(world), heldText(world, date, { chat: true }), ...resultsTold(votes, world, date, home)].filter(Boolean);
  for (const vote of open) {
    if (tooFar(vote, date)) continue;
    const moved = besideNet(vote).pushes.slice(-3).map(pushText(vote)).join("; "), when = whenText(vote, date);
    lines.push(`${vote.name}, ${when}${when === day(vote.date) ? `, ${diffGameDays(date, vote.date)} days off` : ""}: ${sharesText(vote, world)}.${hisText(vote)}${moved ? ` He moved it: ${moved}.` : ""}`);
  }
  lines.push(...houseLines(world, { date, advisor: true }));
  const abroad = openVotes(world, { date, beats }).filter((vote) => !isAuthored(vote) && !his(home, besideNet(vote))), all = [...open, ...abroad];
  lines.push(...abroadText(abroad));
  if (all.length) {
    lines.push(`When he does something for a side in this chat: [PUSH] vote: ${all.length > 1 ? "<its name>" : all[0].name} | side: ${sidesText(all)} | size: small, medium, large or huge | what: <a few words> | secret: yes or no, yes where nobody knows it was him | in: <region>, only if it was done in one alone. Never for what he queues as an Action. The game does the sum; time stops on the day.`);
  }
  if (governed(world, home)) lines.push(`When he decides to stand for office, or puts somebody up: [STAND] ${STAND_PARTS}. The game sets the day and counts the votes. When he steps down, gives up what he holds, or, leading the country, calls its election early: [STAND] do: withdraw, resign or call | for: … Only what he has decided, never what he queues as an Action.`);
  return lines.length ? ["[Votes]", ...lines].join("\n") : "";
};

// --- What he sees ----------------------------------------------------------------------------------------------------------
// A colour for each side of a race: its party's own, his in green, and grey for anybody else. The calendar's have their own or none.
const HIS = "#3fc9b0", GREY = "#8b949c", FOR = "#4ade80", AGAINST = "#f87171";
export const coloursOf = (vote, world) => {
  if (vote.of) return { colours: [FOR, AGAINST] };
  if (!vote.race) return vote.colours ? { colours: vote.colours } : {};
  const parties = list(getPoliticalProfile(world, vote.country)?.parties), own = (name) => parties.find((party) => party.name === name)?.color;
  return { colours: standing(vote).map(({ name }) => (name === vote.race.who ? HIS : laterVote(vote.race.later)?.sides.find((side) => side.party === name)?.colour || seenColour(own(name)) || GREY)) };
};

// The votes the time panel shows him: those still to come that are his to follow, the next first, then any settled in the last
// month.
// [{ id, name, country, date, days, called, sides: [{ name, share, electors }], colours, moved: [{ side, points, what, secret }], won, numbers }].
// (`at`: a country whose page is open, whose own votes to step in to are shown wherever he lives.)
// (An election years off is not on it until it is near or he has had a hand in it; `far`: with it, where his own party stands in it.)
// What he brings down from space in the votes to come of a country, a line each for its card: [{ name, say }] (links/inTheVote.js).
export const spaceInVotes = (world, country, { date = "", beats = [] } = {}) => openVotes(world, { date, beats }).filter((vote) => vote.country === country && !yearsOff(vote, date)).flatMap((vote) => { const said = spaceInVote(world, vote, date, SUPPORT_A_POINT); return said ? [{ name: vote.name, say: `${sayOf(vote, said.side)} +${said.now} so far, +${said.then} by the vote` }] : []; });
export const voteCards = (world, options = {}) => readingWorld(world, () => cardsOf(world, options));
const cardsOf = (world, { date = "", beats = [], far = false, at = "" }) => {
  if (!isGameDate(date)) return [];
  const home = homeNow(world);
  const allOf = (vote) => { const count = electorsNow(vote, world); return count ? { seats: Object.values(count).reduce((sum, n) => sum + n, 0) } : {}; };
  const sidesOf = (vote) => { const tally = tallyOf(vote, world), electors = tally?.count; return (vote.result ? vote.sides.map(({ name }) => ({ name, share: vote.result.shares[name] })) : sharesOf(vote, world)).filter(({ name }) => sideOf(vote, name)).map(({ name, share }) => ({ name: sayOf(vote, name), share: shown(share), ...(electors ? { electors: electors[name], unit: tally.unit } : {}) })); };
  return votesOf(world, beats)
    .filter((vote) => vote.country && (his(home, vote) || (at && at === vote.country && (vote.written || vote.stepIn))) && isCalled(vote, date) && (vote.result || (far && vote.mine) || !yearsOff(vote, date)) && (vote.result ? (diffGameDays(vote.result.date, date) ?? 0) <= RESULT_SHOWN_DAYS : compareGameDates(vote.date, date) > 0))
    .sort((a, b) => Boolean(a.result) - Boolean(b.result))
    .map((vote) => ({
      id: vote.id, name: vote.name, country: vote.country, date: vote.date, days: diffGameDays(date, vote.date), won: vote.result ? sayOf(vote, vote.result.side) : "",
      called: !vote.announced || compareGameDates(vote.announced, date) <= 0,
      sides: sidesOf(vote), ...allOf(vote), ...coloursOf(vote, world), ...(vote.mine ? { mine: sayOf(vote, vote.mine) } : {}), ...(vote.race ? { kind: vote.race.kind } : {}),
      moved: vote.pushes.map(({ side, size, points, what, secret, mps }) => ({ side: sayOf(vote, side), points, ...(mps || vote.of ? { mps: mps || Math.round((points * vote.seats) / 100) } : {}), what, secret: secret === true, wins: size === "wins" })).reverse(),
      ...(vote.of ? { of: vote.of, ...(vote.result ? {} : { turn: mpsToTurn(vote, world) }) } : {}), ...(!vote.result && (vote.written || vote.stepIn) ? { stepIn: true } : {}), ...(Object.values(vote.told || {}).some((one) => one.means) ? { means: vote.sides.map(({ name }) => ({ side: name, text: vote.told[name].means || "" })).filter((one) => one.text) } : {}),
      numbers: feelingOf(world, vote.country),
      // (What he brings down from space gives the government's side: links/inTheVote.js.)
      ...(() => { const space = spaceInVote(world, vote, date, SUPPORT_A_POINT); return space ? { space: { ...space, side: sayOf(vote, space.side) } } : {}; })(),
    }));
};

// The same for a calendar (BUGS.md B-69): what is voted on that is his to follow, today or still to come, the next first.
// [{ id, name, country, date, days, stands, won }], `country` "" at home, `stands` where he is in it himself, `won` for one counted today.
export const voteDays = (world, { date = "", beats = [] } = {}) => readingWorld(world, () => {
  const home = homeNow(world), him = new Set(votesOf(world, beats).filter((vote) => vote.race?.him).map((vote) => vote.id));
  return voteCards(world, { date, beats, far: true }).filter((vote) => vote.called && compareGameDates(vote.date, date) >= 0)
    .map(({ id, name, country, date: on, days, won }) => ({ id, name, country: country === home ? "" : country, date: on, days, stands: him.has(id), won }))
    .sort((a, b) => compareGameDates(a.date, b.date) || a.name.localeCompare(b.name));
});
