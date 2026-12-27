/*! Open Historia — what his colonies are about to run short of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sums are economy.js's (lastsOn). A skip of space stops on the day something new is in this list (stopped.js), the date bar says it, and the place's own
// report begins with it (reports.js). Pure.
import { AWAY, PEOPLE_DIALS } from "./dials.js";
import { lastsOn, starAt } from "./economy.js";
import { ageOf } from "./record.js";
import { starNamed } from "./stars.js";
import { leftWith } from "./theirs.js";

export const GOODS_SAID = Object.freeze({ people: "food", building: "metal", ships: "fuel", energy: "power" });
// [{ key, store, stars, line, months, cover, out, dying }], the worst first. `out`: there isn't enough already; else it lasts `months` more. `dying`: so long without food
// that people die of it.
const starving = (world, stars) => ageOf(world).colonies.some((one) => one.hungry > PEOPLE_DIALS.dies && !leftWith(world, one.id) && stars.includes(starAt(one.place)));
export const runsShort = (world, date) => lastsOn(world, date).map((one) => ({ ...one, out: one.cover < 0.95 })).filter(({ out, months }) => out || months <= AWAY.warns)
  .map((one) => ({ ...one, dying: one.line === "people" && one.out && starving(world, one.stars) })).map((one) => ({ ...one, key: `${one.store}:${one.line}:${one.dying ? "dying" : one.out ? "out" : "soon"}` })).sort((a, b) => Number(b.out) - Number(a.out) || Number(b.line === "people") - Number(a.line === "people") || a.cover - b.cover || a.months - b.months);
export const monthsSaid = (months) => (months < 1 ? "less than a month" : Math.floor(months) === 1 ? "one month" : `${Math.floor(months)} months`);
// In a line, for the date bar: "Proxima Centauri has food for 5 months".
export const shortSaid = ({ stars, line, months, out, dying }) => { const where = stars.length > 1 ? `Your people round ${stars.length} stars` : stars[0] === "sun" ? "Your people round the Sun" : starNamed(stars[0])?.name || "Your people", has = stars.length > 1 || stars[0] === "sun" ? "have" : "has"; return dying ? `${where} ${has} too little food, and people are dying` : out ? `${where} ${has} too little ${GOODS_SAID[line] || line}` : `${where} ${has} ${GOODS_SAID[line] || line} for ${monthsSaid(months)}`; };
