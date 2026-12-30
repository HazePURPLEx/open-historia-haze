/*! Open Historia — a country by the name it goes by now © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Apart from votes.js, which has them for whoever asks it, so that what his businesses and his character ask (theWeb.js, moneyDoors.js) can ask
// it too without all of politics behind it. Pure.
import { resolveScriptedPolityIdentity } from "./polityIdentity.js";

const clean = (value) => String(value ?? "").replace(/\s{2,}|[^\S ]/g, " ").trim().slice(0, 160);
// A country by the name it goes by now, or "" where there is no such country any more.
export const countryNow = (world, name) => (clean(name) ? resolveScriptedPolityIdentity(world, clean(name)) : "");
// A line's country, or countries, by the names they go by now; one the world hasn't stays as it was written.
export const withCountriesNow = (world, row, parts = ["country"]) => ({ ...row, ...Object.fromEntries(parts.filter((part) => clean(row?.[part])).map((part) => [part, countryNow(world, row[part]) || row[part]])) });
export const homeNow = (world) => countryNow(world, world?.person?.home);
