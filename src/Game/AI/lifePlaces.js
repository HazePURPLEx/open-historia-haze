/*! Open Historia — his places the map cannot find, for the Advisor © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map shows him and his world by the names of places it knows (runtime/lifeOnMap.js, Map/LifeLayers.jsx). What it
// cannot find is asked of the Advisor, which pins each to a town with a [CHARACTER] place line (or gives his home or a
// business's town): "" until the map has published its places, so nothing is asked about before the map could look.
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { lifeOnMap, placeFinder, unplacedBlock } from "../../runtime/lifeOnMap.js";
import { buildLocalPlaceEntries, getWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { townList, townsNamed } from "../PoliticalMap/towns.js";

export const unplacedLifeBlock = (world, date) => {
  const index = getWorldPlaceIndex();
  if (!index.cities?.length) return "";
  try {
    const entries = buildLocalPlaceEntries({ cities: index.cities, polities: index.polities, markers: Array.isArray(world?.markers) ? world.markers : [], cityRenames: world?.cityRenames, polityOverrides: world?.polityOverrides });
    const find = placeFinder({ entries, regions: getPrimedScenarioRegionCatalog() || [], remembered: world?.character?.places, towns: (name) => townsNamed(townList(), name) });
    return unplacedBlock(lifeOnMap(world, date, find).unplaced);
  } catch {
    return "";
  }
};
