/*! Open Historia — his deals, and what he has settled © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "DO 1-2" (HazePURPLEx, 2026-12-17). A partnership with Booking.com ran a fortnight of his game with its price, its
// market, its exclusive and its deadline nowhere but in the chat, until he asked his Advisor what she even wanted; and
// "it won't be free" had to be said again and again. world.deals keeps both:
//
//   deals      [{ id, with, about, venture, status, turn, ready, terms: [{ point, his, theirs }], offers: { his, theirs },
//              next: { date, what }, into, starts, ends, signed, pay, once, notes, history: [{ date, text }] }]
//              status   talking; accepted (signed, and paid by the game); declined (he walked away); off (they did); ended;
//                       quiet (talks nobody touched for a year: his "Yes", 2026-12-24; a word from him opens it again)
//              moved    the last day it was changed, where its history doesn't say
//              turn     whose move it is: "him" or "them"; `ready`: they have said yes to his terms, and he has yet to
//              offers   the money as each would have it: { once, amount, every, rate, per, volume, out } (volume: how many
//                       a month; out: he is the one who pays)
//              pay      the money as signed
//              shows    whether they put it in front of their own customers, and how big they are (PARTNER_SIZES): what
//                       brings its venture people every skip while it is signed; `brought`: how many so far
//   press      his interviews and showings (press.js)
//   decisions  [{ id, what, date }]: what he has settled, in his own words, read last before every reply
//
// Only he accepts, refuses, counters or settles anything: from the card, or by telling his Advisor. A time skip moves
// the other side alone, and the records' check signs nothing. Pure.
import { keptOf, noneTooMany } from "./rules/numbers.js";
import { saidWhen } from "./saidDay.js";
import { keepLive } from "./keepLive.js";
import { lineBody, taggedLine, wordLine } from "./recordLine.js";
import { daysSaid, diffGameDays, isGameDate, normalizeGameDate } from "./gameDates.js";
import { withMoneyIn, withMoneyOut } from "./character.js";
import { scheduleOf as readSchedule } from "./paySchedule.js";
import { parseAmount, sumEvery, sumPer } from "./amounts.js";
import { canJoin, takeUp, withJoined } from "./ventureReach.js";
import { applyInvestorOps, isInvestorLine, normalizeInvestors, readInvestorLines } from "./investors.js";
import { applyPressOps, isPressLine, normalizePress, normalizeOfficerLeft, normalizePressOfficer, readPressLines } from "./press.js";
import { sumsOf, withStatPushes, withSumsYours } from "./countrySums.js";
import { contractCountries, contractSaid, stoppedBetween } from "./stateContracts.js";
import { beforeLaunch, normalizeVentures, payerOf, venturesOwners } from "./ventures.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 200) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, most).trim();
const fold = (value) => oneLine(value, 300).toLowerCase();
const dateOf = (value) => { const said = oneLine(value, 20); return isGameDate(said) ? normalizeGameDate(said) : ""; };
const cents = (value) => Math.round((Number(value) || 0) * 100) / 100;
const yes = (value) => value === true || /^(yes|true|y|agreed|accepted?)$/i.test(String(value ?? "").trim());
const numberOf = (value) => {
  const said = String(value ?? "").trim().toLowerCase();
  const pence = said.match(/^([\d.,]+)\s*p(?:ence)?\b/);
  if (pence) return Number(pence[1].replace(/,/g, "")) / 100;
  // ("£1.2 million", "3bn": the whole of it. Else the first number in what is said, "£10k up front".)
  const whole = parseAmount(said);
  if (Number.isFinite(whole)) return whole;
  const found = said.replace(/[,£$€]/g, "").replace(/\d+(?:\.\d+)?\s*(?:%|percent\b)/g, "").match(/-?\d+(?:\.\d+)?\s*(?:(?:k|m|mn|bn|b|thousand|million|billion)\b)?/);
  return found ? parseAmount(found[0]) : null;
};
let made = 0;
const newId = (kind) => `${kind}-${globalThis.crypto?.randomUUID?.().slice(0, 8) || `${Date.now().toString(36)}${(made += 1)}`}`;

export const DEALS_MOST = Object.freeze({ get deals() { return keptOf("m-deals"); }, terms: 14, history: 20, decisions: 60 });
export const DECISION_MOST = 200;
export const DEAL_STATUSES = Object.freeze(["talking", "accepted", "declined", "off", "ended", "quiet"]);
export const EVERY = Object.freeze({ week: 7, month: 365.25 / 12, quarter: 365.25 / 4, year: 365.25 });
const MONTH = EVERY.month;
// How long talks lie before they go quiet.
export const QUIET_DAYS = 365;
// A partner who shows his venture to its own customers, and how many of them take it up a month: of a free app at quality
// 100 (ventureReach.js takeUp).
export const PARTNER_SIZES = Object.freeze({
  small: { label: "A small firm", joins: 50 },
  national: { label: "Known across the country", joins: 500 },
  big: { label: "Known in many countries", joins: 1800 },
  global: { label: "A worldwide giant", joins: 5000 },
});
const showsOf = (value) => {
  const said = fold(value);
  if (!said || /^(no|none|nobody|not|-)/.test(said)) return "";
  if (Object.hasOwn(PARTNER_SIZES, said)) return said;
  return /giant|global|world/.test(said) ? "global" : /big|large|many|international/.test(said) ? "big" : /national|country|medium/.test(said) ? "national" : "small";
};
export const joinsAMonth = (deal, venture) => (deal?.shows && venture ? PARTNER_SIZES[deal.shows].joins * takeUp(venture) : 0);
// How often it is paid (paySchedule.js). (A school term is no schedule of a deal's.)
export const scheduleOf = (value) => { const found = readSchedule(value); return found && EVERY[found.every] ? found : null; };
// The same as an offer keeps it: `count` only where it is more than one, so one saved before counts reads as it did.
const scheduleKept = (value, count = 1) => {
  const found = scheduleOf(value);
  const each = found ? found.count * (Number(count) > 1 ? Math.round(Number(count)) : 1) : 1;
  return { every: found?.every || UNCLEAR, ...(each > 1 ? { count: each } : {}) };
};
// The days between two payments, and how it is said ("a month", "every 3 months"). 0 for one unclear.
export const everyDays = (offer) => (EVERY[offer?.every] ? EVERY[offer.every] * (offer.count || 1) : 0);
export const everyText = (offer) => (offer?.count > 1 ? `every ${offer.count} ${offer.every}s` : `a ${offer?.every}`);
// The record values for one payment ("once", "one-off"): paid on signing, never again. By the value, never its prose.
// i18n-ignore: record values, never shown.
const ONCE = new Set(["once", "one-off", "one off", "oneoff"]);
export const isOnce = (value) => ONCE.has(fold(value));
// An amount whose schedule was never given, or was given in a way the game cannot read: held, never paid, until he says
// how often (the business plan, Agent 4: "Unknown or ambiguous schedules need clarification").
export const UNCLEAR = "unclear";

// --- What is kept ------------------------------------------------------------------------------------
const normalizeOffer = (raw) => {
  if (!raw || typeof raw !== "object") return null;
  const number = (value) => Math.max(0, cents(value));
  // A single payment kept as an amount with `every: "once"` (or "one-off") is that much on signing, never a month's pay:
  // £30,000 "once" had paid £59,137.58 over two months (the business plan, 2026-12-21).
  const single = isOnce(raw.every) ? number(raw.amount) : 0;
  const offer = { once: cents(number(raw.once) + single), amount: single ? 0 : number(raw.amount), ...(single || !oneLine(raw.every, 60) ? { every: "month" } : scheduleKept(raw.every, raw.count)), rate: Math.max(0, Math.round((Number(raw.rate) || 0) * 10000) / 10000), per: oneLine(raw.per, 60), volume: Math.max(0, Math.round(Number(raw.volume) || 0)), ...(raw.out === true ? { out: true } : {}) };
  return offer.once || offer.amount || offer.rate ? offer : null;
};
const normalizeTerms = (raw) => {
  const terms = [];
  for (const entry of list(raw)) {
    const point = oneLine(entry?.point, 80);
    if (!point || terms.some((term) => fold(term.point) === fold(point))) continue;
    terms.push({ point, his: oneLine(entry.his, 240), theirs: oneLine(entry.theirs, 240) });
  }
  return terms.slice(0, DEALS_MOST.terms);
};
const normalizeDeal = (raw) => {
  const party = oneLine(raw?.with, 100);
  if (!party) return null;
  const status = DEAL_STATUSES.includes(raw.status) ? raw.status : "talking";
  const next = { date: dateOf(raw.next?.date), what: oneLine(raw.next?.what, 160) };
  const his = normalizeOffer(raw.offers?.his);
  const theirs = normalizeOffer(raw.offers?.theirs);
  const pay = status === "accepted" || status === "ended" ? normalizeOffer(raw.pay) : null;
  return {
    id: oneLine(raw.id, 60) || newId("deal"), with: party, about: oneLine(raw.about, 200), venture: oneLine(raw.venture, 80), status,
    turn: raw.turn === "them" ? "them" : "him", ...(raw.ready === true && status === "talking" ? { ready: true } : {}),
    terms: normalizeTerms(raw.terms), offers: { ...(his ? { his } : {}), ...(theirs ? { theirs } : {}) },
    ...(next.date || next.what ? { next } : {}), into: oneLine(raw.into, 100), started: dateOf(raw.started), starts: dateOf(raw.starts), ends: dateOf(raw.ends), ...(dateOf(raw.moved) ? { moved: dateOf(raw.moved) } : {}),
    ...(dateOf(raw.signed) ? { signed: dateOf(raw.signed) } : {}), ...(pay ? { pay } : {}), ...(raw.once === true ? { once: true } : {}), ...(raw.kept === true && status === "ended" ? { kept: true } : {}), earned: cents(raw.earned),
    ...(showsOf(raw.shows) ? { shows: showsOf(raw.shows) } : {}), ...(Number(raw.brought) ? { brought: Math.round(Number(raw.brought)) } : {}), ...(Number(raw.part) ? { part: Math.round(Number(raw.part) * 1000) / 1000 } : {}),
    // A government's: which country, what for and how big (stateContracts.js).
    ...(contractSaid(raw.state) ? { state: contractSaid(raw.state) } : {}),
    notes: oneLine(raw.notes, 400),
    // An investor's offer this deal is the copy of (businessOffers.js): decided there, by its id, for both.
    ...(dateOf(raw.settledThrough) ? { settledThrough: dateOf(raw.settledThrough) } : {}),
    ...(oneLine(raw.offerId, 80) ? { offerId: oneLine(raw.offerId, 80) } : {}),
    history: list(raw.history).map((row) => ({ date: dateOf(row?.date), text: oneLine(row?.text, 200) })).filter((row) => row.text).slice(-DEALS_MOST.history),
  };
};
// (A signed one goes on paying, whatever has been talked about since. One paid once on signing, and never again, is as good as over.)
const paidOnce = (deal) => deal.once === true && !deal.pay?.amount && !deal.pay?.rate && !deal.shows && !deal.state;
const dealGoes = (deal) => (deal.status === "accepted" ? (paidOnce(deal) ? 2 : 0) : ["talking", "quiet"].includes(deal.status) ? 2 : 1);
const onlyKept = (record) => Object.fromEntries(Object.entries(record).filter(([, rows]) => rows.length));
export const normalizeDeals = (raw) => {
  const deals = [];
  for (const entry of list(raw?.deals)) {
    const deal = normalizeDeal(entry);
    if (deal && !deals.some((kept) => kept.id === deal.id)) deals.push(deal);
  }
  const decisions = [];
  for (const entry of list(raw?.decisions)) {
    const what = oneLine(entry?.what, DECISION_MOST);
    if (!what || decisions.some((kept) => fold(kept.what) === fold(what))) continue;
    decisions.push({ id: oneLine(entry.id, 60) || newId("dec"), what, date: dateOf(entry.date) });
  }
  return { deals: keepLive(deals, DEALS_MOST.deals, dealGoes), decisions: decisions.slice(-DEALS_MOST.decisions), press: normalizePress(raw?.press),
    // The big moments that have come to him, each once (moments.js); his investors and his shares (investors.js).
    ...(list(raw?.moments).length ? { moments: [...new Set(list(raw.moments).map((key) => oneLine(key, 40)))] } : {}), ...onlyKept(normalizeInvestors(raw)),
    // His press officer (press.js).
    ...(normalizePressOfficer(raw?.pressOfficer) ? { pressOfficer: normalizePressOfficer(raw.pressOfficer) } : {}),
    ...(normalizeOfficerLeft(raw?.pressOfficerLeft) ? { pressOfficerLeft: normalizeOfficerLeft(raw.pressOfficerLeft) } : {}) };
};
export const keepsDeals = (world) => { const kept = normalizeDeals(world?.deals); return kept.deals.length > 0 || kept.decisions.length > 0 || kept.press.length > 0 || Boolean(kept.offers || kept.floats || kept.seeking || kept.pressOfficer); };
const OPEN = (deal) => deal.status === "talking";
const QUIET = (deal) => deal.status === "quiet";
const lastMoved = (deal) => [deal.started, deal.moved, ...deal.history.map((row) => row.date)].filter(isGameDate).reduce((last, day) => (!last || diffGameDays(last, day) > 0 ? day : last), "");
// Talks nobody has touched for a year, with nothing due, go quiet: off what everybody is told, kept in his list as they stood. (One with
// no day of its own is counted from this one. The copy of an investor's offer has a last day already.)
const gone = (deal, to) => {
  if (!OPEN(deal) || deal.offerId || (deal.next?.date && diffGameDays(to, deal.next.date) > 0)) return deal;
  const last = lastMoved(deal);
  if (!last) return { ...deal, moved: to };
  return diffGameDays(last, to) >= QUIET_DAYS ? { ...deal, status: "quiet", ready: false, next: null, history: [...deal.history, { date: to, text: "It went quiet" }] } : deal;
};

// --- What he does with one ---------------------------------------------------------------------------
const changed = (record, id, change) => {
  const kept = normalizeDeals(record);
  return normalizeDeals({ ...kept, deals: kept.deals.map((deal) => (deal.id === id ? { ...deal, ...change(deal) } : deal)) });
};
const told = (deal, date, text) => [...deal.history, { date, text }];
export const withDeal = (record, values, { date = "" } = {}) => {
  const kept = normalizeDeals(record);
  const at = kept.deals.findIndex((deal) => deal.id === values?.id);
  return noneTooMany({ deals: "m-deals" }, kept, normalizeDeals({ ...kept, deals: at >= 0 ? kept.deals.map((deal, index) => (index === at ? { ...deal, ...values } : deal)) : [...kept.deals, { started: date, ...values, id: values?.id || newId("deal") }] }));
};
export const withoutDeal = (record, id) => { const kept = normalizeDeals(record); return { ...kept, deals: kept.deals.filter((deal) => deal.id !== id) }; };
// He takes it up again, where it was left.
export const pickUp = (record, id, { date = "" } = {}) => changed(record, id, (deal) => (QUIET(deal) ? { status: "talking", history: told(deal, date, "He took it up again") } : {}));
// Signed: on their terms, or on his where they have said yes to them. Each point then stands as agreed, and the money with it.
export const acceptDeal = (record, id, { date = "", on = "" } = {}) => changed(record, id, (deal) => {
  // The copy of an investor's offer is taken only there, its money and its shares together (resolveBusinessOffer).
  if (!OPEN(deal) || deal.offerId) return {};
  const mine = on ? on === "his" : deal.ready === true;
  const agreed = (term) => (mine ? term.his || term.theirs : term.theirs || term.his);
  const pay = mine ? deal.offers.his || deal.offers.theirs : deal.offers.theirs || deal.offers.his;
  // Never signed on money that does not say how often it is paid: he is asked first (needsSchedule).
  if (unclearOffer(pay)) return {};
  return { status: "accepted", signed: date, ready: false, next: null, terms: deal.terms.map((term) => ({ ...term, his: agreed(term), theirs: agreed(term) })), ...(pay ? { pay } : {}), history: told(deal, date, `He signed, on ${mine ? "his own" : "their"} terms`) };
});
// Whether signing it waits on how often its money is paid: the offer it would be signed on has an unclear schedule.
export const needsSchedule = (record, id, { on = "" } = {}) => {
  const deal = normalizeDeals(record).deals.find((one) => one.id === id);
  if (!deal || !OPEN(deal)) return false;
  const mine = on ? on === "his" : deal.ready === true;
  return unclearOffer(mine ? deal.offers.his || deal.offers.theirs : deal.offers.theirs || deal.offers.his);
};
// His answer: his side of any of the points, and of the money; it is then their move.
export const counterDeal = (record, id, { terms = [], offer = null, date = "" } = {}) => changed(record, id, (deal) => {
  if (!OPEN(deal)) return {};
  const mine = new Map(list(terms).map((term) => [fold(term.point), oneLine(term.his, 240)]));
  const points = deal.terms.map((term) => (mine.has(fold(term.point)) ? { ...term, his: mine.get(fold(term.point)) } : term));
  const moved = points.filter((term, index) => term.his !== deal.terms[index].his).map((term) => `${term.point}: ${term.his}`);
  const money = offer ? normalizeOffer(offer) : null;
  return { terms: points, offers: { ...deal.offers, ...(money ? { his: money } : {}) }, turn: "them", ready: false, history: told(deal, date, `He countered${moved.length ? `: ${moved.join("; ")}` : money ? `: ${offerText(money)}` : " with his terms"}`) };
});
// The investor's offer a deal is the copy of (businessOffers.js), set as it now stands: kept in the same record.
const withLinkedOffer = (record, deal, status) => (deal?.offerId
  ? normalizeDeals({ ...record, offers: list(record.offers).map((offer) => (offer.id === deal.offerId && offer.status === "offered" ? { ...offer, status } : offer)) })
  : record);
// Walking away from the copy of an investor's offer refuses the offer: one answer, both screens.
export const walkAway = (record, id, { date = "" } = {}) => {
  const deal = normalizeDeals(record).deals.find((one) => one.id === id);
  const done = changed(record, id, (one) => (OPEN(one)
    ? { status: "declined", ready: false, next: null, history: told(one, date, "He walked away") }
    : one.status === "accepted" ? { status: "ended", ends: date, history: told(one, date, "He ended it") } : {}));
  return deal && OPEN(deal) ? withLinkedOffer(done, deal, "refused") : done;
};

export const withDecision = (record, what, { date = "", id = "" } = {}) => {
  const kept = normalizeDeals(record);
  return normalizeDeals({ ...kept, decisions: id ? kept.decisions.map((entry) => (entry.id === id ? { ...entry, what, date: date || entry.date } : entry)) : [...kept.decisions, { what, date }] });
};
export const withoutDecision = (record, id) => { const kept = normalizeDeals(record); return { ...kept, decisions: kept.decisions.filter((entry) => entry.id !== id) }; };

// --- Its money ----------------------------------------------------------------------------------------
const figure = (value) => Number(value || 0).toLocaleString("en-GB", { maximumFractionDigits: 2 });
// What an offer is worth a month, its one-off payment apart.
export const monthlyOf = (offer) => (offer ? cents((offer.amount && everyDays(offer) ? (offer.amount * MONTH) / everyDays(offer) : 0) + offer.rate * offer.volume) : 0);
// Whether its money waits on how often it is paid: an amount with no schedule the game can read.
export const unclearOffer = (offer) => Boolean(offer?.amount) && !EVERY[offer.every];
export const offerText = (offer, fmt = figure) => (offer ? [
  offer.once ? `${fmt(offer.once)} on signing` : "",
  offer.amount ? (EVERY[offer.every] ? `${fmt(offer.amount)} ${everyText(offer)}` : `${fmt(offer.amount)} (how often not yet said)`) : "",
  offer.rate ? `${fmt(offer.rate)} per ${offer.per || "use"}${offer.volume ? `, about ${figure(offer.volume)} a month` : ""}` : "",
].filter(Boolean).join(" + ") : "");
// A period of it: what each signed deal pays, for the days it stood in it, and one that ran out marked so.
// { deals: the record, payments: [{ id, with, amount, days, into, out }], notes }
// `isOut(venture)`: whether the venture a deal is about is out yet, with nothing to pay by use until it is.
// `joins(deal, days)`: the people it brought its venture in them, where it shows it to its customers: each counts once as
// the use it is paid by, instead of the number guessed on the card.
export const settleDeals = (record, from, to, { isOut = () => true, joins = () => null, salaried = () => false } = {}) => {
  const kept = normalizeDeals(record);
  const payments = [];
  const notes = [];
  if (!isGameDate(from) || !isGameDate(to)) return { deals: kept, payments, notes };
  const later = (a, b) => (isGameDate(b) && diffGameDays(a, b) > 0 ? b : a);
  const deals = kept.deals.map((deal) => {
    if (deal.status !== "accepted" || to < from || (deal.settledThrough && deal.settledThrough >= to)) return deal;
    let next = { ...deal, settledThrough: to };
    const start = later(later(later(from, deal.settledThrough), deal.signed), deal.starts);
    const end = isGameDate(deal.ends) && diffGameDays(deal.ends, to) > 0 ? deal.ends : to;
    const days = Math.max(0, diffGameDays(start, end) || 0);
    const started = !deal.starts || diffGameDays(deal.starts, to) >= 0;
    const first = deal.pay?.once && !deal.once && started ? deal.pay.once : 0;
    const came = days > 0 ? joins(deal, days) : null;
    if (came) {
      next.brought = (next.brought || 0) + came.gained;
      next.part = came.part;
      if (came.gained > 0) notes.push(`${came.venture}: ${figure(came.gained)} more through ${deal.with}`);
      if (next.pay?.rate) next.pay = { ...next.pay, volume: Math.round((came.gained * MONTH) / days) };
    }
    const byUse = came ? deal.pay?.rate * came.gained : isOut(deal.venture) ? (monthlyOf({ ...deal.pay, amount: 0 }) * days) / MONTH : 0;
    // (A loan is paid out as it is signed, and pays him from then on: two payments, one each way.)
    const lent = deal.state?.does === "loan" && first > 0 && !salaried(deal.with);
    if (lent) { payments.push({ id: deal.id, with: deal.with, venture: deal.venture, amount: first, days: 0, into: deal.into, out: true }); next.earned = cents(next.earned - first); }
    const amount = deal.pay && !salaried(deal.with) ? cents((lent ? 0 : first) + (monthlyOf({ ...deal.pay, rate: 0 }) * days) / MONTH + byUse) : 0;
    if (first) next.once = true;
    if (amount > 0) {
      const out = deal.pay.out === true && deal.state?.does !== "loan";
      payments.push({ id: deal.id, with: deal.with, venture: deal.venture, amount, days, into: deal.into, out });
      next.earned = cents(next.earned + (out ? -amount : amount));
    }
    if (isGameDate(deal.ends) && diffGameDays(deal.ends, to) >= 0) {
      next = { ...next, status: "ended", kept: true, history: told(next, deal.ends, "It ran its course") };
      notes.push(`The deal with ${deal.with} has run out`);
    }
    return next;
  });
  // (A next step whose day the period reached has been: it was told as still due at every skip after, BUGS.md B-57.)
  const passed = (deal) => (isGameDate(deal.next?.date) && diffGameDays(deal.next.date, to) >= 0 ? { ...deal, next: null, ...(deal.next.what && ["talking", "accepted"].includes(deal.status) && !deal.history.some((row) => row.date >= deal.next.date) ? { history: told(deal, deal.next.date, `Due: ${deal.next.what}`) } : {}) } : deal);
  return { deals: normalizeDeals({ ...kept, deals: deals.map((deal) => gone(passed(deal), to)) }), payments, notes };
};

// By name, as his companies' directors are kept (character.js): a director with a salary.
const onPayroll = (world, name) => list(world?.character?.businesses).some((firm) => list(firm?.directors).some((director) => fold(director?.name) === fold(name) && Number(director?.salary) > 0));

// The same paid into his records: the account it names (a company's own, an identity's, his Fortune), else the one its
// venture is paid into. { world, notes }
export const withDealsPaid = (world, player, from, to, { leader = "" } = {}) => {
  if (!normalizeDeals(world?.deals).deals.some((deal) => deal.status === "accepted" || OPEN(deal))) return { world, notes: [] };
  const ventures = normalizeVentures(world.ventures).ventures;
  const named = (name) => (name ? ventures.find((one) => fold(one.name) === fold(name)) : null);
  let grown = world.ventures;
  const joins = (deal, days) => {
    const venture = deal.shows ? named(deal.venture) : null;
    if (!venture || !canJoin(venture)) return null;
    const people = (joinsAMonth(deal, venture) * days) / MONTH + (Number(deal.part) || 0);
    const joined = withJoined(grown, venture.id, Math.floor(people), { date: to });
    grown = joined.ventures;
    return { gained: joined.gained, part: people - Math.floor(people), venture: venture.name };
  };
  const done = settleDeals(world.deals, from, to, { salaried: name => onPayroll(world, name), isOut: (name) => { const venture = named(name); return !venture || !beforeLaunch(venture); }, joins });
  const notes = [...done.notes];
  let next = { ...world, deals: done.deals, ...(grown ? { ventures: grown } : {}) };
  for (const entry of done.payments) {
    // Someone on his companies' payroll is paid there, never by a deal as well: a CEO's "[DEAL] offer … CEO salary"
    // would pay her twice, or pay him her salary where it does not say who pays (HazePURPLEx's 6.6 save, 2026-12-21).
    if (onPayroll(world, entry.with)) continue;
    const venture = named(entry.venture);
    const owners = venturesOwners(next, leader || player);
    const account = entry.into ? payerOf({ owner: entry.into }, owners) : venture ? payerOf(venture, owners) : {};
    const money = { amount: entry.amount, text: `Deal with ${entry.with}${entry.days ? `, ${daysSaid(entry.days)}` : ""}`, date: to, company: account.company || "", taxable: true };
    const moved = entry.out ? withMoneyOut(next, player, { ...money, from: account.identity || "" }) : withMoneyIn(next, player, { ...money, to: account.identity || "" });
    next = moved.world;
    notes.push(`${entry.with}: ${entry.out ? "-" : "+"}${moved.paid}`);
  }
  return { world: next, notes };
};

// What his signed deals add to a company's worth, for character.js withCompanyWorths: what each pays into its account a
// year, over `years` (or what is left of it, where it ends sooner), as it proves itself over its first `proven` days.
export const dealsWorth = (world, company, { date = "", leader = "", years = 5, proven = 365 } = {}) => {
  const ventures = normalizeVentures(world?.ventures).ventures;
  const owners = venturesOwners(world, leader);
  let worth = 0;
  for (const deal of normalizeDeals(world?.deals).deals) {
    if (deal.status !== "accepted" || !deal.pay || onPayroll(world, deal.with)) continue;
    const venture = ventures.find((one) => fold(one.name) === fold(deal.venture));
    const payer = deal.into ? payerOf({ owner: deal.into }, owners) : venture ? payerOf(venture, owners) : {};
    if (!payer.company || fold(payer.company) !== fold(company)) continue;
    const month = monthlyOf(venture && beforeLaunch(venture) ? { ...deal.pay, rate: 0 } : deal.pay) * (deal.pay.out ? -1 : 1);
    const left = isGameDate(deal.ends) && isGameDate(date) ? Math.max(0, diffGameDays(date, deal.ends) / 365) : years;
    const since = deal.starts || deal.signed;
    const held = isGameDate(since) && isGameDate(date) ? Math.max(0, Math.min(1, diffGameDays(since, date) / proven)) : 1;
    worth += month * 12 * Math.min(years, left) * held;
  }
  return Math.round(worth);
};

// --- Record lines -------------------------------------------------------------------------------------
//   [DEAL] add | with: Booking.com (Gillian Tans) | about: … | venture: Z-Booking | into: Z Corpo
//   [DEAL] term | with: … | point: Price | his: 25p per redeemed trip | theirs: 18p
//   [DEAL] offer | with: … | from: him | rate: 0.25 | per: redeemed trip | volume: 4000   (or once: / amount: … | every: month)
//   [DEAL] update | with: … | turn: them | next: 2016-02-24 her written terms | status: …
//   [DECISION] add | what: …        change | number: 2 | what: …        remove | number: 2
const TAGGED = taggedLine("DEALS?");
const SKIP_LINE = wordLine("deals?");
const SETTLED = taggedLine("DECISIONS?");
const KEY_OF = { showsitto: "shows", showsto: "shows", showitto: "shows", puts: "shows", party: "with", partner: "with", who: "with", name: "with", company: "with", for: "about", what: "about", subject: "about", app: "venture", product: "venture", term: "point", topic: "point", ours: "his", mine: "his", him: "his", their: "theirs", hers: "theirs", them: "theirs", side: "from", by: "from", deadline: "next", nextstep: "next", move: "turn", whosemove: "turn", paidinto: "into", paidto: "into", account: "into", unit: "per", uses: "volume", count: "volume", amonth: "volume", perweek: "volume", upfront: "once", onsigning: "once", price: "rate", starting: "starts", start: "starts", until: "ends", end: "ends", theyaccept: "ready", accepted: "ready", note: "notes", hepays: "out", on: "terms" };
const fieldsOf = (parts) => {
  const fields = {};
  for (const part of parts) {
    const colon = part.indexOf(":");
    if (colon < 0) continue;
    const key = part.slice(0, colon).toLowerCase().replace(/[^a-z]/g, "");
    if (key) fields[KEY_OF[key] || key] = part.slice(colon + 1).trim();
  }
  return fields;
};
const OPS = new Set(["add", "term", "offer", "update", "remove"]);
export const readDealLines = (text, { tagged = true } = {}) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(tagged ? TAGGED : SKIP_LINE) || (tagged ? null : line.match(TAGGED));
    if (!match) continue;
    const [head, ...parts] = lineBody(match[1]).split("|");
    const op = (head.trim().toLowerCase().match(/^[a-z]+/) || [""])[0];
    const fields = fieldsOf(parts);
    if (OPS.has(op) && fields.with) ops.push({ op, fields });
  }
  return ops;
};
const readDecisionLines = (text) => {
  const ops = [];
  for (const line of String(text ?? "").replace(/\r/g, "").split("\n")) {
    const match = line.match(SETTLED);
    if (!match) continue;
    const [head, ...parts] = lineBody(match[1]).split("|");
    const op = (head.trim().toLowerCase().match(/^[a-z]+/) || [""])[0];
    const said = {};
    for (const part of parts) { const colon = part.indexOf(":"); if (colon > 0) said[part.slice(0, colon).trim().toLowerCase()] = part.slice(colon + 1).trim(); }
    if (["add", "change", "remove"].includes(op)) ops.push({ op, what: said.what || "", number: Number(String(said.number || "").replace(/\D/g, "")) || 0 });
  }
  return ops;
};
export const withoutDealLines = (reply) => String(reply ?? "").replace(/\r/g, "").split("\n").filter((line) => !TAGGED.test(line) && !SETTLED.test(line) && !isPressLine(line) && !isInvestorLine(line)).join("\n").replace(/\n{3,}/g, "\n\n").trim();

// The deal a line means: that party's, the open one first, and by what it is about where they have more than one.
export const findDeal = (record, { with: party, about = "" } = {}) => {
  const wanted = fold(party);
  if (!wanted) return null;
  const bare = (value) => fold(value).replace(/\s*\(.*\)\s*/g, " ").trim();
  const theirs = normalizeDeals(record).deals.filter((deal) => fold(deal.with) === wanted || (bare(deal.with) && bare(deal.with) === bare(wanted)));
  const meant = about ? theirs.filter((deal) => fold(deal.about) === fold(about)) : [];
  const among = meant.length ? meant : theirs;
  return among.find(OPEN) || among.at(-1) || null;
};
// The one a line about a deal means where it names them short or long ("Northgate" for Northgate Media, "Acme Ltd" for Acme): the only party he has
// dealt with whose name begins as it does. It had opened a second deal beside it, and "status: ended" ended nothing. Never for a new one (`add`), nor where two could be meant.
const dealMeant = (record, party) => {
  const words = (value) => fold(value).replace(/[.,]/g, "").split(/\s+/).filter(Boolean), wanted = words(party);
  const begins = (long, short) => short.length > 0 && short.every((word, at) => long[at] === word);
  const meant = normalizeDeals(record).deals.filter((deal) => begins(words(deal.with), wanted) || begins(wanted, words(deal.with)));
  return new Set(meant.map((deal) => fold(deal.with))).size === 1 ? findDeal(record, { with: meant[0].with }) : null;
};
const STATUS_SAID = (value) => {
  const said = fold(value);
  return /^(accept|agreed|signed|done|live)/.test(said) ? "accepted" : /^(declin|refus|reject|walk|withdr)/.test(said) ? "declined" : /^(off|pulled|they (walk|pull|withdr))/.test(said) ? "off" : /^(end|expired|over|finished)/.test(said) ? "ended" : /^(talk|open|offer|negotiat|pending)/.test(said) ? "talking" : "";
};
const nextSaid = (value) => {
  const said = oneLine(value, 200);
  if (!said || /^(none|no|-)$/i.test(said)) return null;
  const day = said.match(/-?\d{4,6}-\d{2}-\d{2}/)?.[0] || "";
  return { date: day, what: said.replace(day, "").replace(/^[\s,:;–—-]+/, "").trim() };
};
const offerSaid = (fields, was) => {
  const offer = { ...(was || {}) };
  for (const key of ["once", "amount", "rate", "volume"]) if (fields[key] !== undefined && numberOf(fields[key]) !== null) offer[key] = Math.max(0, numberOf(fields[key]));
  // (Said with the sum, "£3,000 a month": its own time, or that much of it by the time given beside it.)
  const timed = sumEvery(fields.amount), every = fields.every ?? (timed ? `${timed.count} ${timed.every}s` : undefined), beside = timed && readSchedule(fields.every);
  if (timed) offer.amount = beside ? sumPer(fields.amount, beside) : parseAmount(timed.sum);
  // How often: one of the schedules, or one payment; said some other way, or never said for a new amount, it is unclear
  // (no longer a month's: a £300,000 investment written with no "every" had become £300,000 a month).
  if (every !== undefined) { delete offer.count; Object.assign(offer, isOnce(every) ? { every: "once" } : scheduleKept(every)); }
  else if (!offer.every) offer.every = fields.amount !== undefined ? UNCLEAR : "month";
  if (fields.per !== undefined) offer.per = fields.per;
  if (fields.out !== undefined) offer.out = yes(fields.out);
  return offer;
};
const HIM = /^(him|he|his|me|mine|us|ours?|the player)$/i;
// `skip`: lines of a time skip, which speak for the other side alone. `maySign` false: lines read back off a story.
// A reply's lines in their order, except that what signs, refuses or ends a deal comes after the terms the same reply
// gives it: "status: accepted" written first had signed the deal before its terms were read, and they were dropped
// from a deal no longer open (a contract signed in the chat: HazePURPLEx, 2026-12-21).
const closes = ({ fields }) => { const said = STATUS_SAID(fields?.status); return Boolean(said) && said !== "talking"; };
export const applyDealOps = (record, ops, { date = "", skip = false, maySign = true, incoming = [] } = {}) => {
  let kept = normalizeDeals(record);
  const notes = [], warnings = [];
  const all = list(ops);
  // An investor's offer open now, or arriving in this skip (`incoming`), as the game keeps it.
  const openOffers = [...list(kept.offers), ...list(incoming)].filter((o) => o?.status === "offered");
  const opened = new Set();
  for (const { op, fields } of [...all.filter((one) => !closes(one)), ...all.filter(closes)]) {
    // Investor cards are shown on Deals by themselves (deals.jsx). A company with an open offer can still come to him
    // with anything else (a licence, a client, other money): only a line that is that investment, by the exact
    // company and the offer's exact amount, is the offer itself, and is linked to it rather than kept as a payable
    // deal ("Fix it so companies can come back", HazePURPLEx, 2026-12-21; never linked by a name alone).
    const party = fold(fields.with);
    const reference = fields.offer?.trim();
    const said = numberOf(fields.amount ?? fields.once);
    const theirs = (o) => fold(o.who) === party || fold(o.who).split(",")[0] === party;
    const investment = reference ? openOffers.find((o) => o.id === reference && theirs(o))
      : said > 0 ? openOffers.find((o) => theirs(o) && cents(o.money) === cents(said)) : null;
    if (reference && !investment) continue;
    let found = findDeal(kept, fields) || (op === "add" ? null : dealMeant(kept, fields.with));
    if (investment) {
      // Its card already linked, or the deal this same reply opened for it; never another deal with them.
      // Its card already linked; else the deal this same reply opened, or the one he named by the offer's id.
      const linked = kept.deals.find((d) => d.offerId === investment.id);
      const named = found && !found.offerId && OPEN(found) && (opened.has(found.id) || reference) ? found : null;
      found = linked || named;
      if (!found) {
        const card = { id: newId("deal"), with: fields.with, about: oneLine(`${figure(investment.money)} for ${investment.kind === "whole" ? `all of ${investment.what}` : `${investment.percent}% of ${investment.what}`}`, 200), status: "talking", turn: "him", terms: [], offers: {}, history: [], started: date, offerId: investment.id };
        kept = withDeal(kept, card, { date });
        notes.push(`${fields.with}'s offer is on your Investors tab`);
        continue;
      }
      if (!found.offerId) kept = withDeal(kept, { ...found, offerId: investment.id, offers: {} }, { date });
      // Its money is the offer's, paid only when he takes it there (businessOffers.js).
      if (op === "offer") continue;
      found = normalizeDeals(kept).deals.find((d) => d.id === found.id);
    }    if (op === "remove") {
      if (skip || !found) continue;
      kept = withoutDeal(kept, found.id);
      notes.push(`Deal with ${found.with} removed`);
      continue;
    }
    // (Talks that went quiet: a word from him takes them up again, unless it is something else he puts to them.)
    if (!skip && found && QUIET(found) && (op !== "add" || !fields.about || fold(fields.about) === fold(found.about))) {
      kept = pickUp(kept, found.id, { date });
      notes.push(`Deal with ${found.with}: taken up again`);
      found = kept.deals.find((one) => one.id === found.id);
    }
    // (A new one where they have none open: somebody puts it to him, or he starts it.)
    const fresh = !found || (op === "add" && !OPEN(found));
    const deal = fresh ? { id: newId("deal"), with: fields.with, status: "talking", turn: "him", terms: [], offers: {}, history: [], started: date } : found;
    const next = { ...deal };
    for (const key of ["about", "venture", "into", "notes"]) if (fields[key] !== undefined && (!skip || fresh || key === "notes")) next[key] = fields[key];
    if (fields.shows !== undefined && (!skip || fresh)) next.shows = showsOf(fields.shows);
    if ((fields.state !== undefined || fields.does !== undefined || fields.size !== undefined) && (OPEN(next) || !skip)) { const said = contractSaid({ country: fields.state ?? next.state?.country, does: fields.does ?? next.state?.does, size: fields.size ?? next.state?.size }); if (said) next.state = said; }
    for (const key of ["starts", "ends"]) if (saidWhen(fields[key], date) && (OPEN(next) || !skip)) next[key] = saidWhen(fields[key], date);
    if (fields.next !== undefined) next.next = nextSaid(fields.next);
    // The copy of an investor's offer, by its exact id where it is still open: never by the party's name.
    if (fields.offer !== undefined && !next.offerId && list(kept.offers).some((one) => one.id === fields.offer.trim() && one.status === "offered")) next.offerId = fields.offer.trim();
    if (fields.turn !== undefined) next.turn = HIM.test(fields.turn.trim()) ? "him" : "them";
    if (op === "term" && fields.point && OPEN(next)) {
      const at = next.terms.findIndex((term) => fold(term.point) === fold(fields.point));
      const term = at >= 0 ? next.terms[at] : { point: fields.point, his: "", theirs: "" };
      const now = { ...term, ...(fields.his !== undefined && !skip ? { his: fields.his } : {}), ...(fields.theirs !== undefined ? { theirs: fields.theirs } : {}) };
      next.terms = at >= 0 ? next.terms.map((entry, index) => (index === at ? now : entry)) : [...next.terms, now];
      if (now.theirs !== term.theirs || now.his !== term.his) next.ready = false;
      if (skip && now.theirs !== term.theirs) next.turn = "him";
    }
    // (The money said on the deal's own line, "add | with: … | once: £1.2 million", is theirs unless it says it is from him: it was left out, and a
    // deal signed on that line paid nothing.)
    if ((op === "offer" || (op !== "term" && ["once", "amount", "rate"].some((key) => numberOf(fields[key]) > 0))) && OPEN(next)) {
      const side = !skip && HIM.test(String(fields.from ?? (op === "offer" ? "him" : "them")).trim()) ? "his" : "theirs";
      next.offers = { ...next.offers, [side]: offerSaid(fields, next.offers[side]) };
      next.ready = false;
      if (skip) next.turn = "him";
    } else if (next.status === "accepted" && fields.volume !== undefined && next.pay && numberOf(fields.volume) !== null) next.pay = { ...next.pay, volume: numberOf(fields.volume) };
    const status = STATUS_SAID(fields.status);
    // They say yes to his terms: it is ready, and he signs it.
    if ((skip && status === "accepted") || (fields.ready !== undefined && yes(fields.ready))) {
      if (OPEN(next)) {
        next.ready = true;
        next.turn = "him";
        if (fields.next === undefined) next.next = null;
        next.terms = next.terms.map((term) => (term.his ? { ...term, theirs: term.his } : term));
        if (next.offers?.his) next.offers = { ...next.offers, theirs: next.offers.his };
        next.history = told(next, date, "They said yes to his terms");
      }
    }
    // (The day it was last touched, where nothing else keeps it.)
    if (!fresh && OPEN(next) && !skip && !fields.did && isGameDate(date) && JSON.stringify(normalizeDeal(next)) !== JSON.stringify(normalizeDeal(deal))) next.moved = date;
    kept = withDeal(kept, next, { date });
    if (fresh) { opened.add(next.id); notes.push(`Deal opened with ${next.with}${next.about ? `: ${oneLine(next.about, 60)}` : ""}`); }
    if (!skip && status && status !== "talking") {
      if (!maySign) warnings.push(`Deal with ${next.with}: nothing signed or refused. Only you do that`);
      else if (status === "accepted") {
        if (OPEN(next)) {
          const on = /^(his|him|ours?)/i.test(fields.terms || "") ? "his" : /^their/i.test(fields.terms || "") ? "theirs" : "";
          const signed = acceptDeal(kept, next.id, { date, on });
          if (normalizeDeals(signed).deals.find((one) => one.id === next.id)?.status === "accepted") { kept = signed; notes.push(`Deal with ${next.with} signed`); }
          else warnings.push(next.offerId ? `Deal with ${next.with}: decided on the investor's offer, not here` : `Deal with ${next.with}: not signed. Say how often its money is paid first`);
        }
      }
      else if (status === "off") { kept = withLinkedOffer(changed(kept, next.id, (one) => ({ status: "off", history: told(one, date, "They pulled out") })), next, "gone"); notes.push(`Deal with ${next.with}: they pulled out`); }
      else { kept = walkAway(kept, next.id, { date }); notes.push(`Deal with ${next.with}: ${status === "declined" ? "you walked away" : "ended"}`); }
    } else if (skip && status === "ended" && next.state && next.status === "accepted") {
      // (A government's contract that an Action of his ended: they go short of it, which their pulling out would not do.)
      kept = changed(kept, next.id, (one) => ({ status: "ended", ends: date, history: told(one, date, "It was ended") }));
      notes.push(`Deal with ${next.with}: ended`);
    } else if (skip && (status === "off" || status === "ended" || status === "declined") && ["talking", "accepted"].includes(next.status)) {
      kept = withLinkedOffer(changed(kept, next.id, (one) => ({ status: "off", ready: false, history: told(one, date, "They pulled out") })), next, "gone");
      notes.push(`Deal with ${next.with}: they pulled out`);
    }
    if (skip || fields.did) {
      const said = oneLine(fields.did || (op === "term" && fields.theirs ? `Their ${fields.point}: ${fields.theirs}` : op === "offer" && OPEN(next) ? `Their money: ${offerText(normalizeOffer(next.offers.theirs))}` : ""), 200);
      if (said) kept = changed(kept, next.id, (one) => ({ history: told(one, date, said) }));
    }
    if (!fresh && !notes.some((note) => note.includes(next.with)) && JSON.stringify(kept.deals.find((one) => one.id === next.id)) !== JSON.stringify(found)) notes.push(`Deal with ${next.with} updated`);
  }
  kept = noneTooMany({ deals: "m-deals" }, normalizeDeals(record), kept);
  return { deals: kept, changed: JSON.stringify(kept) !== JSON.stringify(normalizeDeals(record)), notes, warnings };
};
const applyDecisionOps = (record, ops, { date = "" } = {}) => {
  let kept = normalizeDeals(record);
  const notes = [];
  for (const { op, what, number } of ops) {
    const meant = kept.decisions[number - 1] || (op !== "add" ? kept.decisions.find((entry) => fold(entry.what) === fold(what)) : null);
    if (op === "remove") { if (meant) { kept = withoutDecision(kept, meant.id); notes.push(`No longer settled: ${meant.what}`); } continue; }
    if (!oneLine(what)) continue;
    if (op === "change" && meant) { kept = withDecision(kept, what, { id: meant.id, date }); notes.push(`Settled: ${oneLine(what, DECISION_MOST)}`); continue; }
    if (kept.decisions.some((entry) => fold(entry.what) === fold(what))) continue;
    kept = withDecision(kept, what, { date });
    notes.push(`Settled: ${oneLine(what, DECISION_MOST)}`);
  }
  return { deals: kept, notes };
};
// The world with its deals changed: where that ended a contract with a state before its day, what it does to that country as well.
export const withDealsChanged = (world, deals, date) => {
  const next = { ...world, deals }, pushes = stoppedBetween(normalizeDeals(world?.deals), normalizeDeals(deals), date);
  // (What he does for a country is on its page from the day he signs it, and off it from the day he stops.)
  return [...new Set([...contractCountries(world?.deals, date), ...contractCountries(deals, date)])].filter((country) => sumsOf(next, country))
    .reduce((done, country) => withSumsYours(done, country, done, null, date), pushes.length ? withStatPushes(next, pushes, date) : next);
};
// The Advisor's reply: its [DEAL] and [DECISION] lines filed and taken out. { world, changed, notes, reply }
// `skip`: lines read back off a time skip's story, which speak for the other side alone and settle nothing.
export const fileDealReply = (world, reply, { date = "", player = "", leader = "", maySign = true, skip = false } = {}) => {
  const ops = readDealLines(reply);
  const settled = readDecisionLines(reply);
  const press = readPressLines(reply);
  const investors = readInvestorLines(reply);
  if (!ops.length && !settled.length && !press.length && !investors.length) return { world, changed: false, notes: [], reply: String(reply ?? "") };
  const done = applyDealOps(world?.deals, ops, { date, maySign, skip });
  const both = applyDecisionOps(done.deals, skip ? [] : settled, { date });
  const moved = done.changed || both.notes.length > 0;
  // And his press (press.js), in the same record.
  const settledWorld = moved ? withDealsChanged(world, both.deals, date) : world;
  const told = applyPressOps(settledWorld, press, { date, skip, his: maySign, player });
  const sold = applyInvestorOps(told.changed ? told.world : settledWorld, investors, { date, player, leader, his: maySign && !skip });
  return { world: sold.world, changed: moved || told.changed || sold.changed, notes: [...done.notes, ...both.notes, ...told.notes, ...sold.notes], warnings: [...done.warnings, ...sold.warnings], reply: withoutDealLines(reply) };
};

