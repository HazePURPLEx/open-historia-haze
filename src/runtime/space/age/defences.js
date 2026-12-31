/*! Open Historia — how a people guards its home world, and what comes of it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The flight there (Game/Space/fly/defence) says what happened and how it ended; here it is worked out and written down. Friends and strangers come and go as they like. The steps:
//
//   0  nothing
//   1  he has a price on his head with them, or a shot went off near their ring: they call him, and the two cannons nearest to him open. He pays, puts his weapons away or leaves, and it is over
//   2  he does none of it: a patrol comes for him. Held, he is brought to the dock and pays. Away, what he owes is a price on his head
//   3  he attacks a ship of theirs, the ring or a city: cannons, the shield and a fleet, as a battle he flies
//   4  they are at war with him: all they have. It begins with a second attack before the first is paid, and ends when it is
//
// A fleet of theirs is made of the warships they really have (powers.js), so what they lose there is gone. What he broke of the cannons and the shield is whole again after some days.
// Every number is on the Rules & AI page (rules/numbers.js SPACE_DEFENCES, "d-…"). Nothing is told to the AI, and nothing here touches what he writes as an Action. Pure.
//
// Kept in the people's row of the one record (others.js): defence { broken: [{ what ("cannon", "sea" or "shield"), n (which one), on }] }. A war is the price on his head itself (wanted.js why.what "war").
import { diffGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { creditsWhole, PER_CREDIT } from "../coins.js";
import { METRES } from "../shipSizes.js";
import { forceOf, starAt, withBattle } from "./battles.js";
import { payCredits, spaceHolds, withCreditsPaid } from "./credits.js";
import { homeOf } from "./homes.js";
import { priceBy } from "./law.js";
import { otherBy, POWERS, withKnown, withMark, withOther } from "./others.js";
import { partyRef, YOU } from "./parties.js";
import { starName } from "./powerWars.js";
import { partShips, POWER_ROWS, withPartShips } from "./powers.js";
import { warshipsAt } from "./raids.js";
import { ageOf, told, withAge } from "./record.js";
import { fleetNamed } from "./aloft.js";
import { isGone } from "./gone.js";
import { withPricePaid, withPriceSet } from "./wanted.js";

/** Whose home is guarded like that. (What stands there is their own: Game/Space/fly/defence/theirs.js.) */
export const DEFENDED = Object.freeze(["liss"]);
const list = (value) => (Array.isArray(value) ? value : []), n = (world, id) => ruleNumber(world, `d-${id}`), lengths = (kilometres) => (kilometres * 1000) / METRES, whole = (value) => Math.max(0, Math.round(value));
const others = (jobs, party) => list(jobs).filter((one) => !(one.goal?.target === YOU && one.from === party)), partsOf = (people) => POWER_ROWS[people].parts.map(({ id }) => id);

/** The warships they have at home on a day. */
export const warshipsOf = (world, people, date) => partsOf(people).reduce((sum, part) => sum + partShips(world, people, part, date), 0);
/** How many of `most` fleets they can still man, each with a flagship and its warships. */
export const fleetsLeft = (world, people, date, most) => { const each = 1 + whole(n(world, "large")); return Math.min(most, Math.floor(warshipsOf(world, people, date) / each)); };
/** What of it is broken on a day: { cannon: [numbers], sea: [numbers], shield: true or false }. */
export const brokenOf = (world, people, date) => {
  const days = n(world, "mended"), still = list(otherBy(world, people)?.defence?.broken).filter(({ on }) => on <= date && diffGameDays(on, date) < days);
  return { cannon: still.filter(({ what }) => what === "cannon").map((one) => one.n), sea: still.filter(({ what }) => what === "sea").map((one) => one.n), shield: still.some(({ what }) => what === "shield") };
};
/** What they have against him at a world: null where nobody guards it, or { people, party, name, in, war, price (what is on his head with them, or 0), broken, fleets (those that lie there to be seen, of six), open (nothing keeps him from landing) }. */
export const defenceAt = (world, place, date) => {
  const people = DEFENDED.find((one) => homeOf(one) === place); if (!people || !ruleHolds(world, "d-on") || isGone(world, place, date)) return null;
  const party = partyRef("other", people), job = priceBy(world, party, date), war = job?.why?.what === "war", broken = brokenOf(world, people, date), { parts } = POWER_ROWS[people], full = Math.max(1, parts.reduce((sum, { regions }) => sum + regions, 0) * POWER_ROWS[people].keeps);
  return { people, party, name: POWERS[people].name, in: POWER_ROWS[people].in, war, price: job?.pays.money || 0, broken, fleets: Math.min(6, Math.ceil((6 * warshipsOf(world, people, date)) / full)), open: !war || broken.shield || !(n(world, "shield") > 0) };
};
/** The numbers the flight there goes by, in its lengths and seconds. */
export const watchRules = (world) => Object.freeze({ near: lengths(n(world, "near")), answers: n(world, "answers"), patrol: whole(n(world, "patrol")), beam: lengths(n(world, "beam")), slows: Math.min(0.95, n(world, "slows") / 100), holds: n(world, "holds"), sight: lengths(n(world, "sight")), opens: Math.max(0.1, n(world, "opens")) });
/** What a shot by their ring costs, in thousandths of a credit: the same as in their city. */
export const shotFine = (world) => whole(ruleNumber(world, "city-fine-1") * PER_CREDIT);

