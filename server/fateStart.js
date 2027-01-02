/*! Open Historia — how a new world begins: on Fate's own map, as one person © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For "Create Scenario" (libraryStore.js createScenario, `fate`). The map is the one of the scenario that ships with the game
// (seed/bundled/rise-to-power): its regions, cities, countries, colours and who owns what. Nothing of that scenario's story, people,
// rules or history comes with it, and nothing it lists that owns no land. Copies of scenarios, imports and maps made in the Editor
// begin as they did.
import fs from "node:fs";
import path from "node:path";
import { BUNDLED_SEED_ROOT } from "./bundledScenarios.js";

const MAP_FIELDS = ["regionOwnershipOverrides", "ownerCodes", "ownerSchema", "regionClaimants", "customRegions", "customCities", "background", "basemap", "builtInMap", "builtInRevision"];

// Who the player can be there. A country and a group are a switch away, on the scenario's own Features page.
export const FATE_START_FEATURES = Object.freeze({ startAs: Object.freeze({ country: false, group: false, person: true }) });

/** { world, colors, files: { regionsGeojson, citiesGeojson } } or null where the game came without that scenario. `files`: paths. */
export const fateMap = (seedRoot = BUNDLED_SEED_ROOT) => {
  const dir = path.join(seedRoot, "rise-to-power");
  let bundle = null;
  try { bundle = JSON.parse(fs.readFileSync(path.join(dir, "scenario.json"), "utf-8")); } catch { return null; }
  const world = bundle?.data?.world, files = { regionsGeojson: path.join(dir, "assets", "regions.geojson"), citiesGeojson: path.join(dir, "assets", "cities.geojson") };
  if (!world?.regionOwnershipOverrides || !Object.values(files).every((file) => fs.existsSync(file))) return null;
  const owners = new Set(Object.values(world.regionOwnershipOverrides)), landed = (rows) => Object.fromEntries(Object.entries(rows ?? {}).filter(([name]) => owners.has(name)));
  return {
    world: { ...Object.fromEntries(MAP_FIELDS.filter((field) => field in world).map((field) => [field, world[field]])), polityOverrides: landed(world.polityOverrides) },
    colors: landed(bundle.assets?.colors?.data),
    files,
  };
};
