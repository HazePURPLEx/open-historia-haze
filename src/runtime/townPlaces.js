/*! Open Historia — the bars, banks and shops of the town he is in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The street map knows them by name (plots/plotWorker.js reads them, places/ shows them). What kind each is: placeKinds.js.
// Going to one is the same going as anywhere on the Earth (goOnEarth.js), for the day: he is at "<its name>, <the town>", and one pin of his keeps where that is, so the
// map finds him there. What he does there is written as what he does anywhere: the money on his statement, a drink among what he has had, and a plan in his week. The AI
// is told of it by the sentences there were already, and of none of this besides. Pure.
import { normalizeCharacter, purseOf, withMoneyOut } from "./character.js";
import { isGameDate } from "./gameDates.js";
import { earthNow, GONE, withHimGoing } from "./goOnEarth.js";
import { ruleNumber } from "./rules/numbers.js";
import { normalizeSchedule, withoutScheduleEntry, withPlan, withScheduleEntry } from "./schedule.js";
import { amountOf, withTaken } from "./taking.js";
import { counted } from "./yourStats.js";

const text = (value, most = 80) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();
const same = (a, b) => text(a, 200).toLowerCase() === text(b, 200).toLowerCase();

// How it is said, in his schedule and his plans: "Cock Tavern, London". (`town`: the town it is in.)
export const placeSaid = ({ name }, town) => [text(name), text(town, 38)].filter(Boolean).join(", ");
const PIN = GONE, SAME_SPOT = 0.0005;
/** Which of these he is at, that day, if any. (Two of a chain in one town have one name: the pin says which. A town has thousands: where he is gets worked out once.) */
export const thereOf = (world, places, town, date) => {
  const pin = (world?.character?.places || []).find((one) => one.id === PIN), now = pin && places.length ? earthNow(world, date) : null;
  return now?.went ? places.find((place) => same(now.where, placeSaid(place, town)) && Math.abs(pin.lng - place.lng) < SAME_SPOT && Math.abs(pin.lat - place.lat) < SAME_SPOT) : undefined;
};
export const isThere = (world, place, town, date) => Boolean(thereOf(world, [place], town, date));
/** He goes there. `stay` as goOnEarth.js has it: a day, unless he says. { world, on } or { world, problem }. */
export const withHimAt = (world, place, { town = "", stay = 1 } = {}, { date }) => {
  const where = placeSaid(place, town), gone = withHimGoing(world, { where, stay }, { date }); if (gone.problem) return gone;
  // (First, so that where there are as many pins as can be it is never one of his others that goes.)
  const character = normalizeCharacter(gone.world.character), pin = { id: PIN, name: where, near: "", lng: place.lng, lat: place.lat };
  return { ...gone, world: { ...gone.world, character: normalizeCharacter({ ...character, places: [pin, ...character.places.filter((one) => one.id !== PIN && !same(one.name, where))] }) } };
};

const DRINK = "there-drink-", TRAINED = "there-trained-";
export const drinkCosts = (world) => ruleNumber(world, "n-drink");
export const drinksToday = (world, date) => amountOf(world, "", "drink", date);
/** A round for the two of them is two of them. */
export const roundCosts = (world) => 2 * drinkCosts(world);
/** A drink at the bar: paid out of his bank, or in cash where that has too little, and drunk. `round`: one for whoever he is with too. { world, paid } or { world, problem }. */
export const withDrink = (world, player, where, { date, round = false }) => {
  const cost = round ? roundCosts(world) : drinkCosts(world), { name, bank, cash } = purseOf(world, player), inCash = !(Number(bank) >= cost);
  if (inCash && !(Number(cash) >= cost)) return { world, paid: 0, problem: "You don't have that much." };
  const out = withMoneyOut(world, player, { amount: cost, text: `${round ? "A round" : "A drink"} at ${where}`, date, from: name, cash: inCash });
  if (cost > 0 && !(out.paid > 0)) return { world, paid: 0, problem: "You don't have that much." };
  // One line in his week for all he has at one bar that day.
  const drunkOut = normalizeSchedule(out.world.schedule).plans.filter((one) => one.date === date && one.id.startsWith(DRINK)), had = drunkOut.find((one) => same(one.where, where)), many = (Number.parseInt(had?.what, 10) || (had ? 1 : 0)) + 1, id = had?.id || `${DRINK}${date}-${drunkOut.length + 1}`;
  const drunk = withTaken(out.world, "", "drink", 1, date);
  // (Done, and not a plan: nobody is asked to play it out again.)
  return { world: { ...drunk, schedule: withPlan(drunk.schedule, { id, date, what: many > 1 ? `${many} drinks` : "A drink", kind: "social", where, status: "done" }) }, paid: out.paid };
};
export const trainedToday = (world, date) => normalizeSchedule(world?.schedule).plans.some((one) => one.date === date && one.id === `${TRAINED}${date}`);
/** A session at the gym, done there and then: what any session of training is (yourStats.js `training`), once a day, kept in his week as done, so that no skip counts it again. { world } or { world, problem }. */
export const withTraining = (world, where, { date }) => {
  if (trainedToday(world, date)) return { world, problem: "You have trained today." };
  const schedule = withPlan(world?.schedule, { id: `${TRAINED}${date}`, date, what: "Training", kind: "training", where, status: "done" });
  return { world: counted({ ...world, schedule }, { what: "training", date, why: "Training" }).world };
};
const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** His weekly training there, if he has any: the routine he made (schedule.js). */
export const weeklyAt = (world, where) => normalizeSchedule(world?.schedule).entries.find((one) => one.kind === "routine" && one.active && one.trains === "training" && same(one.where, where)) || null;
/** Training there on those days of every week (`days`: how many), as his own routines are. */
export const withWeekly = (world, where, { days = 3, date }) => {
  const had = weeklyAt(world, where), every = ({ 1: [0], 2: [0, 3], 3: [0, 2, 4], 5: [0, 1, 2, 3, 4], 7: WEEK.map((_, n) => n) }[days] || [0, 2, 4]).map((n) => WEEK[n]), before = normalizeSchedule(world?.schedule).entries.length;
  const schedule = withScheduleEntry(world?.schedule, { ...(had || { kind: "routine", what: "Training", where, from: date, trains: "training" }), every: days === 7 ? "daily" : every.join(", ") });
  return had || schedule.entries.length > before ? { world: { ...world, schedule } } : { world, problem: "Your schedule is full." };
};
export const withoutWeekly = (world, where) => { const had = weeklyAt(world, where); return had ? { world: { ...world, schedule: withoutScheduleEntry(world.schedule, had.id) } } : { world }; };
/** Something he will do at a place. `what`, `day`, `part`, `who`: as he wrote it. { world } or { world, problem }. */
export const withPlanThere = (world, where, { kind = "other", what = "", day = "", part = "", who = "" } = {}) => {
  if (!text(what, 120)) return { world, problem: "Say what you will do." };
  if (!isGameDate(day)) return { world, problem: "Pick a day." };
  const before = normalizeSchedule(world?.schedule).plans.length, schedule = withPlan(world?.schedule, { date: day, what, kind, where, with: who, part });
  return schedule.plans.length > before ? { world: { ...world, schedule } } : { world, problem: "Your diary is full." };
};
