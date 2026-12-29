/*! Open Historia — who works aboard a ship, as the game keeps them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The player hires them wherever they are, as many as they like; from then on they live on that ship. What they add, learn and think is crew.js; here is the record.
//
//   a row of `age.names` (named.js) with   crew   { ship, job, skill, hurt, pay, likes, hates, fights, jobs }
//      ship     the id of any ship: one the player flies (pilot.js), or a ship with a name of its own (`age.vessels`). "": they have none now, and wait for one
//      fights   the last of `age.battles` they have been through        jobs   those finished ones of `age.jobs` that they know of
//      loyal, came, why, since, left, circle   as with everybody who has a name; `left.how`: "died", "left", "robbed", "sold", "mutiny" or "home"
//
// A fight and a job write rows of their own and know nothing of a crew. The crew reads them, each row once: on the next day that is worked out, or as soon as
// somebody asks for it (withCrewUpToDate). Wages are paid on the 1st of a month out of the player's money. No AI call. Every number is a rule (rules/numbers.js SHIP_CREW). Pure.
import { ageOn } from "../../ages.js";
import { normalizeCircle, withPerson } from "../../circle.js";
import { wholeSaid } from "../coins.js";
import { fortuneOf } from "../purse.js";
import { addGameDays } from "../../gameDates.js";
import COUNTRY_NAMES from "../../generated/countryNames.js";
import { ruleNumber } from "../../rules/numbers.js";
import { pay } from "../program.js";
import { addsOf, afterFight, afterJob, afterMonth, crewTold, forHire as offered, JOBS } from "./crew.js";
import { OWN_DESIGN } from "./design.js";
import { everAboard, everNamed, namesIn, tidyName } from "./named.js";
import { familyFrom, townOf } from "./officers.js";
import { isYou, partyRef } from "./parties.js";
import { fliesRound, flownShip, ownShips, shipIsAt, shipNamed } from "./pilot.js";
import { spacePower } from "../../powerSpace.js";
import { ageOf, newAgeId, told, withAge, withAgeOn } from "./record.js";

const list = (value) => (Array.isArray(value) ? value : []), fold = (value) => String(value ?? "").trim().toLowerCase(), month1 = (date) => `${date.slice(0, -2)}01`, nextMonth = (from) => month1(addGameDays(month1(from), 32));
const numberOf = (id) => Number(/(\d+)$/.exec(String(id))?.[1]) || 0;

// --- As it is read --------------------------------------------------------------------------------------------------------------------------------------------
// One of them as crew.js goes by them.
const flat = (row) => ({ id: row.id, name: row.name, who: row.who, born: row.born, from: row.from, since: row.since, circle: row.circle, came: row.came, ship: row.crew.ship, job: JOBS[row.crew.job] ? row.crew.job : "pilot", skill: row.crew.skill, hurt: row.crew.hurt || 0, pay: row.crew.pay, likes: list(row.crew.likes), hates: row.crew.hates, loyal: row.loyal, why: row.why.map(({ on, what, by, name = "" }) => ({ on, key: what, worth: by, name })), end: row.left?.how || "", left: row.left });
/** Everybody aboard a ship, those who joined first at the front. (Whoever took a ship from the player works on it still.) */
export const crewOf = (world, ship) => (ship ? everAboard(world).filter(({ crew, left }) => crew.ship === ship && (!left || left.how === "mutiny")).map(flat) : []);
/** All who work for the player, whichever ship they are on, or on none. */
export const hisCrew = (world) => everAboard(world).filter(({ left }) => !left).map(flat);
/** Those who are no longer with the player, the last first: `left` { on, how }. */
export const crewGone = (world) => everAboard(world).filter(({ left }) => left).map(flat).reverse();
export const crewBy = (world, id) => { const row = everAboard(world).find((one) => one.id === id && !one.left); return row ? flat(row) : null; };
/** What a ship's crew adds: { turn, aim, mend, heal }, how many times as much, 1 and up. All a flight, a fight or a job asks of them. */
export const helpOf = (world, ship) => addsOf(world, [...crewOf(world, ship).map((one) => ({ ...one, end: "" })), ...himAboard(world, ship)]);
/** What the player is aboard the ship they fly, by powers of theirs (powerSpace.js): rows as crew.js counts them, one for each job. */
export const himAboard = (world, ship) => {
  if (!ship || flownShip(world)?.id !== ship) return []; const skill = Math.min(100, ruleNumber(world, "fp-skill")); if (!skill) return [];
  return [...(spacePower(world, "fly") ? ["pilot", "gunner"] : []), ...(spacePower(world, "mend") ? ["engineer"] : [])].map((job) => ({ id: "you", job, skill, end: "" }));
};
/** What the wages of all of them come to in a month. */
export const wagesOf = (world) => hisCrew(world).reduce((sum, one) => sum + one.pay, 0);
/** What a ship is called: one the player flies, or one of `age.vessels`. */
export const shipCalled = (world, ship) => { const own = ownShips(world).find(({ id }) => id === ship), other = own ? null : list(ageOf(world).vessels).find(({ id }) => id === ship); return own ? shipNamed(world, own.kind)?.name || "" : other?.name || ""; };

