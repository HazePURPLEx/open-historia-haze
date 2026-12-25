/*! Open Historia — what the rest of the game asks of the map's regions, with none of them drawn © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Where the flat map is in use the world map draws no countries (MapScene.jsx), but its worker (vnext/polityBoundariesWorker.js) still reads the
// scenario's regions, so that nobody else has to: the list of them (assets.js), where each country and each group lies, for finding a place by its
// name (runtime/placeSearch.js), and the word to the loading screen that the map is ready (runtime/mapReadiness.js). As Nations.jsx gives them.
import { useEffect, useMemo, useRef, useState } from "react";
import { JSON_URLS, primeCustomRegionCatalogEntries, resolveCountryDisplayName } from "../../runtime/assets.js";
import { logDebugEvent } from "../../runtime/debugLog.js";
import { useActiveFeatures } from "../../runtime/gameFeatures.js";
import { markPolitiesReady } from "../../runtime/mapReadiness.js";
import { toCountryName } from "../../runtime/ownerNames.js";
import { publishGroupIndex, publishPolityIndex } from "../../runtime/placeSearch.js";
import { translateLabel } from "../../runtime/translator.js";
import { useWorkerFetchableUrl } from "./useWorkerFetchableUrl.js";
import { useWorldState } from "./useWorldState.js";
import { resolvePolityLabelNames } from "./vnext/polityNaming.js";

const TRIES = 2;

export const useRegionRecords = () => {
  const { customRegions, regionOwnershipOverrides: owners, polityOverrides, groups, groupAreas } = useWorldState();
  const groupsOn = useActiveFeatures().groups?.enabled !== false;
  const url = JSON_URLS.regionsGeojson, fetchUrl = useWorkerFetchableUrl(url);
  const worker = useRef(null), asked = useRef(0);
  const [records, setRecords] = useState(null), [tries, setTries] = useState(0);
  const labelNames = useMemo(() => resolvePolityLabelNames({ records: records || [], regionOwnershipOverrides: owners, polityOverrides, canonicalOwner: toCountryName, displayName: resolveCountryDisplayName, translate: translateLabel }), [records, owners, polityOverrides]);

  useEffect(() => {
    if (!customRegions) { markPolitiesReady(url); return undefined; }
    if (!fetchUrl) return undefined;
    let its;
    // (Not a failure of the borders: this map has none. Whoever wants the list then reads the file itself, assets.js.)
    const giveUp = (error) => {
      console.warn("[map] the regions could not be read:", error);
      logDebugEvent("warn", "[map] The map's list of regions could not be read.", { error: String(error), regionsUrl: url });
      if (tries + 1 < TRIES) setTries(tries + 1); else markPolitiesReady(url);
    };
    try { its = new Worker(new URL("./vnext/polityBoundariesWorker.js", import.meta.url), { type: "module" }); } catch (error) { giveUp(error); return undefined; }
    worker.current = its;
    its.onmessage = ({ data: said }) => {
      if (worker.current !== its) return;
      if (said.messageType === "catalog-ready") {
        primeCustomRegionCatalogEntries(said.metadata.records, { url, invalidateCatalog: false });
        setRecords(said.metadata.records);
      } else if (said.messageType === "places-result") {
        // (Every answer but the newest is dropped: who holds what has changed since.)
        if (said.requestId === asked.current) publishPolityIndex(said.features);
        markPolitiesReady(url);
      } else if (said.messageType === "group-areas-result") {
        if (said.error) console.warn("[map] where the groups are could not be worked out:", said.error); else publishGroupIndex(said.labels?.features);
      } else if (said.error) giveUp(said.error);
    };
    its.onerror = (event) => { if (worker.current === its) giveUp(event.message || "the worker stopped"); };
    its.postMessage({ type: "initialize", listOnly: true, requestId: "list", geometryEpoch: url, regionsUrl: fetchUrl });
    return () => { its.terminate(); if (worker.current === its) worker.current = null; setRecords(null); };
  }, [customRegions, url, fetchUrl, tries]);

  // Where the countries lie: once the list is here, and again whenever land has changed hands or a country its name.
  useEffect(() => {
    if (!records || !worker.current) return;
    asked.current += 1;
    worker.current.postMessage({ type: "places", requestId: asked.current, geometryEpoch: url, ownershipOverrides: owners, labelNames });
  }, [records, owners, labelNames, url]);
  useEffect(() => {
    if (!records || !worker.current) return;
    if (!groupsOn || !Object.keys(groupAreas || {}).length) { publishGroupIndex(null); return; }
    worker.current.postMessage({ type: "group-areas", requestId: "groups", geometryEpoch: url, groupAreas, groups: Object.fromEntries(Object.entries(groups || {}).map(([name, group]) => [name, { color: group?.color }])) });
  }, [records, groupsOn, groups, groupAreas, url]);
};
