/*! Open Historia — the money space's prices are said in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every sum in space is kept in the units a Fortune is kept in, and said with the sign and at the rate it is read in: readIn.js. It asks for no other file, so
// that any part of space can make its words with it as it is loaded.
const POUNDS = Object.freeze({ before: "£", after: "", rate: 1 });
let now = POUNDS;
export const sayIn = (coin) => { now = coin || POUNDS; };
// `say(value)` gives the figure alone: "2.5bn", or "-3m".
export const coined = (say) => (value) => { const text = String(say(value * now.rate)), less = text.startsWith("-"); return `${less ? "-" : ""}${now.before}${less ? text.slice(1) : text}${now.after}`; };
// What is paid and earned beyond the Earth is in credits (age/credits.js). The sums themselves are kept and worked out in thousandths of one everywhere, and turned into credits
// only as they are said, here, and as they are paid.
export const PER_CREDIT = 1000;
export const credited = (say) => (value) => `${say(value / PER_CREDIT)} cr`;
const LETTERS = Object.freeze([[1e12, "tn"], [1e9, "bn"], [1e6, "m"], [1e3, "k"]]);
/** Short, to three figures: "45k cr", "6.2m cr". */
export const creditsShort = credited((value) => { const n = Math.abs(value), at = LETTERS.find(([size]) => n >= size); return at ? `${Number((n / at[0]).toPrecision(3)).toLocaleString("en-GB")}${at[1]}` : `${Math.round(n)}`; });
export const creditsWhole = credited((value) => (Math.abs(value) < 10 ? Math.round(value * 10) / 10 : Math.round(value)).toLocaleString("en-GB"));
/** The same, but to the thousandth where `beside` would else look like the same sum and isn't. */
export const creditsApart = (sum, beside) => (sum !== beside && creditsWhole(sum) === creditsWhole(beside) ? credited((value) => value.toLocaleString("en-GB", { maximumFractionDigits: 3 }))(sum) : creditsWhole(sum));
export const wholeSaid = coined((value) => Math.round(value).toLocaleString("en-GB"));
