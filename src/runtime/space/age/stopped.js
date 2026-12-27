/*! Open Historia — the Earth stopped, while he works in space for as long as he likes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// He is up there himself and stops the Earth. From then on only space moves: a skip there is `settleSpaceOnly`, no request to the AI and nothing of the
// Earth's, except that a child due is born on its day, whoever carries it. When he starts it again the Earth is caught up in one skip, from the day he
// stopped it to the day it is by then (awayYears.js, awayTold.js; Game/AI/spaceSkip.js writes them all).
//
//   age.stopped   { since: the day he stopped it, round }, and nothing else is kept
//
// While it stands, program.js never settles a day of space twice. Pure.
import { isGameDate } from "../../gameDates.js";
import { settleExpecting } from "../../expecting.js";
import { withSameMap } from "../../polityIdentity.js";
import { hasSpace } from "../atWork.js";
import { spaceDays } from "../program.js";
import { AWAY } from "./dials.js";
import { himOn, withHimHome } from "./him.js";
import { ageOf, withAge, withAgeOn } from "./record.js";
import { choicesOf } from "./waits.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").trim().toLowerCase();

// { since, round }, or null while the Earth goes round as ever.
export const stoppedOf = (world) => (world?.hisSpace?.age?.stopped ? ageOf(world).stopped : null);
// Why he can't stop it now, or "".
export const cantStop = (world, date) => {
  if (!hasSpace(world)) return "You have nothing in space yet.";
  if (stoppedOf(world)) return "The Earth is stopped already.";
  const now = himOn(world, date);
  return !now || now.state === "waiting" ? "Go up there yourself first." : now.state !== "there" ? "Wait until you are there." : "";
};
export const withEarthStopped = (world, { date, round = 1 }) => {
  const problem = cantStop(world, date);
  return problem ? { world, problem } : { world: withAgeOn(world, date, () => ({ stopped: { since: date, round } })) };
};
export const withEarthGoing = (world) => (stoppedOf(world) ? withAge(world, () => ({ stopped: null })) : world);

// What waits for the Earth, in a line each. `with`: the names of those who are up there with him.
export const EARTH_WAITS = Object.freeze({
  skip: "The Earth is stopped. Skip time in space, or start the Earth again.",
  order: "The Earth is stopped, so orders there wait until you start it again.",
  text: "The Earth is stopped. Whoever isn't with you hears from you when you start it again.",
  date: "The Earth is stopped, so plans there wait until you start it again.",
  advisor: "The Earth is stopped, so your Advisor waits. The galaxy's own answers as ever.",
  scene: "The Earth is stopped. Only those who are with you can be in a scene.",
});
// The names of those he can talk to while it is: whoever is up there with him. null while the Earth goes round.
export const withHimNow = (world, date) => (stoppedOf(world) ? list(himOn(world, date)?.with).map((one) => one.name) : null);
// Whether somebody hears him now.
export const hearsHim = (world, date, name) => { const near = withHimNow(world, date); return !near || near.some((one) => fold(one) === fold(name)); };

// How far one press may go: [{ years, months, to }], each ending on the day he is home, where he has set one.
export const monthsOn = (date, months) => { const [year, month, day] = date.split("-").map(Number), at = year * 12 + month - 1 + months, last = new Date(Date.UTC(2000 + (Math.floor(at / 12) % 400), (at % 12) + 1, 0)).getUTCDate(); return `${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}-${String(Math.min(day, last)).padStart(2, "0")}`; };
const homeOn = (world, to) => { const due = ageOf(world).him?.back?.due; return due && due < to ? due : to; };
export const stepsAhead = (world, date) => AWAY.steps.map((step) => ({ ...step, to: monthsOn(date, step.years * 12 + step.months) })).filter(({ to }) => isGameDate(to)).map((step) => ({ ...step, to: homeOn(world, step.to) })).filter(({ to }) => to > date);

// Something put before him that needs him at once: a choice with `stops`, on the day it comes.
const asks = (day, world) => choicesOf(world).open.some((one) => one.stops === true && one.on === day);

// --- The days of space only ---------------------------------------------------------------------------------------------------------------------------
// A generator, so that whoever runs it can let the page breathe: it gives each day it has come to, and at last { world, to, happened, births }.
//   to      the day it ended: the one asked for, or sooner where something needs him, or he is home
export const spaceOnlyDays = function* (world, player, from, until, { round = 0 } = {}) {
  let to = homeOn(world, until), done = null;
  while (!done?.world) { if (done?.stopsOn) to = done.stopsOn; done = yield* spaceDays(world, player, from, to, { round, until: asks }); }
  // (Children come when they come. What was born is on the record by its day, so it is counted here and never again.)
  const lived = settleExpecting(done.world, from, to);
  return { world: withAgeOn(lived.world, to, () => ({})), to, happened: done.happened, births: lived.births };
};
const through = (days) => { let at = days.next(); while (!at.done) at = days.next(); return at.value; };
export const settleSpaceOnly = (world, player, from, to, options) => withSameMap(() => through(spaceOnlyDays(world, player, from, to, options)));
// The same with the page left free every so often: `rest(day)` is waited for.
export const settleSpaceSlowly = async (world, player, from, to, options, { rest = async () => {}, most = 40 } = {}) => {
  const days = spaceOnlyDays(world, player, from, to, options);
  for (;;) {
    const at = withSameMap(() => { const end = Date.now() + most; let one = days.next(); while (!one.done && Date.now() < end) one = days.next(); return one; });
    if (at.done) return at.value;
    await rest(at.value);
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
