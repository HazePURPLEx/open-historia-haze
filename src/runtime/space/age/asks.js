/*! Open Historia — his answer to what a country asks of him in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Rides and room at his base are kept with what countries ask (programmes.js). Power and metal are sold as they are from the page itself (sales.js),
// with the price and the record of those: here an ask of either is met by that very sale. (In a file of its own: sales.js asks for his ships and his
// money, and programmes.js is asked for by files those ask for.) Pure.
import { asksOf, KINDS, withAnswer, withoutAsk } from "./programmes.js";
import { moreMonth, priceOfStation, withSale } from "./sales.js";

// `answer`: "sell", "give" (nothing of what is sold by sales.js) or "no". { world } or { world, problem }.
export const withAskAnswered = (world, player, id, answer, when) => {
  const one = asksOf(world).find((each) => each.id === id);
  if (!one || !KINDS[one.kind].sale || answer !== "sell") return withAnswer(world, id, answer, when);
  const done = withSale(world, player, { country: one.country, what: one.kind }, when);
  return done.problem ? { world, problem: done.problem } : withoutAsk(done.world, id);
};
// What selling it comes to: { cost } to build, and { month } from it. Metal is neither: it is worth what they come to need him for it.
export const askTerms = (world, one, date) => (one.kind === "power" ? { cost: priceOfStation(world, date), month: moreMonth(world, one.country) } : { cost: 0, month: KINDS[one.kind].month });
