/*! Open Historia — a one-person game's world in full only where his life is © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "How about we only sim the nation we live in" (HazePURPLEx, 2026-12-15): in a game where the player is one person,
// with Personal screens' "Simulate only where your life is" on, a time skip simulates in full only the countries his
// life touches — where he lives, where he is during the period (a holiday or a trip abroad counts for its days), and
// where his homes, businesses, studies, work and people are (runtime/lifeOnMap.js lifePlacesOf) — and the rest of the
// world as headlines: the countries in view (promptContext.js buildPromptFocus), the fronts and the war's figures and
// strikes while none of his countries is at war (gameplay.js), and the background stat sheets and intelligence ratings
// of far countries. The city list stays whole: it places events anywhere ("just keep the cities", HazePURPLEx).
// A move, a new home or a trip abroad changes them by the next skip; switching to run a country (Fate's Nation Mode,
// Switch country) ends it, as he is no longer one person. Each country is the holder of the region his place lies in,
// by the map's own shapes and names: no guess from words.
import { JSON_URLS, loadRegionCatalog, readJson, getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { getActiveFeatures, isActiveFeatureEnabled } from "../../runtime/gameFeatures.js";
import { playerIsPerson } from "../../runtime/groups.js";
import { lifeCountriesOf, lifePlacesOf, placeFinder } from "../../runtime/lifeOnMap.js";
import { buildLocalPlaceEntries, getWorldPlaceIndex } from "../../runtime/placeSearch.js";

// The switch (server/gameFeatures.js personalScreens.lifeFocus), and only while the player is one person.
export const lifeFocusOn = (world, country) => isActiveFeatureEnabled("personalScreens")
  && getActiveFeatures()?.personalScreens?.lifeFocus === true
  && Boolean(country) && playerIsPerson(world, country);

// His places by name, as the map finds them (Game/AI/lifePlaces.js): null until the map has published its places.
const finderOf = (world) => {
  const index = getWorldPlaceIndex();
  if (!index?.cities?.length) return null;
  const entries = buildLocalPlaceEntries({ cities: index.cities, polities: index.polities, markers: Array.isArray(world?.markers) ? world.markers : [], cityRenames: world?.cityRenames, polityOverrides: world?.polityOverrides });
  return placeFinder({ entries, regions: getPrimedScenarioRegionCatalog() || [], remembered: world?.character?.places });
};

// The countries his life touches from `from` to `to`, by `ownerAt` (promptContext.js cityPlacer). [] where none can be
// told (the map has not published its places, or nothing of his is found): the world is then simulated as before.
export const lifeCountries = (world, { from = "", to = "", ownerAt = null } = {}) => {
  if (typeof ownerAt !== "function") return [];
  const find = finderOf(world);
  if (!find) return [];
  try { return lifeCountriesOf(lifePlacesOf(world, from, to || from, find), ownerAt); } catch { return []; }
};

// For a background task between skips (a stat sheet, an intelligence rating): the countries his life touches today,
// read with the map's region shapes (loaded once). Null where they cannot be told, so nothing is held back then.
let shapesOnce = null;
export const lifeCountriesToday = async (world, date, placer) => {
  try {
    const regions = await loadRegionCatalog().catch(() => []);
    shapesOnce ??= readJson(JSON_URLS.regionsGeojson, { defaultValue: null, clone: false }).catch(() => null);
    const ownerAt = placer(regions, await shapesOnce, world?.regionOwnershipOverrides);
    const found = lifeCountries(world, { from: date, to: date, ownerAt });
    return found.length ? found : null;
  } catch {
    return null;
  }
};

// Whether a country is one of them, by its name or code as the region holders name it (exact, case aside).
export const inLife = (countries, name) => {
  const key = String(name ?? "").trim().toLowerCase();
  return Boolean(key) && (countries ?? []).some((country) => String(country).trim().toLowerCase() === key);
};
