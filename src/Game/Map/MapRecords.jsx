/*! Open Historia — what the world map knows and tells, with nothing drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the flat map is in use, this stands in for the layers that are not there (MapScene.jsx). The search, the AI's places, the loading screen, the
// flat map itself and Forces all ask what those layers told them: the scenario's cities, its regions and countries, where he and his things are, and
// the units and battlefields as the last turn left them.
import { useEffect } from "react";
import { flyFlat } from "../PoliticalMap/store.js";
import { startFrontsSync } from "./frontsController.js";
import { useHisLife } from "./hisLife.js";
import { startUnitsSync } from "./unitsController.js";
import { useCustomCities } from "./useCustomCities.js";
import { useRegionRecords } from "./useRegionRecords.js";
import { useWorldState } from "./useWorldState.js";
import { onFlyToHim } from "./whereHeIs.js";

export default function MapRecords() {
  const { customCities } = useWorldState(), { him } = useHisLife();
  useCustomCities(customCities);
  useRegionRecords();
  useEffect(() => { const stop = [startUnitsSync(), startFrontsSync()]; return () => { for (const one of stop) one(); }; }, []);
  // Find me, on this map.
  useEffect(() => onFlyToHim(() => { if (him) flyFlat({ lng: him.lng, lat: him.lat, zoom: 6, open: true }); }), [him]);
  return null;
}
