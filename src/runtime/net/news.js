/*! Open Historia — a country's news, once it is his © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// (docs/integration/the-net/plan.md, "What he can do".) Controlled, its headlines are for or against its government, or for a side of a vote, whichever
// he points them at (headlines.js has the votes, a day at a time). Siphoned, its readers come to his companies. Pure.
import { marketOf } from "../countryLife.js";
import { NEWS } from "./numbers.js";

// What its headlines can be pointed at beside a vote: how the country feels about its government.
export const FOR = "More support for its government", AGAINST = "Less support for its government";

export const news = Object.freeze({
  lowers: (_world, { use, at }) => (use !== "control" ? null : at[0] === AGAINST ? NEWS.support : at[0] === FOR ? Object.fromEntries(Object.entries(NEWS.support).map(([part, by]) => [part, -by])) : {}),
});
// How many times over a company of his finds people while he siphons the news of `countries`: each adds its own, a big one more.
export const readersFrom = (countries) => 1 + countries.reduce((sum, country) => sum + NEWS.readers * marketOf(country), 0);
export const readersMonth = (country) => Math.round(NEWS.readers * marketOf(country) * 100);
