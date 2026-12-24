/*! Open Historia — where a strike's places are, as the map knows them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A strike keeps its two places by name, and by coordinates where the turn
// could find them (runtime/strikes.js). What it could not find the map looks
// for when the strike is played, among the places it already knows by name
// for Search (runtime/placeSearch.js): the scenario's cities, its structures,
// its countries at the place their names are drawn, its groups and the
// formations on the map. A strike nobody gave a launching place sets off from
// its owner's country.
//
// Pure: the entries are handed in.

import { normalizePlaceText } from "../../runtime/placeSearch.js";
import { isAntiSatellite, isLaunch, parsePlace } from "../../runtime/strikes.js";

const SOURCE_OF_KIND = { city: "city", country: "polity", structure: "marker", unit: "unit", group: "group" };

// The place a name means, as [lng, lat], or null. `value` may carry its kind
// ("city: Kyiv"); the entry of that kind is taken before any other of the name.
export const findPlaceEntry = (entries, value) => {
  const { kind, name } = parsePlace(value);
  const needle = normalizePlaceText(name);
  if (!needle) return null;
  const called = (Array.isArray(entries) ? entries : []).filter((entry) => Array.isArray(entry?.aliases) && entry.aliases.includes(needle) && Number.isFinite(entry.lng) && Number.isFinite(entry.lat));
  if (called.length === 0) return null;
  const wanted = SOURCE_OF_KIND[kind];
  const best = called.find((entry) => entry.source === wanted) ?? called.slice().sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0))[0];
  return [best.lng, best.lat];
};

// A strike's two ends, as { from, to } with each [lng, lat] or null.
export const strikeEnds = (strike, entries) => {
  const placed = (place) => (place && Number.isFinite(place.lng) && Number.isFinite(place.lat) ? [place.lng, place.lat] : null);
  const to = placed(strike?.to) ?? findPlaceEntry(entries, strike?.to?.name);
  // A rocket goes up from the pad it leaves from, wherever its line says it is bound: "to orbit" is no place on the ground, and one from a pad
  // in Scotland went up from London, where its event was told to happen (HazePURPLEx, 2026-12-24).
  if (isLaunch(strike?.weapon)) {
    const pad = placed(strike?.from) ?? findPlaceEntry(entries, strike?.from?.name) ?? to ?? findPlaceEntry(entries, `country: ${strike?.owner ?? ""}`) ?? findPlaceEntry(entries, strike?.owner);
    return { from: pad, to: pad };
  }
  const from = placed(strike?.from)
    ?? findPlaceEntry(entries, strike?.from?.name)
    // Launched from nowhere that is known: from its owner's own country.
    ?? findPlaceEntry(entries, `country: ${strike?.owner ?? ""}`)
    ?? findPlaceEntry(entries, strike?.owner);
  // Launched from nowhere that is known, and by no country the map has (a person's own, "Zed", or an identity's): it is
  // seen where it comes down, with no way there drawn, and never left out (HazePURPLEx, 2026-12-22, BUGS.md B-34).
  // A shot at a satellite goes up from where it is fired even when the map does not know its target.
  return { from: from ?? to, to: to ?? (isAntiSatellite(strike?.weapon) ? from : null) };
};