// --- Hiring --------------------------------------------------------------------------------------------------------------------------------------------------------
/** Those who would come aboard, at any place: [{ id, name, drawn, born, age, from, job, skill, pay, likes, hates }], one of each job at a time. `from`: how many he has looked at already, and there is no end to them. */
export const forHire = (world, at, date, { from = 0, many = 4 } = {}) => {
  const had = new Set([...everAboard(world), ...everNamed(world)].flatMap(({ id, name }) => [id, fold(name)]).concat(normalizeCircle(world?.circle).people.map(({ name }) => fold(name))));
  return offered(at || "earth", date, { from, many }).filter(({ id, name }) => !had.has(id) && !had.has(fold(name))).map((one) => ({ ...one, age: ageOn(one.born, date), from: townOf(one.name) }));
};
/** Where the player is, for that list. */
export const hiresAt = (world, date) => ageOf(world).him?.at || fliesRound(world, date) || "earth";
const over = ({ state }) => state === "done", lastFight = (age) => list(age.battles).reduce((most, { id }) => Math.max(most, numberOf(id)), 0);
/** One of those comes aboard. `one`: a row of forHire's. { world } or { world, problem }. */
export const withHired = (world, ship, one, { date }) => {
  if (!ownShips(world).some(({ id }) => id === ship)) return { world, problem: "You don't have that ship." };
  if (!one?.id || !JOBS[one.job] || everAboard(world).some(({ id }) => id === one.id)) return { world, problem: "They have gone elsewhere." };
  const begins = ruleNumber(world, "s-begins"), age = ageOf(world), crew = { ship, job: one.job, skill: one.skill, hurt: 0, pay: one.pay, likes: one.likes, hates: one.hates, fights: lastFight(age), jobs: list(age.jobs).filter(over).map(({ id }) => id) };
  return { world: withAgeOn(world, date, (now) => ({ names: [...namesIn(now).map(tidyName), tidyName({ id: one.id, name: one.name, born: one.born, who: one.drawn, from: one.from, since: date, loyal: begins, came: begins, crew })] })) };
};
const change = (world, id, to, date = "") => withAgeOn(world, date, (age) => ({ names: namesIn(age).map((one) => tidyName(one.id === id ? { ...one, ...to(one) } : one)) }));
/** They move to another ship of the player's. */
export const withCrewMoved = (world, id, ship, { date }) => (crewBy(world, id) && ownShips(world).some((one) => one.id === ship) ? { world: change(world, id, (one) => ({ crew: { ...one.crew, ship } }), date) } : { world, problem: "They can't go there." });
/** Whether a power of the player's makes somebody hurt well again (powerSpace.js), and doing it: { world } or { world, problem }. */
export const canHeal = (world, one) => Boolean(one?.hurt && spacePower(world, "heal"));
export const withCrewHealed = (world, id, { date }) => { const one = crewBy(world, id); return !canHeal(world, one) ? { world, problem: one ? "They aren't hurt." : "They have gone already." } : { world: change(world, id, (row) => ({ crew: { ...row.crew, hurt: 0 } }), date) }; };
/** The player lets one of them go. */
export const withCrewLetGo = (world, id, { date }) => (crewBy(world, id) ? { world: change(world, id, () => ({ left: { on: date, how: "home", fleet: "" } }), date) } : { world, problem: "They have gone already." });

