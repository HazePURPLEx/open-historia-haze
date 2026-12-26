/*! Open Historia — a country's banks, once they are his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do".) Siphoned, they pay him by the day, by how much the country makes. What a siphon and a run on
// them do to the country is numbers.js LOWERS. Pure.
import { countryNow } from "../countryNow.js";
import { COUNTRY_FACTS } from "../regions/countryFacts.js";
import { armyOf } from "../warForces.js";
import { and } from "./kept.js";
import { BANKS, MONTH } from "./numbers.js";

// All a country makes in a year, in dollars. One that goes by another name now is still as big as it was, and one made of several is all of them.
export const makesAYear = (world, country) => {
  const was = Object.hasOwn(COUNTRY_FACTS, country) ? [country] : Object.keys(COUNTRY_FACTS).filter((name) => countryNow(world, name) === country);
  return (was.length ? was : [country]).reduce((sum, name) => sum + (COUNTRY_FACTS[name]?.made || BANKS.each) * armyOf(null, name).people * 1000, 0);
};
// What a siphon there pays a month, for its button to say, and a day, in whole pounds, as his Fortune is kept: so the same days come to the same however they are skipped.
export const siphonMonth = (world, country) => makesAYear(world, country) * BANKS.aMonth;
export const banks = Object.freeze({
  pays: (world, { country, use }) => (use === "siphon" ? Math.max(1, Math.round(siphonMonth(world, country) / MONTH)) : 0),
  paysFor: (countries) => `Siphoned from the banks of ${and(countries.length > 3 ? [...countries.slice(0, 2), `${countries.length - 2} more countries`] : countries)}`,
});
