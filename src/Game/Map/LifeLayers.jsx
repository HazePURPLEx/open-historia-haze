/*! Open Historia — him and his world on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "how can we make the player feel more alive on the map" / "1 AND 3 sound good" (HazePURPLEx, 2026-12-13): where he
// is today, as a marker with his initial, and where his homes, cars, businesses, studies, work and people are, as
// badges (lifeIcons.js), counted together where the map is too far out to part them. All of it read from what the
// game keeps (runtime/lifeOnMap.js); a click on him opens his character screen, on one of his people their page, on
// anything else his sheet. The map flies to him once when a game opens away from him, and whenever Find me is pressed
// (whereHeIs.js, GameUI/MapModeSelector.jsx).
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { useLibraryState } from "../../runtime/library.js";
import { lifeFeatures, lifeOnMap, placeFinder } from "../../runtime/lifeOnMap.js";
import { openPersonPage } from "../GameUI/personOpen.js";
import { CLUSTER_SOURCES, LIFE_LAYERS, LIFE_LAYER_IDS, NEAR_FROM_ZOOM, lifeSources } from "./lifeLayerStyle.js";
import { buildLocalPlaceEntries, getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { LIFE_CLICK_LAYERS, LIFE_ICON_IDS, provideLifeIcon } from "./lifeIcons.js";
import { resolveMissingImages } from "./missingImages.js";
import { useLayerOrder } from "./useLayerOrder.js";
import { useWorldState } from "./useWorldState.js";
import { onFlyToHim, publishHisLife, publishPlaceFinder, publishWhereHeIs } from "./whereHeIs.js";
import { flyFlat } from "../PoliticalMap/store.js";

// The panel a click on each kind opens (GameUI/main.jsx's "oh:open-panel").
const CIRCLE_KINDS = new Set(["circle", "friend", "agent", "people"]);

// What the map needs of the world, as one string, so a change elsewhere in the world draws nothing again.
const selectLife = (world) => {
  const character = world?.character || {};
  return JSON.stringify([
    world?.schedule || null,
    character.places || [],
    (character.possessions || []).filter((item) => /^(properties|vehicles)$/i.test(String(item?.category ?? ""))).map(({ name, category, location, secret, home, heldBy, lng, lat, stay, residents }) => [name, category, location, secret, home, heldBy, lng, lat, stay, residents]),
    (character.identities || []).map(({ name }) => name),
    (character.businesses || []).map(({ name, kind, status, location, secret }) => [name, kind, status, location, secret]),
    (character.studies || []).map(({ name, subject, status }) => [name, subject, status]),
    (character.jobs || []).map(({ name, role, status }) => [name, role, status]),
    (world?.circle?.people || []).map(({ name, group, status, where, title, role }) => [name, group, status, where, title, role]),
  ]);
};
const lifeOf = (text) => {
  try {
    const [schedule, places, possessions, identities, businesses, studies, jobs, people] = JSON.parse(text);
    const rows = (list, keys) => (list || []).map((row) => Object.fromEntries(keys.map((key, index) => [key, row[index]])));
    return {
      schedule,
      character: {
        places,
        possessions: rows(possessions, ["name", "category", "location", "secret", "home", "heldBy", "lng", "lat", "stay", "residents"]),
        identities: (identities || []).map((name) => ({ name })),
        businesses: rows(businesses, ["name", "kind", "status", "location", "secret"]),
        studies: rows(studies, ["name", "subject", "status"]),
        jobs: rows(jobs, ["name", "role", "status"]),
      },
      circle: { people: rows(people, ["name", "group", "status", "where", "title", "role"]) },
    };
  } catch {
    return {};
  }
};
const selectDate = (game) => String(game?.gameDate || game?.startDate || "");
const selectName = (game) => String(game?.country || "");

// The region catalog once the map's worker has handed it over (assets.js).
const useRegionCatalog = () => {
  const [catalog, setCatalog] = useState(() => getPrimedScenarioRegionCatalog() || []);
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const again = () => setCatalog(getPrimedScenarioRegionCatalog() || []);
    window.addEventListener("oh:region-catalog-primed", again);
    return () => window.removeEventListener("oh:region-catalog-primed", again);
  }, []);
  return catalog;
};

// The games the map has already flown to him in, this time the page is open.
const flownIn = new Set();

const LifeLayers = () => {
  const { current: mapRef } = useMap();
  const map = mapRef?.getMap?.() ?? mapRef ?? null;
  const lifeText = useRuntimeState("world", selectLife);
  const date = useRuntimeState("game", selectDate);
  const name = useRuntimeState("game", selectName);
  // The open game, as the library knows it (as the map switch keeps its mode for each game).
  const gameId = String(useLibraryState().activeGame?.id || "");
  const { markers, cityRenames, polityOverrides } = useWorldState();
  const placeIndex = useSyncExternalStore(subscribeWorldPlaceIndex, getWorldPlaceIndex, getWorldPlaceIndex);
  const regions = useRegionCatalog();

  const life = useMemo(() => lifeOf(lifeText), [lifeText]);
  const entries = useMemo(
    () => buildLocalPlaceEntries({ cities: placeIndex.cities, polities: placeIndex.polities, markers, cityRenames, polityOverrides }),
    [placeIndex, markers, cityRenames, polityOverrides],
  );
  const find = useMemo(() => placeFinder({ entries, regions, remembered: life.character?.places }), [entries, regions, life]);
  useEffect(() => { publishPlaceFinder(entries.length ? find : null); }, [find, entries]);
  useEffect(() => () => publishPlaceFinder(null), []);
  const shown = useMemo(() => lifeOnMap(life, date, find), [life, date, find]);
  const data = useMemo(() => lifeFeatures(shown, { label: name }), [shown, name]);
  const any = Boolean(shown.him || shown.things.length);

  // Where he is, for Find me; nowhere once he is not on the map.
  const him = shown.him;
  useEffect(() => {
    publishWhereHeIs(him ? { lng: him.lng, lat: him.lat, label: him.where } : null);
  }, [him]);
  useEffect(() => () => publishWhereHeIs(null), []);
  // And everybody and everything of his, for the Political map (PoliticalMap/lifeMarks.js).
  useEffect(() => { publishHisLife(shown.things); }, [shown]);
  useEffect(() => () => publishHisLife(null), []);

  // Flying to him: on Find me, and once a game when it opens with him out of sight.
  const himRef = useRef(him);
  himRef.current = him;
  useEffect(() => {
    if (!map) return undefined;
    return onFlyToHim(() => {
      const at = himRef.current;
      if (!at || flyFlat({ lng: at.lng, lat: at.lat, zoom: 6, open: true })) return;
      map.flyTo({ center: [at.lng, at.lat], zoom: Math.max(map.getZoom?.() ?? 0, 6), essential: true });
    });
  }, [map]);
  useEffect(() => {
    if (!map || !him || !gameId || flownIn.has(gameId)) return;
    flownIn.add(gameId);
    try {
      if (map.getBounds?.()?.contains?.([him.lng, him.lat])) return;
      map.easeTo({ center: [him.lng, him.lat], zoom: Math.max(map.getZoom?.() ?? 0, 4), duration: 1200, essential: true });
    } catch { /* the map is not ready: Find me still takes him there */ }
  }, [map, him, gameId]);

  // The badges, put on the map when it has not got them, after every change of style, and when it asks.
  useEffect(() => {
    if (!map || !any) return undefined;
    const again = () => LIFE_ICON_IDS.forEach((id) => provideLifeIcon(map, id));
    const stopAsking = resolveMissingImages(map, (id) => provideLifeIcon(map, id));
    again();
    map.on("styledata", again);
    return () => {
      map.off("styledata", again);
      stopAsking();
    };
  }, [map, any]);
  useLayerOrder(map, LIFE_LAYER_IDS, any);

  // A click: on a count, closer in to part it; on him, his character screen; on one of his people, their page; on a
  // thing of his, his sheet. The pointer says each can be clicked.
  useEffect(() => {
    if (!map || !any) return undefined;
    const open = (panel) => window.dispatchEvent(new CustomEvent("oh:open-panel", { detail: { panel } }));
    const click = (event) => {
      const present = LIFE_CLICK_LAYERS.filter((id) => map.getLayer(id));
      const hit = present.length ? map.queryRenderedFeatures(event.point, { layers: present })[0] : null;
      if (!hit) return;
      const layer = hit.layer?.id;
      if (CLUSTER_SOURCES[layer]) {
        const source = map.getSource(CLUSTER_SOURCES[layer]);
        const id = hit.properties?.cluster_id;
        const center = hit.geometry?.coordinates;
        const go = (zoom) => { if (Number.isFinite(zoom)) map.easeTo({ center, zoom: zoom + 0.5 }); };
        try {
          const asked = source?.getClusterExpansionZoom?.(id, (error, zoom) => { if (!error) go(zoom); });
          if (asked && typeof asked.then === "function") asked.then(go).catch(() => {});
        } catch { /* the source is being replaced: the next click finds it */ }
        return;
      }
      if (layer === "life-him-count") {
        const at = himRef.current;
        if (at) map.easeTo({ center: [at.lng, at.lat], zoom: NEAR_FROM_ZOOM + 1 });
        return;
      }
      if (layer === "life-him") { open("you"); return; }
      if (CIRCLE_KINDS.has(hit.properties?.kind)) openPersonPage(hit.properties.name);
      else open("you");
    };
    const enter = () => { map.getCanvas().style.cursor = "pointer"; };
    const leave = () => { map.getCanvas().style.cursor = ""; };
    map.on("click", click);
    for (const id of LIFE_CLICK_LAYERS) {
      map.on("mouseenter", id, enter);
      map.on("mouseleave", id, leave);
    }
    return () => {
      map.off("click", click);
      for (const id of LIFE_CLICK_LAYERS) {
        map.off("mouseenter", id, enter);
        map.off("mouseleave", id, leave);
      }
    };
  }, [map, any]);

  if (!any) return null;
  // The sources and their layers, as plain style (lifeLayerStyle.js).
  const sources = lifeSources(data);
  return (
    <>
      {Object.entries(sources).map(([id, { type, data: sourceData, ...options }]) => (
        <Source key={id} id={id} type={type} data={sourceData} {...options}>
          {LIFE_LAYERS.filter((layer) => layer.source === id).map(({ source: _source, ...layer }) => <Layer key={layer.id} {...layer} />)}
        </Source>
      ))}
    </>
  );
};

export default LifeLayers;
