/*! Open Historia — aircraft over the battlefields © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The aircraft airFeatures.js places, drawn: a silhouette in the tone of whose
// they are, with a shadow under it, over the troops and the transporters
// (mapLayerOrder.js). They circle slowly, moved a few times a second rather
// than every frame (the map is redrawn for them no more than that: "its SOO
// LAGGY while in war", the owner, 2026-10-15), and stand still with Reduce
// motion on or while the window is hidden. Nothing is declared while no
// battlefield has aircraft over it.

import React, { useEffect, useMemo, useState } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { useActiveGameCountry } from "../../runtime/library.js";
import { airPlanesOf } from "./airFeatures.js";
import { getFrontTargets, subscribeFronts } from "./frontsController.js";
import { enforceMapLayerOrder } from "./mapLayerOrder.js";
import { TRANSPORT_TONES } from "./transportIcons.js";

export const AIR_SOURCE = "fronts-air-source";
// How often they are moved along, in ms.
const STEP_MS = 140;
const SIZE = 48;
const EDGE = "rgba(5, 8, 13, 0.92)";
// A fuselage, swept wings and a tailplane, nose to the north (transportIcons.js draws the same aircraft).
const OUTLINE = [[24, 2], [27, 10], [28, 19], [45, 29], [45, 33], [28, 29], [27, 38], [33, 43], [33, 45], [24, 43], [15, 45], [15, 43], [21, 38], [20, 29], [3, 33], [3, 29], [20, 19], [21, 10]];
const TONES = { ...TRANSPORT_TONES, shadow: "rgba(5, 8, 13, 0.55)" };

const pictureOf = (colour, edged) => {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.lineJoin = "round";
  context.beginPath();
  OUTLINE.forEach(([x, y], index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.closePath();
  context.fillStyle = colour;
  context.fill();
  if (edged) {
    context.lineWidth = 2.4;
    context.strokeStyle = EDGE;
    context.stroke();
  }
  return context.getImageData(0, 0, SIZE, SIZE);
};

const ensurePictures = (map) => {
  for (const [tone, colour] of Object.entries(TONES)) {
    const id = `air-plane-${tone}`;
    try {
      if (map.hasImage(id)) continue;
      const picture = pictureOf(colour, tone !== "shadow");
      if (picture) map.addImage(id, picture, { pixelRatio: 2 });
    } catch { /* the map is between styles: asked again when the next has loaded */ }
  }
};

