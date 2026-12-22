/*! Open Historia — an investor's offer, decided once, wherever it is shown © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The business plan (docs/integration/business/README.md, Agent 4): an investment shown on two screens, the Investors
// tab (world.deals.offers) and a deal about it (world.deals.deals), is one offer by its id. One answer closes both; a
// yes pays the money and moves the ownership together, or does neither. A conversation alone completes nothing: this
// runs only for his own decision, after the caller's authority checks (the Investors tab, the Deals tab, an approved
// Advisor order).
//
//   resolveBusinessOffer(world, { offerId, decision: "accept" | "refuse", date, player, leader, into: "him" | "company" })
//     → { world, status: accepted | refused | alreadyResolved | needsTerms | blocked, offerId, reason }
//   The last three leave the world as it was.
//
// What a yes does, by where the money goes (`into`), said by him, never guessed:
//   into "him"      a SALE out of his own stake: he is paid, the investor holds what he gave up, nobody else changes.
//   into "company"  an ISSUE of new shares: the company is paid, the investor holds the offer's percent of the company
//                   after it, and every holder before (him, those he gave shares to, earlier investors) is diluted alike.
// The offer's percent: `basis: "company"` (every offer from now) is points of the whole company: sold, 10 of his 90
// leaves 80; issued, 90/10 becomes 81/9 and the new 10 ("Issuing 10% new equity dilutes 90/10 to 81/9 plus the new
// 10"). An offer kept before this, with none, keeps what it always did (investors.js, corporation.test.js): a part of
// his part, out of his stake alone, the money where he says (10% of his 90 is 9 points, leaving 81, nobody else's
// changed). Kept as it was, and shown so before he says yes: never reread. Pure.
import { holderFirmOf, normalizeCharacter, withGroupWorths, withMoneyIn, fortuneOf } from "./character.js";
import { acceptOffer, normalizeInvestors, refuseOffer } from "./investors.js";
import { isGameDate, diffGameDays } from "./gameDates.js";

const list = (value) => (Array.isArray(value) ? value : []);
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase();
const two = (value) => Math.round((Number(value) || 0) * 100) / 100;
const cents = two;

export const OFFER_STATUSES = Object.freeze(["accepted", "refused", "alreadyResolved", "needsTerms", "blocked"]);
const result = (world, status, offerId, reason = "") => ({ world, status, offerId: String(offerId ?? ""), reason });

const offersOf = (world) => normalizeInvestors(world?.deals).offers;
const firmOf = (world, name) => normalizeCharacter(world?.character).businesses.find((b) => !["closed", "sold"].includes(b.status) && fold(b.name) === fold(name)) || null;
// The deals that are this offer on the Deals tab: by its id, never by a party's name.
export const linkedDeals = (world, offerId) => list(world?.deals?.deals).filter((deal) => offerId && deal?.offerId === offerId);

// Who holds a company as the game keeps it: his stake (character.js), the shares he gave (investors.js gifts) and the
// investors who took a slice (an accepted offer's `share`). What none of these names is `unrecorded`.
export const ownershipOf = (world, company) => {
  const firm = firmOf(world, company);
  if (!firm) return null;
  const { gifts, offers } = normalizeInvestors(world?.deals);
  const holders = [
    ...gifts.filter((one) => fold(one.company) === fold(firm.name)).map((one) => ({ who: one.who, percent: one.percent, kind: "gift" })),
    ...offers.filter((one) => one.kind === "slice" && one.status === "accepted" && one.share > 0 && fold(one.what) === fold(firm.name)).map((one) => ({ who: one.who, percent: one.share, kind: "investor", offerId: one.id })),
  ];
  const recorded = two(firm.stake + holders.reduce((sum, one) => sum + one.percent, 0));
  return { company: firm.name, him: firm.stake, holders, unrecorded: two(Math.max(0, 100 - recorded)) };
};

// What a yes would do, worked out once, for the preview and for the yes itself: they cannot disagree.
// { operation, money, recipient, him: { before, after }, investor, holders: [{ who, before, after }] } or { needs }.
export const offerPreview = (world, offerId, { into = "" } = {}) => {
  const offer = offersOf(world).find((one) => one.id === offerId);
  if (!offer) return { needs: "noSuchOffer" };
  if (offer.kind === "whole") return { operation: "sellVenture", money: offer.money, recipient: "", venture: offer.what };
  const firm = firmOf(world, offer.what);
  if (!firm) return { needs: "noCompany" };
  const owned = ownershipOf(world, firm.name);
  if (into === "him") {
    const points = two(Math.min(firm.stake, offer.basis === "company" ? offer.percent : (firm.stake * offer.percent) / 100));
    if (!(points > 0)) return { needs: "noStake" };
    // A company under a holding of his is the holding's (character.js withHoldingWorths): its shares sold, the holding
    // is paid, into its own account. One that keeps no account has no money apart from his: he is paid.
    const holding = holderFirmOf(world.character, firm.name);
    return { operation: "sale", money: offer.money, recipient: holding ? holding.name : "him", him: { before: firm.stake, after: two(firm.stake - points) }, investor: { who: offer.who, percent: points },
      holders: owned.holders.map((one) => ({ who: one.who, before: one.percent, after: one.percent })) };
  }
  if (into === "company") {
    if (!firm.account) return { needs: "noAccount" };
    const kept = 1 - offer.percent / 100;
    // An offer from before (no basis): out of his part alone, as it always was.
    if (offer.basis !== "company") {
      return { operation: "issue", dilutes: false, money: offer.money, recipient: firm.name, him: { before: firm.stake, after: two(firm.stake * kept) }, investor: { who: offer.who, percent: two((firm.stake * offer.percent) / 100) },
        holders: owned.holders.map((one) => ({ who: one.who, before: one.percent, after: one.percent })) };
    }
    return { operation: "issue", dilutes: true, money: offer.money, recipient: firm.name, him: { before: firm.stake, after: two(firm.stake * kept) }, investor: { who: offer.who, percent: two(offer.percent) },
      holders: owned.holders.map((one) => ({ who: one.who, before: one.percent, after: two(one.percent * kept) })) };
  }
  return { needs: "into" };
};

// The world with a company's ownership as a preview says, by its records (no second register).
const withOwnership = (world, offer, preview) => {
  const c = normalizeCharacter(world.character);
  const character = { ...c, businesses: c.businesses.map((b) => (fold(b.name) === fold(offer.what) ? { ...b, stake: preview.him.after } : b)) };
  const kept = preview.dilutes ? 1 - offer.percent / 100 : 1;
  const investors = normalizeInvestors(world.deals);
  const gifts = investors.gifts.map((one) => (fold(one.company) === fold(offer.what) ? { ...one, percent: two(one.percent * kept) } : one));
  const offers = investors.offers.map((one) => {
    if (one.id === offer.id) return { ...one, status: "accepted", into: preview.recipient === "him" ? "him" : preview.recipient, share: preview.investor.percent, operation: preview.operation };
    return one.kind === "slice" && one.status === "accepted" && one.share > 0 && fold(one.what) === fold(offer.what) ? { ...one, share: two(one.share * kept) } : one;
  });
  return withGroupWorths({ ...world, character, deals: { ...(world.deals || {}), gifts, offers } });
};

// The copies on the Deals tab follow the offer: refused, they are declined; taken, they are signed with no money of
// their own (it was paid once, here). Only those linked by id; any other deal with the same party stays as it is.
const withLinkedDeals = (world, offerId, { date, accepted, text }) => {
  const deals = list(world.deals?.deals).map((deal) => {
    if (deal?.offerId !== offerId || deal.status !== "talking") return deal;
    const history = [...list(deal.history), { date, text }];
    if (!accepted) return { ...deal, status: "declined", ready: false, history };
    const { pay: _pay, ...rest } = deal;
    return { ...rest, status: "accepted", signed: date, ready: false, next: null, offers: {}, history };
  });
  return { ...world, deals: { ...(world.deals || {}), deals } };
};

// Whether his money moved by exactly that much: where he keeps a Fortune the game can read, it must have.
const paidHim = (before, after, player, money) => {
  const was = fortuneOf(before, player);
  if (!Number.isFinite(was) || was === null) return true;
  return Math.abs(cents(fortuneOf(after, player) - was) - cents(money)) < 0.01;
};

export const resolveBusinessOffer = (world, { offerId = "", decision = "", date = "", player = "", leader = "", into = "" } = {}) => {
  const offer = offersOf(world).find((one) => one.id === offerId);
  if (!offer) return result(world, "blocked", offerId, "noSuchOffer");
  if (offer.status !== "offered") return result(world, "alreadyResolved", offerId, offer.status);
  if (!["accept", "refuse"].includes(decision)) return result(world, "blocked", offerId, "decision");
  if (isGameDate(date) && offer.until && diffGameDays(offer.until, date) > 0) return result(world, "blocked", offerId, "expired");
  if (decision === "refuse") {
    const refused = withLinkedDeals(refuseOffer(world, offer.id, { date }), offer.id, { date, accepted: false, text: `He refused ${offer.who}'s offer` });
    return result(refused, "refused", offer.id);
  }
  const preview = offerPreview(world, offer.id, { into });
  if (preview.needs) return result(world, preview.needs === "into" || preview.needs === "noAccount" ? "needsTerms" : "blocked", offer.id, preview.needs);
  if (preview.operation === "sellVenture") {
    const sold = acceptOffer(world, offer.id, { date, player, leader });
    const now = normalizeInvestors(sold.deals).offers.find((one) => one.id === offer.id);
    if (now?.status !== "accepted") return result(world, "blocked", offer.id, "noVenture");
    return result(withLinkedDeals(sold, offer.id, { date, accepted: true, text: `Sold to ${offer.who} for ${offer.money}` }), "accepted", offer.id);
  }
  // The money first: where it does not move exactly, nothing does.
  const text = preview.operation === "sale" ? `${offer.who}: ${preview.investor.percent}% of ${offer.what} sold` : `${offer.who}: ${preview.investor.percent}% of ${offer.what} in new shares`;
  const toHim = preview.recipient === "him";
  const paid = withMoneyIn(world, player, toHim
    ? { amount: offer.money, text, date, taxable: true }
    : { amount: offer.money, text, date, company: preview.recipient, taxable: false });
  if (cents(paid.paid) !== cents(offer.money) || (!toHim && !paid.company) || (toHim && !paidHim(world, paid.world, player, offer.money))) {
    return result(world, "blocked", offer.id, "payment");
  }
  const owned = withOwnership(paid.world, offer, preview);
  return result(withLinkedDeals(owned, offer.id, { date, accepted: true, text: `Settled through ${offer.who}'s offer: ${text}` }), "accepted", offer.id);
};

// A deal on the Deals tab made the copy of an offer, by the offer's id (never a name): it then follows the offer.
// Only an offer still open, and a deal still being talked about.
export const linkDealToOffer = (world, dealId, offerId) => {
  const offer = offersOf(world).find((one) => one.id === offerId && one.status === "offered");
  const deal = list(world?.deals?.deals).find((one) => one?.id === dealId && one.status === "talking");
  if (!offer || !deal || (deal.offerId && deal.offerId !== offerId)) return world;
  return { ...world, deals: { ...world.deals, deals: world.deals.deals.map((one) => (one === deal ? { ...one, offerId } : one)) } };
};
