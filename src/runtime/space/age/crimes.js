/*! Open Historia — what he did in a city of another people, and what it costs him © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The city itself (Game/Space/made/law) says what happened there and how it ended; here it is written down, at once and in one go, so that it is one change with one Undo.
//
//   step    how bad it was at its worst, 1 to 5: a shot, somebody hurt, somebody killed, a guard or several people killed, one of their high people attacked
//   ended   "caught", "gaveUp" (then he pays and sits less) or "away"
//   0       nothing new, but somebody knew him who had got out of their prison (prison.js): caught, he goes back in
//
// Caught, he pays the fine as far as he can, what he can't pay stays as a price on his head (wanted.js), he loses the weapons he has with him, and he spends his days in a cell. Whoever killed somebody goes to prison instead, for years, and gets out only when they are over or by escaping (prison.js). The days in a cell are only
// said here (`days`): whoever runs the clock lets them go by. Away, the whole fine is a price on his head. Either way they think worse of him for years, and their city is dearer for him for a while.
// His own life is never taken, nor his ship. Every number is on the Rules & AI page (rules/numbers.js CITY_LAW, "city-…"). Nothing is told to the AI. Pure.
//
// Kept in the people's row of the one record (others.js): crimes [{ on, step, killed, ended, till }], `till`: their city is dearer for him until then.
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { armsWithHim } from "../../carriedArms.js";
import { creditsWhole, PER_CREDIT } from "../coins.js";
import { spaceHolds, withCreditsPaid } from "./credits.js";
import { highNow, withHighDead } from "./highOnes.js";
import { monthsOn, otherBy, POWERS, withKnown, withMark, withOther } from "./others.js";
import { partyRef } from "./parties.js";
import { told, withAge } from "./record.js";
import { fledFrom } from "./held.js";
import { longSaid, withPrison } from "./prison.js";
import { withPriceSet } from "./wanted.js";

export const STEPS = 5;
const list = (value) => (Array.isArray(value) ? value : []), fold = (value) => String(value ?? "").trim().toLowerCase(), n = (world, id) => ruleNumber(world, `city-${id}`), many = (count, one, more) => `${count} ${count === 1 ? one : more}`;
const inCity = (people) => `in a city of ${(POWERS[people]?.name || "another people").replace(/^The /, "the ")}`;
/** What a step costs: { fine (thousandths of a credit), days, years (what he is sentenced to), arms (whether his weapons go), mood }. `gaveUp`: he came by himself. `high`: one of their high people died. `dead`: how many died by his hand, guards and high people too. */
export const priceOf = (world, step, { gaveUp = false, high = false, dead = 0 } = {}) => {
  const less = gaveUp ? 1 - Math.min(100, n(world, "gives-up")) / 100 : 1;
  return { fine: Math.round(n(world, `fine-${step}`) * PER_CREDIT * less), days: step === STEPS && !dead ? Math.round(n(world, "days-5") * less) : 0, years: Math.round(dead * n(world, "sentence")), arms: step >= 2 && ruleHolds(world, "city-arms"), mood: high ? n(world, "mood-high") : n(world, `mood-${step}`) };
};
/** The numbers the city itself goes by (made/law/watch.js), as they are in this game. */
export const cityRules = (world, people = "") => Object.freeze({
  /** From how near a guard knows him who escaped from their prison; 0: nobody looks for him here. */ face: people && fledFrom(world, people) ? n(world, "face") : 0,
  warn: n(world, "warn"), sees: n(world, "sees"), hears: n(world, "hears"), found: n(world, "found"), many: n(world, "many"), more: n(world, "more"), lost: n(world, "lost"), shut: n(world, "shut"), shops: n(world, "shops"), escort: Math.round(n(world, "escort")),
  health: Object.freeze({ guard: n(world, "guard-health"), best: n(world, "best-health"), drone: n(world, "drone-health") }), harm: Object.freeze({ guard: n(world, "guard-harm"), best: n(world, "best-harm"), drone: n(world, "drone-harm") }),
  guards: [0, 1, 2, 3, 4, 5].map((step) => (step ? n(world, `guards-${step}`) : 0)), drones: [0, 1, 2, 3, 4, 5].map((step) => (step > 1 ? n(world, `drones-${step}`) : 0)),
  shield: Object.freeze({ holds: n(world, "shield"), hit: n(world, "shield-hit"), rests: n(world, "shield-rests"), mends: n(world, "shield-mends"), beam: n(world, "beam"), pace: n(world, "withdraws") }),
});

const DID = Object.freeze({ 1: "fired a weapon", 2: "hurt somebody", 3: "killed somebody", 4: "killed a guard", 5: "attacked" });
/* (In the middle of a sentence.) */ const within = (name) => (/^The\s/.test(name) ? `the${name.slice(3)}` : name);
const saidOf = ({ step, killed, guards, attacked, died }, people) => {
  const dead = [...died.map(({ name }) => within(name)), ...(killed ? [killed === 1 ? "somebody" : `${killed} people`] : []), ...(guards ? [many(guards, "guard", "guards")] : [])], all = dead.length ? `killed ${[dead.slice(0, -1).join(", "), dead.at(-1)].filter(Boolean).join(" and ")}` : "";
  const what = step === 5 && !died.length ? `${DID[5]} ${within(attacked) || "one of their high people"}${all ? ` and ${all}` : ""}` : all || DID[Math.min(3, step)];
  return `You ${what} ${inCity(people)}`;
};
/**
 * It is over. `did`: { step, ended, killed (people), guards (killed), names (of those killed who have a card), attacked (the id of a high one), died ([ids of high ones]) }.
 * { world, step, fine, paid, owed, price, years (sentenced to), prison (how many days he has before him there, 0: he doesn't go there), days (that go by in a cell, and he is let go), taken: [names of weapons], followed: [{ was, now }], says: [sentences] }.
 */