// AN AIRCRAFT OF THE SCENARIO'S OWN TYPES ("The game has flying aircraft, any chance we can also include some of
// ours", a player, 2026-12-07): drawn by its type's mark (an emoji: a drone, a winged robot) on a dark disc ringed in
// the tone of whose it is, upright, as it circles (airFeatures.js `mark`). Each picture is made the first time the map asks
// for it (styleimagemissing), since the marks are the scenario's.
const MARK_PREFIX = "air-mark2-";
const MARK_SIZE = 64;
const markPictureOf = (tone, mark) => {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = MARK_SIZE;
  canvas.height = MARK_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const middle = MARK_SIZE / 2;
  // A dark disc ringed in the tone of whose it is: a disc filled with the tone ("own" is gold) read as one of the
  // other side's counters wherever that side is drawn gold ("looks weird", a player, 2026-12-07).
  context.beginPath();
  context.arc(middle, middle, middle - 5, 0, Math.PI * 2);
  context.fillStyle = "rgba(5, 8, 13, 0.82)";
  context.fill();
  context.lineWidth = 5;
  context.strokeStyle = TONES[tone] ?? TONES.other;
  context.stroke();
  context.font = `${Math.round(MARK_SIZE * 0.52)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(mark, middle, middle + 2);
  return context.getImageData(0, 0, MARK_SIZE, MARK_SIZE);
};
const addMarkPicture = (map, id) => {
  if (!id.startsWith(MARK_PREFIX) || map.hasImage(id)) return;
  const rest = id.slice(MARK_PREFIX.length);
  const cut = rest.indexOf("-");
  if (cut < 0) return;
  const picture = markPictureOf(rest.slice(0, cut), rest.slice(cut + 1));
  if (picture) map.addImage(id, picture, { pixelRatio: 2 });
};

const SIZE_AT_ZOOM = ["interpolate", ["linear"], ["zoom"], 3, 0.32, 6, 0.5, 9, 0.78];
const MARK_SIZE_AT_ZOOM = ["interpolate", ["linear"], ["zoom"], 3, 0.36, 6, 0.55, 9, 0.85];
const PLANE = ["!", ["has", "mark"]];
const MARKED = ["has", "mark"];

const AirLayers = () => {
  const { current: mapRef } = useMap();
  const mine = useActiveGameCountry();
  const [targets, setTargets] = useState(() => getFrontTargets());
  useEffect(() => subscribeFronts(() => setTargets(getFrontTargets())), []);
  const flying = useMemo(() => targets.some((target) => {
    const air = target?.record?.brief?.air;
    return air && [0, 1].some((side) => Number(air.wings?.[side]) > 0 && air.missions?.[side] !== "grounded");
  }), [targets]);
  const [seconds, setSeconds] = useState(0);
  const data = useMemo(() => (flying ? airPlanesOf(targets, { mine, seconds }) : null), [flying, targets, mine, seconds]);

  // The pictures, on the map's style and again on each new one.
  useEffect(() => {
    const map = mapRef?.getMap?.() ?? mapRef;
    if (!map || !flying) return undefined;
    const add = () => {
      if (!map.style) return;
      ensurePictures(map);
      try {
        enforceMapLayerOrder(map);
      } catch { /* the map is between styles */ }
    };
    // (An aircraft of the scenario's own types: its picture made when the map first asks for it.)
    const missing = (event) => {
      try {
        addMarkPicture(map, String(event?.id ?? ""));
      } catch { /* the map is between styles */ }
    };
    add();
    map.on("styledata", add);
    map.on("styleimagemissing", missing);
    return () => {
      map.off("styledata", add);
      map.off("styleimagemissing", missing);
    };
  }, [mapRef, flying]);

  // Moved along a few times a second, while anything flies and motion is wanted.
  useEffect(() => {
    if (!flying || reduceMotionEnabled()) return undefined;
    let timer = null;
    const step = () => {
      if (globalThis.document?.visibilityState !== "hidden") setSeconds(performance.now() / 1000);
    };
    timer = setInterval(step, STEP_MS);
    return () => clearInterval(timer);
  }, [flying]);

  if (!data) return null;
  return (
    <Source id={AIR_SOURCE} type="geojson" data={data}>
      <Layer
        id="fronts-air-shadow"
        type="symbol"
        filter={PLANE}
        layout={{ "icon-image": "air-plane-shadow", "icon-size": SIZE_AT_ZOOM, "icon-rotate": ["get", "heading"], "icon-rotation-alignment": "map", "icon-allow-overlap": true, "icon-ignore-placement": true }}
        paint={{ "icon-translate": [3, 4], "icon-opacity": 0.8 }}
      />
      <Layer
        id="fronts-air"
        type="symbol"
        filter={PLANE}
        layout={{ "icon-image": ["concat", "air-plane-", ["get", "tone"]], "icon-size": SIZE_AT_ZOOM, "icon-rotate": ["get", "heading"], "icon-rotation-alignment": "map", "icon-allow-overlap": true, "icon-ignore-placement": true }}
      />
      <Layer
        id="fronts-air-marks"
        type="symbol"
        filter={MARKED}
        layout={{ "icon-image": ["concat", MARK_PREFIX, ["get", "tone"], "-", ["get", "mark"]], "icon-size": MARK_SIZE_AT_ZOOM, "icon-allow-overlap": true, "icon-ignore-placement": true }}
      />
    </Source>
  );
};

export default AirLayers;