// --- What comes of a fight, a job and a month ----------------------------------------------------------------------------------------------------------------------
// The rows with what crew.js made of them. (Only what it changes: `why` with the day of each new reason.)
const kept = (world, now, date, since = date) => {
  const by = new Map(now.map((one) => [one.id, one]));
  return withAge(world, (age) => ({ names: namesIn(age).map((row) => { const one = by.get(row.id); return tidyName(one ? { ...row, loyal: one.loyal, why: one.why.map(({ on, key, worth, name }) => ({ on: on || since, what: key, by: worth, ...(name ? { name } : {}) })), left: one.end && !row.left ? { on: date, how: one.end, fleet: "" } : row.left, crew: { ...row.crew, skill: one.skill, hurt: one.hurt } } : row); }) }));
};
const say = (world, one, date, says) => { const row = { on: date, what: "crew", id: one.ship || one.id, who: one.id, says }; return { world: withAge(world, (age) => told(age, row)), row }; };
// Whoever has a card among the player's people is dead there too.
const cardDead = (world, one, date) => (one.circle && list(world?.circle?.people).some(({ id, status }) => id === one.circle && status !== "dead") ? { ...world, circle: { ...world.circle, people: world.circle.people.map((card) => (card.id === one.circle ? { ...card, status: "dead", died: date } : card)) } } : world);
const SAID = Object.freeze({ hurt: ({ name }) => `${name} was hurt when your ship was hit`, died: ({ name }) => `${name} died when your ship was hit again`, left: ({ name }) => `${name} has had enough of you, and left the ship`, sold: ({ name }) => `${name} has left the ship, and told pirates where to find it` });

// The ship of the player's own that took part in a fight: one whose id stands with a side; or else, where the player flew it, the one they fly.
const shipIn = (world, { sides, flew }) => { const own = ownShips(world).map(({ id }) => id), named = list(sides).flatMap(({ vessel, vessels, fleet }) => [vessel, ...list(vessels), fleet]).find((id) => own.includes(id)); return named || (flew ? flownShip(world)?.id || "" : ""); };
// (The side it was on won.)
const wonBy = (world, { sides, won }, ship) => { const side = list(sides).find(({ vessel, vessels, fleet }) => fleet === ship || vessel === ship || list(vessels).includes(ship)); return Boolean(won) && (isYou(won) || (side ? side.party === won : false)); };
/** Everything they have been through and haven't had the good or the bad of yet. { world, rows: what is told of it }. The same world where there is nothing. */
export const withCrewUpToDate = (world, date) => {
  const rows = []; let next = world; const age = ageOf(world); if (!everAboard(world).some(({ left }) => !left)) return { world, rows };
  const tell = (one, says) => { const done = say(next, one, date, says); next = done.world; rows.push(done.row); };
  for (const fight of [...list(age.battles)].sort((a, b) => numberOf(a.id) - numberOf(b.id))) {
    const n = numberOf(fight.id), all = everAboard(next).filter(({ crew, left }) => !left && (crew.fights || 0) < n); if (!all.length) continue;
    const ship = shipIn(next, fight), was = all.map(flat).filter((one) => ship && one.ship === ship), { crew, news } = afterFight(next, was, { id: fight.id, won: wonBy(next, fight, ship), how: fight.how, hit: fight.hit });
    // (Whoever was not there knows of it as well, so that no fight is gone through again.)
    next = kept(next, crew, date, fight.on); const seen = new Set(all.map(({ id }) => id)); next = withAge(next, (now) => ({ names: namesIn(now).map((row) => tidyName(seen.has(row.id) ? { ...row, crew: { ...row.crew, fights: n } } : row)) }));
    for (const { id, what } of news) { const one = was.find((it) => it.id === id); if (what === "died") next = cardDead(next, one, date); tell(one, SAID[what](one)); }
  }
  const there = new Set(list(age.jobs).map(({ id }) => id));
  for (const job of list(age.jobs).filter(over)) {
    const all = everAboard(next).filter(({ crew, left }) => !left && !list(crew.jobs).includes(job.id)); if (!all.length) continue; const ship = isYou(job.by) ? flownShip(next)?.id : "", seen = new Set(all.map(({ id }) => id));
    next = kept(next, afterJob(next, all.map(flat).filter((one) => ship && one.ship === ship), list(job.marks)), date); next = withAge(next, (now) => ({ names: namesIn(now).map((row) => tidyName(seen.has(row.id) ? { ...row, crew: { ...row.crew, jobs: [...list(row.crew.jobs).filter((id) => there.has(id)), job.id] } } : row)) }));
  }
  return { world: next, rows };
};
const isWaiting = (age) => { const crew = namesIn(age).filter((one) => one.crew && !one.left); return crew.length > 0 && (crew.some((one) => (one.crew.fights || 0) < lastFight(age)) || list(age.jobs).some((job) => over(job) && crew.some((one) => !list(one.crew.jobs).includes(job.id)))); };

