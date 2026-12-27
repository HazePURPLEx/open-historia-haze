/*! Open Historia — whether a question left open still counts of the two a month © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// By itself, as both what up there waits for him (waits.js) and what countries ask (programmes.js) go by it, and the files of a country's own sums ask for
// the second: with this in waits.js they would ask for each other in a ring. Pure.
import { diffGameDays } from "../../gameDates.js";
import { ASK_DIALS } from "./dials.js";

// Whether something he has left open still counts of the two a month (dials.js). Two things nobody answered in the first year kept every other question, find
// and wish from him for a hundred.
export const countsNow = (on, date) => { const gone = date ? diffGameDays(on, date) : 0; return !(gone >= ASK_DIALS.counts); };