const said = (world, date, people, says) => withAge(world, (age) => told(age, { on: date, what: "crime", id: people, says })), met = (world, people, date) => (otherBy(world, people)?.met ? world : withKnown(world, people, "met", date)), titled = (people) => `by the ring of ${POWER_ROWS[people].in}`;
/** He pays while they still only call him. `why`: "shot" or "wanted". { world, paid } or { world, problem }. */
export const withAnswerPaid = (world, player, people, why, { date }) => {
  const party = partyRef("other", people), sum = why === "shot" ? shotFine(world) : priceBy(world, party, date)?.pays.money || 0; if (why !== "shot") return { ...withPricePaid(world, player, party, { date }), paid: sum };
  if (!sum) return { world, paid: 0 }; const paid = payCredits(world, player, sum, `A fine ${titled(people)}`, date); return paid.problem ? { world, problem: paid.problem } : { world: said(paid.world, date, people, `You fired a weapon ${titled(people)} and paid ${creditsWhole(sum)} for it`), paid: sum };
};
/** Their patrol has him: he pays as far as he can, and the rest is a price on his head. { world, paid, owed, says }. */
export const withHeld = (was, player, people, why, { date }) => {
  let world = met(was, people, date); const party = partyRef("other", people), job = priceBy(world, party, date), sum = why === "shot" ? shotFine(world) : job?.pays.money || 0, has = spaceHolds(world, player), paid = has === null || !Number.isFinite(has) ? sum : Math.min(sum, Math.floor(Math.max(0, has))), owed = sum - paid;
  if (paid) world = withCreditsPaid(world, player, { amount: paid, text: why === "shot" ? `A fine ${titled(people)}` : `The price on your head, to ${POWER_ROWS[people].in}`, date }).world;
  if (why !== "shot") world = withAge(world, ({ jobs }) => ({ jobs: others(jobs, party) }));
  if (owed > 0) world = withPriceSet(world, party, why === "shot" ? "crime" : job.why.what, date, { sum: owed, wide: Boolean(job?.wide) }).world;
  const says = `The patrol of ${POWER_ROWS[people].in} brought you in${paid ? `, and you paid ${creditsWhole(paid)}` : ""}${owed > 0 ? `. ${creditsWhole(owed)} stay as a price on your head` : ""}`; return { world: said(world, date, people, says), paid, owed, says };
};
/** He got away from them. (Whoever was wanted is wanted as before.) { world, owed, says }. */
export const withSlipped = (was, people, why, { date }) => {
  const sum = why === "shot" ? shotFine(was) : 0; if (!sum) return { world: was, owed: 0, says: "You got away" };
  const { world } = withPriceSet(met(was, people, date), partyRef("other", people), "crime", date, { sum }), says = `You fired a weapon ${titled(people)} and got away. ${creditsWhole(sum)} are on your head for it`; return { world: said(world, date, people, says), owed: sum, says };
};

/**
 * The battle an attack on them is, as withBattle and the battle itself (Game/Space/fly/battle) take it. `cannons`, `seas`: the numbers of theirs from the nearest to the furthest, as the flight has them.
 * `defends`: { cannons, seas (those that take part), shield (what it holds, 0 for none), fleets }.
 */