export const withCrime = (was, player, people, { step = 0, ended = "away", killed = 0, guards = 0, names = [], attacked = "", died = [] } = {}, { date }) => {
  const nothing = { world: was, step: 0, fine: 0, paid: 0, owed: 0, price: 0, years: 0, prison: 0, days: 0, taken: [], followed: [], says: [] }, at = Math.max(0, Math.min(STEPS, Math.round(step))), fled = fledFrom(was, people), back = Boolean(fled) && ended !== "away"; if (!at && !back) return nothing;
  if (!at) { const arms = armsWithHim(was?.character), gone = new Set(arms), less = arms.length ? { ...was, character: { ...was.character, possessions: was.character.possessions.filter((item) => !gone.has(item)) } } : was, got = withPrison(less, people, { arms }, { date }); return { ...nothing, world: withAge(got.world, (age) => told(age, { on: date, what: "crime", id: people, says: `They knew you ${inCity(people)}. You are back in prison` })), prison: got.days, taken: arms.map(({ name }) => name), says: [`They knew you ${inCity(people)}`, "They caught you", ...(arms.length ? [`They took your weapons: ${arms.map(({ name }) => name).join(", ")}`] : []), `You go back to prison, with ${longSaid(got.days)} still to serve`] }; }
  let world = otherBy(was, people)?.met ? was : withKnown(was, people, "met", date);
  const dead = new Set(names.map(fold)), circle = list(world?.circle?.people); if (circle.some((one) => dead.has(fold(one.name)) && one.status !== "dead")) world = { ...world, circle: { ...world.circle, people: circle.map((one) => (dead.has(fold(one.name)) && one.status !== "dead" ? { ...one, status: "dead", died: date } : one)) } };
  const whom = attacked ? highNow(world, people, attacked, date)?.name : "", followed = []; for (const id of died) { const got = withHighDead(world, people, id, { date }); world = got.world; if (got.was) followed.push({ was: got.was, now: got.now }); }
  const gaveUp = ended === "gaveUp", caught = gaveUp || ended === "caught", dead_ = killed + guards + followed.length, cost = priceOf(world, at, { gaveUp, high: followed.length > 0, dead: dead_ }), months = Math.round(n(world, "years") * 12), dear = Math.round(n(world, "dear-years") * 12), says = [saidOf({ step: at, killed, guards, attacked: whom, died: followed.map((one) => one.was) }, people)];
  if (cost.mood && months) world = withMark(world, people, "crime", -cost.mood, date, months);
  if (dear) world = withOther(world, people, ({ crimes }) => ({ crimes: [...list(crimes).filter((one) => one.till > date), { on: date, step: at, killed: dead_, ended, till: monthsOn(date, dear) }] }));
  let paid = 0, taken = [], days = 0, prison = 0;
  if (caught) {
    const has = spaceHolds(world, player); paid = has === null || !Number.isFinite(has) ? cost.fine : Math.min(cost.fine, Math.floor(Math.max(0, has))); if (paid) world = withCreditsPaid(world, player, { amount: paid, text: `A fine ${inCity(people)}`, date }).world; days = cost.days;
    let kept = []; if (cost.arms) { const arms = armsWithHim(world?.character), gone = new Set(arms); kept = arms; taken = arms.map(({ name }) => name); if (arms.length) world = { ...world, character: { ...world.character, possessions: world.character.possessions.filter((item) => !gone.has(item)) } }; }
    const more = fled?.left || 0; if (cost.years || back) { const got = withPrison(world, people, { years: cost.years, killed: dead_, arms: kept }, { date }); world = got.world; prison = got.days; days = 0; }
    says.push(gaveUp ? "You gave yourself up" : "They caught you", ...(paid ? [`You paid ${creditsWhole(paid)}`] : []), ...(taken.length ? [`They took your weapons: ${taken.join(", ")}`] : []), ...(cost.years ? [`You are sentenced to ${many(cost.years, "year", "years")} in prison${dead_ > 1 ? `, ${n(world, "sentence")} for each of the ${dead_} you killed` : ""}`, ...(more ? [`The ${longSaid(more)} you still had come on top`] : [])] : prison ? [`You go back to prison, with ${longSaid(prison)} still to serve`] : days ? [`You will spend ${many(days, "day", "days")} in a cell`] : []));
  } else says.push("You got away");
  const owed = cost.fine - paid; let price = 0;
  if (owed > 0) { const set = withPriceSet(world, partyRef("other", people), "crime", date, { sum: owed, wide: at === STEPS && ruleHolds(world, "city-wide") }); world = set.world; if (set.row) { price = owed; says.push(set.row.says); } }
  for (const { was: gone, now } of followed) says.push(`${now.name} has the place of ${gone.name.replace(/^The /, "the ")} now`);
  world = withAge(world, (age) => told(age, { on: date, what: "crime", id: people, says: `${says[0]}. ${says[1]}` }));
  return { world, step: at, fine: cost.fine, paid, owed, price, years: caught ? cost.years : 0, prison, days, taken, followed, says };
};

/** What makes their city dearer for him on a day: the worst step of it, 0 where there is nothing. */
export const rememberedOf = (world, people, date) => list(otherBy(world, people)?.crimes).filter((one) => one.on <= date && one.till > date).reduce((worst, { step }) => Math.max(worst, step), 0);
/** What something costs him in their city, with what he did there. */
export const dearFor = (world, people, sum, date) => Math.round(sum * (1 + (n(world, "dear") * rememberedOf(world, people, date)) / 100));
