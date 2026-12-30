/*! Open Historia — a one-person game's world in full only where his life is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How about we only sim the nation we live in" (HazePURPLEx, 2026-12-15): in a game where the player is one person,
// with Personal screens' "Life-sim time skips" on, a time skip simulates in full only the countries his
// life touches — where he lives, where he is during the period (a holiday or a trip abroad counts for its days), and
// where his homes, businesses, studies, work and people are (runtime/lifeOnMap.js lifePlacesOf) — and the rest of the
// world as headlines: the countries in view (promptContext.js buildPromptFocus), and the fronts and the war's figures
// and strikes while none of his countries is at war (gameplay.js). It keeps no country stats at all ("turn off country
// stats", HazePURPLEx, 2026-12-15): no stats sheet in the skip, no stat sheet refreshed or rated in the background.
// The city list stays whole: it places events anywhere ("just keep the cities", HazePURPLEx).
// A move, a new home or a trip abroad changes them by the next skip; switching to play a country (Switch country) ends
// it, as he is no longer one person. Each country is the holder of the region his place lies in,
// by the map's own shapes and names: no guess from words.
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { getActiveFeatures, isActiveFeatureEnabled } from "../../runtime/gameFeatures.js";
import { livingHomeOf } from "../../runtime/character.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { lifeCountriesOf, lifePlacesOf, placeFinder } from "../../runtime/lifeOnMap.js";
import { buildLocalPlaceEntries, getWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { townList, townsNamed } from "../PoliticalMap/towns.js";

// The switch (server/gameFeatures.js personalScreens.lifeFocus), and only while the player is one person.
export const lifeFocusOn = (world, country) => isActiveFeatureEnabled("personalScreens")
  && getActiveFeatures()?.personalScreens?.lifeFocus === true
  && Boolean(country) && playerIsPerson(world, country);

// His places by name, as the map finds them (Game/AI/lifePlaces.js): null until the map has published its places.
const finderOf = (world) => {
  const index = getWorldPlaceIndex();
  if (!index?.cities?.length) return null;
  const entries = buildLocalPlaceEntries({ cities: index.cities, polities: index.polities, markers: Array.isArray(world?.markers) ? world.markers : [], cityRenames: world?.cityRenames, polityOverrides: world?.polityOverrides });
  return placeFinder({ entries, regions: getPrimedScenarioRegionCatalog() || [], remembered: world?.character?.places, towns: (name) => townsNamed(townList(), name) });
};

// The mapped home is authoritative. The recorded country is a fallback when
// the map is cold or the home cannot be placed; no guessing a country from a
// city name (including on custom maps). Other resolved countries remain in
// scope when the player's life touches them.
export const resolveLifeCountryScope = ({ mappedHome = "", recordedHome = "", found = [] } = {}) => {
  const home = String(mappedHome ?? "").trim() || String(recordedHome ?? "").trim();
  const seen = new Set();
  const countries = [];
  for (const value of [home, ...found]) {
    const name = String(value ?? "").trim();
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    countries.push(name);
  }
  return countries;
};

// The countries his life touches from from to to. An unresolved map must
// never turn a country-focused skip into an ordinary world-wide skip.
export const lifeCountries = (world, { from = "", to = "", ownerAt = null } = {}) => {
  const recordedHome = world?.person?.home;
  if (typeof ownerAt !== "function") return resolveLifeCountryScope({ recordedHome });
  try {
    const find = finderOf(world);
    if (!find) return resolveLifeCountryScope({ recordedHome });
    const found = lifeCountriesOf(lifePlacesOf(world, from, to || from, find), ownerAt);
    return resolveLifeCountryScope({ mappedHome: homeCountryOf(world, ownerAt), recordedHome, found });
  } catch { return resolveLifeCountryScope({ recordedHome }); }
};

// No country is safer than simulating a world the player didn't request.
// Refuse before making a provider request or advancing the calendar.
export const requireLifeCountryScope = countries => {
  if (!Array.isArray(countries) || !countries.length) {
    throw new Error("Set the player's home country before starting a life-sim time skip. No time was advanced.");
  }
  return countries;
};

// The country holding the place his schedule calls home, by the map; "" where it cannot be placed. A home he put on the
// map himself (runtime/placeProperty.js): by its spot, so one out at sea moves him to no other country.
export const homeCountryOf = (world, ownerAt) => {
  try {
    const home = typeof ownerAt === "function" ? livingHomeOf(world?.character) : null;
    const diary = String(world?.schedule?.settings?.home ?? "").trim().toLowerCase();
    if (home && Number.isFinite(home.lng) && Number.isFinite(home.lat) && [home.name, home.location].some((said) => String(said ?? "").trim().toLowerCase() === diary)) {
      return String(ownerAt(home.lng, home.lat)?.owner ?? "").trim();
    }
    const find = typeof ownerAt === "function" ? finderOf(world) : null;
    const at = find ? find(String(world?.schedule?.settings?.home ?? "")) : null;
    return at ? String(ownerAt(at.lng, at.lat)?.owner ?? "").trim() : "";
  } catch { return ""; }
};
