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
// known by the scenario's own event for it, so a game without that event has no such vote. Pure.
import { compareGameDates, diffGameDays, formatGameDateReadable, isGameDate } from "./gameDates.js";
import { LEFT_THE_EU, feelingOf, statPushOf, supportMoved, withNewsCapped, withSumsAt, withSumsBegun } from "./countrySums.js";
import { jumpTargetDate } from "./jumpDates.js";
import { personStatValue } from "./person.js";
import { getPoliticalProfile } from "./politicalActors.js";
import { applyPoliticalActorOperation } from "./politicalActorOps.js";
import { leaderOf, leadersInEvents, samePerson } from "./leadersChanged.js";
import { resolveScriptedPolityIdentity } from "./polityIdentity.js";
import { isPowerLine, readPowerLine } from "./powerLines.js";
import { placeNamed } from "./regions/provinces.js";
import { castIn } from "./regions/real.js";

export const VOTE_SIZES = Object.freeze({ small: 0.5, medium: 1, large: 2, huge: 4 });
// Of its government's Support, how much moves its side by one point.
const SUPPORT_A_POINT = 10;
const PUSHES_MOST = 60;
// How long a result that went as it really did is still told, and how long any is shown on its card.
const RESULT_TOLD_DAYS = 90;
const RESULT_SHOWN_DAYS = 30;

// The 2016 calendar's votes, for 6.6. `held`: the vote in a sentence. `announced`: the day it was called, before which it has no
// date. `beats`: the scenario's own events that go with it, by id: the side one belongs to, with words that fit whatever the
// numbers were, and who must still lead the country for it to happen (`otherwise`: what does where somebody else leads it), or `told` where the result's own event already tells it.
export const VOTES = Object.freeze([{
  // The final round: Khan 1,310,143, Goldsmith 994,614 (London Elects, final results, 2016).
  id: "london-mayor-2016", beat: "cal-2016-05-07-sadiq-khan-elected-mayor-of-london",
  name: "Mayor of London", held: "the race for Mayor of London", country: "United Kingdom", date: "2016-05-05",
  sides: [{ name: "Sadiq Khan", start: 56.8 }, { name: "Zac Goldsmith", start: 43.2 }], government: "Zac Goldsmith", real: "Sadiq Khan",
  told: {
    "Sadiq Khan": { title: "Sadiq Khan is elected Mayor of London", then: "He is the first Muslim mayor of a major Western capital" },
    "Zac Goldsmith": { title: "Zac Goldsmith is elected Mayor of London", then: "The Conservatives keep City Hall" },
  },
  beats: { "cal-2016-05-07-sadiq-khan-elected-mayor-of-london": { told: true } },
}, {
  id: "eu-referendum-2016", beat: "cal-2016-06-24-britain-votes-to-leave-the-eu",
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
}]);

const list = (value) => (Array.isArray(value) ? value : []);
const clean = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const fold = (value) => clean(value).toLowerCase();
const num = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);
const defOf = (id) => VOTES.find((vote) => vote.id === id) || null;
const sideOf = (vote, name) => vote?.sides.find((side) => fold(side.name) === fold(name))?.name || "";
// A country by the name it goes by now, or "" where there is no such country any more.
const countryNow = (world, name) => (clean(name) ? resolveScriptedPolityIdentity(world, clean(name)) : "");
export const homeNow = (world) => countryNow(world, world?.person?.home);

const normalizePush = (vote, raw) => {
  const side = sideOf(vote, raw?.side), size = fold(raw?.size), points = num(raw?.points);
  if (!side || !(size === "wins" || Object.hasOwn(VOTE_SIZES, size)) || points === null) return null;
  return { date: isGameDate(raw.date) ? raw.date : "", side, size, points, what: clean(raw.what), ...(clean(raw.as, 80) ? { as: clean(raw.as, 80) } : {}), ...(clean(raw.in, 60) && num(raw.local) !== null ? { in: clean(raw.in, 60), local: num(raw.local) } : {}), ...(raw.secret === true ? { secret: true } : {}), ...(raw.chat === true ? { chat: true } : {}) };
};
export const normalizeVotes = (raw) => list(raw).map((entry) => {
  const vote = defOf(entry?.id);
  if (!vote) return null;
  const side = sideOf(vote, entry.result?.side);
  return {
    id: vote.id, pushes: list(entry.pushes).map((push) => normalizePush(vote, push)).filter(Boolean).slice(-PUSHES_MOST),
    ...(side && isGameDate(entry.result.date) ? { result: { date: entry.result.date, side, shares: Object.fromEntries(vote.sides.map(({ name }) => [name, num(entry.result.shares?.[name]) ?? 0])) } } : {}),
  };
}).filter(Boolean);

