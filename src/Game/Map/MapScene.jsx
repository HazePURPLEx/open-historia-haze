/*! Open Historia — map scene composition © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React from "react";
import { Source, useMap } from "react-map-gl/maplibre";
import { useAtlasLayers } from "./atlas/host/useAtlas.js";
import Nations from "./Nations";
import Cities from "./Cities";
import MarkersLayer from "./MarkersLayer.jsx";
import LifeLayers from "./LifeLayers.jsx";
import Units from "./Units";
import FrontLayers from "./FrontLayers.jsx";
import WarRoomLayers from "./WarRoomLayers.jsx";
import WarRoomMarks from "./WarRoomMarks.jsx";
import WarRoomTools from "./WarRoomTools.jsx";
import TransportLayers from "./TransportLayers.jsx";
import AirLayers from "./AirLayers.jsx";
import StrikeLayers from "./StrikeLayers.jsx";
import FrostLayer from "./FrostLayer.jsx";
import SeaBattleLayers from "./SeaBattleLayers.jsx";
import SeasonLayers from "./SeasonLayers.jsx";
import IceLayers from "./IceLayers.jsx";
import WarGeographyLayers from "./WarGeographyLayers.jsx";
import FrontWeatherLayers from "./FrontWeatherLayers.jsx";
import GlobeEffects from "./GlobeEffects.jsx";
import SpaceLayer from "./SpaceLayer.jsx";
import MoonLayer from "./MoonLayer.jsx";
import RegionPopup from "../Selection/Regions";
import CountryInfoPanel from "../Selection/CountryPanel.jsx";
import UnitPopup from "../Selection/Units";
import FeaturePopup from "../Selection/Features.jsx";
import MapRecords from "./MapRecords.jsx";
import { useWorkerFetchableUrl } from "./useWorkerFetchableUrl.js";
import { JSON_URLS } from "../../runtime/assets.js";
import { useFlatMap } from "../PoliticalMap/store.js";
import { useLibraryState } from "../../runtime/library.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

// Opt-in only (?mapFillProbe=1, or localStorage oh:mapFillProbe = "1"): a
// diagnostic, not something every player's console and window should carry.
const isMapFillProbeEnabled = () => {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("mapFillProbe") === "1") return true;
    return window.localStorage?.getItem("oh:mapFillProbe") === "1";
  } catch {
    return false;
  }
};

// Temporary PCPv2 rendered-layer probe. This lives INSIDE the react-map-gl
// context so useMap() hands us the actual active MapLibre instance, avoiding
// outer-ref/remount timing ambiguity while we diagnose the persistent wedges.
const MapFillProbe = () => {
  const { current: map } = useMap();

  React.useEffect(() => {
    if (!map || typeof window === "undefined") return undefined;

    const politicalFillLayers = () => (map.getStyle?.()?.layers ?? [])
      .filter((layer) => (
        layer?.type === "fill"
        && /(polit|polity|region|countr|disput)/i.test(String(layer?.id ?? ""))
      ));
    const savedOpacity = new Map();

    const describeLayers = () => politicalFillLayers().map((layer) => ({
      id: layer.id,
      source: layer.source ?? "",
      sourceLayer: layer["source-layer"] ?? "",
      visibility: map.getLayoutProperty?.(layer.id, "visibility") ?? "visible",
      fillOpacity: map.getPaintProperty?.(layer.id, "fill-opacity"),
      fillColor: map.getPaintProperty?.(layer.id, "fill-color"),
      fillPattern: map.getPaintProperty?.(layer.id, "fill-pattern"),
    }));

    const restore = () => {
      for (const [layerId, opacity] of savedOpacity) {
        if (!map.getLayer?.(layerId)) continue;
        map.setPaintProperty?.(layerId, "fill-opacity", opacity);
      }
      savedOpacity.clear();
      map.triggerRepaint?.();
      return describeLayers();
    };

    const isolate = (layerIds) => {
      restore();
      const keep = new Set(
        (Array.isArray(layerIds) ? layerIds : [layerIds])
          .map((entry) => String(entry ?? ""))
          .filter(Boolean),
      );
      for (const layer of politicalFillLayers()) {
        const opacity = map.getPaintProperty?.(layer.id, "fill-opacity");
        savedOpacity.set(layer.id, opacity);
        if (!keep.has(layer.id)) map.setPaintProperty?.(layer.id, "fill-opacity", 0);
      }
      map.triggerRepaint?.();
      console.info("[OH MAP FILL PROBE] isolated", [...keep]);
      return describeLayers();
    };

    const inspect = (pointOrLngLat) => {
      let point = pointOrLngLat;
      if (Array.isArray(pointOrLngLat) && pointOrLngLat.length >= 2) {
        point = map.project?.({ lng: Number(pointOrLngLat[0]), lat: Number(pointOrLngLat[1]) });
      } else if (pointOrLngLat?.lng != null && pointOrLngLat?.lat != null) {
        point = map.project?.(pointOrLngLat);
      }
      if (!point || !Number.isFinite(Number(point.x)) || !Number.isFinite(Number(point.y))) {
        throw new Error("inspect() expects a MapLibre screen point or [lng, lat]");
      }
      const layerIds = politicalFillLayers().map((layer) => layer.id);
      const features = layerIds.length
        ? map.queryRenderedFeatures?.(point, { layers: layerIds }) ?? []
        : [];
      const rows = features.map((feature) => ({
        layer: feature?.layer?.id ?? "",
        source: feature?.source ?? feature?.layer?.source ?? "",
        sourceLayer: feature?.sourceLayer ?? feature?.layer?.["source-layer"] ?? "",
        id: feature?.id ?? feature?.properties?.id ?? feature?.properties?.GID_1 ?? "",
        owner: feature?.properties?._liveOwner
          ?? feature?.properties?.owner
          ?? feature?.properties?.GID_0
          ?? "",
        name: feature?.properties?.name ?? feature?.properties?.NAME_1 ?? "",
        geometryType: feature?.geometry?.type ?? "",
      }));
      console.table(rows);
      console.info("[OH MAP FILL PROBE] point", point, "features", features);
      return { point, rows, features };
    };

    const pick = () => {
      console.info("[OH MAP FILL PROBE] click the center of a visible wedge");
      map.once?.("click", (event) => {
        const result = inspect(event.point);
        console.info(
          "[OH MAP FILL PROBE] clicked",
          [event.lngLat?.lng, event.lngLat?.lat],
          result.rows,
        );
      });
    };

    const probe = { map, layers: describeLayers, inspect, pick, isolate, restore };
    window.__OH_MAP__ = map;
    window.__OH_MAP_FILL_PROBE__ = probe;
    console.info(
      "[OH MAP FILL PROBE] ready (MapScene/useMap). Use window.__OH_MAP_FILL_PROBE__.layers(), .pick(), .isolate(id), .restore().",
    );

    return () => {
      restore();
      if (window.__OH_MAP__ === map) delete window.__OH_MAP__;
      if (window.__OH_MAP_FILL_PROBE__ === probe) delete window.__OH_MAP_FILL_PROBE__;
    };
  }, [map]);

  return null;
};

const isFrozen = (world) => Boolean(world?.frozenRegions?.length);

// Ice lies on the regions' own shapes (IceLayers.jsx), which nothing else on the ground needs: they are read only while some water is frozen.
const GroundIce = () => {
  const frozen = useRuntimeState("world", isFrozen), shapes = useWorkerFetchableUrl(JSON_URLS.regionsGeojson);
  return frozen && shapes ? <><Source id="custom-regions-source" type="geojson" data={shapes} promoteId="id" tolerance={0.001} /><IceLayers /></> : null;
};

const isThere = (document) => Boolean(document && Object.keys(document).length);

// The camera/basemap shell lives in World.jsx. Everything that is projected
// into that world lives here, in deliberate paint/placement order. Keeping the
// scene graph behind one boundary keeps layer changes decoupled from
// projection, terrain, or GPU lifecycle.
const MapScene = ({ isGlobe = false, body = "earth", atlasOwner = null }) => {
  const atlasFill = useAtlasLayers(atlasOwner);
  const fillProbeEnabled = React.useMemo(() => isMapFillProbeEnabled(), []);
  const flat = useFlatMap().can, opened = Boolean(useLibraryState().activeGame?.id);
  const world = useRuntimeState("world", isThere), game = useRuntimeState("game", isThere);
  // The Moon or Mars view (runtime/mapBody.js): only what is on it, its bases
  // and their claims, under the stars; nothing of the Earth's, and no Earth day and night on it.
  if (body === "moon" || body === "mars") {
    return (
      <>
        <MoonLayer body={body} />
        <GlobeEffects active={isGlobe} lit={false} />
        <SpaceLayer active={isGlobe} body={body} />
        <FeaturePopup />
      </>
    );
  }
  // (Until a game's own words are here nobody knows which map it has: neither is begun, or the wrong one would read all it needs for nothing.)
  if (opened && !(world && game)) return null;
  // The flat map draws the countries, their names, the towns, the wars and what is his (PoliticalMap/): this is the ground under it, with the season
  // and the weather on it from far off, and what that map has not: ice, ships, aircraft, transports, the war room's arrows. Strikes are only handed to
  // it from here. A unit's own card is still opened from Search.
  if (flat) {
    return (
      <>
        {fillProbeEnabled && <MapFillProbe />}
        <MapRecords />
        <SeasonLayers afar />
        <GroundIce />
        <WarRoomLayers />
        <WarRoomMarks />
        <TransportLayers />
        <StrikeLayers />
        <SeaBattleLayers />
        <FrontWeatherLayers afar />
        <AirLayers />
        <UnitPopup />
      </>
    );
  }
  return (
    <>
      {fillProbeEnabled && <MapFillProbe />}
      <Nations isGlobe={isGlobe} atlasFill={atlasFill} />
      <SeasonLayers isGlobe={isGlobe} />
      <IceLayers />
      <WarGeographyLayers />
      <Cities />
      <MarkersLayer />
      {/* Him and his world: where he is today, his homes, cars, businesses and people (LifeLayers.jsx). */}
      <LifeLayers />
      <WarRoomLayers />
      <WarRoomMarks />
      <FrontLayers />
      <WarRoomTools />
      <TransportLayers />
      <StrikeLayers />
      <SeaBattleLayers />
      <FrontWeatherLayers />
      <AirLayers />
      <Units />
      <FrostLayer />
      <GlobeEffects active={isGlobe} />
      <SpaceLayer active={isGlobe} />
      <RegionPopup />
      <CountryInfoPanel />
      <UnitPopup />
      <FeaturePopup />
    </>
  );
};

export default MapScene;
