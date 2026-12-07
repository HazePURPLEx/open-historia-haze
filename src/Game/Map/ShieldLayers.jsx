/*! Open Historia — the Divine Shield on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// "i want the barrier to be visiable somehow and it having soliders hitting it and it flashing indicating hits that
// are just doing nothing" (a player, 2026-12-07).
//
// A country under a Divine Shield (runtime/warSettings.js `shielded`, runtime/fronts/shield.js) is ringed on the map
// by a wall of rose-gold light along its sovereign border (the borders' own segments, picked by a filter: no new
// geometry), which breathes slowly. Where the other side's attacks struck it on a battlefield this turn
// (the battlefield's brief.shield, shield.js shieldHits) it flashes: a bright spark and a ring rippling out from it,
// each place in its own time, the most struck the most often. With Reduce motion on, the light stands still and the
// places struck are marked without flashing.

import React, { useEffect, useMemo, useState } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { shieldedOf } from "../../runtime/warSettings.js";
import { focusFilter } from "./diplomaticBorderFilters.js";
import { getFrontTargets, subscribeFronts } from "./frontsController.js";
import { useLayerOrder } from "./useLayerOrder.js";
import { shieldEdgeFeatures, shieldHitFeatures } from "./shieldFeatures.js";

export const SHIELD_HITS_SOURCE = "shield-hits-source";
export const SHIELD_EDGE_SOURCE = "shield-edge-source";
const LAYERS = ["shield-glow", "shield-edge", "shield-core", "shield-front-glow", "shield-front-edge", "shield-front-core", "shield-hits-ring", "shield-hits-spark"];
const EMPTY = Object.freeze({ type: "FeatureCollection", features: [] });
const NONE = Object.freeze([]);

// Rose gold: the glow, the wall itself and its bright heart.
const GLOW = "#f2a58e";
const EDGE = "#f7c1a8";
const CORE = "#fff1e6";
const STEP_MS = 120;
// How long the light takes to breathe in and out, in seconds.
const BREATH_SECONDS = 4.5;

const GLOW_WIDTH = ["interpolate", ["linear"], ["zoom"], 1, 5, 4, 10, 8, 18, 12, 26];
const EDGE_WIDTH = ["interpolate", ["linear"], ["zoom"], 1, 1.6, 4, 2.6, 8, 4, 12, 5.5];
const CORE_WIDTH = ["interpolate", ["linear"], ["zoom"], 1, 0.6, 4, 1, 8, 1.5, 12, 2];

const selectShielded = (world) => {
  const names = shieldedOf(world);
  return names.length > 0 ? names : NONE;
};

// `visible`: the political map is drawn (Nations.jsx), so its sovereign borders are there to light.
const ShieldLayers = ({ visible = true }) => {
  const { current: mapRef } = useMap();
  const map = mapRef?.getMap?.() ?? mapRef ?? null;
  const shielded = useRuntimeState("world", selectShielded);
  const on = visible && shielded.length > 0;
  const [targets, setTargets] = useState(() => getFrontTargets());
  useEffect(() => subscribeFronts(() => setTargets(getFrontTargets())), []);
  // (On a battlefield the line between its sides is the battlefield's own: where it runs along the shield, lit too.)
  const fronted = useMemo(() => (on ? shieldEdgeFeatures(targets) : null), [on, targets]);
  const struck = useMemo(() => on && targets.some((target) => Array.isArray(target?.record?.brief?.shield?.hits) && target.record.brief.shield.hits.length > 0), [on, targets]);
  const still = reduceMotionEnabled();
  const [seconds, setSeconds] = useState(0);
  useLayerOrder(map, LAYERS, on);

  // The light breathes, and the places struck flash, a few times a second while the window is shown.
  useEffect(() => {
    if (!on || still) return undefined;
    const timer = setInterval(() => {
      if (globalThis.document?.visibilityState !== "hidden") setSeconds(performance.now() / 1000);
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [on, still]);
  useEffect(() => {
    if (!map || !on) return;
    const breath = still ? 0.5 : 0.5 + 0.5 * Math.sin((2 * Math.PI * seconds) / BREATH_SECONDS);
    try {
      for (const id of ["shield-glow", "shield-front-glow"]) if (map.getLayer(id)) map.setPaintProperty(id, "line-opacity", 0.28 + 0.3 * breath);
      for (const id of ["shield-edge", "shield-front-edge"]) if (map.getLayer(id)) map.setPaintProperty(id, "line-opacity", 0.7 + 0.25 * breath);
    } catch { /* the map is between styles */ }
  }, [map, on, still, seconds]);
  const hits = useMemo(() => (struck ? shieldHitFeatures(targets, still ? null : seconds) : EMPTY), [struck, targets, still, seconds]);

  if (!on) return null;
  const filter = focusFilter(shielded);
  return (
    <>
      <Layer id="shield-glow" type="line" source="polity-boundaries-source" filter={filter} layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": GLOW, "line-width": GLOW_WIDTH, "line-blur": GLOW_WIDTH, "line-opacity": 0.45 }} />
      <Layer id="shield-edge" type="line" source="polity-boundaries-source" filter={filter} layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": EDGE, "line-width": EDGE_WIDTH, "line-opacity": 0.85 }} />
      <Layer id="shield-core" type="line" source="polity-boundaries-source" filter={filter} layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": CORE, "line-width": CORE_WIDTH, "line-opacity": 0.9 }} />
      <Source id={SHIELD_EDGE_SOURCE} type="geojson" data={fronted ?? EMPTY}>
        <Layer id="shield-front-glow" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": GLOW, "line-width": GLOW_WIDTH, "line-blur": GLOW_WIDTH, "line-opacity": 0.45 }} />
        <Layer id="shield-front-edge" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": EDGE, "line-width": EDGE_WIDTH, "line-opacity": 0.85 }} />
        <Layer id="shield-front-core" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": CORE, "line-width": CORE_WIDTH, "line-opacity": 0.9 }} />
      </Source>
      <Source id={SHIELD_HITS_SOURCE} type="geojson" data={hits}>
        {/* A ring rippling out from where it was struck, fading as it goes. */}
        <Layer
          id="shield-hits-ring"
          type="circle"
          paint={{
            "circle-radius": ["+", 3, ["*", 22, ["get", "flash"]]],
            "circle-color": "rgba(0,0,0,0)",
            "circle-stroke-color": EDGE,
            "circle-stroke-width": ["-", 3, ["*", 2, ["get", "flash"]]],
            "circle-stroke-opacity": still ? 0.6 : ["-", 1, ["get", "flash"]],
            "circle-pitch-alignment": "map",
          }}
        />
        {/* The spark where it struck: bright at once, then gone. */}
        <Layer
          id="shield-hits-spark"
          type="circle"
          paint={{
            "circle-radius": ["+", 2.5, ["*", 4, ["-", 1, ["get", "flash"]]]],
            "circle-color": CORE,
            "circle-blur": 0.6,
            "circle-opacity": still ? 0.8 : ["max", 0, ["-", 1, ["*", 2.5, ["get", "flash"]]]],
            "circle-pitch-alignment": "map",
          }}
        />
      </Source>
    </>
  );
};

export default ShieldLayers;
