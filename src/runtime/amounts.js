/*! Open Historia — sums as they are written © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// An amount the Advisor, a time skip or he himself writes in a record's field, as a number. Read by character.js, ventures.js and deals.js, which
// import each other: only leaf modules here. Pure.
import { scheduleOf } from "./paySchedule.js";

const oneLine = (value, most) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, most).trim();

// "$250,000", "1.2m", "3 bn", "€40k", "12,5" → a number; NaN when there is none. As the Advisor also writes them
// (review, 2026-12-10: "40m a year", "$2.5M/yr", "750,000 USD", "about 3m" and "2.5 million dollars" read as nothing,
// and a business's income given so was 0 for good): "a year" and the like, a currency's word, code or sign, and an
// "about" are set aside, and one comma before one or two digits is a decimal point ("12,5").
const PER_YEAR = /\s*(?:\/\s*(?:yr|year|annum|a)|\b(?:a|per|each|every)\s+(?:year|yr|annum)|\bp\.?\s?a\.?|\bannually|\byearly|\bannual)\.?\s*$/;
const CURRENCY = /\b(?:us|usd|eur|euros?|gbp|pounds?(?:\s+sterling)?|dollars?|bucks|yen|jpy|cny|rmb|yuan|chf|francs?|rub|roubles?|rubles?|inr|rupees?|credits?|crowns?|lira|lire)\b\.?|[$€£¥₹₽¢]/g;
const ABOUT = /^\s*(?:~|≈|about|approx\.?|approximately|around|roughly|circa|nearly|almost|some|c\.)\s*/;
export const parseAmount = (value) => {
  if (typeof value === "number") return value;
  let raw = oneLine(value, 80).toLowerCase().replace(PER_YEAR, "").replace(CURRENCY, " ").replace(ABOUT, "").trim();
  if ((raw.match(/,/g) || []).length === 1 && /^-?\d+,\d{1,2}(?!\d)/.test(raw)) raw = raw.replace(",", ".");
  raw = raw.replace(/[,\s]/g, "");
  const match = raw.match(/^(-?\d+(?:\.\d+)?)(k|thousand|grand|m|mn|mil|million|b|bn|billion|t|tn|trillion)?$/);
  if (!match) return Number.NaN;
  const scale = { k: 1e3, thousand: 1e3, grand: 1e3, m: 1e6, mn: 1e6, mil: 1e6, million: 1e6, b: 1e9, bn: 1e9, billion: 1e9, t: 1e12, tn: 1e12, trillion: 1e12 }[match[2]] || 1;
  return Number(match[1]) * scale;
};

// A sum with its time in it: "£1,500 a month", "300/week", "£2,000 pcm", "3000 monthly" → { sum: "£1,500", every: "month", count: 1 }. null for one
// with none ("£1,500", "£500 for 3 months", "£12 an hour"). It used to be no amount at all: a rent of "£1,500 a month" was kept as nothing and never
// paid, and "£18,000 a year" as regular money was £18,000 every month.
const WITH_TIME = /^([^\d]{0,14}\d[\d.,]*(?:\s?(?:k|thousand|grand|m|mn|mil|million|b|bn|billion)\b)?(?:\s?(?:pounds?|dollars?|euros?|gbp|usd|eur)\b)?)\s*([/,(]?)\s*(\S.*?)\)?\.?$/i;
const TIME_SAID = /^(?:(?:a|an|per|each|every|once)\s|\w+ly\b|annual\b|p[cw]?[amw]?\b)/i;
export const sumEvery = (value) => {
  if (typeof value === "number") return null;
  const found = oneLine(value, 80).match(WITH_TIME);
  if (!found) return null;
  const said = found[3].replace(/\b([a-z])\.(?=\s?[a-z]\b)|\.$/gi, "$1");
  const time = found[2] === "/" || TIME_SAID.test(said) ? scheduleOf(said) : null;
  return time && Number.isFinite(parseAmount(found[1])) ? { sum: found[1].trim(), ...time } : null;
};
// How many times a year that is.
const A_YEAR = Object.freeze({ week: 52, month: 12, quarter: 4, term: 3, year: 1 });
export const timesAYear = ({ every, count = 1 } = {}) => (A_YEAR[every] || 0) / (count || 1);
// The same money by another time: "£24,000 a year" by the month is 2,000. One with no time in it is taken to be by that already. NaN for no amount.
export const sumPer = (value, time) => {
  const said = sumEvery(value), times = timesAYear(time);
  return said && times ? Math.round((parseAmount(said.sum) * timesAYear(said) * 100) / times) / 100 : parseAmount(value);
};
export const yearlySum = (value) => sumPer(value, { every: "year" });
