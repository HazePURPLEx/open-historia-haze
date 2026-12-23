/*! Open Historia — good times bring customers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Can a bad economy hurt your companies? No. Good times bring them more customers" (docs/integration/business-rework/plan.md and
// stats/plan.md, which HazePURPLEx said yes to, 2026-12-22): for each whole point a country's Economy stands over where it began,
// his businesses there have one in a hundred more customers, up to a quarter more. For what grows as people find it (an app, a brand,
// a firm of clients) so many more join it; a place people visit has only so much room and is soon full, so it takes from so many more
// than the regulars it has.
// A country standing still, or doing worse, changes nothing, and nobody it brought leaves when the good times end.
//
// By the headline he sees on the country's page, so it can be said in one number. It is read each time his businesses do their
// books, with the country as it stands that day (businessDays.js, countryDays.js), so however the time is cut it comes to the same.
// Pure, and it knows of nothing but the numbers: ventures.js reads it.
import { headOf, PART_KEYS } from "./countryParts.js";

const EACH = 0.01;
const MOST = 0.25;
const fold = (value) => String(value ?? "").replace(/\s+/g, " ").trim().toLowerCase().replace(/^the /, "");
const whole15 = (values) => Boolean(values) && PART_KEYS.every((part) => Number.isFinite(values[part]));

// How many more customers a business has there, 0 to 0.25, by one country's entry in `countrySums`.
export const moreFrom = (entry) => (whole15(entry?.now) && whole15(entry?.start)
  // (A hair under a whole point is one: so many small steps never come to it exactly.)
  ? Math.min(MOST, Math.max(0, Math.floor(headOf(entry.now, "economy") - headOf(entry.start, "economy") + 1e-6)) * EACH) : 0);
// The countries doing better than they began, with how many more each brings: { "<country, small letters>": 0.07 }.
export const goodTimesOf = (world) => Object.fromEntries((Array.isArray(world?.countrySums) ? world.countrySums : [])
  .map((entry) => [fold(entry?.country), moreFrom(entry)]).filter(([country, more]) => country && more > 0));
// The same of one country.
export const moreIn = (world, country) => goodTimesOf(world)[fold(country)] || 0;
// How many more `venture` has, by what is kept with its owners (ventures.js venturesOwners `times`, `home`).
export const moreFor = (venture, owners) => Number(owners?.times?.[fold(venture?.country) || fold(owners?.home)]) || 0;
