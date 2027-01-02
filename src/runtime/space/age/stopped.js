/*! Open Historia — the Earth stopped, while he works in space for as long as he likes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He is up there himself and stops the Earth. From then on only space moves: a skip there is `settleSpaceOnly`, no request to the AI and nothing of the
// Earth's, except that a child of somebody who is with him is born on its day (those on the Earth he hears of when he is back). When he starts it again the Earth is caught up in one skip, from the day he
// stopped it to the day it is by then (awayYears.js, awayTold.js; Game/AI/spaceSkip.js writes them all).
//
//   age.stopped   { since: the day he stopped it, round, with: who was up there with him, had: what he held that day }, and nothing else is kept
//
// While it stands, program.js never settles a day of space twice. Pure.
import { fortuneOf } from "../purse.js";
import { isGameDate } from "../../gameDates.js";
import { settleExpecting } from "../../expecting.js";
import { settleFamily } from "../../family/livingOn.js";
import { withSameMap } from "../../polityIdentity.js";
import { hasSpace } from "../atWork.js";
import { spaceDays } from "../program.js";
import { AWAY } from "./dials.js";
import { himOn, withHimHome } from "./him.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { runsShort } from "./runsShort.js";
import { choicesOf } from "./waits.js";
import { rivalsWaiting } from "../owners/waits.js";

const list = (value) => (Array.isArray(value) ? value : []);

// { since, round }, or null while the Earth goes round as ever.
export const stoppedOf = (world) => (world?.hisSpace?.age?.stopped ? ageOf(world).stopped : null);
// Why he can't stop it now, or "".
export const cantStop = (world, date) => {
  if (!hasSpace(world)) return "You have nothing in space yet.";
  if (stoppedOf(world)) return "The Earth is stopped already.";
  const now = himOn(world, date);
  return !now || now.state === "waiting" ? "Go up there yourself first." : now.state !== "there" ? "Wait until you are there." : "";
};
export const withEarthStopped = (world, { date, round = 1, player = "" }) => {
  const problem = cantStop(world, date), had = player ? fortuneOf(world, player) : null;
  return problem ? { world, problem } : { world: withAgeOn(world, date, () => ({ stopped: { since: date, round, with: (himOn(world, date)?.with || []).map((one) => one.name), ...(Number.isFinite(had) ? { had } : {}) } })) };
};
// Whether somebody, by name, was up there with him as he stopped it, and so lives on with him; null while it goes round.
const nearHim = (world) => { const near = stoppedOf(world)?.with.map((name) => name.trim().toLowerCase()); return near ? (name) => near.includes(String(name ?? "").trim().toLowerCase()) : null; };
// The days of whoever stayed on the Earth, from the one he stopped it on: their children are born, and grow, and live on (family/livingOn.js). Once, as he starts it again.
export const withThoseLeft = (world, to, player = "") => { const near = nearHim(world); const those = { player, of: (name) => !near(name) }, since = near && stoppedOf(world).since; return near ? settleFamily(settleExpecting(world, since, to, those).world, since, to, those) : world; };
export const withEarthGoing = (world) => (stoppedOf(world) ? withAge(world, () => ({ stopped: null })) : world);

// How far one press may go: [{ years, months, to }], each ending on the day he is home, where he has set one.
export const monthsOn = (date, months) => { const [year, month, day] = date.split("-").map(Number), at = year * 12 + month - 1 + months, last = new Date(Date.UTC(2000 + (Math.floor(at / 12) % 400), (at % 12) + 1, 0)).getUTCDate(); return `${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}-${String(Math.min(day, last)).padStart(2, "0")}`; };
const homeOn = (world, to) => { const due = ageOf(world).him?.back?.due; return due && due < to ? due : to; };
export const stepsAhead = (world, date) => AWAY.steps.map((step) => ({ ...step, to: monthsOn(date, step.years * 12 + step.months) })).filter(({ to }) => isGameDate(to)).map((step) => ({ ...step, to: homeOn(world, step.to) })).filter(({ to }, at, all) => to > date && (at === 0 || all[at - 1].to !== to));

// What ends a skip of space on a day: a choice with `stops` that comes that day, somebody who sets out for something of his (owners/waits.js), or something a colony of his begins to run short of (runsShort.js). What was short
// when he pressed ends nothing: he has seen it. (What is in store changes on the first of a month and no other day.)
const needsHim = (start, from) => {
  const asked = new Set(rivalsWaiting(start).map(({ id }) => id)), known = new Set(runsShort(start, from).map(({ key }) => key));
  return (day, world) => choicesOf(world).open.some((one) => one.stops === true && one.on === day) || rivalsWaiting(world).some(({ id, stops }) => stops && !asked.has(id)) || (day.endsWith("-01") && runsShort(world, day).some(({ key }) => !known.has(key)));
};

// --- The days of space only ---------------------------------------------------------------------------------------------------------------------------
// A generator, so that whoever runs it can let the page breathe: it gives each day it has come to, and at last { world, to, happened, ofAge, births }.
//   to      the day it ended: the one asked for, or sooner where something needs him, or he is home
export const spaceOnlyDays = function* (world, player, from, until, { round = 0, seen = null } = {}) {
  let to = homeOn(world, until), done = null; const ends = needsHim(world, from);
  while (!done?.world) { if (done?.stopsOn) to = done.stopsOn; done = yield* spaceDays(world, player, from, to, { round, until: (day, now) => { seen?.(now); return ends(day, now); } }); }
  to = done.to;
  // (Children come when they come. What was born is on the record by its day, so it is counted here and never again.)
  const near = nearHim(world), those = near ? { of: near } : {}, lived = settleExpecting(done.world, from, to, those);
  return { world: withAgeOn(settleFamily(lived.world, from, to, { ...those, player }), to, () => ({})), to, happened: done.happened, ofAge: done.ofAge, births: lived.births };
};
const through = (days) => { let at = days.next(); while (!at.done) at = days.next(); return at.value; };
export const settleSpaceOnly = (world, player, from, to, options) => withSameMap(() => through(spaceOnlyDays(world, player, from, to, options)));
// The same with the page left free every so often: `rest(day, world)` is waited for, with his space as it stands by that day.
export const settleSpaceSlowly = async (world, player, from, to, options, { rest = async () => {}, most = 40 } = {}) => {
  let now = world;
  const days = spaceOnlyDays(world, player, from, to, { ...options, seen: (next) => { now = next; } });
  for (;;) {
    const at = withSameMap(() => { const end = Date.now() + most; let one = days.next(); while (!one.done && Date.now() < end) one = days.next(); return one; });
    if (at.done) return at.value;
    await rest(at.value, now);
  }
};

// The way home, to start the Earth from: { world, due } on whichever day he is there (today, where nothing has to fly).
export const goingHome = (world, date) => {
  const now = himOn(world, date);
  if (!now) return { world, due: date };
  if (now.state === "coming") return { world, due: now.back.due };
  const { world: next, back, problem } = withHimHome(world, { date });
  return problem ? { world, problem } : { world: next, due: back.due > date ? back.due : date };
};
