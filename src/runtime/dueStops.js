/*! Open Historia — the days on which something he has to answer for falls due © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Time stops by itself on them, a skip (votes.js dayThatStops) as much as time that runs (live/liveDays.js), so that he can still do what it asks. One rule, "n-due", turns it off for both:
// it stands on the Rules & AI page, and as a switch among the skips (GameUI/time.jsx DueSwitch). Read off the records as they are, by their own dates, and nothing is written. Pure.
import { addGameDays, isGameDate } from "./gameDates.js";
import { normalizeDeals } from "./deals.js";
import { ruleHolds } from "./rules/numbers.js";
import { nextMeeting } from "./schedule.js";
import { himOn } from "./space/age/him.js";
import { lifeStop } from "./heirs/end.js";
import { heIsOn } from "./space/age/whereHe.js";
import { lastDays } from "./space/owners/coming.js";
import { jobGoal, jobSaid, jobsTaken } from "./space/age/jobs.js";

export const DUE = "n-due";

// The last day of a job he took in space: a day later it is lost.
const jobs = (world, from) => jobsTaken(world).filter((one) => one.by === "you" && isGameDate(one.until)).map((one) => ({ id: `due:job:${one.id}`, date: addGameDays(one.until, -1), name: `Last day for your job: ${jobSaid(world, one, from).title}`, go: { space: { place: jobGoal(world, one, from).world } } }));
// What is due from him in a deal: its next date, while it is his turn or it is signed.
const deals = (world) => (world?.deals ? normalizeDeals(world.deals).deals : []).filter((one) => isGameDate(one.next?.date) && (one.status === "accepted" || (one.status === "talking" && one.turn === "him"))).map((one) => ({ id: `due:deal:${one.id}`, date: one.next.date, name: `Due today with ${one.with}${one.next.what ? `: ${one.next.what}` : ""}`, go: { tab: "deals" } }));
// The day he is where he was going himself, or home again.
const arrival = (world, from) => { const now = world?.hisSpace?.age ? himOn(world, from) : null; return !now ? [] : now.state === "going" || now.state === "waiting" ? [{ id: "due:there", date: now.due, name: `You are there: ${now.to}`, go: { space: { place: heIsOn(world, now.due) } } }] : now.back?.due ? [{ id: "due:home", date: now.back.due, name: "You are home", go: { tab: "schedule" } }] : []; };
// (Whoever he is to meet: a skip asks him about that day itself before it goes past it, so this is for time that runs.)
const meeting = (world, from) => { const next = world?.schedule ? nextMeeting(world.schedule, from) : null; return next ? [{ id: `due:meet:${next.id}`, date: next.date, name: `Today you meet ${next.with}: ${next.what}`, go: { tab: "schedule" } }] : []; };
// (Whoever comes for something of his, and what he owes among the stars: the day before, while he can still pay, bluff or send ships.)
const falling = (world, from, runs) => [...lastDays(world, from), ...(world.hisSpace?.age ? jobs(world, from) : []), ...deals(world), ...arrival(world, from), ...(runs ? meeting(world, from) : [])];

/** The first of them after `from`, up to `to` where there is one: { id, name, date, sides, pushes } (as votes.js has what stops a skip), or null. `runs`: for time that runs by itself. */
export const dueStop = (world, { from = "", to = "", runs = false, player = "", start = "" } = {}) => {
  if (!world || !isGameDate(from)) return null;
  // (The day he dies of old age has a rule of its own, and isn't said before it comes: only a stretch that reaches it ends on it.)
  const due = nextDue(world, { from, to, runs }), life = lifeStop(world, { from, to, player, start });
  return life && (!due || life.date <= due.date) ? life : due;
};
const nextDue = (world, { from, to, runs }) => {
  if (!ruleHolds(world, DUE)) return null;
  const all = falling(world, from, runs).filter((one) => isGameDate(one.date) && one.date > from && (!to || one.date <= to));
  const first = all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))[0];
  return first ? { ...first, due: true, sides: [], pushes: [] } : null;
};
/** All that falls due on a day itself, for Today on the main screen: [{ id, name, go }], `go` where it is answered. */
export const dueToday = (world, date) => (world && isGameDate(date) ? falling(world, addGameDays(date, -1), true).filter((one) => one.date === date) : []);
