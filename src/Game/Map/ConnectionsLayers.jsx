/*! Open Historia — connections on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The roads, railways, pipelines, power lines, canals and undersea cables built in play (runtime/connections.js; the
// map redesign, docs/map-redesign.md) drawn between their places as gentle bows, each kind in its own line as a staff
// map would draw it: a road pale, a railway black and white, a pipeline orange, a power line dashed yellow, a canal
// blue, a cable dotted cyan. One planned or being built is faded and dashed; a damaged one red; a destroyed one a faint
// red ghost. A connection whose places the map cannot find is not drawn.

import React, { useEffect, useMemo, useState } from "react";
import { Layer, Source } from "react-map-gl/maplibre";
import { bowedLine, connectionEnds } from "../../runtime/connections.js";
import { placeResolver } from "../../runtime/connectionsFiling.js";
import { getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { useWorldState } from "./useWorldState.js";

const EMPTY = { type: "FeatureCollection", features: [] };
const KIND_COLOUR = ["match", ["get", "kind"], "road", "#e5e7eb", "rail", "#0b0d10", "pipeline", "#f59e0b", "power", "#fde047", "canal", "#38bdf8", "cable", "#22d3ee", "#e5e7eb"];
const COLOUR = ["case", ["==", ["get", "status"], "damaged"], "#ef4444", ["==", ["get", "status"], "destroyed"], "#7f1d1d", KIND_COLOUR];
const OPACITY = ["match", ["get", "status"], "planned", 0.45, "building", 0.6, "destroyed", 0.35, 0.95];
const WIDTH = ["interpolate", ["linear"], ["zoom"], 2, ["match", ["get", "kind"], "rail", 2.4, "road", 1.6, 1.4], 6, ["match", ["get", "kind"], "rail", 3.6, "road", 2.6, 2.2], 10, ["match", ["get", "kind"], "rail", 5, "road", 3.6, 3]];
const NOT_RAIL = ["!=", ["get", "kind"], "rail"];
const IS_RAIL = ["==", ["get", "kind"], "rail"];
const SOLID = ["match", ["get", "status"], ["planned", "building", "destroyed"], false, true];

const ConnectionsLayers = () => {
  const { worldState, worldKnown } = useWorldState();
  const connections = worldState?.connections;
  const markers = worldState?.markers;
  const [cities, setCities] = useState(() => getWorldPlaceIndex().cities ?? []);
  useEffect(() => subscribeWorldPlaceIndex(() => setCities(getWorldPlaceIndex().cities ?? [])), []);
  const data = useMemo(() => {
    if (!Array.isArray(connections) || !connections.length) return EMPTY;
    const { pointOf } = placeResolver({ ...worldState, markers }, { cities });
    return {
      type: "FeatureCollection",
      features: connectionEnds(connections, pointOf).map((c, at) => ({
        type: "Feature",
        properties: { id: c.id, kind: c.kind, status: c.status, solid: !["planned", "building", "destroyed"].includes(c.status) },
        // Bowed one way or the other by its place in the list, so two lines between the same places stand apart.
        geometry: { type: "LineString", coordinates: bowedLine(c.a, c.b, { bend: at % 2 ? 0.06 : -0.06 }) },
      })),
    };
  // worldState itself changes on every world write; what the lines are made from is named here.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connections, markers, cities, worldState?.regionOwnershipOverrides]);
  if (!worldKnown || !data.features.length) return null;
  return (
    <Source id="connections-source" type="geojson" data={data}>
      {/* Roads, pipelines and canals standing finished: one solid line. Power lines and cables their own dashes (each a
          layer of its own: a dash pattern read from the data is not drawn by every MapLibre). */}
      <Layer id="connections-solid" type="line" filter={["all", ["match", ["get", "kind"], ["road", "pipeline", "canal"], true, false], SOLID]} layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": COLOUR, "line-width": WIDTH, "line-opacity": OPACITY }} />
      <Layer id="connections-power" type="line" filter={["all", ["==", ["get", "kind"], "power"], SOLID]} layout={{ "line-join": "round" }} paint={{ "line-color": COLOUR, "line-width": WIDTH, "line-opacity": OPACITY, "line-dasharray": [2, 1.5] }} />
      <Layer id="connections-cable" type="line" filter={["all", ["==", ["get", "kind"], "cable"], SOLID]} layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": COLOUR, "line-width": WIDTH, "line-opacity": OPACITY, "line-dasharray": [0.4, 1.6] }} />
      <Layer id="connections-unfinished" type="line" filter={["all", NOT_RAIL, ["!", SOLID]]} layout={{ "line-join": "round" }} paint={{ "line-color": COLOUR, "line-width": WIDTH, "line-opacity": OPACITY, "line-dasharray": [1.5, 1.5] }} />
      {/* A railway: a dark casing with white dashes down it, as an atlas draws one. */}
      <Layer id="connections-rail-casing" type="line" filter={IS_RAIL} layout={{ "line-cap": "butt", "line-join": "round" }} paint={{ "line-color": COLOUR, "line-width": WIDTH, "line-opacity": OPACITY }} />
      <Layer id="connections-rail-ties" type="line" filter={["all", IS_RAIL, SOLID]} layout={{ "line-cap": "butt", "line-join": "round" }} paint={{ "line-color": "#f8fafc", "line-width": ["*", WIDTH, 0.45], "line-opacity": OPACITY, "line-dasharray": [2, 2] }} />
    </Source>
  );
};

export default ConnectionsLayers;
