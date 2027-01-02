/*! Open Historia — what a choice on a card brings © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each of these is given what it is about and hands back what is done to the world: (world, about) => world, `about` being { date, player, facts, why }:
// the day he chose, him, what the card is about (`facts.who`, somebody's id), and the card's title as the reason a bar moved. The figures are the game's own
// (yourStats.js: a small thing 2, a choice that fits a life 1, a favour owed and somebody met by BUILDS, through growing.js when the choice is filed). Pure.
import { addGameDays, addGameMonths } from "../gameDates.js";
import { normalizeCharacter, withCharacterRecord, withMoneyIn, withMoneyOut } from "../character.js";
import { normalizeCircle, withPerson } from "../circle.js";
import { normalizeSchedule, withPlan } from "../schedule.js";
import { nameBy } from "../space/age/locals.js";
import { takenNames } from "../takenNames.js";
import { normalizeVentures, wagePaid } from "../ventures.js";
import { withFlightHeld, withOrderMade, withOrderSent } from "../freight.js";
import { jobAt, withJobBegun } from "../workAndStudy.js";
import { CHOSE, counted, TOLD, withMost, withNameKnown } from "../yourStats.js";
import { cardsRead } from "./kept.js";
import { gymTimes, rivalOf } from "./life.js";

const two = (n) => String(n).padStart(2, "0");
// 0 to 1, the same for the same words.
export const lot = (words) => { let h = 2166136261; for (const letter of String(words)) h = Math.imul(h ^ letter.codePointAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const withCards = (world, change) => { const kept = cardsRead(world?.lifeCards); return { ...world, lifeCards: { ...kept, ...change(kept) } }; };
export const all = (...does) => (world, about) => does.reduce((now, each) => each(now, about), world);

// --- His bars ---------------------------------------------------------------------------------------------------------------------------------------------
export const up = (stat, by = TOLD.small) => (world, { date, why }) => counted(world, { stat, by, date, why }).world;
export const life = (stat) => up(stat, CHOSE);
export const does = (what) => (world, { date, why }) => counted(world, { what, date, why }).world;

// --- Money -------------------------------------------------------------------------------------------------------------------------------------------------
export const pay = (amount) => (world, { date, player, why }) => withMoneyOut(world, player, { amount, text: why, date }).world;
export const gain = (amount) => (world, { date, player, why }) => withMoneyIn(world, player, { amount, text: why, date }).world;
/** Money that comes by itself on a later day. */
export const comesLater = (amount, days) => (world, { date, why, facts }) => withCards(world, ({ pays }) => ({ pays: [...pays, { on: addGameDays(date, days), amount, text: why, by: facts.by }] }));
export const paysBack = (amount, months, name) => (world, { date }) => ({ ...world, character: withCharacterRecord(world.character, "regular", { name, kind: "cost", amount, every: "month", from: date, until: addGameMonths(date, months) }) });
export const owns = (name, category, notes = "") => (world) => ({ ...world, character: withCharacterRecord(world.character, "possessions", { name, category, notes, location: normalizeCharacter(world.character).possessions.find((one) => one.home && !one.heldBy)?.name || "" }) });

