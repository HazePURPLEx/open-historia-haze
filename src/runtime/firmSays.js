/*! Open Historia — why a business of his earns, loses or has stopped growing, in a sentence © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// His card had every figure of a business and no reason for any of them: a café short of customers and an app with too many people both said
// only that they lost money, and one that had stopped growing said nothing at all (docs/integration/business-again/README.md). This is the
// one place that says why, by the sums the money itself is worked out with (ventures.js): his card, his company's page and his phone ask it.
//
//   firmSays(venture, { owners, routines, held })   { key, losing, says } or null where there is nothing to explain
//
// `held`: what the one who pays for it has now, or null where nothing is ever taken. Pure.
import { EARNING_STAGES, GROWING_STAGES, SITE_FULL, boostOf, businessTrade, expectedMonthly, isClientWork, isPlace, monthlyIncome, priceOver, reachOf, staffCover, unitOf, withAiStaff } from "./ventures.js";

const count = (value) => Math.round(value).toLocaleString("en-GB");
const pounds = (value) => `£${count(value)}`;
// About so many of them: to two figures, as nobody counts customers to the last one.
const about = (value) => count(value < 100 ? Math.ceil(value) : Number(value.toPrecision(2)));
export const howLong = (months) => (months < 0.8 ? `${Math.max(1, Math.round(months * 4.3))} week${Math.round(months * 4.3) > 1 ? "s" : ""}` : months < 23 ? `${Math.round(months)} month${Math.round(months) > 1 ? "s" : ""}` : `${Math.round(months / 12)} years`);
// (Those there are firms of its trade for sale: firmsForSale.js.)
const RIVALS = new Set(["app", "game", "shop"]);
const people = (venture) => unitOf(venture).replace(/ a month$/, "");

// How many customers pay for what it costs to run as it is now: Infinity where no number of them would.
export const paysItsWayFrom = (venture, owners = null) => {
  const boost = boostOf(venture, owners), now = businessTrade(venture, 30, venture.audience, { boost }), costs = boost.costs || 1, many = 10000;
  const each = businessTrade({ ...venture, staff: null, capacity: 0 }, 30, many, { boost }), brings = (each.revenue - each.making * costs) / many;
  return brings > 0 ? ((now.wages + now.rent + now.promo + (venture.costs || 0)) * costs) / brings : Infinity;
};

const STILL = 0.005; // (gaining under one in two hundred a month is standing still)
export const firmSays = (saved, { owners = null, routines = null, held = null, money = pounds } = {}) => {
  const venture = withAiStaff(saved, routines);
  if (!EARNING_STAGES.includes(venture.stage)) return null;
  const boost = boostOf(venture, owners), makes = monthlyIncome(venture, boost) - (venture.costs || 0) * (boost.costs || 1), who = people(venture), place = isPlace(venture), client = isClientWork(venture);
  const grows = GROWING_STAGES.includes(venture.stage) ? expectedMonthly(venture, { routines, boost }) : 0, room = reachOf(venture) || Infinity, said = (key, says) => ({ key, losing: makes < 0, says });
  if (makes < -0.5) {
    if (place && !(Number(venture.staff) > 0)) return said("empty", `Nobody works there, so hardly anybody comes, and it costs ${money(-makes)} a month to keep. Take on staff again, or close it.`);
    const from = paysItsWayFrom(venture, owners);
    if (!Number.isFinite(from) || from > room * 1.02) return said("never", place ? "Even full it would lose money: it charges too little for its staff and its rent."
      : client ? "Its people cost more than their clients pay, even with all the clients they can look after. Charge more, or pay less."
      : `However many ${who} it has, they bring in less than it costs to run. Charge more, or spend less on it.`);
    const months = grows > 0 ? (from - venture.audience) / grows : Infinity, lasts = Number.isFinite(held) && held !== null ? held / -makes : Infinity;
    return said("early", [`It pays its way from ${from <= 1 ? `1 ${who.replace(/s$/, "")}` : `about ${about(from)} ${who}`}${months < 60 ? `, in about ${howLong(Math.max(0.2, months))} at this pace` : ""}.`,
      months >= 60 ? "It isn't gaining enough of them: better quality, staff or marketing would bring more." : "",
      // (It gains as it goes, so it needs less than all of the loss it makes today for that long.)
      lasts < 0.03 ? "There's no money left to pay for it until then." : lasts < Math.min(months, 60) * 0.6 ? `What pays for it has ${money(held)}, which lasts about ${howLong(lasts)}.` : ""].filter(Boolean).join(" "));
  }
  if (!GROWING_STAGES.includes(venture.stage) || !(venture.audience > 0) || grows > venture.audience * STILL) return null;
  // (Short of staff and dear are said by themselves, on the card.)
  if (staffCover(venture, boost) < 1 || priceOver(venture) > 1.05) return null;
  const full = venture.audience / room;
  if (place) return full >= SITE_FULL ? said("full", "It has as many as it can hold. To grow, open another or buy a rival.") : said("still", `As many ${who} leave as come. Better quality keeps more of them.`);
  if (client) return full >= 0.95 ? null : said("still", `As many ${who} leave as come. Better quality keeps more of them.`);
  return full >= 0.4 ? said("full", `Most of the people it could reach there have it already. To grow, take it to another country${RIVALS.has(venture.kind) ? " or buy a rival" : ""}.`)
    : said("still", `As many ${who} leave as join. Better quality, a release or more marketing sets it growing again.`);
};
