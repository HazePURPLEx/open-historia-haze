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
import RegionPopup from "../Selection/Regions";
import CountryInfoPanel from "../Selection/CountryPanel.jsx";
import UnitPopup from "../Selection/Units";
import FeaturePopup from "../Selection/Features.jsx";
import { useWorkerFetchableUrl } from "./useWorkerFetchableUrl.js";
import { JSON_URLS } from "../../runtime/assets.js";
import { useFlatMap } from "../PoliticalMap/store.js";
import { useLibraryState } from "../../runtime/library.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";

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
const MapScene = ({ isGlobe = false, atlasOwner = null }) => {
  const atlasFill = useAtlasLayers(atlasOwner);
  const flat = useFlatMap().can, opened = Boolean(useLibraryState().activeGame?.id);
  const world = useRuntimeState("world", isThere), game = useRuntimeState("game", isThere);
  // (Until a game's own words are here nobody knows which map it has: neither is begun, or the wrong one would read all it needs for nothing.)
  if (opened && !(world && game)) return null;
  // The flat map draws the countries, their names, the towns, the wars and what is his (PoliticalMap/): this is the ground under it, with the season
  // and the weather on it from far off, and what that map has not: ice, ships, aircraft, transports, the war room's arrows. What this
  // map knew and told, and the strikes handed to the flat one, stand beside it, in the page (MapRecords.jsx, mounted by GameUI/main.jsx). A unit's own card is still opened from Search.
  if (flat) {
    return (
      <>
        <SeasonLayers afar />
        <GroundIce />
        <WarRoomLayers />
        <WarRoomMarks />
        <TransportLayers />
        <SeaBattleLayers />
        <FrontWeatherLayers afar />
        <AirLayers />
        <UnitPopup />
      </>
    );
  }
  return (
    <>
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
