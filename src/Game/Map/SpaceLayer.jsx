/*! Open Historia — what the story has put in space, drawn over the globe © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The satellites, stations and Moon and Mars bases of the world's structures
// (runtime/markerFamily.js, the space family), drawn where they are on the
// globe view by spaceScene.js onto #oh-globe-orbits (World.jsx), over the map
// and its light, and under nothing that can be clicked: it takes no pointer.
// Only on the globe: a flat map has no space round it.
//
// Drawn with every frame the map renders, and while anything is in orbit,
// fifteen times a second besides, so that it moves while the map is still.
// Under Reduce motion everything holds its place and nothing redraws but the
// map's own frames.
import { useEffect, useMemo, useRef, useState } from "react";
import { useMap } from "react-map-gl/maplibre";
import { getNationColors } from "../../runtime/assets.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { useWorldState } from "./useWorldState.js";
import { createOwnerRgbResolver, ownerDisplayCss } from "./ownerColors.js";
import { globeTransitionOpacity, subsolarPoint } from "./globeSunMath.js";
import { drawSpaceScene, releaseSpaceScene, spaceObjectsOf } from "./spaceScene.js";

const MOVING_FRAME_MS = 1000 / 15;
const UNOWNED = "rgb(235, 240, 255)";

const SpaceLayer = ({ active }) => {
  const { current: map } = useMap();
  const { markers, polityOverrides } = useWorldState();
  const [colorMap, setColorMap] = useState({});

  // The owners' colours, re-read when they change, as MarkersLayer.jsx does.
  useEffect(() => {
    let cancelled = false;
    let generation = 0;
    const refreshColors = () => {
      const current = ++generation;
      getNationColors()
        .then((next) => {
          if (!cancelled && current === generation) setColorMap(next);
        })
        .catch(() => {});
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

  const objects = useMemo(() => spaceObjectsOf(markers), [markers]);
  const colourOf = useMemo(() => {
    const resolve = createOwnerRgbResolver(colorMap, polityOverrides);
    return (owner) => ownerDisplayCss(resolve, owner, UNOWNED);
  }, [colorMap, polityOverrides]);
  const latest = useRef({ objects, colourOf });
  latest.current = { objects, colourOf };

  useEffect(() => {
    if (!active || !map) return undefined;
    const mapInstance = map.getMap?.() ?? map;
    const found = document.getElementById("oh-globe-orbits");
    // Only a canvas can be drawn on: anything else is said once, and nothing is drawn.
    const canvas = typeof found?.getContext === "function" ? found : null;
    if (!canvas) console.warn("[space] No canvas to draw space on.");
    let disposed = false;
    let failed = false;
    const draw = () => {
      if (disposed || !mapInstance.style || !canvas) return;
      try {
        drawNow();
      } catch (error) {
        // Said once: a drawing that throws would otherwise fail silently on every frame.
        if (!failed) console.warn("[space] The space layer could not be drawn.", error);
        failed = true;
      }
    };
    const drawNow = () => {
      const { objects: shown, colourOf: colour } = latest.current;
      const mapCanvas = mapInstance.getCanvas();
      // (MapLibre 6 keeps the camera's transform to itself, as GlobeEffects.jsx reads it.)
      const transform = mapInstance._camera?.transform;
      drawSpaceScene({
        canvas,
        matrix: transform?.modelViewProjectionMatrix,
        cameraPosition: transform?.cameraPosition,
        width: mapCanvas.clientWidth,
        height: mapCanvas.clientHeight,
        opacity: globeTransitionOpacity(transform?.getProjectionDataForCustomLayer?.(true)?.projectionTransition),
        objects: shown,
        colourOf: colour,
        seconds: reduceMotionEnabled() ? 0 : Date.now() / 1000,
        date: new Date(),
        sun: subsolarPoint(),
        pixelRatio: Math.min(1.5, window.devicePixelRatio || 1),
      });
    };
    mapInstance.on("render", draw);
    const moving = window.setInterval(() => {
      if (document.visibilityState === "hidden" || reduceMotionEnabled()) return;
      if (latest.current.objects.some((object) => object.body === "orbit")) draw();
    }, MOVING_FRAME_MS);
    const handleContextLost = () => releaseSpaceScene(canvas);
    const mapCanvas = mapInstance.getCanvas();
    mapCanvas.addEventListener("webglcontextlost", handleContextLost);
    draw();
    return () => {
      disposed = true;
      mapInstance.off("render", draw);
      window.clearInterval(moving);
      mapCanvas.removeEventListener("webglcontextlost", handleContextLost);
      releaseSpaceScene(canvas);
    };
  }, [active, map]);

  // What is up there changed: drawn again at once (and said in the console, to tell a drawing that fails from nothing to draw).
  useEffect(() => {
    if (!active || !map) return;
    console.info(`[space] ${objects.length} structure(s) in space to draw on the globe.`);
    (map.getMap?.() ?? map).triggerRepaint?.();
  }, [active, map, objects, colourOf]);

  return null;
};

export default SpaceLayer;