// The votes this game has, by their days: those its scenario's calendar holds (`beats`: its scripted events), and any already
// begun. Each as its calendar tells it, with what is saved of it and its country by its name now ("" where that is gone).
export const votesOf = (world, beats = []) => {
  const kept = normalizeVotes(world?.votes);
  const ids = new Set(list(beats).map((beat) => clean(beat?.id, 200)));
  return VOTES.filter((vote) => ids.has(vote.beat) || kept.some((one) => one.id === vote.id))
    .map((vote) => ({ ...vote, pushes: [], ...kept.find((one) => one.id === vote.id), country: countryNow(world, vote.country) }));
};
// Those still to come after `date`. (One whose day had passed before the game had votes went as it really did.)
export const openVotes = (world, { date = "", beats = [] } = {}) => votesOf(world, beats).filter((vote) => vote.country && !vote.result && isGameDate(date) && compareGameDates(vote.date, date) > 0);
// Whether a vote is his to follow: in the country he lives in, or one he has had a hand in.
const his = (home, vote) => (Boolean(home) && vote.country === home) || vote.pushes.length > 0;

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
  if (said && now.some((side) => side.name !== said && side.share >= saidShare)) {
    const rest = now.reduce((sum, side) => sum + (side.name === said ? 0 : side.share), 0) || 1;
    return now.map((side) => ({ name: side.name, share: side.name === said ? 51 : (49 * side.share) / rest }));
  }
  const all = now.reduce((sum, side) => sum + side.share, 0) || 1;
  return now.map((side) => ({ ...side, share: (100 * side.share) / all }));
};
const shown = (share) => (Math.round(share * 10) / 10).toFixed(1);
export const sharesText = (vote, world) => (vote.result ? vote.sides.map(({ name }) => ({ name, share: vote.result.shares[name] })) : sharesOf(vote, world)).map((side) => `${side.name} ${shown(side.share)}`).join(", ");
// Whoever is ahead; level to the last decimal, the way it really went.
const aheadOf = (vote, shares) => [...shares].sort((a, b) => b.share - a.share || (a.name === vote.real ? -1 : b.name === vote.real ? 1 : 0))[0].name;

// How far what he does carries: half where nobody knows him, double where everybody does. By his Public profile, or by the
// fame of the identity he does it as.
export const reachOf = (world, as = "") => {
  const identity = clean(as) ? list(world?.character?.identities).find((one) => fold(one?.name) === fold(as)) : null;
  const known = Math.max(0, Math.min(100, Number(identity ? identity.fame : personStatValue(world, "Public profile")) || 0));
  return 0.5 + (known / 100) * 1.5;
};

// What a change to his votes was, for the list of recent changes (recordChanges.js).
export const votesMoved = (before, after) => normalizeVotes(after).flatMap((vote) => {
  const was = normalizeVotes(before).find((one) => one.id === vote.id)?.pushes.length || 0;
  return vote.pushes.slice(was).map((push) => `${defOf(vote.id).name}: ${push.side} +${push.points}${push.what ? ` (${push.what})` : ""}`);
});

const saved = (world, vote) => ({ ...world, votes: [...normalizeVotes(world?.votes).filter((one) => one.id !== vote.id), { id: vote.id, pushes: vote.pushes.slice(-PUSHES_MOST), ...(vote.result ? { result: vote.result } : {}) }] });

