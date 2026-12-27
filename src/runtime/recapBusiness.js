/*! Open Historia — what a time skip did to his businesses, his name and his money © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Do 1 2 3" (HazePURPLEx, 2026-12-17), of: a "what happened" screen after each skip. His ventures, companies, shares,
// press, deals and offers each had a page of their own to look through. Read off the world before the skip and after it,
// as the rest of his recap is (recap.js): nothing is asked of the AI. { ventures, companies, news, waiting }. Pure.
import { periodResult } from "./businessPeriod.js";
import { normalizeCharacter } from "./character.js";
import { normalizeBusinessRecap } from "./recapShape.js";
import { normalizeDeals } from "./deals.js";
import { pressTitle } from "./press.js";
import { momentWent } from "./moments.js";
import { normalizeVentures, unitOf } from "./ventures.js";
import { buildTitle } from "./workshopRecords.js";

const list = (value) => (Array.isArray(value) ? value : []);
const oneLine = (value, most = 160) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most);
const num = (value) => (Number.isFinite(Number(value)) ? Math.round(Number(value) * 10000) / 10000 : 0);
const EARLY = ["idea", "building"];
const byId = (rows) => new Map(list(rows).map((row) => [row.id, row]));

export const businessRecap = (before = {}, after = {}, period = {}) => {
  const then = byId(normalizeVentures(before?.ventures).ventures);
  const ventures = normalizeVentures(after?.ventures).ventures.flatMap((venture) => {
    const was = then.get(venture.id);
    const launched = !EARLY.includes(venture.stage) && venture.stage !== "closed" && !(venture.bought && !was) && (!was || EARLY.includes(was.stage));
    if (venture.stage === "closed" || (EARLY.includes(venture.stage))) return [];
    const change = venture.audience - (was?.audience || 0);
    const earned = periodResult(venture, was, period);
    // What of that went on new places, where any opened in it (kept as "spent on running it", a good month read as a loss).
    const rows = Array.isArray(venture.history) ? venture.history : [], counted = rows.at(-1)?.date || "";
    const opened = venture.last?.opened > 0 && counted > (period.from || "") && !(was?.history?.at(-1)?.date === counted) ? venture.last.opened : 0;
    return change || earned || launched ? [{ name: venture.name, users: venture.audience, change, unit: unitOf(venture), earned, ...(opened ? { opened } : {}), ...(launched ? { launched: true } : {}) }] : [];
  });
  const had = new Map(normalizeCharacter(before?.character).businesses.map((b) => [b.id || b.name, b]));
  const a = normalizeDeals(after?.deals);
  const b = normalizeDeals(before?.deals);
  const companies = normalizeCharacter(after?.character).businesses.filter((company) => !["closed", "sold"].includes(company.status)).flatMap((company) => {
    const was = had.get(company.id || company.name);
    const bank = company.account ? num((company.bank || 0) - (was?.bank || 0)) : 0;
    const float = list(a.floats).find((one) => one.company === company.name);
    const price = float?.history.at(-1)?.price;
    const old = float?.history.at(-2)?.price;
    const worth = num((company.value || 0) - (was?.value || 0));
    return bank || worth || (price && old && price !== old) ? [{ name: company.name, bank: company.account ? num(company.bank) : null, bankChange: bank, worth: num(company.value), worthChange: worth, ...(price && old ? { price, priceChange: Math.round(((price - old) / old) * 1000) / 10 } : {}) }] : [];
  });
  // What came of his press, his showings, his parties and his nights out; offers that ran out; builds finished.
  const pressWas = byId(b.press);
  const news = [];
  for (const entry of a.press) {
    const was = pressWas.get(entry.id);
    if (entry.status === "out" && was?.status !== "out") news.push({ kind: "press", what: pressTitle(entry), went: entry.kind === "moment" ? momentWent(entry.size, entry.verdict) : { bad: "Went badly", fine: "Went fine", good: "Went well", great: "Huge" }[entry.verdict], good: entry.verdict !== "bad", users: entry.users, venture: entry.venture, fame: entry.fame, headline: entry.headline || "" });
    else if (entry.status === "refused" && was?.status !== "refused") news.push({ kind: "press", what: pressTitle(entry), went: "Said no", good: false });
  }
  // His press officer gone because he could not pay them (press.js).
  if (a.pressOfficerLeft && a.pressOfficerLeft.date === period.to) news.push({ kind: "press", what: a.pressOfficerLeft.name, went: "Left: you couldn't pay them", good: false });
  const dealsWas = byId(b.deals);
  for (const deal of a.deals) {
    const was = dealsWas.get(deal.id);
    const paid = num((deal.earned || 0) - (was?.earned || 0));
    const brought = (deal.brought || 0) - (was?.brought || 0);
    if (was && was.status !== deal.status && ["off", "ended", "quiet"].includes(deal.status)) news.push({ kind: "deal", what: deal.with, went: deal.status === "off" ? "Pulled out" : deal.status === "quiet" ? "Went quiet" : "Deal ended", good: false });
    else if (paid || brought) news.push({ kind: "deal", what: deal.with, went: "", good: paid >= 0, paid, users: brought, venture: deal.venture });
  }
  const buildsWas = new Map(list(before?.character?.builds).map((build) => [build.id, build]));
  for (const build of normalizeCharacter(after?.character).builds || []) if (build.status === "ready" && buildsWas.get(build.id)?.status === "building") news.push({ kind: "build", what: buildTitle(build), went: "Finished", good: true });
  // What waits for an answer of his, each with the page it is answered on.
  const waiting = [
    ...list(a.offers).filter((offer) => offer.status === "offered").map((offer) => ({ tab: "investors", who: offer.who, kind: offer.kind === "whole" ? "buy" : "invest", what: offer.what, money: offer.money, percent: offer.percent, until: offer.until })),
    ...a.press.filter((entry) => entry.status === "asked").map((entry) => ({ tab: "press", who: entry.outlet, kind: entry.kind === "moment" ? "invite" : "interview" })),
    ...a.deals.filter((deal) => !deal.offerId && deal.status === "talking" && (deal.ready || deal.turn === "him")).map((deal) => ({ tab: "deals", who: deal.with, kind: deal.ready ? "sign" : "deal", until: deal.next?.date || "" })),
  ];
  return normalizeBusinessRecap({ ventures, companies, news, waiting });
};
