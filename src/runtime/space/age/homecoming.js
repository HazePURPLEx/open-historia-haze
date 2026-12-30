/*! Open Historia — coming home from space to one catch-up © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He starts the Earth again (stopped.js). It is caught up in one skip, from the day he stopped it to today, and by the code there is: `readyForHome` works
// the years out (awayYears.js) and gives the bundle that the ordinary skip goes on from (Game/AI/gameplay.js simulateTimelineJump `home`), whose last
// year the story is asked for, once. Before that year the votes, the leaders and the numbers are told by the game alone, on the page "While you were away".
//
//   away  { since, to, from, game, world, actions, events, passed, held, old, waits }
//     since, to       the days he was away for; `from`: where the story's own part of them begins
//     game, world, actions   as he left them and as they are stored: what Undo goes back to
//     events          what the game told of the years: its votes, and who came of them
//     passed          the calendar's own events of the years before `from`, each as it came out
//     spent, due      only with TOLD.offices: how many of `old` are out for their terms, and the votes abroad nobody has told of (awayYears.js votesDue)
//     held            { led, wars, votes }: what of his stayed as he left it. old: the offices that need somebody new. waits: his Actions still queued
//
// Pure, but for the time it takes.
import { coined } from "../coins.js";
import { addGameDays, diffGameDays, isGameDate } from "../../gameDates.js";
import { ageOn } from "../../ages.js";
import { fortuneOf } from "../purse.js";
import { isLive } from "../../commitments.js";
import { leaderOf, samePerson } from "../../leadersChanged.js";
import { getPoliticalProfile } from "../../politicalActors.js";
import { hisSeats } from "../../races.js";
import { beatsAfterVotes } from "../../votes.js";
import { laterBy, withOfficesPassed, yearsOnEarth } from "./awayYears.js";
import { AWAY, TOLD } from "./dials.js";
import { himOn } from "./him.js";
import { monthsOn, stoppedOf, withEarthGoing, withThoseLeft } from "./stopped.js";

const list = (value) => (Array.isArray(value) ? value : []);
const pounds = coined((value) => { const n = Math.abs(value), at = [[1e12, "tn"], [1e9, "bn"], [1e6, "m"]].find(([size]) => n >= size); return `${value < 0 ? "-" : ""}${at ? `${Number((n / at[0]).toPrecision(3)).toLocaleString("en-GB")}${at[1]}` : Math.round(n).toLocaleString("en-GB")}`; });
const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const daySaid = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const many = (count, one, more) => `${count.toLocaleString("en-GB")} ${count === 1 ? one : more}`;
// "3 years and 2 months", "11 days".
export const goneSaid = (since, to) => {
  let months = 0;
  while (monthsOn(since, months + 12) <= to) months += 12;
  while (monthsOn(since, months + 1) <= to) months += 1;
  const years = Math.floor(months / 12), rest = months % 12;
  return months ? [years ? many(years, "year", "years") : "", rest ? many(rest, "month", "months") : ""].filter(Boolean).join(" and ") : many(Math.max(0, diffGameDays(since, to) || 0), "day", "days");
};

// --- Ready to come home ------------------------------------------------------------------------------------------------------------------------------------
// What he has planned on Earth, and what his Advisor holds for him, waits as long as he was gone.
const waited = (world, since, days) => {
  let next = world;
  if (list(world.schedule?.plans).some((plan) => plan?.status === "planned" && plan.date >= since)) next = { ...next, schedule: { ...next.schedule, plans: next.schedule.plans.map((plan) => (plan?.status === "planned" && plan.date >= since ? { ...plan, date: addGameDays(plan.date, days) } : plan)) } };
  if (list(world.advisorOrders?.commitments).some(isLive)) next = { ...next, advisorOrders: { ...next.advisorOrders, commitments: next.advisorOrders.commitments.map((item) => (isLive(item) ? laterBy(item, days) : item)) } };
  return next;
};
// (The turns of space only are no part of the story so far: it goes on from the last on Earth.)
export const withoutSpaceTurns = (world) => (list(world.simulationHistory).some((turn) => turn?.mode === "space") ? { ...world, simulationHistory: world.simulationHistory.filter((turn) => turn?.mode !== "space") } : world);
// The calendar's own that only tells: nothing on the map or in the record hangs on it. Anything else is the story's to tell, on the first day it has.
const onlyTells = (beat) => !list(beat.impacts).length && !list(beat.outcomes).length && !list(beat.trigger?.conditions).length && !(Number(beat.trigger?.percent) < 100);

// (One list of the offices that need somebody new, whether for their age or for their terms.)
const bothOf = (old, spent) => [...spent.map((one) => { const other = old.find((each) => each.country === one.country); return other ? { ...one, offices: [...new Set([...one.offices, ...other.offices])], was: { ...one.was, ...other.was } } : one; }), ...old.filter((one) => !spent.some((other) => other.country === one.country))];
// { bundle, away }: the bundle the skip goes on from, dated `away.from`. `rest(day)` is waited for every so often.
export const readyForHome = async (bundle, { beats = [], land = null, offices = TOLD.offices } = {}, { rest } = {}) => {
  const { game, world } = bundle, to = game.gameDate, { since } = stoppedOf(world), player = clean(game.country), days = diffGameDays(since, to);
  const told = monthsOn(to, -AWAY.told), from = told > since ? told : since, fired = game.scriptedEventState || {};
  // (What the calendar only tells came as it does, on its day: who it puts in an office, and how a country takes the news of it, is worked out with the rest.)
  const came = (beat, outcome) => [beat.id, { outcome, mode: "always", date: beat.date, resolvedDate: beat.date }], tells = beats.filter((beat) => isGameDate(beat?.date) && beat.date > since && beat.date <= to && !fired[beat.id] && onlyTells(beat));
  const ran = await yearsOnEarth(world, player, { from: since, to, beats, fired: { ...fired, ...Object.fromEntries(tells.map((beat) => came(beat, "fired"))) }, land }, { rest });
  const past = tells.filter((beat) => beat.date <= from), passed = beatsAfterVotes(past, ran.world), over = Object.fromEntries(past.map((beat) => came(beat, passed.some((one) => one.id === beat.id) ? "fired" : "skipped")));
  const queued = list(bundle.actions).filter((action) => action?.status === "planned");
  return {
    // (His Actions are for the days after he is back: they stay queued just as he wrote them, for his next skip.)
    bundle: { ...bundle, actions: list(bundle.actions).filter((action) => !queued.includes(action)), game: { ...game, gameDate: from, ...(Object.keys(over).length ? { scriptedEventState: { ...fired, ...over } } : {}) }, world: withThoseLeft(withoutSpaceTurns(waited(ran.world, since, days)), to, player) },
    away: { since, to, from, game, world, actions: bundle.actions, events: ran.events, passed: passed.map(({ date, title }) => ({ date, title: clean(title) })), held: ran.held, old: offices ? bothOf(ran.old, ran.spent) : ran.old, ...(offices ? { spent: ran.spent.length, due: ran.due.filter((one) => one.on <= from && !ran.old.some((other) => other.country === one.country)) } : {}), waits: queued.length },
  };
};
// The calendar as the story's part of it has it: what is left of the years before is told on its first day.
export const beatsAtHome = (away, beats) => list(beats).map((beat) => (away && isGameDate(beat?.date) && beat.date > away.since && beat.date <= away.from && !onlyTells(beat) ? { ...beat, date: addGameDays(away.from, 1) } : beat));

// --- What the story is told of it --------------------------------------------------------------------------------------------------------------------------
// ("United States: headOfState and headOfGovernment (was Donald Trump)", for one who has both.)
const officesSaid = ({ country, offices, was }) => `${country}: ${offices.length === 2 && was.headOfState === was.headOfGovernment ? `headOfState and headOfGovernment (was ${was.headOfState})` : offices.map((office) => `${office} (was ${was[office]})`).join(", ")}`;
const cut = (text, most) => (text.length > most ? `${text.slice(0, most - 1).trimEnd()}…` : text);
// i18n-ignore: model instructions.
export const homecomingBlock = (away, { most = AWAY.most, waits = TOLD.waits } = {}) => {
  const { since, to, from, events, passed, held, old, spent = 0, due = null } = away, there = himOn(away.world, to), long = from > since, led = held.led.length ? `, the countries he leads (${held.led.join(", ")})` : "";
  const lines = [
    `[Home After ${goneSaid(since, to)}] He was away in space from ${since} to ${to}, out of everybody's reach${there ? `; he is there still, at ${there.where}, and on ${to} they hear from him again` : `, and is back on ${to}`}. The game has worked those days out: every vote, number and price here stands as it is on ${to}.`,
    `${long ? `Tell only ${from} to ${to}, as the world is by then; earlier days are done, so give no event an earlier date. ` : ""}Nothing went against him while he was away: his companies, his wars${led}, his votes, his people and his good name stand as he left them. No event of these days has him do, say or meet anything before ${to}, or takes anything of his. One event, dated ${addGameDays(to, -1)}, tells that ${there ? "word has come from him up there" : "he is on his way home"}, and how that is met.`,
  ];
  const votes = events.filter((event) => event.date && event.title).slice(-6);
  if (votes.length) lines.push(`Settled already, and told by the game (don't tell them again): ${votes.map((event) => `${cut(clean(event.title), 70)} (${event.date.slice(0, 4)})`).join("; ")}${events.length > votes.length ? `; and ${events.length - votes.length} before them` : ""}.`);
  if (passed.length) lines.push(`${many(passed.length, "real event", "real events")} of the years before happened as in real life.`);
  // (What comes after the offices, so that they leave room for it. `due` is there only with TOLD.offices.)
  const last = [];
  if (due?.length) last.push(`Voted on since, with nobody told who won: ${due.slice(0, AWAY.votes).map((one) => `${one.country} (${one.on.slice(0, 4)}, was ${one.was})`).join(", ")}. Settle each in an event dated ${addGameDays(from, 1)}, whose officeChanges name whoever leads there now: the same one only if they would have won again.`);
  if (long && (due || !old.length)) last.push(`Anybody ${due && (old.length || due.length) ? "else " : ""}in office who would have died or left it by then is followed by somebody new, named in officeChanges.`);
  if (waits && away.waits) last.push(`${away.waits === 1 ? "The Action he has queued is" : `The ${away.waits} Actions he has queued are`} for the skip after this one: ${away.waits === 1 ? "don't tell of it" : "tell of none of them"} here.`);
  if (old.length) {
    const start = `These ${[old.length > spent ? `would be over ${AWAY.oldest} by now` : "", spent ? "have had their two terms" : ""].filter(Boolean).join(" or ")}, so somebody new holds the office. Make up a fitting name for each, in one event dated ${addGameDays(from, 1)} whose officeChanges name them all: `;
    let row = "";
    for (const one of old.slice(0, AWAY.named).map(officesSaid)) {
      const next = row ? `${row}; ${one}` : one;
      if ([...lines, ...last].join("\n").length + start.length + next.length + 2 > most) break;
      row = next;
    }
    if (row) lines.push(`${start}${row}.`);
  }
  return cut([...lines, ...last].join("\n"), most);
};

// --- When the skip is worked out -----------------------------------------------------------------------------------------------------------------------------
// The Earth goes round again, and an office nobody was named for is empty rather than kept by somebody past the age.
export const withHome = (world, away) => withEarthGoing(withOfficesPassed(world, away.old));

const LEADERS = 8, VOTES = 12, CALENDAR = 12, BIRTHS = 6, PLANS = 4, CHILDREN = 8, PAID = 4, SEATS = 3;
const lastOf = (rows, most, more) => (rows.length > most ? [...rows.slice(-most), `${more} ${many(rows.length - most, "more", "more")} before them.`] : rows);
const year = (date) => String(date).slice(0, 4);
const leads = (world, country) => leaderOf(world, country);
// Who leads it now, after whoever did: where that was the head of its government beside a king or a president, whoever heads the government now.
// (A new king is written down as the country's leader, and he took over from the old king, not from the prime minister.)
const nowLeads = (before, after, country) => {
  const { name, office } = leads(before, country), now = leads(after, country).name, holds = (world, key) => { const one = getPoliticalProfile(world, country)?.government?.[key]; return clean(one?.name ?? one); };
  return (office === "headOfGovernment" && !samePerson(name, holds(before, "headOfState")) && samePerson(now, holds(after, "headOfState")) && holds(after, "headOfGovernment")) || now;
};
const scoreOf = (world, country) => Number(world?.powerStatus?.byPolity?.[country]?.score) || 0;
const fold = (value) => clean(value).toLowerCase();
const agedSaid = (years) => (years > 0 ? `${years} now` : "not one yet");
// His children who are about, with how old each is on a day, the eldest first.
const childrenOn = (world, date) => { const died = new Set(list(world.circle?.people).filter((one) => one?.status === "dead").map((one) => fold(one.name))); return list(world.household?.children).filter((child) => isGameDate(child?.born) && child.born <= date && !child.died && !died.has(fold(child.name))).sort((a, b) => (a.born < b.born ? -1 : 1)).map((child) => ({ ...child, years: ageOn(child.born, date) ?? 0 })); };
// What he paid by the month and has paid off, or came to its end: { said }.
const paidOff = (before, after, since, to) => {
  const now = new Map(list(after.character?.possessions).map((one) => [one?.id, one]));
  return [
    ...list(before.character?.possessions).filter((one) => one?.owed > 0 && now.has(one.id) && !(now.get(one.id).owed > 0)).map((one) => `What you owed on ${one.name} is paid off.`),
    ...list(before.character?.regular).filter((one) => one?.kind === "cost" && isGameDate(one.until) && one.until > since && one.until <= to).map((one) => `${one.name}: the last of it was paid on ${daySaid(one.until)}.`),
  ].slice(0, PAID);
};
// The page "While you were away": { since, to, parts: [{ title, lines }] }, kept with the turn's "What changed" (whatChanged.js). His own news first, those
// born at the top of it; then who leads, how they voted, and the rest of the world.
export const awayPage = (away, after) => {
  const { since, to, game, world: before, events, passed, held, waits } = away, home = clean(before.person?.home), has = fortuneOf(after, game.country), parts = [];
  const add = (title, lines) => { if (lines.length) parts.push({ title, lines: lines.map(clean) }); };
  const children = childrenOn(after, to), born = children.filter((child) => child.born > since), older = children.filter((child) => child.born <= since);
  add("Born while you were away", [...born.slice(0, BIRTHS).map((child) => `${child.name || "A child"}, on ${daySaid(child.born)}${child.mother ? `, to ${child.mother}` : ""}: ${agedSaid(child.years)}`), ...(born.length > BIRTHS ? [`And ${born.length - BIRTHS} more. They are all on your People screen.`] : [])]);
  // (What he held the day he stopped the Earth: what space has brought him since is in what he has now.)
  const had = stoppedOf(before)?.had ?? null, seats = hisSeats(before).filter((seat) => hisSeats(after).some((one) => one.id === seat.id)), days = new Map(list(before.schedule?.plans).map((plan) => [plan?.id, plan?.date])), plans = list(after.schedule?.plans).filter((plan) => plan?.status === "planned" && days.has(plan.id) && days.get(plan.id) !== plan.date);
  add("Your own", [
    ...(older.length ? [`Your children: ${older.slice(0, CHILDREN).map((child) => `${child.name || "one with no name yet"} is ${agedSaid(child.years)}`).join(", ")}${older.length > CHILDREN ? `, and ${older.length - CHILDREN} more` : ""}.`] : []),
    ...(has !== null ? [`Your pay came in, and your bills and taxes went out, for all those days at once.${had === null ? "" : ` You had ${pounds(had)} the day you stopped the Earth, and have ${pounds(has)} now${stoppedOf(before) && to > since ? ", with what space brought you at home" : ""}.`}`] : []),
    ...paidOff(before, after, since, to),
    ...seats.slice(0, SEATS).map((seat) => `You are still ${seat.title}.`),
    `Nothing went against you${[held.led.length ? held.led.join(", ") : "", held.wars ? many(held.wars, "war of yours", "wars of yours") : "", held.votes.length ? many(held.votes.length, "vote of yours", "votes of yours") : ""].filter(Boolean).reduce((said, one, at, all) => `${said}${at ? (at === all.length - 1 ? " and " : ", ") : ": "}${one}`, "")}${held.led.length || held.wars || held.votes.length ? " waited for you." : "."}`,
    ...plans.slice(0, PLANS).map((plan) => `${plan.what} waited for you: it is on ${daySaid(plan.date)} now.`),
    ...(plans.length > PLANS ? [`And ${many(plans.length - PLANS, "other plan", "other plans")} of yours waited as well.`] : []),
    ...(waits ? [`${many(waits, "Action of yours is", "Actions of yours are")} still queued, for your next skip.`] : []),
  ]);
  const countries = Object.keys(before.politicalActors?.byPolity || {}).filter((country) => { const then = leads(before, country).name; return then && !samePerson(then, nowLeads(before, after, country)); })
    .sort((a, b) => (b === home) - (a === home) || scoreOf(before, b) - scoreOf(before, a) || (a < b ? -1 : 1));
  add("Who leads now", [...countries.slice(0, LEADERS).map((country) => { const name = nowLeads(before, after, country), then = leads(before, country).name; return name ? `${country}: ${name}, after ${then}` : `${country}: ${then} has left office. Nobody is named yet`; }),
    ...(countries.length > LEADERS ? [`And somebody new leads ${many(countries.length - LEADERS, "other country", "other countries")}.`] : [])]);
  add("Votes and governments", lastOf(events.filter((event) => event.title && isGameDate(event.date)).map((event) => `${year(event.date)}: ${clean(event.title)}`), VOTES, "And"));
  add("What happened, as in real life", lastOf(passed.map((one) => `${year(one.date)}: ${one.title}`), CALENDAR, "And"));
  return { since, to, parts };
};
