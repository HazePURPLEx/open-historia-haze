/*! Open Historia — the bases on the Moon or Mars, on its view © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// While the map shows the Moon or Mars (runtime/mapBody.js; `body` says which:
// everything below holds for Mars as for the Moon), its surface is the map
// (World.jsx buildMoonStyle) and this puts the world's Moon bases on it: each
// where it stands (runtime/spaceSurface.js), a glowing mark in its owner's
// colour with its name, and a click opens its card as any structure's does
// (Selection/Features.jsx), on the Earth or here.
import React, { useEffect, useMemo, useState } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { getNationColors } from "../../runtime/assets.js";
import { onFeatureSelected } from "../Selection/Features";
import { interceptBodyClick } from "../Selection/Regions";
import { createOwnerRgbResolver, ownerDisplayCss } from "./ownerColors.js";
import { useWorldState } from "./useWorldState.js";
import { openSpace } from "../Space/openSpace.js";
import { HIS_SPACE, useHisSpaceMarkers, useVaultOn } from "../Space/useHisSpace.js";
import { MOON_BASE_LAYER_ID, UNOWNED, moonBaseFeatures, moonClaimFeatures } from "./moonFeatures.js";

const VAULT_LAYER_ID = "his-vault-door";

const MoonLayer = ({ body = "moon" }) => {
  const { current: map } = useMap();
  const { markers: built, polityOverrides } = useWorldState();
  const own = useHisSpaceMarkers();
  const vault = useVaultOn(body);
  const markers = useMemo(() => (own.length ? [...(built ?? []), ...own] : built), [built, own]);
  const [colorMap, setColorMap] = useState({});
  useEffect(() => {
    let cancelled = false;
    getNationColors().then((next) => { if (!cancelled) setColorMap(next); }).catch(() => {});
    return () => { cancelled = true; };
  }, []);
  const colourOf = useMemo(() => {
    const resolve = createOwnerRgbResolver(colorMap, polityOverrides);
    return (owner) => ownerDisplayCss(resolve, owner, UNOWNED);
  }, [colorMap, polityOverrides]);
  const data = useMemo(() => moonBaseFeatures(markers, colourOf, body), [markers, colourOf, body]);
  const door = useMemo(() => ({ type: "FeatureCollection", features: vault ? [{ type: "Feature", properties: { name: "The Vault" }, geometry: { type: "Point", coordinates: [vault.lng, vault.lat] } }] : [] }), [vault]);
  // Each base's claim round it, and where two powers' claims overlap (moonFeatures.js).
  const claims = useMemo(() => moonClaimFeatures(markers, colourOf, body), [markers, colourOf, body]);

  // A click on a base opens its card; the pointer says it can be clicked.
  useEffect(() => {
    if (!map) return undefined;
    const instance = map.getMap?.() ?? map;
    // The Game Master placing a base takes the click first (cheats.jsx), with
    // where on this body it landed.
    const click = (event) => {
      if (interceptBodyClick({ lngLat: event.lngLat, body })) return;
      if (instance.getLayer(VAULT_LAYER_ID) && instance.queryRenderedFeatures(event.point, { layers: [VAULT_LAYER_ID] })[0]) { openSpace({ place: body }); return; }
      const hit = instance.getLayer(MOON_BASE_LAYER_ID)
        ? instance.queryRenderedFeatures(event.point, { layers: [MOON_BASE_LAYER_ID] })[0]
        : null;
      if (!hit) return;
      const props = hit.properties ?? {};
      if (String(props.id).startsWith(HIS_SPACE)) { openSpace({ place: body }); return; }
      const [lng, lat] = hit.geometry?.coordinates ?? [event.lngLat.lng, event.lngLat.lat];
      onFeatureSelected({ source: "marker", id: props.id, name: props.name, kind: props.kind, ownerCode: props.ownerCode, note: props.note || "", lng, lat });
    };
    const enter = () => { instance.getCanvas().style.cursor = "pointer"; };
    const leave = () => { instance.getCanvas().style.cursor = ""; };
    instance.on("click", click);
    for (const layer of [MOON_BASE_LAYER_ID, VAULT_LAYER_ID]) { instance.on("mouseenter", layer, enter); instance.on("mouseleave", layer, leave); }
    return () => {
      instance.off("click", click);
      for (const layer of [MOON_BASE_LAYER_ID, VAULT_LAYER_ID]) { instance.off("mouseenter", layer, enter); instance.off("mouseleave", layer, leave); }
    };
  }, [map, body]);

  return (
    <>
    <Source id="moon-claims" type="geojson" data={claims.claims}>
      <Layer
        id="moon-claims-fill"
        type="fill"
        paint={{ "fill-color": ["get", "rgb"], "fill-opacity": ["case", ["==", ["get", "faint"], 1], 0.12, 0.22] }}
      />
      {/* A pale line under each claim's edge, so a claim in a red or grey colour still stands out on Mars's red or the Moon's grey. */}
      <Layer
        id="moon-claims-halo"
        type="line"
        paint={{ "line-color": "rgba(255, 252, 244, 0.55)", "line-width": 3.6, "line-blur": 0.6 }}
      />
      <Layer
        id="moon-claims-edge"
        type="line"
        paint={{ "line-color": ["get", "rgb"], "line-width": 1.6, "line-opacity": 0.85, "line-dasharray": [3, 2] }}
      />
    </Source>
    <Source id="moon-contested" type="geojson" data={claims.contested}>
      {/* Contested ground: a pale wash, white stripes over it, and a white edge round it. */}
      <Layer id="moon-contested-fill" type="fill" filter={["!=", ["get", "hatch"], 1]} paint={{ "fill-color": "rgba(255, 250, 240, 0.14)" }} />
      <Layer id="moon-contested-stripes" type="line" filter={["==", ["get", "hatch"], 1]} paint={{ "line-color": "rgba(255, 250, 240, 0.85)", "line-width": 1.4 }} />
      <Layer id="moon-contested-edge" type="line" filter={["!=", ["get", "hatch"], 1]} paint={{ "line-color": "rgba(255, 250, 240, 0.9)", "line-width": 1.2 }} />
    </Source>
    <Source id="moon-bases" type="geojson" data={data}>
      <Layer
        id="moon-bases-glow"
        type="circle"
        paint={{
          "circle-color": ["get", "rgb"],
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 9, 6, 16],
          "circle-opacity": ["case", ["==", ["get", "faint"], 1], 0.18, 0.32],
          "circle-blur": 0.9,
        }}
      />
      <Layer
        id={MOON_BASE_LAYER_ID}
        type="circle"
        paint={{
          "circle-color": ["get", "rgb"],
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 4, 6, 7],
          "circle-stroke-color": "rgba(255, 255, 250, 0.95)",
          "circle-stroke-width": 1.5,
          "circle-opacity": ["case", ["==", ["get", "faint"], 1], 0.55, 1],
        }}
      />
      <Layer
        id="moon-bases-names"
        type="symbol"
        layout={{
          "text-field": ["get", "name"],
          "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 1, 11, 6, 14],
          "text-anchor": "left",
          "text-offset": [0.9, 0],
          "text-allow-overlap": true,
        }}
        paint={{
          "text-color": "rgba(250, 249, 244, 0.97)",
          "text-halo-color": "rgba(5, 8, 12, 0.9)",
          "text-halo-width": 1.6,
        }}
      />
    </Source>
    {/* The Vault: a gold ring round a dark door, for him alone (Space/VaultCard.jsx). */}
    <Source id="his-vault" type="geojson" data={door}>
      <Layer
        id={VAULT_LAYER_ID}
        type="circle"
        paint={{
          "circle-color": "#14171a",
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 1, 4.5, 6, 8],
          "circle-stroke-color": "#d6a54b",
          "circle-stroke-width": 2.6,
        }}
      />
      <Layer
        id="his-vault-name"
        type="symbol"
        layout={{
          "text-field": ["get", "name"],
          "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 1, 11, 6, 14],
          "text-anchor": "left",
          "text-offset": [0.9, 0],
          "text-allow-overlap": true,
        }}
        paint={{ "text-color": "#f0cd8b", "text-halo-color": "rgba(5, 8, 12, 0.9)", "text-halo-width": 1.6 }}
      />
    </Source>
    </>
  );
};

export default MoonLayer;
