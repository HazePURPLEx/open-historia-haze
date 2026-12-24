/*! Open Historia — a country or a place in one, as somebody says it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "Germany", "the USA", "Munich", "Munich, Germany": the country by the map's name for it, and the province where one was named. Pure.
import { placeNamed, provinceTable } from "./provinces.js";

const clean = (value) => String(value ?? "").replace(/\s+/g, " ").trim();
const fold = (value) => clean(value).toLowerCase().replace(/^the /, "");
const ALSO = Object.freeze({ usa: "United States", us: "United States", "u.s.": "United States", america: "United States", "united states of america": "United States", uk: "United Kingdom", britain: "United Kingdom", "great britain": "United Kingdom", czechia: "Czech Republic", uae: "United Arab Emirates", holland: "Netherlands", "north macedonia": "Macedonia", eswatini: "Swaziland" });

let lands = null;
// How many live in each country of the map: a Map, by name.
export const countriesOfMap = () => { if (!lands) { lands = new Map(); for (const one of provinceTable()) lands.set(one.from, (lands.get(one.from) || 0) + one.people); } return lands; };
// (Each name of the map folded once: it was two hundred every time it was asked, and a man with sixty companies asks thousands of times.)
let folded = null;
export const countryNamed = (said) => {
  if (!folded) { folded = new Map(); for (const name of countriesOfMap().keys()) if (!folded.has(fold(name))) folded.set(fold(name), name); }
  const wanted = fold(said);
  return ALSO[wanted] || folded.get(wanted) || "";
};
// { country, place }, `place` a province's name or "", or null.
export const whereSaid = (said) => {
  const text = clean(said), whole = countryNamed(text);
  if (whole) return { country: whole, place: "" };
  const parts = text.split(",").map(clean).filter(Boolean), land = parts.length > 1 ? countryNamed(parts.at(-1)) : "";
  const found = parts.length ? placeNamed(parts[0], land || undefined) : null;
  return found ? { country: found.id.split("|")[0], place: found.id.split("|")[1] } : land ? { country: land, place: "" } : null;
};
