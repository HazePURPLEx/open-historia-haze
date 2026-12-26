/*! Open Historia — a country that is his from behind © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Politics and any five other classes at the national level in one country, and it is his, somebody in front, a woman of his if she holds the
// office, nobody knowing, by Take it on Power. Then the next country" (docs/integration/the-architect/plan.md, part 6; HazePURPLEx's "in
// essence yes", 2026-12-25, 18:43).
//
// Kept on his web: world.web.behind [{ country, front, since }]. It is his for as long as whoever he left or put in front leads it, and with
// all six doors still open there, whoever comes after them does as he says too. No event and no news tells of it. Fewer than six count behind
// a demand of his instead (takeover.js). Pure.
import { countryNow } from "./countryNow.js";
import { DOORS, doorsAtWork, NATIONAL, normalizeWeb } from "./theWeb.js";

export const OTHERS = 5; // besides politics
const list = (value) => (Array.isArray(value) ? value : []);
const nowCalled = (world, country) => countryNow(world, country) || country;

// The doors open to him all over a country: { doors: [ids], politics, others, ready }. `house`: its House, or its inner circle, is his (theHouse.js
// `holdOf`), which is politics too.
export const doorsBehind = (world, country, { house = false } = {}) => {
  const open = world?.web && country ? doorsAtWork(world, { country }) : {}, doors = Object.keys(DOORS).filter((door) => open[door]?.level >= NATIONAL || (door === "politics" && house)), politics = doors.includes("politics"), others = doors.length - Number(politics);
  return { doors, politics, others, ready: politics && others >= OTHERS };
};
const rowsOf = (world) => (world?.web ? list(normalizeWeb(world.web).behind).map((one) => ({ ...one, country: nowCalled(world, one.country) })) : []);
// (`house`: politics was his there by its House, and is taken to be for as long as this is.)
export const withBehind = (world, country, front, date, { house = false } = {}) => ({ ...world, web: { ...normalizeWeb(world.web), behind: [...rowsOf(world).filter((one) => one.country !== country), { country, front, since: rowsOf(world).find((one) => one.country === country)?.since || date, ...(house || rowsOf(world).find((one) => one.country === country)?.house ? { house: true } : {}) }] } });
export const withoutBehind = (world, country) => ({ ...world, web: { ...normalizeWeb(world.web), behind: rowsOf(world).filter((one) => one.country !== country) } });
// Those that are his so today: [{ country, front, behind: true }]. `leads(country)`: who leads it now; `same`: whether two names are one person.
export const heldBehind = (world, leads, same) => rowsOf(world).flatMap(({ country, front, house }) => { const now = leads(country); return now && (same(now, front) || doorsBehind(world, country, { house }).ready) ? [{ country, front: now, behind: true }] : []; });
