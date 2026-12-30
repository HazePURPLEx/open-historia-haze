/*! Open Historia — the young peoples he has met, and what he does with them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Who they are and how they climb is peoples.js's. One is met once his people come to its region of the galaxy or a ship of his to its star; the first of all
// with his second region, wherever that is. From then on he leaves it alone, watches it, trades with it or helps it, one of these at a time, and four warships
// in port at its star guard it. Everybody he meets is grown. How one stands on a day is worked out from the day something was last done with it.
//
// Kept in their row of the one record of everybody out there (others.js): did   { day, points, unrest, deal, shut }: how it stood as he last chose (peoples.js stateOn), left out till he has
//
// What they think of him is added up from what is so on the day and from what they remember (thinksOf), and does nothing yet. All of it comes about on the first of a month, on 1 January or on the day a
// people comes to its next step, so a year in one skip and in 365 is the same. A people whose world he destroyed (weapons.js) is no more. The numbers are his to change:
// rules/numbers.js SPACE_OTHERS. Nothing is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleNumber } from "../../rules/numbers.js";
import { YOUNG_DIALS as DIALS } from "./dials.js";
import { isBare } from "./gone.js";
import { hasMet, monthsOn, moodOf, otherBy, othersOf, withKnown, withMark, withOther } from "./others.js";
import { climbOf, nextStepOn, peopleNamed, peoples, settled, stateOn, stepOf, turnsNext, wayOf, youngId, YOUNG_STEPS } from "./peoples.js";
import { warshipsAt } from "./raids.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";
import { beenOn } from "./starMap.js";
import { withStudy } from "./tree.js";

export const YOUNG_DEALS = Object.freeze(["alone", "watch", "trade", "help"]);
const TOWNS = 1, n = (world, id) => ruleNumber(world, `o-young-${id}`), STANDS = Object.freeze(["They have fire and tools", "They have cities", "They have machines", "They have flown off their own world", "They have reached the stars"]);

// --- As they stand --------------------------------------------------------------------------------------------------------------------------------------------
/** One of them on a day, met or not: { id, met, step (0 to 4), stands: that in a sentence, way: how far through it in hundredths, unrest, deal, next: the day it comes to its next step as it goes now or "", shut: the day their door opens again or "", people }. */
export const youngOn = (world, id, date) => {
  const people = peopleNamed(id); if (!people) return null;
  const row = otherBy(world, id), how = climbOf(world), { points, unrest, deal, shut } = stateOn(people, row?.did, date, how), step = stepOf(points);
  return { id, met: row?.met || "", step, stands: STANDS[step], way: wayOf(points), unrest, deal, next: nextStepOn(people, row?.did, date, how), shut: shut > date ? shut : "", people };
};
/** Those he has met, the last one first. */
export const youngMet = (world, date) => othersOf(world).filter(({ kind }) => kind === "young").map(({ id }) => youngOn(world, id, date)).filter((one) => one?.met && one.met <= date && !isBare(world, one.people.world, date)).sort((a, b) => (a.met < b.met ? 1 : a.met > b.met ? -1 : a.people.n - b.people.n));
/** The one he has met on a world, or in a region; null, or none. */
export const youngOnWorld = (world, place, date) => youngMet(world, date).find(({ people }) => people.world === place) || null;
export const youngIn = (world, n, date) => youngMet(world, date).filter(({ people }) => people.region === Number(n));
/** Its unrest is near what makes a war. */
export const warns = (world, { unrest }) => { const { war } = climbOf(world); return unrest > 0 && unrest * 100 >= war * DIALS.warns; };
/** How many warships of his are in port at their star. */
export const guardsAt = (world, { star }, date) => warshipsAt(world, star, date).reduce((sum, { ships }) => sum + (ships.cruiser || 0) + (ships.flagship || 0), 0);

// What they think of him, or null before he has met them: { mood, reasons: [{ says, worth }] }. What they prize counts double.
const SAYS = Object.freeze({ start: "As they were when you came", trade: "You trade with them", help: "You help them", guard: "Your warships guard them", visit: "You have been there yourself", liked: "They met you, and like you", leave: "You leave them alone", watch: "You want to know how they live", war: "They fought each other over what you brought" });
export const thinksOf = (world, id, date) => {
  const one = youngOn(world, id, date); if (!one) return null;
  const { likes, prizes } = one.people, been = ageOf(world).been[one.people.world], quiet = ["alone", "watch"].includes(one.deal);
  const now = [one.deal === "trade" && "trade", one.deal === "help" && "help", guardsAt(world, one.people, date) >= n(world, "guards") && "guard", been && been <= date && "visit", likes === "leave" && quiet && "leave", likes === "watch" && one.deal === "watch" && "watch"].filter(Boolean);
  const all = moodOf(world, id, date, now.map((kind) => ({ kind, worth: n(world, `likes-${["leave", "watch"].includes(kind) ? "quiet" : kind}`) * (kind === likes ? n(world, "prized") : 1) }))); if (!all) return null;
  return { mood: all.mood, reasons: all.reasons.filter(({ kind }) => SAYS[kind]).map(({ kind, worth }) => ({ says: kind === likes ? `${SAYS[kind]}, and they prize ${prizes}` : SAYS[kind], worth })) };
};

