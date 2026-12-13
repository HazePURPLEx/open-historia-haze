/*! Open Historia — built-structure map layer © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import React, { useEffect, useMemo, useState } from "react";
import { Source, Layer } from "react-map-gl/maplibre";
import { getNationColors } from "../../runtime/assets.js";
import { useWorldState } from "./useWorldState.js";
import { createOwnerRgbResolver, ownerDisplayCss } from "./ownerColors.js";
import { MARKER_VISIBILITY_TIER } from "./vnext/presentationPolicy.js";
import { buildMarkerFeatureCollection, UNOWNED_MARKER_COLOR } from "./markerFeatures.js";
// How much bigger a structure that matters more is drawn (its priority, 40 to 100): a factor inside each zoom stop.
const PRIORITY_SCALE = ["interpolate", ["linear"], ["get", "priority"], 40, 0.8, 100, 1.25];

// World.markers — structures founded during play (cities, military bases,
// bunkers, missile silos, embassies…). Rendered in the visual language of the
// city layer (glyph + haloed label) but colored by owner so a forward base
// reads as belonging to someone.
const V_NEXT_TIER_LAYERS = [
  {
    tier: MARKER_VISIBILITY_TIER.strategic,
    shapeId: "markers-shapes-strategic",
    labelId: "markers-labels-strategic",
    shapeMinZoom: 3.0,
    labelMinZoom: 3.8,
  },
  {
    tier: MARKER_VISIBILITY_TIER.regional,
    shapeId: "markers-shapes-regional",
    labelId: "markers-labels-regional",
    shapeMinZoom: 4.2,
    labelMinZoom: 5.0,
  },
  {
    tier: MARKER_VISIBILITY_TIER.local,
    shapeId: "markers-shapes-local",
    labelId: "markers-labels-local",
    shapeMinZoom: 5.8,
    labelMinZoom: 6.6,
  },
];

const MarkersLayer = () => {
  const { markers, polityOverrides } = useWorldState();
  const [colorMap, setColorMap] = useState({});

  // Re-read the palette whenever colors.json is written (a polity founded or
  // recoloured mid-game; assets.js drops its cached palette first) or another
  // game opens, as Units.jsx does; read once, a base built by a new polity
  // stayed parchment until a reload. A failed read is retried by the next write.
  useEffect(() => {
    let cancelled = false;
    let generation = 0;
    const refreshColors = () => {
      const current = ++generation;
      getNationColors()
        .then((next) => {
          if (!cancelled && current === generation) setColorMap(next);
        })
        .catch((error) => console.error("Failed to load colors for markers:", error));
    };
    refreshColors();
    window.addEventListener("oh:colors-updated", refreshColors);
    window.addEventListener("oh:active-game-changed", refreshColors);
    return () => {
      cancelled = true;
      window.removeEventListener("oh:colors-updated", refreshColors);
      window.removeEventListener("oh:active-game-changed", refreshColors);
    };
  }, []);
  const resolveOwnerRgb = useMemo(
    () => createOwnerRgbResolver(colorMap, polityOverrides),
    [colorMap, polityOverrides],
  );

  // Unowned structures read as neutral parchment, not an error. An owned one
  // takes its owner's colour exactly as the territory shows it (ownerColors.js),
  // painted over the features markerFeatures.js builds.
  const data = useMemo(() => {
    const collection = buildMarkerFeatureCollection(markers, { colorMap, polityOverrides });
    for (const feature of collection.features) {
      feature.properties.rgb = ownerDisplayCss(resolveOwnerRgb, feature.properties.ownerCode, UNOWNED_MARKER_COLOR);
    }
    return collection;
  }, [markers, colorMap, polityOverrides, resolveOwnerRgb]);

  return (
    <Source id="markers-source" type="geojson" data={data}>
        {/* The strategy look (the map redesign, docs/map-redesign.md stage 4): each structure on a badge, a dark disc
            ringed in its owner's colour, so it reads on the solid country colours, its own country's included; the
            more it matters (its priority), the bigger. Its glyph is drawn white on the badge. */}
        {V_NEXT_TIER_LAYERS.map((entry) => (
          <Layer
            key={`${entry.shapeId}-badge`}
            id={`${entry.shapeId}-badge`}
            type="circle"
            beforeId="country-curved-labels"
            minzoom={entry.shapeMinZoom}
            filter={["==", ["get", "visibilityTier"], entry.tier]}
            layout={{ "circle-sort-key": ["get", "sortKey"] }}
            paint={{
              "circle-color": "rgba(11, 18, 32, 0.92)",
              // Zoom on the outside, the structure's priority inside each stop: the map takes a zoom only at the top of a
              // size (a "*" round it was refused, and the badges never drawn: HazePURPLEx's log, 2026-12-13).
              "circle-radius": ["interpolate", ["linear"], ["zoom"], 3, ["*", 7, PRIORITY_SCALE], 7, ["*", 10, PRIORITY_SCALE], 11, ["*", 13, PRIORITY_SCALE]],
              "circle-stroke-color": ["get", "rgb"],
              "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 3, 2, 11, 3],
              "circle-opacity": ["get", "statusOpacity"],
              "circle-stroke-opacity": ["get", "statusOpacity"],
            }}
          />
        ))}
        {V_NEXT_TIER_LAYERS.map((entry) => (
          <Layer
            key={entry.shapeId}
            id={entry.shapeId}
            type="symbol"
            beforeId="country-curved-labels"
            minzoom={entry.shapeMinZoom}
            filter={["==", ["get", "visibilityTier"], entry.tier]}
            layout={{
              "symbol-sort-key": ["get", "sortKey"],
              "text-field": ["get", "glyph"],
              "text-allow-overlap": true,
              "text-ignore-placement": false,
              "text-padding": 3,
              // Half again the city glyph's size: a structure is a single point
              // that has to be found and clicked, and at 9px it vanished into
              // the relief at continental zoom.
              // (On its badge: a little smaller than it was alone, and sized with the badge by its priority.)
              "text-size": ["interpolate", ["linear"], ["zoom"], 3, ["*", 10, PRIORITY_SCALE], 7, ["*", 14, PRIORITY_SCALE], 11, ["*", 18, PRIORITY_SCALE]],
            }}
            paint={{
              "text-color": "#f8fafc",
              "text-halo-color": "rgba(5, 8, 12, 0.6)",
              "text-halo-width": 0.6,
              "text-halo-blur": 0.2,
              "text-opacity": ["get", "statusOpacity"],
            }}
          />
        ))}
        {V_NEXT_TIER_LAYERS.map((entry) => (
          <Layer
            key={entry.labelId}
            id={entry.labelId}
            type="symbol"
            beforeId="country-curved-labels"
            minzoom={entry.labelMinZoom}
            filter={["==", ["get", "visibilityTier"], entry.tier]}
            layout={{
              "symbol-sort-key": ["get", "sortKey"],
              "text-field": ["get", "displayName"],
              "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"],
              "text-padding": 6,
              "text-radial-offset": 1.2,
              "text-size": ["interpolate", ["linear"], ["zoom"], 4, 8.5, 10, 10.5],
              "text-variable-anchor": ["top", "bottom", "left", "right"],
              "text-max-width": 16,
            }}
            paint={{
              "text-color": "rgba(247, 246, 240, 0.96)",
              "text-halo-color": "rgba(5, 8, 12, 0.92)",
              "text-halo-width": 1.35,
              "text-halo-blur": 0.35,
              "text-opacity": ["get", "statusOpacity"],
            }}
          />
        ))}
      </Source>
  );
};

export default MarkersLayer;