// --- What he did for a side ------------------------------------------------------------------------------------------------
const pointsOf = (world, row) => Math.round((VOTE_SIZES[row.size] ?? 0) * reachOf(world, row.as) * 100) / 100;
// A skip's pushes weighed by how known he was as it began, once, for its result to be told and saved by the same numbers.
export const weighed = (world, pushes) => list(pushes).map((row) => ({ ...row, points: row.size === "wins" ? 0 : pointsOf(world, row) }));
// One done in one place alone (`in: Yorkshire`): it counts for the whole country what it would have, and all of it from there, by how
// many of the votes are cast there; what more a place cannot hold comes from everywhere. {} for a vote nobody counts by place.
const LOCAL_MOST = 15;
const placedIn = (vote, row, points) => {
  const from = defOf(vote.id).country, id = clean(row.in) ? placeNamed(row.in, from)?.id : "", name = id ? id.split("|")[1] : "", part = name ? castIn(from, vote.id, name) : 0;
  return part ? { in: name, local: Math.round(Math.min(LOCAL_MOST, points / part) * 100) / 100 } : {};
};
// The vote a line names. Unnamed, it is the one there is, where there is one.
const voteNamed = (votes, name) => votes.find((vote) => fold(vote.name) === fold(name)) || (votes.length === 1 && !clean(name) ? votes[0] : null);
// A push counted for one of `open`, the votes still to come. { world, note } or { world, problem }. `mayWin`: from his Action,
// which may say that a side wins.
export const withPush = (world, row, { date = "", open = [], mayWin = false } = {}) => {
  const vote = voteNamed(open, row.vote);
  if (!vote) return { world, problem: `No vote called "${clean(row.vote) || "?"}" is still to come, so nothing moved.` };
  const side = sideOf(vote, row.side);
  if (!side) return { world, problem: `${vote.name} has no side called "${clean(row.side) || "?"}", so nothing moved.` };
  const wins = row.size === "wins" && mayWin;
  if (!wins && !Object.hasOwn(VOTE_SIZES, row.size ?? "")) return { world, problem: `How much that counted for ${side} (${vote.name}) couldn't be read, so nothing moved.` };
  const points = wins ? 0 : num(row.points) ?? pointsOf(world, row);
  const push = normalizePush(vote, { date, side, size: row.size, what: row.what, as: row.as, secret: row.secret, chat: row.chat, points, ...(wins ? {} : placedIn(vote, row, points)) });
  // The same thing told twice is one.
  if (push.what && vote.pushes.some((one) => one.date === push.date && one.side === push.side && fold(one.what) === fold(push.what))) return { world };
  return { world: saved(world, { ...vote, pushes: [...vote.pushes, push] }), note: wins ? `${vote.name}: ${side} is to win` : `${vote.name}: ${side} +${push.points} (${push.size}${push.what ? `, ${push.what}` : ""})` };
};