// --- What he does --------------------------------------------------------------------------------------------------------------------------------------------------
/** What a month of it is worth to him or costs him, in thousandths of a credit. */
export const youngMonth = (world, { step, deal }) => 1e6 * (deal === "trade" ? (step >= TOWNS ? n(world, `earn${step}`) : 0) : deal === "watch" ? -n(world, "watch") : deal === "help" ? -n(world, "cost") : 0);
/** Why he can't do it, or "". */
export const heldFrom = (one, deal) => (!YOUNG_DEALS.includes(deal) ? "Choose what to do." : one.step >= YOUNG_STEPS.length - 1 && deal === "help" ? "They have reached the stars, and need no help." : one.shut && deal !== "alone" && deal !== "watch" ? "They have shut their door to everybody." : deal === "trade" && one.step < TOWNS ? "They have no cities yet, and nothing to trade." : "");
export const withDeal = (world, id, deal, when) => {
  const { date } = when, one = youngOn(world, id, date); if (!one || !hasMet(world, id, date)) return { world, problem: "You haven't met them." }; if (isBare(world, one.people.world, date)) return { world, problem: "Their world is no more." };
  const held = heldFrom(one, deal); if (held) return { world, problem: held }; if (one.deal === deal) return { world };
  return { world: withAgeOn(withOther(world, id, ({ did }) => ({ did: { ...stateOn(one.people, did, date, climbOf(world)), deal } })), date, () => ({})) };
};

// --- Its days (parts.js) ----------------------------------------------------------------------------------------------------------------------------------------------
const rowsIn = (age) => Object.entries(age.others).filter(([, { kind }]) => kind === "young");
// Those he comes to meet: in a region his people are in, round a star a ship of his has been to, and the first of all with his second region.
const toMeet = (world, day, first) => { const { regions, others } = ageOf(world), many = Object.keys(regions).length; return peoples().filter((one) => one.n <= n(world, "many") && !others[youngId(one)] && !isBare(world, one.world, day) && ((one.n === 1 && many >= first) || regions[one.region] || beenOn(world, one.star, day))); };
const TOLD = Object.freeze({
  step: ({ name, sign }, step) => (step === YOUNG_STEPS.length - 1 ? `The ${name} have reached the stars, with ships of their own` : `The ${name} have come from ${YOUNG_STEPS[step - 1]} to ${YOUNG_STEPS[step]}: ${sign[YOUNG_STEPS[step]]}`),
  war: ({ name }) => `The ${name} are at war with each other over what you brought them, and want nothing more from you for now`,
  back: ({ name }) => `The ${name} have had bad years, and lost some of what they had learned`,
});
const greeted = (world, people, day) => { const id = youngId(people), { step } = youngOn(world, id, day); return { world: withKnown(world, id, "met", day, "young"), row: { on: day, what: "young", id, place: people.world, says: `Somebody lives on ${people.home}: the ${people.name}. From orbit you see ${people.sign[YOUNG_STEPS[step]]}` } }; };
/** He himself comes to a star (him.js): whoever lives there is met on that day. { world, happened }. */
export const youngGreet = (world, star, day) => {
  let next = world; const rows = toMeet(world, day, Infinity).filter((one) => one.star === star).map((people) => { const met = greeted(next, people, day); next = met.world; return met.row; });
  return { world: rows.length ? withAge(next, (age) => told(age, ...rows)) : world, happened: rows };
};
export const youngPart = Object.freeze({
  key: "young",
  begin: (world) => ({ how: climbOf(world), first: n(world, "first") }),
  nextDay: (age, from, { how, first }) => {
    const met = rowsIn(age).filter(([id]) => !age.gone[peopleNamed(id)?.world] && !age.swept[peopleNamed(id)?.world]?.all), days = met.map(([id, { did }]) => { const people = peopleNamed(id); return people ? turnsNext(people, did, from, how) : ""; });
    // (Somebody he comes to by a door he opened himself, on the day after.)
    if (Object.keys(age.regions).length || Object.keys(age.stars).length) if (toMeet({ hisSpace: { on: from, age } }, from, first).length) return addGameDays(from, 1);
    if (met.some(([, { did }]) => did?.deal === "watch")) days.push(monthsOn(from, 1)); return days.filter(Boolean).sort()[0] || "";
  },
  onDay: (world, day, { from, player, kept: { how, first } }) => {
    const rows = []; let next = world, days = 0; const row = (on, people, says) => ({ on, what: "young", id: youngId(people), place: people.world, says });
    for (const [id, { met, did }] of rowsIn(ageOf(world))) {
      const people = peopleNamed(id); if (!people || met > day || isBare(world, people.world, from)) continue;
      const now = settled(people, stateOn(people, did, from, how), day, (it) => { rows.push(row(it.day, people, TOLD[it.what](people, it.step))); if (it.what === "war") next = withMark(next, id, "war", -n(world, "hates-war"), it.day, Math.max(1, Math.round(n(world, "forgets") * 12))); }, how);
      if (day.endsWith("-01") && now.deal === "watch") days += n(world, "learn");
    }
    for (const people of toMeet(world, day, first)) { const met = greeted(next, people, day); next = met.world; rows.push(met.row); }
    next = withStudy(next, player, days, day); if (rows.length) next = withAge(next, (age) => told(age, ...rows)); return { world: next, happened: rows };
  },
  month: (world, date) => youngMet(world, date).map((one) => ({ key: one.id, name: `${{ trade: "Trade with", watch: "Watching", help: "Help for" }[one.deal] || ""} the ${one.people.name}`, amount: youngMonth(world, one) })),
  moved: (was, now) => rowsIn(now).flatMap(([id, { did }]) => { const old = was.others[id]?.did?.deal || "alone", deal = did?.deal || "alone", { name } = peopleNamed(id) || {}; return !name || old === deal ? [] : [{ alone: `The ${name} are left alone`, watch: `The ${name} are watched`, trade: `Trade with the ${name}`, help: `Help for the ${name}` }[deal]]; }),
});
