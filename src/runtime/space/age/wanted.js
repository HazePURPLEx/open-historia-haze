/*! Open Historia — a price on the player's own head: what puts one there, and how it goes again © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// It is a job like any other (jobs.js), in the same list, about the player: `goal.target` is "you". So whoever flies up there can take it as the player takes theirs; nobody
// does yet. One from each party at the most: a second crime makes it higher and starts its time again.
//
//   why.what   "found" (police found loads aboard), "caught" (by a patrol, smuggling), "raid" (brought down a ship of theirs) "crime" (done in a city of theirs, crimes.js) or "escaped" (out of their prison, prison.js)
//   wide       everybody who keeps a law looks for the player for it, not only whoever put it there. Paid once, it is gone everywhere
//   stays      it never runs out, and nobody takes money for it: only being caught ends it
//
// While it stands, that party's stations don't let the player in, but for free ones (stations.js letsIn, by law.js priceBy). It goes when it is paid, or in time.
// Nothing is taken from anybody by itself. Its numbers are on the Rules & AI page (rules/numbers.js SPACE_JOBS). Nothing here is told to the AI. Pure.
import { addGameDays } from "../../gameDates.js";
import { ruleHolds, ruleNumber } from "../../rules/numbers.js";
import { payCredits } from "./credits.js";
import { placesNow, priceBy } from "./law.js";
import { partyOf, YOU } from "./parties.js";
import { ownShipPrice } from "./pilot.js";
import { sumSaid } from "./pirates.js";
import { ageOf, told, withAge, withAgeOn } from "./record.js";

const NUMBER = Object.freeze({ found: "j-price-caught", caught: "j-price-caught", raid: "j-price-raid" }), NEVER = "9999-12-31";
const list = (value) => (Array.isArray(value) ? value : []), two = (value) => (value > 0 ? Number(value.toPrecision(2)) : 0);
const others = (jobs, party) => list(jobs).filter((one) => !(one.goal?.target === YOU && one.from === party));

/** Whoever's law was broken puts a price on the player: { world, row }, `row` what is told of it, or null where there is none to put. `sum`: how much, where it isn't a part of what a ship costs. */
export const withPriceSet = (world, party, what, date, { sum = null, wide = false, stays = false } = {}) => {
  const more = sum ?? two((ownShipPrice(world) * ruleNumber(world, NUMBER[what])) / 100), who = party && party !== YOU ? partyOf(world, party) : null; if (!who || !more) return { world, row: null };
  const had = priceBy(world, party, date), at = placesNow(world, date).filter((one) => one.party === party).sort((a, b) => b.people - a.people || a.id.localeCompare(b.id))[0];
  const job = { id: `price:${party}`, kind: "hunt", from: party, at: at?.id || "", why: { what, id: party }, on: date, until: !stays && !had?.stays && ruleHolds(world, "j-price-years") ? addGameDays(date, Math.max(1, Math.round(ruleNumber(world, "j-price-years") * 365.25))) : NEVER, state: "open", by: "", goal: { do: "down", target: YOU }, pays: { money: more + (had?.pays.money || 0) }, law: "", marks: [], ...(wide || had?.wide ? { wide: true } : {}), ...(stays || had?.stays ? { stays: true } : {}) };
  const row = { on: date, what: "price", id: party, says: `${who.name} ${had ? "raised the price on your head to" : "put a price on your head,"} ${sumSaid(job.pays.money)}` };
  return { world: withAge(world, (age) => ({ jobs: [...others(age.jobs, party), job], ...told(age, row) })), row };
};
/** One that stays, gone all the same: they have the player again. */
export const withoutPrice = (world, party) => (list(ageOf(world).jobs).some((one) => one.stays && one.from === party && one.goal?.target === YOU) ? withAge(world, ({ jobs }) => ({ jobs: others(jobs, party) })) : world);
/** The player pays it, from wherever they are: { world } or { world, problem }. */
export const withPricePaid = (world, player, party, { date }) => {
  const job = priceBy(world, party, date); if (!job) return { world, problem: "There is no price on your head there any more." }; if (job.stays) return { world, problem: "They take no money for this one. It stays until they have you again." };
  const paid = payCredits(world, player, job.pays.money, `The price on your head, to ${partyOf(world, party)?.name || "its owner"}`, date); if (paid.problem) return { world, problem: paid.problem };
  return { world: withAgeOn(paid.world, date, ({ jobs }) => ({ jobs: others(jobs, party) })) };
};
/** What there is for the history of changes, from two records (parts.js `moved`). */
export const priceMoved = (was, now) => {
  const of = (age) => new Map(list(age.jobs).filter((one) => one.goal?.target === YOU).map((one) => [one.from, one.pays.money])), had = of(was), has = of(now);
  return [...[...has].filter(([party, money]) => !(had.get(party) >= money)).map(([party]) => (had.has(party) ? "The price on your head is higher" : "There is a price on your head")), ...[...had.keys()].filter((party) => !has.has(party)).map(() => "A price on your head is gone")];
};
/** All there are, the highest first. */
export const pricesOn = (world, date) => list(ageOf(world).jobs).filter((one) => one.goal?.target === YOU && one.until > date).sort((a, b) => b.pays.money - a.pays.money || a.id.localeCompare(b.id));