// They have taken a ship of the player's: from then on it is one of `age.vessels`, theirs, with them aboard and whatever was in its hold.
const withShipTaken = (world, ship, crew, date) => {
  const id = newAgeId(world, "vessel"), { pilot, vessels } = ageOf(world), own = ownShips(world).find((one) => one.id === ship), ids = new Set(crew.map((one) => one.id)), flown = flownShip(world)?.id === ship, rest = pilot.ships.filter((one) => one.id !== ship), { hold = [], ...more } = pilot;
  const row = { id, name: shipCalled(world, ship), kind: own.kind, party: partyRef("person", crew[0].id), lead: crew[0].id, at: shipIsAt(world, date) || "earth", state: "flying", hold: flown ? list(hold) : [], since: date };
  return withAge(world, (age) => ({
    vessels: [...list(vessels), row], pilot: { ...more, ...(flown || !list(hold).length ? {} : { hold }), ships: rest, flies: flown ? rest[0]?.id || "" : pilot.flies },
    // (Whoever didn't go with them has no ship now.)
    names: namesIn(age).map((one) => tidyName(ids.has(one.id) ? { ...one, crew: { ...one.crew, ship: id } } : one.crew?.ship === ship ? { ...one, crew: { ...one.crew, ship: "" } } : one)),
  }));
};
const listed = (names) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
// The 1st of a month: first the wages, whoever joined first being paid first, then what each makes of it.
const monthOn = (world, player, date) => {
  const rows = [], paid = new Set(); let next = world; const dead = new Set(normalizeCircle(world.circle).people.filter(({ status }) => status === "dead").map(({ id }) => id));
  for (const one of hisCrew(world)) if (one.circle && dead.has(one.circle)) next = change(next, one.id, () => ({ left: { on: date, how: "died", fleet: "" } }), date);
  const all = hisCrew(next), holds = fortuneOf(next, player); let left = Number.isFinite(holds) && holds !== null ? holds : Infinity, wages = 0; for (const one of all) if (one.pay <= left) { left -= one.pay; wages += one.pay; paid.add(one.id); }
  if (wages) next = pay(next, player, wages, "Your crew's wages", date).world;
  const tell = (one, says) => { const done = say(next, one, date, says); next = done.world; rows.push(done.row); };
  for (const ship of [...new Set(all.map((one) => one.ship))]) {
    const was = all.filter((one) => one.ship === ship), name = shipCalled(next, ship), { crew, news } = afterMonth(next, was, { date, paid: ({ id }) => paid.has(id) }); next = kept(next, crew, date);
    const took = news.filter(({ what }) => what === "mutiny").map(({ id }) => was.find((one) => one.id === id));
    for (const { id, what } of news) {
      const one = was.find((it) => it.id === id); if (what === "mutiny") continue; if (what !== "robbed") { tell(one, SAID[what](one)); continue; }
      const has = fortuneOf(next, player), sum = Number.isFinite(has) && has !== null ? Math.max(0, Math.floor((has * ruleNumber(next, "s-robs")) / 100)) : 0; if (sum) next = pay(next, player, sum, `Taken by ${one.name}`, date).world; tell(one, sum ? `${one.name} has left the ship with ${wholeSaid(sum)} of yours` : SAID.left(one));
    }
    if (took.length) {
      // (His own design is drawings, and no one ship that could be taken: then they only go. Nor can anybody take a ship they aren't on.)
      if (ship && ship !== OWN_DESIGN) { next = withShipTaken(next, ship, took, date); tell({ ...took[0], ship: crewOfRow(next, took[0].id) }, `Mutiny: ${listed(took.map((one) => one.name))} took the ${name} and left you behind`); } else tell(took[0], `${listed(took.map((one) => one.name))} have had enough of you, and left together`);
    }
  }
  return { world: next, rows };
};
const crewOfRow = (world, id) => everAboard(world).find((one) => one.id === id)?.crew.ship || "";

