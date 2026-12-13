/*! Open Historia — War Command on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// War Command's fronts, armies and planned attacks on the map (stage 2c of docs/war-command.md), for the player's
// wars, in a game where the War Command feature is switched on to be tested:
//
//   the front    a thick line along the border where the two sides meet, with a dark casing so it reads on any colour
//   attacks      arrows into the regions each side's generals mean to take next: the player's in amber, the enemy's in
//                red, faded where the odds are too poor for the attack to go in; the odds written on each
//   armies       a counter for each army on its side of the line: the player's light, the enemy's dark red, each with
//                its name and its strength in thousands
//
// The shapes come from Game/AI/warCommandData.js readWarCommandMap, read again when the wars, the map's holders or the
// War Command record change. Until stage 3 they show what War Command would do; the old fronts still fight.

import React, { useEffect, useState } from "react";
import { Layer, Source } from "react-map-gl/maplibre";
import { useActiveFeatures } from "../../runtime/gameFeatures.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { readWarCommandMap } from "../AI/warCommandData.js";

const EMPTY = { type: "FeatureCollection", features: [] };
const FRONT = "#ef4444";
const MINE = "#fbbf24";
const THEIRS = "#ef4444";
const LINE_WIDTH = ["interpolate", ["linear"], ["zoom"], 2, 2.2, 5, 4, 8, 6];
const CASING_WIDTH = ["interpolate", ["linear"], ["zoom"], 2, 4.4, 5, 7, 8, 10];
const COUNTER_RADIUS = ["interpolate", ["linear"], ["zoom"], 2, 5, 5, 9, 8, 13];

const selectCountry = (game) => String(game?.country ?? "");
const selectInputs = (world) => [world?.warCommand, world?.wars, world?.regionOwnershipOverrides];

const WarCommandLayers = () => {
  const features = useActiveFeatures();
  const on = features?.warCommand?.enabled === true;
  const country = useRuntimeState("game", selectCountry);
  const inputs = useRuntimeState("world", selectInputs);
  const [shapes, setShapes] = useState(null);
  useEffect(() => {
    if (!on || !country) { setShapes(null); return undefined; }
    let live = true;
    readWarCommandMap({ country }).then((read) => { if (live) setShapes(read); }).catch(() => { if (live) setShapes(null); });
    return () => { live = false; };
  }, [on, country, inputs[0], inputs[1], inputs[2]]);
  if (!on || !shapes) return null;
  return (
    <>
      <Source id="war-command-front-source" type="geojson" data={shapes.lines ?? EMPTY} tolerance={0.2}>
        <Layer id="war-command-front-casing" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": "#1a0a0a", "line-opacity": 0.85, "line-width": CASING_WIDTH }} />
        <Layer id="war-command-front" type="line" layout={{ "line-cap": "round", "line-join": "round" }} paint={{ "line-color": FRONT, "line-width": LINE_WIDTH }} />
      </Source>
      <Source id="war-command-arrows-source" type="geojson" data={shapes.arrows ?? EMPTY}>
        <Layer id="war-command-arrows" type="fill" paint={{ "fill-color": ["case", ["get", "mine"], MINE, THEIRS], "fill-opacity": ["case", ["get", "goes"], 0.85, 0.3] }} />
        <Layer id="war-command-arrows-edge" type="line" paint={{ "line-color": "#120808", "line-width": 1, "line-opacity": 0.8 }} />
        <Layer id="war-command-arrows-odds" type="symbol" minzoom={3.5} layout={{ "text-field": ["get", "label"], "text-size": 11, "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"], "text-allow-overlap": false }} paint={{ "text-color": "#ffffff", "text-halo-color": "#120808", "text-halo-width": 1.4 }} />
      </Source>
      <Source id="war-command-armies-source" type="geojson" data={shapes.armies ?? EMPTY}>
        <Layer id="war-command-armies" type="circle" paint={{ "circle-color": ["case", ["get", "mine"], "#f8fafc", "#7f1d1d"], "circle-radius": COUNTER_RADIUS, "circle-stroke-color": ["case", ["get", "mine"], MINE, THEIRS], "circle-stroke-width": 2 }} />
        <Layer id="war-command-armies-label" type="symbol" minzoom={3} layout={{ "text-field": ["get", "label"], "text-size": 10.5, "text-font": ["Open Sans Semibold", "Arial Unicode MS Bold"], "text-offset": [0, 1.6], "text-anchor": "top", "text-allow-overlap": false }} paint={{ "text-color": "#ffffff", "text-halo-color": "#120808", "text-halo-width": 1.4 }} />
      </Source>
    </>
  );
};

export default WarCommandLayers;