// (A law's line is hisOffice.js's.)
const isMine = (line) => isPowerLine(line) && readPowerLine(line).kind !== "law";
// The chief Advisor's reply: its [PUSH] and [COUNTRY] lines counted and taken out. One that counts for nothing says so in the
// reply. { world, changed, notes, reply, stats: [a country's pushes, for the caller to count] }.
export const fileVoteReply = (world, reply, { date = "", beats = [] } = {}) => {
  const text = String(reply ?? "");
  const lines = text.split("\n");
  if (!lines.some(isMine)) return { world, changed: false, notes: [], reply: text, stats: [] };
  const kept = [], notes = [], missed = [], stats = [];
  const home = homeNow(world), law = lines.some((line) => isPowerLine(line) && readPowerLine(line).kind === "law");
  let next = world;
  for (const line of lines) {
    if (!isMine(line)) { kept.push(line); continue; }
    const row = readPowerLine(line);
    const done = row.kind === "push" ? withPush(next, { ...row, chat: true }, { date, open: openVotes(next, { date, beats }) })
      : statPushOf(row, { date, home, chat: true, law, places: [...new Set(votesOf(next, beats).map((vote) => vote.country).filter(Boolean))] });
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
export const splitVoteLines = (world, lines, { events = [], orders = [], from = "", beats = [] } = {}) => {
  const dates = new Map(list(events).flatMap((event) => list(event?.impacts?.actionIds).map((id) => [clean(id, 80), clean(event.date, 12)])));
  const ordered = new Set(list(orders).map((id) => clean(id, 80)));
  const open = openVotes(world, { date: from, beats }), home = homeNow(world);
  const pushes = [], stats = [], rest = [], refused = [];
  for (const line of list(lines).map(String)) {
    const row = readPowerLine(line);
    if (!row || row.kind === "law") { rest.push(line); continue; }
    const done = Boolean(row.action) && ordered.has(row.action) && dates.has(row.action);
    const date = done ? dates.get(row.action) : isGameDate(row.on) ? row.on : "";
    if (row.kind === "push") {
      const why = done ? withPush(world, row, { date, open, mayWin: true }).problem : "It names no Action of his that was carried out.";
      if (why) refused.push({ line, why, his: done }); else pushes.push({ ...row, date, vote: voteNamed(open, row.vote).name });
      continue;
    }
    // (The news a skip tells of is his home's: the one country it was told the numbers of.)
    const { push, problem } = statPushOf(row, { date, home, places: home ? [home] : [], his: done });
    if (push) stats.push({ ...push, line, ...(done ? { his: true } : {}) }); else refused.push({ line, why: problem, his: done });
  }
  const news = withNewsCapped(stats);
  for (const { line } of news.dropped) refused.push({ line, why: "Two larger ones moved the same number.", his: false });
  return { pushes, stats: news.stats.map(({ line: _line, ...push }) => push), rest, refused };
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
export const voteThatStops = (world, { from = "", to = "", beats = [] } = {}) => {
  const home = homeNow(world);
  return openVotes(world, { date: from, beats }).find((vote) => his(home, vote) && (!to || compareGameDates(vote.date, to) <= 0)) || null;
};
// How many days a skip of `days` runs, where `vote` is the next to stop for: to its day, where it would reach it. The time panel
// shows where each length lands by this.
export const daysBefore = (vote, { from = "", days = 0 } = {}) => (vote && days > 0 && compareGameDates(vote.date, jumpTargetDate(from, days)) <= 0 ? diffGameDays(from, vote.date) : days);
// The same for a skip about to run: { vote, days }, `vote` the one it ends on, or null.
export const daysToVote = (world, { from = "", days = 0, beats = [] } = {}) => {
  const vote = days > 0 ? voteThatStops(world, { from, to: jumpTargetDate(from, days), beats }) : null;
  return { vote, days: daysBefore(vote, { from, days }) };
};

// The results a run of the loop came to before the story was asked for, which the story is told as facts: [{ id, side, shares }].
export const votesTold = (world, before) => {
  const had = new Set(normalizeVotes(before?.votes).filter((vote) => vote.result).map((vote) => vote.id));
  return normalizeVotes(world?.votes).filter((vote) => vote.result && !had.has(vote.id)).map((vote) => ({ id: vote.id, side: vote.result.side, shares: vote.result.shares }));
};
// A loop's start (countryDays.js): the numbers of the countries that vote, begun from their records.
export const votesBegun = (state, { from, beats }) => {
  const world = [...new Set(votesOf(state.world, beats).map((vote) => vote.country).filter(Boolean))].reduce((next, country) => withSumsBegun(next, country, from), state.world);
  return world === state.world ? state : { ...state, world };
};
// One day of it: who a vote before it put in an office, what was done for a side that day, then every vote whose day it is.
export const votesDay = (state, { date, from, beats, fired, given }) => {
  const arriving = withVoteOffices(state.world, fired, date);
  // (Most days have none of it.)
  if (!given.pushes.length && !VOTES.some((vote) => vote.date === date)) return arriving === state.world ? state : { ...state, world: arriving };
  let world = arriving;
  const notes = [...state.notes], events = [...state.events], settled = [...state.settled];
  const open = () => openVotes(world, { date: from, beats }).filter((vote) => compareGameDates(vote.date, date) >= 0);
  for (const row of given.pushes) {
    const done = withPush(world, row, { date, open: open(), mayWin: true });
    world = done.world;
    if (done.note || done.problem) notes.push(done.note || done.problem);
  }
  for (const vote of open().filter((one) => one.date === date)) {
    const told = given.settled.find((one) => one?.id === vote.id && sideOf(vote, one.side)) || given.told.find((one) => one?.id === vote.id && sideOf(vote, one.side) && !given.named.some((row) => fold(row.vote) === fold(vote.name)));
    const shares = sharesOf(vote, world);
    const result = told ? { date, side: sideOf(vote, told.side), shares: told.shares }
      : { date, side: aheadOf(vote, shares), shares: Object.fromEntries(shares.map((one) => [one.name, Math.round(one.share * 10) / 10])) };
    const done = { ...vote, result };
    world = saved(world, done);
    for (const move of list(vote.moves?.[result.side])) world = withSumsAt(world, vote.country, date, [{ ...move, date }]);
    settled.push(done);
    events.push(resultEvent(done, world));
    notes.push(`${vote.name} settled: ${sharesText(done, world)}`);
  }
  return { world, notes, events, settled };
};
// What a result means, in a sentence. (Who stays on is said only of the one in office: he may have put himself there.)
const thenText = (vote, world) => {
  const { then, stays } = vote.told[vote.result.side];
  return stays && samePerson(leaderOf(world, vote.country).name, stays) ? `${then}, and ${stays} stays Prime Minister` : then;
};
// The result in the game's own words, dated to the day. The numbers only: what he did for a side is never made public here.
const resultEvent = (vote, world) => {
  const { side, shares } = vote.result, told = vote.told[side];
  const others = vote.sides.filter(({ name }) => name !== side).map(({ name }) => `${shown(shares[name])}% for ${name}`).join(" and ");
  return {
    date: vote.date, title: told.title, description: `${side} has won ${vote.held}, with ${shown(shares[side])}% to ${others}. ${thenText(vote, world)}.`,
    importance: "major", kind: "world", tags: [], playerRelated: false, knownBy: [], life: "country", concerns: [vote.country], impacts: {}, vote: vote.id,
  };
};

// The scenario's own events as its votes left them: one that belongs to the other way is out, and so is one the result's own
// event tells already, and one that belongs to the way it went is told with the real numbers. Those of a vote still to come are
// left for its day; those of a vote in a country that is no more are out.
export const beatsAfterVotes = (beats, world) => {
  const votes = votesOf(world, beats).filter((vote) => vote.result || !vote.country);
  return list(beats).flatMap((beat) => {
    const vote = votes.find((one) => Object.hasOwn(one.beats, clean(beat?.id, 200)));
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
// Who a vote's own events put in an office on `date` (`fired`: the game's record of its scenario's events). Only from the one
// who held it: anyone he has seen into it since stays there.
const arrives = (id, beat, fired, date) => Boolean(beat.office) && fired?.[id]?.outcome === "fired" && fired[id].date === date;
export const withVoteOffices = (world, fired, date) => {
  if (!VOTES.some((vote) => Object.entries(vote.beats).some(([id, beat]) => arrives(id, beat, fired, date)))) return world;
  let next = world;
  for (const vote of votesOf(world).filter((one) => one.result && one.country)) for (const [id, beat] of Object.entries(vote.beats)) {
    if (!arrives(id, beat, fired, date) || beat.side !== vote.result.side) continue;
    const { office, from, to, title } = beat.office;
    const held = getPoliticalProfile(next, vote.country)?.government?.[office];
    if (fold(held?.name ?? held) !== fold(from)) continue;
    const leader = { name: to, title };
    const copy = { ...next, politicalActors: structuredClone(next.politicalActors) };
    if (applyPoliticalActorOperation(copy, { op: "replace-leader", polityKey: vote.country, argsJson: JSON.stringify({ office, leader }), office, leader }).applied) next = copy;
  }
  return next;
};

// --- What the AI is told ---------------------------------------------------------------------------------------------------
const day = (date) => formatGameDateReadable(date) || date;
// When it is held, as anyone would know on `from`, or by `to` in a period that ends then.
const whenText = (vote, from, to = from) => (!vote.announced || compareGameDates(vote.announced, from) <= 0 ? day(vote.date)
  : compareGameDates(vote.announced, to) <= 0 ? `called on ${day(vote.announced)} for ${day(vote.date)}` : "promised, no date yet");
const pushText = (push) => `${push.side}, ${push.size}: ${push.what || "no word of what"}${push.secret ? " (nobody knows it was him)" : push.as ? ` (as ${push.as})` : ""}`;
// The results a skip and the Advisor still need: one that went another way than it really did, for good; one of his a while;
// and any that falls inside the period being told, which the game's own event tells.
const resultsTold = (votes, world, date, home) => votes.filter((vote) => vote.result && (vote.result.side !== vote.real || compareGameDates(vote.result.date, date) > 0
  || (his(home, vote) && (diffGameDays(vote.result.date, date) ?? 0) <= RESULT_TOLD_DAYS)))
  .map((vote) => `Settled on ${day(vote.result.date)}, ${vote.name}: ${sharesText(vote, world)}. ${thenText(vote, world)}.${vote.result.side !== vote.real ? " What followed the other way in real life does not happen." : ""}${compareGameDates(vote.result.date, date) > 0 ? " The game writes this event: write none for it." : ""}`);
const sidesText = (open) => (open.length > 1 ? "<its name>" : open[0].sides.map(({ name }) => name).join(" or "));

// i18n-ignore: model instructions, for a skip. `orders`: whether he has Actions in it.
export const skipVotesBlock = (world, { from = "", to = "", beats = [], orders = true } = {}) => {
  const votes = votesOf(world, beats), home = homeNow(world);
  const open = openVotes(world, { date: from, beats }).filter((vote) => his(home, vote));
  const lines = resultsTold(votes, world, from, home);
  for (const vote of open) {
    const last = isGameDate(to) && compareGameDates(vote.date, to) <= 0;
    lines.push(`${vote.name}, ${whenText(vote, from, to)}: ${sharesText(vote, world)}.${last ? " It ends that day, polls open: tell the run-up, never who won." : ""}`);
  }
  if (orders && open.length) lines.push(`An Action of his that moved a side: characterUpdates line push | ${open.length > 1 ? "vote: <its name> | " : ""}side: ${sidesText(open)} | size: small, medium, large or huge (wins, if the Action says so) | what: … | action: <id>, and in: <region> if it was done in one alone`);
  return lines.length ? ["[Votes]", ...lines].join("\n") : "";
};
// i18n-ignore: model instructions, for the chief Advisor.
export const advisorVotesBlock = (world, { date = "", beats = [] } = {}) => {
  const votes = votesOf(world, beats), home = homeNow(world);
  const open = openVotes(world, { date, beats }).filter((vote) => his(home, vote));
  const lines = resultsTold(votes, world, date, home);
  for (const vote of open) {
    const moved = vote.pushes.slice(-3).map(pushText).join("; "), when = whenText(vote, date);
    lines.push(`${vote.name}, ${when}${when === day(vote.date) ? `, ${diffGameDays(date, vote.date)} days off` : ""}: ${sharesText(vote, world)}.${moved ? ` He moved it: ${moved}.` : ""}`);
  }
  if (open.length) {
    lines.push(`When he does something for a side in this chat: [PUSH] vote: ${open.length > 1 ? "<its name>" : open[0].name} | side: ${sidesText(open)} | size: small, medium, large or huge | what: <a few words> | secret: yes or no, yes where nobody knows it was him | in: <region>, only if it was done in one alone. Never for what he queues as an Action. The game does the sum, and time stops on the day.`);
  }
  return lines.length ? ["[Votes]", ...lines].join("\n") : "";
};

// --- What he sees ----------------------------------------------------------------------------------------------------------
// The votes the time panel shows him: those still to come that are his to follow, the next first, then any settled in the last
// month.
// [{ id, name, country, date, days, called, sides: [{ name, share }], moved: [{ side, points, what, secret }], won, numbers }].
export const voteCards = (world, { date = "", beats = [] } = {}) => {
  if (!isGameDate(date)) return [];
  const home = homeNow(world);
  return votesOf(world, beats)
    .filter((vote) => vote.country && his(home, vote) && (vote.result ? (diffGameDays(vote.result.date, date) ?? 0) <= RESULT_SHOWN_DAYS : compareGameDates(vote.date, date) > 0))
    .sort((a, b) => Boolean(a.result) - Boolean(b.result))
    .map((vote) => ({
      id: vote.id, name: vote.name, country: vote.country, date: vote.date, days: diffGameDays(date, vote.date), won: vote.result?.side || "",
      called: !vote.announced || compareGameDates(vote.announced, date) <= 0,
      sides: vote.result ? vote.sides.map(({ name }) => ({ name, share: shown(vote.result.shares[name]) })) : sharesOf(vote, world).map(({ name, share }) => ({ name, share: shown(share) })),
      moved: vote.pushes.map(({ side, size, points, what, secret }) => ({ side, points, what, secret: secret === true, wins: size === "wins" })).reverse(),
      numbers: feelingOf(world, vote.country),
    }));
};
