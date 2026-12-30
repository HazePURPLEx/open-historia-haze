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

// A sum typed with its size as a word, in digits: "300 million" → "300000000", "1.25bn" → "1250000000". For the fields that keep exact money and
// take nothing but digits: a comma, a sign or a currency's word stays as it was typed, and such a field refuses it as before.
const SIZE_DIGITS = { k: 3, thousand: 3, m: 6, mn: 6, million: 6, b: 9, bn: 9, billion: 9, tn: 12, trillion: 12 };
export const digitsOfSum = (value) => {
  const typed = String(value ?? "").trim();
  const match = typed.match(/^(\d+)(?:\.(\d+))?\s*(k|thousand|m|mn|million|b|bn|billion|tn|trillion)$/i);
  if (!match) return typed;
  const digits = SIZE_DIGITS[match[3].toLowerCase()], fraction = (match[2] ?? "").padEnd(digits, "0");
  const whole = `${match[1]}${fraction.slice(0, digits)}`.replace(/^0+(?=\d)/, ""), rest = fraction.slice(digits).replace(/0+$/, "");
  return rest ? `${whole}.${rest}` : whole;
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

// A mark out of `most`, however it is written: "30", "+30", "about 30"; one out of something else, "60/100" or "8 out of 10", as much of `most`.
// null for one with no number: what stood is kept.
export const scoreSaid = (value, most) => {
  const found = String(value ?? "").match(/(-?\d+(?:\.\d+)?)(?:\s*(?:\/|out of|of)\s*(\d+(?:\.\d+)?)|\s*%)?/i);
  if (!found) return null;
  const outOf = Number(found[2]) || (/%$/.test(found[0]) ? 100 : 0);
  return Math.round(Math.min(most, Math.max(0, outOf ? (Number(found[1]) / outOf) * most : Number(found[1]))));
};

// The first sum in what is said, with its sign: "+£50k", "10% back", "£3,000 more". { sign, amount }; null for none. (With the spaces taken out first,
// the "m" of "more" and the "b" of "back" were a million and a billion.)
export const firstSum = (value) => {
  const found = String(value ?? "").replace(/[£$€,]/g, "").match(/([+-]?)\s*(\d+(?:\.\d+)?\s*(?:(?:k|thousand|grand|m|mn|mil|million|bn?|billion)\b)?)/i);
  return found ? { sign: found[1], amount: parseAmount(found[2]) } : null;
};

// How many of a thing, as it is written: "3", "1,200", "2 bottles", "x3", "two", "a dozen". NaN for none.
const COUNTS = Object.freeze(Object.fromEntries([...["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"].map((word, at) => [word, at + 1]), ["a", 1], ["an", 1], ["both", 2]]));
const SETS = Object.freeze({ dozen: 12, pair: 2, couple: 2 });
export const countSaid = (value) => {
  if (typeof value === "number") return value;
  const said = oneLine(value, 80).toLowerCase().replace(ABOUT, "");
  const whole = parseAmount(said.replace(/^(\d{1,3}(?:,\d{3})+)\b.*$/, "$1"));
  if (Number.isFinite(whole)) return whole;
  const [, number, rest = ""] = said.match(/^(?:x\s?)?(\d+)(?:x\b|\b(?!\.))\s*(.*)$/) || [];
  const words = (number ? rest : said).split(/[^a-z]+/).filter(Boolean);
  if (number) return Number(number) * (SETS[words[0]] || 1);
  if (words[0] === "half" && SETS[words.at(words[1] === "a" ? 2 : 1)]) return SETS[words[words[1] === "a" ? 2 : 1]] / 2;
  const count = COUNTS[words[0]] || (SETS[words[0]] ? 1 : Number.NaN);
  return count * (SETS[words[0]] || SETS[words[1]] || 1);
};
