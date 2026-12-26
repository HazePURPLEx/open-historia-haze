/*! Open Historia — a scenario's own cities, and the search's list of them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Read once for a scenario and for the year of the game, drawn by Cities.jsx, and given to the place search (runtime/placeSearch.js) whether the
// cities are drawn here or not (MapRecords.jsx).
import { useEffect, useMemo, useState } from "react";
import { JSON_URLS, jsonReadSucceeded, readJson } from "../../runtime/assets.js";
import { EMPTY_CITY_FEATURE_COLLECTION, customCityFeatureCount, normalizeCustomCityFeatureCollection } from "../../runtime/cityFeatures.js";
import { withPopulationsForYear } from "../../runtime/cityPopulation.js";
import { gameDateYear } from "../../runtime/gameDates.js";
import { publishCustomCityIndex } from "../../runtime/placeSearch.js";

// The game's year, kept current, for the cities whose population the scenario
// gives by year (runtime/cityPopulation.js). The map redraws them once a year.
const useGameYear = () => {
    const [year, setYear] = useState(null);
    useEffect(() => {
        let cancelled = false;
        const adopt = (game) => {
            if (!cancelled && game && typeof game === "object") setYear(gameDateYear(game.gameDate || game.startDate || ""));
        };
        const read = () => readJson(JSON_URLS.game, { defaultValue: null }).then(adopt).catch(() => {});
        read();
        const onGameUpdated = (event) => adopt(event?.detail?.game);
        window.addEventListener("oh:game-updated", onGameUpdated);
        window.addEventListener("oh:active-game-changed", read);
        return () => {
            cancelled = true;
            window.removeEventListener("oh:game-updated", onGameUpdated);
            window.removeEventListener("oh:active-game-changed", read);
        };
    }, []);
    return year;
};

// { customData, datedData (its people in the game's year), customRead }.
export const useCustomCities = (customFlag) => {
    const [customData, setCustomData] = useState(null);
    // Whether the asset arrived, not whether it held any cities.
    const [customRead, setCustomRead] = useState(false);
    const [cityEditorEpoch, setCityEditorEpoch] = useState(0);
    const citiesGeojsonUrl = JSON_URLS.citiesGeojson;
    // Each city's population for the year, where the scenario gives it by year;
    // a population the AI set (cityPopulations, in `pop`) still wins.
    const gameYear = useGameYear();
    const datedData = useMemo(() => withPopulationsForYear(customData, gameYear), [customData, gameYear]);
    useEffect(() => {
        if (datedData && datedData !== customData && customCityFeatureCount(datedData) > 0) publishCustomCityIndex(datedData);
    }, [datedData, customData]);

    // Cheats 2.0 can authoritatively edit the scenario city asset while the game is
    // already open. Listen for that narrow editor signal rather than polling a ~MB
    // GeoJSON document or forcing a page reload. Normal scenario switches still use
    // the runtime token / customCities dependencies below.
    useEffect(() => {
        const refresh = () => setCityEditorEpoch((value) => value + 1);
        window.addEventListener("oh:cities-updated", refresh);
        return () => window.removeEventListener("oh:cities-updated", refresh);
    }, []);

    // The city set itself is static per scenario except for explicit editor writes.
    // Those writes bump cityEditorEpoch so the map refetches the canonical asset.
    useEffect(() => {
        let cancelled = false;
        if (!customFlag) {
            setCustomData(null);
            setCustomRead(false);
            publishCustomCityIndex(null);
            return undefined;
        }

        setCustomData(null);
        setCustomRead(false);
        readJson(citiesGeojsonUrl, { defaultValue: EMPTY_CITY_FEATURE_COLLECTION, force: true })
            .then((data) => {
                if (cancelled) return;
                const normalized = normalizeCustomCityFeatureCollection(data);
                const count = customCityFeatureCount(normalized);
                // The empty default is served on failure too, so counting can't tell.
                const read = jsonReadSucceeded(citiesGeojsonUrl);
                setCustomData(normalized);
                // Names for the place search; stock cities are OSM's already.
                publishCustomCityIndex(count > 0 ? normalized : null);
                setCustomRead(read);

                if (import.meta.env?.DEV) {
                    console.info(`[cities] custom city asset loaded: ${count} point features`);
                }
                if (!read) {
                    console.warn(
                        "[cities] world.customCities=true but cities.geojson could not be read; " +
                        "using stock cities as a temporary fallback.",
                    );
                }
            })
            .catch((error) => {
                if (cancelled) return;
                console.warn("[cities] failed to load scenario cities.geojson; using stock fallback.", error);
                setCustomData(EMPTY_CITY_FEATURE_COLLECTION);
                publishCustomCityIndex(null);
                setCustomRead(false);
            });

        return () => {
            cancelled = true;
        };
    }, [customFlag, citiesGeojsonUrl, cityEditorEpoch]);

    return { customData, datedData, customRead };
};