// --- Meeting them, and what the AI is told ----------------------------------------------------------------------------------------------------------------------------
/** They have a card among the player's people from the first word on, as everybody has whom one talks to. */
export const withCrewMet = (world, id, date) => {
  const one = crewBy(world, id); if (!one) return { world, problem: "They have gone." }; if (one.circle && normalizeCircle(world.circle).people.some((card) => card.id === one.circle)) return { world };
  const circle = withPerson(world.circle, { name: one.name, group: "circle", title: JOBS[one.job].name, stage: "met", stages: [{ stage: "met", date }], since: one.since, born: one.born, origin: COUNTRY_NAMES[familyFrom(one.name)] || "", noWants: true }), card = circle.people.find(({ name }) => name === one.name);
  return card ? { world: change({ ...world, circle }, id, () => ({ circle: card.id }), date) } : { world, problem: "There is no room for more people." };
};
const MONTHS = "January February March April May June July August September October November December".split(" ");
/** What the AI is told of whoever the player talks to aboard: crew.js crewTold, or "" for anybody else. `him`: what the player is called. */
export const crewLine = (world, name, him) => { const one = hisCrew(world).find((it) => fold(it.name) === fold(name)); if (!one?.ship) return ""; const [year, month] = one.since.split("-").map(Number); return crewTold(one, { ship: one.ship === OWN_DESIGN ? "" : shipCalled(world, one.ship), player: him, since: `${MONTHS[month - 1]} ${year}` }); };

// --- What the player reads ------------------------------------------------------------------------------------------------------------------------------------------------
export const ageNow = (one, date) => ageOn(one.born, date);

// --- The part (parts.js) ------------------------------------------------------------------------------------------------------------------------------------------------
export const CREW = Object.freeze({
  key: "crew",
  nextDay: (age, from) => (!namesIn(age).some((one) => one.crew && !one.left) ? "" : isWaiting(age) ? addGameDays(from, 1) : nextMonth(from)),
  onDay: (world, day, { player }) => {
    if (!everAboard(world).some(({ left }) => !left)) return { world, happened: [] }; const now = withCrewUpToDate(world, day); if (day !== month1(day)) return { world: now.world, happened: now.rows };
    const done = monthOn(now.world, player, day); return { world: done.world, happened: [...now.rows, ...done.rows] };
  },
  // (Skill and opinions come and go by the month and are no news.)
  moved: (was, now) => {
    const had = new Map(namesIn(was).map((one) => [one.id, one])), said = [];
    for (const one of namesIn(now)) { if (!one.crew) continue; const old = had.get(one.id), job = JOBS[one.crew.job]?.name.toLowerCase(); if (!old) said.push(`${one.name} comes aboard as your ${job}`); else { if (one.left && !old.left) said.push(one.left.how === "died" ? `${one.name}, your ${job}, is dead` : `${one.name} is no longer in your crew`); else if (one.crew.ship !== old.crew?.ship && !one.left) said.push(`${one.name} is on another ship now`); if (one.circle && !old.circle) said.push(`You met ${one.name}`); } }
    return said;
  },
});