// --- What the AI is told ------------------------------------------------------------------------------
// i18n-ignore: the model's instructions, never shown.
const apart = (term) => term.his && term.theirs && fold(term.his) !== fold(term.theirs);
export const dealText = (deal) => {
  const contract = deal.state ? `; for the government of ${deal.state.country}: ${deal.state.does}, ${deal.state.size}${deal.state.does === "loan" ? ", so while it runs they owe him" : ", so while it runs they need him, and if he ends it they go short and their leader is blamed"}` : "";
  const head = `- With ${deal.with}${deal.about ? `, about ${deal.about}` : ""}${deal.venture ? ` (${deal.venture})` : ""}${contract}`;
  if (!OPEN(deal)) return `${head}: ${deal.status === "accepted" ? `SIGNED ${deal.signed}${deal.pay ? `; ${deal.pay.out ? "he pays them" : "they pay him"} ${offerText(deal.pay)}, paid by the game` : ""}${deal.shows ? `; they show ${deal.venture || "it"} to their customers: ${figure(deal.brought || 0)} joined through them so far, counted by the game` : ""}${deal.ends ? `; until ${deal.ends}` : ""}${deal.terms.length ? `; agreed: ${deal.terms.map((term) => `${term.point}: ${term.his}`).join("; ")}` : ""}` : deal.status === "declined" ? "he walked away" : deal.status === "off" ? "they pulled out" : "ended"}.`;
  const lines = [`${head}: TALKING, nothing signed. ${deal.ready ? "They have said yes to his terms: it is his to sign." : deal.turn === "him" ? "It is his move." : "It is their move: they have his answer."}${deal.next ? ` Next: ${[deal.next.date, deal.next.what].filter(Boolean).join(", ")}.` : ""}`];
  for (const term of deal.terms) lines.push(`    ${term.point}: his ${term.his || "not said"}; theirs ${term.theirs || "not said"}${apart(term) ? " [APART]" : ""}`);
  const { his, theirs } = deal.offers;
  if (his || theirs) lines.push(`    Money: his ${his ? offerText(his) : "not said"}; theirs ${theirs ? offerText(theirs) : "not said"}${his?.out || theirs?.out ? " (he is the one who pays)" : ""}`);
  if (deal.shows) lines.push(`    They would put ${deal.venture || "it"} in front of their own customers (${PARTNER_SIZES[deal.shows].label.toLowerCase()}).`);
  if (deal.notes) lines.push(`    ${deal.notes}`);
  if (deal.history.length) lines.push(`    Lately: ${deal.history.slice(-3).map((row) => `${row.date ? `${row.date}, ` : ""}${row.text}`).join("; ")}`);
  return lines.join("\n");
};
const told3 = (deals) => [...deals.filter(OPEN), ...deals.filter((deal) => deal.status === "accepted"), ...deals.filter((deal) => !OPEN(deal) && !QUIET(deal) && deal.status !== "accepted").slice(-3)];
// i18n-ignore: the model's instructions, never shown.
const DEAL_GRAMMAR = [
  "A deal is anything with terms between him and somebody: a partnership, a client, a licence, an investment, a job offer, a price for a service. Open one the moment terms are first talked about, and keep it up in every reply that moves it, one line a thing:",
  "[DEAL] add | with: <who> | about: <what it is for> | venture: <his, if it is about one> | into: <who is paid: himself or his company> | shows it to: <only where they put his venture in front of their own customers: small (a small firm), national, big (many countries) or global (a worldwide giant); none otherwise>   (the game then brings it users from them every skip once signed: never give a number)",
  "[DEAL] add, or update while it is talked of, with a government: state: <the country> | does: <hospitals, schools, food, roads, power, homes, safety, army or loan> | size: <small, medium, large or huge>   (with: whoever signs for it. The country is the better for it while it runs, and needs him. A loan: once: what he lends, amount: what they pay him)",
  "[DEAL] term | with: <who> | point: <Market, Length, Exclusive, Data, Who owns it…> | his: <what he wants> | theirs: <what they want>   (each side only as it was said; leave out the one that was not)",
  "[DEAL] offer | with: <who> | from: <him or them> | once: <paid on signing> | amount: <…> | every: <week, month, quarter or year> | rate: <a price each> | per: <what it is paid for> | volume: <about how many a month>   (its money; he pays: yes where he is the one who pays)",
  "[DEAL] update | with: <who> | turn: <him or them> | next: <YYYY-MM-DD, what is due then> | ends: <date> | status: <accepted, walked away or ended>   (status only when he says so himself, in this message: terms: his or theirs says whose were taken. They say yes to his terms: they accept: yes, and he signs it himself)",
].join("\n");
export const advisorDealsBlock = (record, { player = "he" } = {}) => {
  const { deals } = normalizeDeals(record);
  const shown = told3(deals.filter(deal => !deal.offerId)), quiet = deals.filter(QUIET).slice(-12);
  return [
    `[${player}'s Deals, Kept by the Game]`,
    shown.length ? shown.map(dealText).join("\n") : "None yet.",
    ...(quiet.length ? [`Gone quiet, a year without a word (over, unless ${player} brings one up; then: deal update | with: <who>): ${quiet.map((deal) => `${deal.with}${deal.about ? `, ${oneLine(deal.about, 60)}` : ""}`).join("; ")}.`] : []),
    ...(deals.some(OPEN) ? ["These are what each side has said, to the letter. Everyone in the story keeps to them: nobody asks for a thing already agreed, forgets what they offered, or brings in a new condition without a reason told. Asked what they want or where it stands, the Advisor answers from here in plain words: each point, his side, theirs, where they are apart, and what is due next and when. Never sign, refuse or concede anything for him."] : []),
    DEAL_GRAMMAR,
  ].join("\n");
};
// What he has settled, last of all that a reply is told (and how he settles something).
// i18n-ignore: the model's instructions, never shown.
export const DECISION_GRAMMAR = "When he settles something for good in this message (a price, a name, a rule, a no, \"stop suggesting it\"), file it: [DECISION] add | what: <in his own words, one short line, only what he said>. Never an idea of the Advisor's, a thing he does once, or an event. He changes his mind: [DECISION] change | number: <its number> | what: <…>, or [DECISION] remove | number: <…>.";
export const decisionsBlock = (record, { player = "him", grammar = true } = {}) => {
  const { decisions } = normalizeDeals(record);
  if (!decisions.length) return grammar ? `[What ${player} Has Settled]\nNothing yet. ${DECISION_GRAMMAR}` : "";
  return [
    `[What ${player} Has Settled: It Stands]`,
    ...decisions.map((entry, index) => `${index + 1}. ${entry.what}`),
    "These are his own decisions. Every voice, person and event keeps to them, with their figures exactly so. Nobody suggests, offers or asks for anything against one, or asks him about it again; a choice put to him never goes against one. Only he changes it, by saying so.",
    grammar ? DECISION_GRAMMAR : "",
  ].filter(Boolean).join("\n");
};
// A time skip's: every deal open or running, and what the other side may do in the period.
// i18n-ignore: the model's instructions, never shown.
export const skipDealsBlock = (record, { player = "the player", to = "", open = false } = {}) => {
  const { deals } = normalizeDeals(record);
  const going = deals.filter((deal) => !deal.offerId && (OPEN(deal) || deal.status === "accepted"));
  // Nothing going: somebody may still come to him with terms, where what he makes is out and known.
  if (!going.length) return open ? `[${player}'s Deals This Period]\nNone open. Where the period gives it a reason (what he makes is good, growing or in the news), a company may come to him with terms, or a government that needs something he can do (deal add | with: <who signs> | about: <what for> | state: <the country> | does: <hospitals, schools, food, roads, power, homes, safety, army or loan> | size: <small, medium, large or huge>), one at the most: deal add | with: <who> | about: <what for> | venture: <his> | shows it to: <small, national, big or global, where they would put it in front of their own customers; none otherwise>, then their terms: deal term | with: <who> | point: <…> | theirs: <…>, and deal offer | with: <who> | amount: <…> | every: <…>. He answers it himself: he signs and refuses nothing in this period.` : "";
  const due = going.filter((deal) => deal.next?.date && isGameDate(to) && diffGameDays(deal.next.date, to) >= 0);
  return [
    `[${player}'s Deals This Period]`,
    going.map(dealText).join("\n"),
    due.length ? `Due in it: ${due.map((deal) => `${deal.next.date}, ${deal.with}${deal.next.what ? `: ${deal.next.what}` : ""}`).join("; ")}. What the other side owes that day comes; what ${player} owes is only asked for.` : "",
    `Only the other side moves. ${player} signs, refuses, counters or concedes nothing in this period but by an Action of his. They keep to what they said above unless something in the period gives them a reason. In characterUpdates, a line for each thing they did: deal term | with: <who> | point: <…> | theirs: <their new answer>; deal offer | with: <who> | rate: <…> | per: <…> | amount: <…> | every: <…>; deal update | with: <who> | next: <YYYY-MM-DD, what> | did: <what they did, a few words>. They say yes to his terms: deal update | with: <who> | they accept: yes. They pull out: deal update | with: <who> | status: off. Somebody new puts terms to him: deal add | with: <who> | about: <…>, then their terms.`,
    going.some((deal) => deal.status === "accepted" && deal.state) ? "What a contract with a government does for the country is counted by the game: write no number for it. One that an Action of his ends: deal update | with: <who> | status: ended." : "",
    going.some((deal) => deal.status === "accepted" && deal.shows) ? "Where a signed one shows his venture to their customers, the game adds those people itself: write no audience line for it." : "",
    going.some((deal) => deal.status === "accepted" && deal.pay?.rate && !deal.shows) ? "One paid by use: deal update | with: <who> | volume: <about how many a month now>, where the period shows it. The game pays it." : "",
  ].filter(Boolean).join("\n");
};
// For somebody he is talking to: the deal they are in with him, as they know it.
// i18n-ignore: the model's instructions, never shown.
export const dealsWithText = (record, name) => {
  const who = fold(name);
  if (!who) return "";
  const theirs = normalizeDeals(record).deals.filter((deal) => (OPEN(deal) || deal.status === "accepted") && fold(deal.with).includes(who));
  return theirs.length ? `Your deal with him, as it stands; keep to what you have said in it:\n${theirs.map(dealText).join("\n")}` : "";
};
