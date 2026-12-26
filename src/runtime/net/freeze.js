/*! Open Historia — who can be frozen out of a country's banks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Freeze a person or company" (docs/integration/the-net/plan.md). He picks them by name out of those the game has already: who runs that country and its
// parties, who he knows, and the listed companies there. Who is frozen is kept on the country's record (kept.js `at`). It changes none of the game's sums. Pure.
import { aisOf } from "../ais.js";
import { normalizeCircle } from "../circle.js";
import { countryNow } from "../countryNow.js";
import { isListedOn, registryOf } from "../marketRegistry.js";
import { getPoliticalProfile } from "../politicalActors.js";
import { whereSaid } from "../regions/whereSaid.js";
import { clean, fold } from "./kept.js";

const nameOf = (one) => clean(typeof one === "string" ? one : one?.name);
const once = (names, not = []) => { const had = new Set(not.map(fold)); return names.filter((name) => name && !had.has(fold(name)) && had.add(fold(name))); };
const byName = (names) => [...names].sort((a, b) => a.localeCompare(b, "en"));

// { leaders, known, companies }: names, nobody twice. Not him, none of his AIs, and nobody who has died. `player`: his name.
export const couldFreeze = (world, country, { date = "", player = "" } = {}) => {
  const actor = getPoliticalProfile(world, country), { government, leader, parties = [] } = actor || {};
  const not = [player, world?.person?.name, ...aisOf(world?.character).map((ai) => ai.name)];
  const leaders = once([leader, government?.headOfState, government?.headOfGovernment, ...parties.map((party) => party?.leader)].map(nameOf), not);
  const known = once(normalizeCircle(world?.circle).people.filter((one) => one.status !== "dead").map((one) => clean(one.name)), [...not, ...leaders]);
  const companies = once((registryOf(world?.ventures?.enterprise)?.issuers || []).filter((one) => isListedOn(one, date) && fold(countryNow(world, whereSaid(one.location)?.country)) === fold(country)).map((one) => clean(one.name)));
  return { leaders, known: byName(known), companies: byName(companies) };
};
