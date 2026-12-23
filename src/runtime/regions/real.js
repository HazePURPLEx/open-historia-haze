/*! Open Historia — countries whose provinces have figures of their own © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One line for each: the engine names no country. America, France, Germany, China, Russia and Saudi Arabia are to come.
import { BRITAIN } from "./britain.js";

const LIST = [BRITAIN];
const byCountry = new Map(LIST.map((one) => [one.country, one]));
// The figures of the country a province began in, and the province's own; null for one that goes by the rule.
export const realCountry = (from) => byCountry.get(from) || null;
export const realProvince = (id) => { const [from, name] = String(id).split("|"); return byCountry.get(from)?.provinces[name] || null; };
export const realVote = (from, vote) => byCountry.get(from)?.votes[vote] || null;
export const realNames = () => LIST.flatMap(({ country, names }) => Object.entries(names || {}).flatMap(([name, others]) => others.map((other) => [other, `${country}|${name}`])));
