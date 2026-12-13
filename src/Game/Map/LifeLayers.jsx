/*! Open Historia — him and his world on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "how can we make the player feel more alive on the map" / "1 AND 3 sound good" (HazePURPLEx, 2026-12-13): where he
// is today, as a marker with his initial, and where his homes, cars, businesses, studies, work and people are, as
// badges (lifeIcons.js), counted together where the map is too far out to part them. All of it read from what the
// game keeps (runtime/lifeOnMap.js); a click on him opens his character screen, on one of his people his circle, on
// anything else his sheet. The map flies to him once when a game opens away from him, and whenever Find me is pressed
// (whereHeIs.js, GameUI/MapModeSelector.jsx).
import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { getPrimedScenarioRegionCatalog } from "../../runtime/assets.js";
import { useLibraryState } from "../../runtime/library.js";
import { LIFE_NAME_PIXELS, LIFE_RING_SLOTS, lifeFeatures, lifeOnMap, placeFinder } from "../../runtime/lifeOnMap.js";
import { buildLocalPlaceEntries, getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { LIFE_CLICK_LAYERS, LIFE_ICON_IDS, provideLifeIcon } from "./lifeIcons.js";
import { resolveMissingImages } from "./missingImages.js";
import { useLayerOrder } from "./useLayerOrder.js";
import { useWorldState } from "./useWorldState.js";
import { onFlyToHim, publishWhereHeIs } from "./whereHeIs.js";

const LAYERS = ["life-clusters", "life-clusters-count", "life-things-names", "life-things", "life-near-clusters", "life-near-clusters-count", "life-near-names", "life-near-things", "life-him-halo", "life-him", "life-him-initial", "life-him-label", "life-him-count", "life-him-count-text"];
// Where his things near him are shown one by one; further out they are counted on his marker. One past the zoom the
// counts of his other things part at (clusterMaxZoom), so both part together.
const NEAR_FROM_ZOOM = 9;
// A count on his marker: up and to the right of it, in pixels.
const COUNT_AT = [15, -15];
// His things near him are often a street apart (a college, a club, the river): counted together until the map is
// close enough to part them.
const NEAR_PART_ZOOM = 14;
// The panel a click on each kind opens (GameUI/main.jsx's "oh:open-panel").
const CIRCLE_KINDS = new Set(["circle", "friend", "agent", "people"]);
const HIM_COLOUR = "#f2c14e";
const INK = "#14181f";
const NAME_FONT = ["Open Sans Semibold", "Arial Unicode MS Bold"];
// Where a thing's badge and name go, by its ring slot (runtime/lifeOnMap.js LIFE_RING_SLOTS): looked up here, as the
// map passes a feature's arrays on as text.
const bySlot = (pick, otherwise) => ["match", ["get", "slot"], ...LIFE_RING_SLOTS.flatMap((place) => [place.slot, ["literal", pick(place)]]), ["literal", otherwise]];
const SLOT_ICON_OFFSET = bySlot((place) => place.offset, [0, 0]);
const SLOT_NAME_OFFSET = bySlot((place) => place.nameOffset, [0, 1.4]);
// A badge: drawn whatever else is there, and holding its place, so a name that would cover it gives way (the names'
// layers are placed after the badges': mapLayerOrder.js puts them under).
const BADGE_LAYOUT = {
  "icon-image": ["concat", "life-", ["get", "kind"]],
  "icon-size": ["interpolate", ["linear"], ["zoom"], 3, 0.8, 8, 1, 12, 1.2],
  "icon-offset": SLOT_ICON_OFFSET,
  "icon-allow-overlap": true,
  "icon-ignore-placement": false,
};
// A name: outside its badge, away from the middle of its ring (runtime/lifeOnMap.js), hidden where it would cover
// another badge or name.
const NAME_LAYOUT = {
  "text-field": ["get", "name"],
  "text-font": NAME_FONT,
  "text-size": LIFE_NAME_PIXELS,
  "text-offset": SLOT_NAME_OFFSET,
  "text-anchor": ["get", "nameAnchor"],
  "text-max-width": 9,
};
const NAME_PAINT = { "text-color": "#f7f4ec", "text-halo-color": "rgba(10, 12, 16, 0.9)", "text-halo-width": 1.4 };
const CLUSTER_SOURCES = { "life-clusters": "life-things-source", "life-near-clusters": "life-near-source" };
const CLUSTER_PAINT = {
  "circle-color": INK,
  "circle-radius": ["interpolate", ["linear"], ["get", "point_count"], 2, 12, 10, 16],
  "circle-stroke-color": "#f4efe4",
  "circle-stroke-width": 2,
};
const CLUSTER_COUNT_LAYOUT = { "text-field": ["to-string", ["get", "point_count"]], "text-font": NAME_FONT, "text-size": 12, "text-allow-overlap": true };

// What the map needs of the world, as one string, so a change elsewhere in the world draws nothing again.
const selectLife = (world) => {
  const character = world?.character || {};
  return JSON.stringify([
    world?.schedule || null,
    character.places || [],
    (character.possessions || []).filter((item) => /^(properties|vehicles)$/i.test(String(item?.category ?? ""))).map(({ name, category, location, secret }) => [name, category, location, secret]),
    (character.businesses || []).map(({ name, kind, status, location, secret }) => [name, kind, status, location, secret]),
    (character.studies || []).map(({ name, subject, status }) => [name, subject, status]),
    (character.jobs || []).map(({ name, role, status }) => [name, role, status]),
    (world?.circle?.people || []).map(({ name, group, status, where, title, role }) => [name, group, status, where, title, role]),
  ]);
};
const lifeOf = (text) => {
  try {
    const [schedule, places, possessions, businesses, studies, jobs, people] = JSON.parse(text);
    const rows = (list, keys) => (list || []).map((row) => Object.fromEntries(keys.map((key, index) => [key, row[index]])));
    return {
      schedule,
      character: {
        places,
        possessions: rows(possessions, ["name", "category", "location", "secret"]),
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
  const shown = useMemo(() => {
    const find = placeFinder({ entries, regions, remembered: life.character?.places });
    return lifeOnMap(life, date, find);
  }, [entries, regions, life, date]);
  const data = useMemo(() => lifeFeatures(shown, { label: name }), [shown, name]);
  const any = Boolean(shown.him || shown.things.length);

  // Where he is, for Find me; nowhere once he is not on the map.
  const him = shown.him;
  useEffect(() => {
    publishWhereHeIs(him ? { lng: him.lng, lat: him.lat, label: him.where } : null);
  }, [him]);
  useEffect(() => () => publishWhereHeIs(null), []);

  // Flying to him: on Find me, and once a game when it opens with him out of sight.
  const himRef = useRef(him);
  himRef.current = him;
  useEffect(() => {
    if (!map) return undefined;
    return onFlyToHim(() => {
      const at = himRef.current;
      if (!at) return;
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
  useLayerOrder(map, LAYERS, any);

  // A click: on a count, closer in to part it; on him, his character screen; on one of his people, his circle; on a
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
      if (layer === "life-him") { open("character"); return; }
      open(CIRCLE_KINDS.has(hit.properties?.kind) ? "circle" : "character");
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
  return (
    <>
      <Source id="life-things-source" type="geojson" data={data.things} cluster clusterRadius={34} clusterMaxZoom={8}>
        <Layer
          id="life-clusters"
          type="circle"
          filter={["has", "point_count"]}
          paint={CLUSTER_PAINT}
        />
        <Layer id="life-clusters-count" type="symbol" filter={["has", "point_count"]} layout={CLUSTER_COUNT_LAYOUT} paint={{ "text-color": "#f4efe4" }} />
        <Layer
          id="life-things"
          type="symbol"
          filter={["!", ["has", "point_count"]]}
          layout={BADGE_LAYOUT}
        />
        <Layer id="life-things-names" type="symbol" minzoom={7} filter={["!", ["has", "point_count"]]} layout={NAME_LAYOUT} paint={NAME_PAINT} />
      </Source>
      {/* His things near him: one by one close in, never counted together (further out, counted on his marker). */}
      <Source id="life-near-source" type="geojson" data={data.nearHim} cluster clusterRadius={26} clusterMaxZoom={NEAR_PART_ZOOM - 1}>
        <Layer id="life-near-clusters" type="circle" minzoom={NEAR_FROM_ZOOM} filter={["has", "point_count"]} paint={CLUSTER_PAINT} />
        <Layer id="life-near-clusters-count" type="symbol" minzoom={NEAR_FROM_ZOOM} filter={["has", "point_count"]} layout={CLUSTER_COUNT_LAYOUT} paint={{ "text-color": "#f4efe4" }} />
        <Layer id="life-near-things" type="symbol" minzoom={NEAR_FROM_ZOOM} filter={["!", ["has", "point_count"]]} layout={BADGE_LAYOUT} />
        <Layer id="life-near-names" type="symbol" minzoom={NEAR_FROM_ZOOM + 1} filter={["!", ["has", "point_count"]]} layout={NAME_LAYOUT} paint={NAME_PAINT} />
      </Source>
      <Source id="life-him-source" type="geojson" data={data.him}>
        <Layer
          id="life-him-halo"
          type="circle"
          paint={{ "circle-color": HIM_COLOUR, "circle-opacity": 0.22, "circle-radius": ["interpolate", ["linear"], ["zoom"], 2, 15, 10, 22] }}
        />
        <Layer
          id="life-him"
          type="circle"
          paint={{
            "circle-color": HIM_COLOUR,
            "circle-radius": ["interpolate", ["linear"], ["zoom"], 2, 9, 10, 13],
            "circle-stroke-color": INK,
            "circle-stroke-width": 2.5,
          }}
        />
        <Layer
          id="life-him-initial"
          type="symbol"
          layout={{ "text-field": ["get", "initial"], "text-font": NAME_FONT, "text-size": ["interpolate", ["linear"], ["zoom"], 2, 11, 10, 15], "text-allow-overlap": true, "text-ignore-placement": true }}
          paint={{ "text-color": INK }}
        />
        <Layer
          id="life-him-label"
          type="symbol"
          minzoom={3}
          layout={{
            "text-field": ["case", ["==", ["get", "away"], 1], ["concat", ["get", "where"], " (away)"], ["get", "where"]],
            "text-font": NAME_FONT,
            "text-size": 12,
            "text-offset": [0, 1.9],
            "text-anchor": "top",
            "text-allow-overlap": true,
          }}
          paint={{ "text-color": HIM_COLOUR, "text-halo-color": "rgba(10, 12, 16, 0.92)", "text-halo-width": 1.6 }}
        />
        {/* How many of his things are near him, on his marker's shoulder, while they are not shown one by one. */}
        <Layer
          id="life-him-count"
          type="circle"
          maxzoom={NEAR_FROM_ZOOM}
          filter={[">", ["get", "near"], 0]}
          paint={{ "circle-color": INK, "circle-radius": 8.5, "circle-stroke-color": "#f4efe4", "circle-stroke-width": 1.5, "circle-translate": COUNT_AT }}
        />
        <Layer
          id="life-him-count-text"
          type="symbol"
          maxzoom={NEAR_FROM_ZOOM}
          filter={[">", ["get", "near"], 0]}
          layout={{ "text-field": ["to-string", ["get", "near"]], "text-font": NAME_FONT, "text-size": 10.5, "text-allow-overlap": true, "text-ignore-placement": true }}
          paint={{ "text-color": "#f4efe4", "text-translate": COUNT_AT }}
        />
      </Source>
    </>
  );
};

export default LifeLayers;
