/*! Open Historia — what the countries that back him give his space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A country he has enough of a say in can be asked to back him: it sends its people up as settlers, or it puts its factories to work and all he builds
// costs less. Who may be asked, and what happens when he loses his say there, is backers.js; this is only the record (`age.countries.backs`) and what it
// comes to, for the sums that go by it (economy.js, colony.js, fleets.js). Another thing to send is one entry in SENDS. The sizes are dials.js. Pure.
import { isGameDate } from "../../gameDates.js";
import { BACKER_DIALS as DIALS } from "./dials.js";

export const SENDS = Object.freeze({
  people: Object.freeze({ name: "Its people", does: "They go up every month, and your colonies fill quicker.", sent: "sends its people" }),
  works: Object.freeze({ name: "Its factories", does: "Ships and buildings cost you less.", sent: "puts its factories to work" }),
});
// [{ country, sends, since, off }]. `off`: the day he lost his say there. It sends nothing from then on, until he has it back.
export const normalizeBacks = (raw) => (Array.isArray(raw) ? raw : []).filter((one) => one?.country && SENDS[one.sends] && isGameDate(one.since)).map(({ country, sends, since, off }) => ({ country: String(country), sends, since, ...(isGameDate(off) ? { off } : {}) }));
export const backsOf = (world) => normalizeBacks(world?.hisSpace?.age?.countries?.backs);
// What all who send it come to on a day, in countries: each after the first adds a little less than the one before.
const activeOf = (world, what, date) => (world?.hisSpace?.age?.countries?.backs ? backsOf(world).filter((one) => one.sends === what && !(date && one.since > date) && !(one.off && (!date || one.off <= date))).length : 0);
export const backing = (world, what, date = "") => (1 - DIALS.less ** activeOf(world, what, date)) / (1 - DIALS.less);
// What one more would add: people a month, or a part of the price.
export const wouldAdd = (world, what, date) => { const next = DIALS.less ** activeOf(world, what, date); return what === "people" ? Math.round(DIALS.people * next) : (DIALS.works * next) / 100; };
// The people the Earth sends up a month because of them, how many more go to each colony than would come by themselves, and what part of its price anything he builds costs.
export const backedPeople = (world, date) => Math.round(backing(world, "people", date) * DIALS.people);
export const backedPull = (world, date) => 1 + (backing(world, "people", date) * DIALS.pull) / 100;
export const backedPrice = (world, date) => 1 - (backing(world, "works", date) * DIALS.works) / 100;
