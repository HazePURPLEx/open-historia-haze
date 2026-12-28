/*! Open Historia — the money space's prices are said in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Every sum in space is kept in the units a Fortune is kept in, and said with the sign and at the rate it is read in: readIn.js. It asks for no other file, so
// that any part of space can make its words with it as it is loaded.
const POUNDS = Object.freeze({ before: "£", after: "", rate: 1 });
let now = POUNDS;
export const sayIn = (coin) => { now = coin || POUNDS; };
// `say(value)` gives the figure alone: "2.5bn", or "-3m".
export const coined = (say) => (value) => { const text = String(say(value * now.rate)), less = text.startsWith("-"); return `${less ? "-" : ""}${now.before}${less ? text.slice(1) : text}${now.after}`; };
export const wholeSaid = coined((value) => Math.round(value).toLocaleString("en-GB"));