export const attackOf = (world, at, { place, date, cannons = [], seas = [] }) => {
  const again = at.war || (at.price > 0 && ruleHolds(world, "d-war") && ["attack", "war"].includes(priceBy(world, at.party, date)?.why?.what)), war = Boolean(again), star = starAt(place);
  const takes = cannons.filter((one) => !at.broken.cannon.includes(one)).slice(0, whole(n(world, war ? "cannons-war" : "cannons"))), sea = war && ruleHolds(world, "d-sea") ? seas.filter((one) => !at.broken.sea.includes(one)) : [], fleets = fleetsLeft(world, at.people, date, whole(n(world, war ? "fleets-war" : "fleets"))), large = whole(n(world, "large")), small = whole(n(world, "small"));
  const ships = { ...(fleets ? { flagship: fleets } : {}), ...(fleets && large ? { warship: fleets * large } : {}), ...(fleets && small ? { fighter: fleets * small } : {}), ...(takes.length ? { cannon: takes.length } : {}), ...(sea.length ? { sea: sea.length } : {}) }, his = warshipsAt(world, star, date).filter(({ id }) => fleetNamed(world, id));
  return { what: "war", id: `${at.people}:defence`, key: "defence", kind: "defence", people: at.people, step: war ? 4 : 3, war, star, place, at: starName(star), fleets: his.map(({ id }) => id), defends: { cannons: takes, seas: sea, shield: at.broken.shield ? 0 : n(world, "shield"), fleets }, sides: [{ party: YOU, name: his.map(({ name }) => name).join(", "), mends: true, ...forceOf(world, his, date, { beside: true }) }, { party: at.party, name: at.name, ships, lead: fleets ? "flagship" : "", guns: 1, shield: 1 }] };
};
/** What such a battle goes by, beside battles.js battleRules. */
export const defenceRules = (world) => ({ opens: Math.max(0.1, n(world, "opens")), aims: n(world, "aims"), shieldMends: n(world, "shield-mends"), cannon: { hull: n(world, "cannon-holds"), harm: n(world, "harm"), every: n(world, "every"), reach: lengths(n(world, "reach")) }, sea: { hull: n(world, "sea-holds"), harm: n(world, "sea-harm"), every: n(world, "sea-every"), reach: lengths(n(world, "sea-reach")) } });

/**
 * It has ended, or he left it (`result.how` "away"): { world, row, battle, wakes, won, war }, as bands.js withFought gives it. `result`: battle.js battleOf, with `broken`: [{ what, n }], the cannons he broke, and the shield.
 * Won or lost they put a price on his head for the attack; the warships they lost are gone, and what he broke stays broken for some days.
 */
export const withDefended = (was, player, { fight, result, ship = "" }, date) => {
  const { people } = fight, party = partyRef("other", people), left = result.how === "away", known = met(was, people, date), done = left ? { world: known, row: { id: fight.id, money: 0 }, wakes: null } : withBattle(known, player, { fight, result, ship }, date), won = !left && result.won === YOU, downed = result.sides?.[1]?.downed || {};
  let world = done.world, lost = (downed.flagship || 0) + (downed.warship || 0); for (const part of partsOf(people)) { const goes = Math.min(lost, partShips(world, people, part, date)); if (goes > 0) { world = withPartShips(world, people, part, -goes, date); lost -= goes; } }
  const broken = list(result.broken), days = n(world, "mended"); if (broken.length) world = withOther(world, people, ({ defence }) => ({ defence: { ...defence, broken: [...list(defence?.broken).filter((one) => diffGameDays(one.on, date) < days && !broken.some(({ what, n: which }) => what === one.what && which === one.n)), ...broken.map(({ what, n: which = 0 }) => ({ what, n: which, on: date }))] } }));
  const price = whole(n(world, "price") * PER_CREDIT); if (price) world = withPriceSet(world, party, fight.war ? "war" : "attack", date, { sum: price }).world;
  const worth = ruleNumber(world, "o-far-against"), years = ruleNumber(world, "o-far-both"); if (worth && years) world = withMark(world, people, "fought", -worth, date, Math.round(years * 12));
  const on = fight.war ? `${POWER_ROWS[people].name} are at war with you. ` : "", says = `${on}You ${fight.war ? "fought" : "attacked"} ${POWER_ROWS[people].in} at their home world and ${left ? "got away" : won ? "won" : "lost"}${broken.some(({ what }) => what === "shield") ? ". Their shield is broken" : ""}`, row = { on: date, what: "powers", id: done.row.id, place: fight.place, says };
  return { world: withAge(world, (age) => told(age, row)), row, battle: done.row, wakes: done.wakes, won, war: fight.war };
};