// --- People ------------------------------------------------------------------------------------------------------------------------------------------------
const personOf = (world, id) => normalizeCircle(world?.circle).people.find((one) => one.id === id) || null;
/** Somebody new among his people: `drawn` "her", "him" or "" for either, `ages` [from, to] and never under 18; the rest is their card's. */
export const meets = ({ drawn = "", ages = [25, 60], ...card }) => (world, { date, facts, player }) => {
  const seed = `${facts.seed}|${card.title}|${date}`, taken = new Set([...takenNames(world, { player }), player].map((name) => name.toLowerCase())), [from, to] = [Math.max(18, ages[0]), Math.max(18, ages[1])];
  const name = nameBy([lot(`${seed}|first`), lot(`${seed}|last`)], drawn, taken), age = from + Math.floor(lot(`${seed}|age`) * (to - from + 1));
  // (Born on a day of the year that makes them just that old today.)
  const born = `${two(1 + Math.floor(lot(`${seed}|month`) * 12))}-${two(1 + Math.floor(lot(`${seed}|day`) * 28))}`, year = Number(date.slice(0, -6)) - age - (born > date.slice(-5) ? 1 : 0);
  const circle = withPerson(world.circle, { group: "people", ...card, name, born: `${year}-${born}`, since: date, lastSeen: date, standing: card.standing || "warm", ...(card.stage ? { stages: [{ stage: card.stage, date }] } : {}) });
  return { ...world, circle };
};
const withCard = (world, person, change) => (person ? { ...world, circle: withPerson(world.circle, { ...person, ...change }) } : world);
/** Somebody the story already names: met now, and a card of theirs made where they have none. */
export const knows = (name, change) => (world, { date }) => { const one = normalizeCircle(world?.circle).people.find((each) => each.name === name); return withCard(world, one || { name }, { since: one?.since || date, lastSeen: date, ...change }); };
/** Whoever the card is about owes him one. (One who owes him already goes on owing him that.) */
export const owesHim = (owes) => (world, { facts, date }) => { const one = personOf(world, facts.who); return withCard(world, one, { owes: one?.owes || owes, lastSeen: date }); };
const WARMER = { hostile: "cold", cold: "neutral", neutral: "warm", "": "warm", warm: "close", close: "close" };
/** He and whoever it is about have grown closer: counted once here, and never again by the skip that first finds them close (growingLife.js lifeReached). */
export const closer = () => (world, about) => {
  const one = personOf(world, about.facts.who); if (!one) return world;
  const standing = WARMER[one.standing] || "warm", next = counted(withCard(world, one, { standing, lastSeen: about.date }), { what: "grownClose", date: about.date, why: about.why }).world;
  return standing === "close" && next.person?.yours ? withMost(next, { ...next.person.yours.most, [`c:${one.id}`]: 1 }) : next;
};
/** What he has found out about somebody who wronged him, on that one's page. */
export const learns = (name, what) => (world) => { const one = rivalOf(world, name); return one && !String(one.notes || "").includes(what) ? { ...world, character: withCharacterRecord(world.character, "rivals", { id: one.id, notes: [one.notes, what].filter(Boolean).join(" ") }) } : world; };
/** An evening in with whoever it is about: a date that came off, and nothing else of that evening. (Its day is counted as any date's when the choice is filed.) */
export const eveningWith = (what) => (world, { facts, date }) => {
  const one = personOf(world, facts.who), schedule = normalizeSchedule(world.schedule); if (!one) return world;
  const plans = schedule.plans.map((plan) => (plan.date === date && plan.status === "planned" && ["evening", "night"].includes(plan.part) ? { ...plan, status: "missed" } : plan));
  return { ...world, schedule: withPlan({ ...schedule, plans }, { id: `card-${date}-${one.id}`, date, part: "evening", what: what(one.name), kind: "date", with: one.name, status: "done", source: "card" }) };
};

// --- His work, home and firms ------------------------------------------------------------------------------------------------------------------------------
export const raise = (aYear) => (world, { facts }) => { const job = normalizeCharacter(world.character).jobs.find((one) => one.id === facts.job); return job ? { ...world, character: withCharacterRecord(world.character, "jobs", { id: job.id, pay: job.pay + aYear }) } : world; };
export const home = (change) => (world, { date }) => { const one = normalizeCharacter(world.character).possessions.find((each) => each.home && !each.heldBy); return one ? { ...world, character: withCharacterRecord(world.character, "possessions", { id: one.id, ...change(one, date) }) } : world; };
/** One of his firms pays `aMonth` more in wages: to those who work there, or with `more` to one more of them. */
export const wages = (aMonth, more = 0) => (world, { facts }) => {
  const record = normalizeVentures(world.ventures);
  return { ...world, ventures: { ...world.ventures, ventures: record.ventures.map((one) => (one.id === facts.firm && one.staff + more > 0 ? { ...one, staff: one.staff + more, wage: Math.round((one.staff * wagePaid(one) + aMonth * 12) / (one.staff + more)) } : one)) } };
};
export const maskKnown = (by = TOLD.small) => (world, { facts }) => withNameKnown(world, facts.mask, by).world;

/** He takes the job the card is about, today, and leaves the one it takes the place of. */
export const takesOn = () => (world, { date, facts }) => { const one = jobAt(world, facts.next, date, facts.at); return one ? withJobBegun(world, one, date, { cards: true, seed: facts.seed, by: facts.by }).world : world; };

// --- What is on its way to a rocket (freight.js) -----------------------------------------------------------------------------------------------------------
export const ordered = (what, to) => (world, { date, facts }) => withOrderMade(world, { id: facts.order, job: facts.job, owner: facts.firm, what, to, date });
export const sent = (how) => (world, { date, facts, player }) => withOrderSent(world, facts.order, how, { date, who: player });
export const held = (days) => (world, { facts }) => withFlightHeld(world, facts.order, days);

// --- What follows ------------------------------------------------------------------------------------------------------------------------------------------
/** Another card on a later day: `on(date)` or a number of days. */
export const later = (card, on) => (world, { date, facts }) => withCards(world, (kept) => ({ later: [...kept.later, { card, on: typeof on === "function" ? on(date) : addGameDays(date, on), facts }] }));
/** Somebody he has just met through `meet` comes back on a later day's card, by their first name. */
export const meetsThen = (meet, card, days) => (world, about) => {
  const had = new Set(normalizeCircle(world.circle).people.map((one) => one.id)), next = meet(world, about), one = normalizeCircle(next.circle).people.find((each) => !had.has(each.id));
  return one ? later(card, days)(next, { ...about, facts: { ...about.facts, who: one.id, name: one.name.split(" ")[0] } }) : next;
};
/** His next session at the gym counts double (deal.js withDoubled). */
export const nextCountsDouble = () => (world, { facts, date }) => withCards(world, () => ({ double: { from: gymTimes(world, date), on: date, why: facts.name, by: facts.by } }));
