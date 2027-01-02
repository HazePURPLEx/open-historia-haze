/*! Open Historia — what his offices and homes do for the rest of the game © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Finished offices of his (plots.js) hold the staff of his firms in that country that work for clients, who then cost no desks; and those who live in homes of his
// make life in their country better and give him a grip on it. The numbers are on the Rules & AI page (rules/numbers.js, "l-desk" and "l-housed"). The plots bring
// their rent as ever. Worked out of the plots as they stand. Pure; nothing of it is told to the AI.
import { tableProvince } from "../regions/provinces.js";
import { ruleNumber } from "../rules/numbers.js";

export const PEOPLE_A_HOME = 2.3;
const fold = (value) => String(value ?? "").trim().toLowerCase(), list = (value) => (Array.isArray(value) ? value : []);
// { "<country, folded>": { country, offices: square metres, people } }, kept by the plots, which are never changed in place.
const kept = new WeakMap(), NONE = new Map();
const landIn = (world) => {
  const plots = world?.plots; if (!list(plots).length) return NONE;
  if (!kept.has(plots)) {
    const by = new Map();
    for (const plot of plots) {
      const country = tableProvince(plot.place)?.from; if (!country || plot.build || !plot.use) continue;
      const at = by.get(fold(country)) || { country, offices: 0, people: 0 };
      by.set(fold(country), { ...at, ...(plot.use === "offices" ? { offices: at.offices + (Number(plot.floor) || 0) } : { people: at.people + Math.round((Number(plot.units) || 0) * PEOPLE_A_HOME) }) });
    }
    kept.set(plots, by);
  }
  return kept.get(plots);
};
/** How many of his own staff his offices in a country can hold. */
export const desksIn = (world, country) => { const each = ruleNumber(world, "l-desk"), at = landIn(world).get(fold(country)); return at?.offices && each > 0 && Number.isFinite(each) ? Math.floor(at.offices / each) : 0; };
/** How many people live in homes of his there. */
export const housedIn = (world, country) => landIn(world).get(fold(country))?.people || 0;
/** What that is worth to the country, and to his grip on it. */
export const housedWorth = (world, country) => { const each = ruleNumber(world, "l-housed"), people = housedIn(world, country); return people && each > 0 && Number.isFinite(each) ? Math.min(ruleNumber(world, "l-housed-most"), Math.round(people / (each * 100)) / 10) : 0; };
/** The countries where he has homes that count for something. */
export const housedCountries = (world) => [...landIn(world).values()].filter(({ country }) => housedWorth(world, country) > 0).map(({ country }) => country);
/** Countries where he has finished land, and what: [{ country, offices, people }]. */
export const landOfHis = (world) => [...landIn(world).values()];
/** Which part of its staff each of these firms has in his offices: { "<id>": 0 to 1 }. `firms`: [{ id, staff, country }], all he has there that pay for desks. */
export const deskShares = (world, firms) => {
  const all = new Map(); for (const { staff, country } of firms) all.set(fold(country), (all.get(fold(country)) || 0) + staff);
  return Object.fromEntries(firms.map(({ id, country }) => [id, Math.min(1, desksIn(world, country) / Math.max(1, all.get(fold(country))))]).filter(([, part]) => part > 0));
};
