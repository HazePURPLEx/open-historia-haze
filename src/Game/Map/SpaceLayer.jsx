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
//
// A click on a satellite or station opens its card, as a structure's on the
// ground does (Selection/Features.jsx); a click on the Moon or Mars opens its
// own view (runtime/mapBody.js). The canvas itself takes no pointer: the click
// is caught on its way to the map, and let through when it is on nothing here.
//
// Something new in orbit is ringed by a pulse when it first appears, and when
// a launch that went up near it reaches orbit (strikeScene.js, the event
// LAUNCH_REACHED_ORBIT_EVENT). On the Moon's or Mars's view (`body`) the
// globe's poles are drawn from the body's own map (public/moon/caps.jpg,
// public/mars/caps.jpg), and on the Moon's the Earth in its sky.
//
// His fleets that are over a country are here too, small, above it
// (Space/ships/overLand.js); a click on one opens its page. Their models are
// fetched the first time there is one to draw, and never before.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useMap } from "react-map-gl/maplibre";
import { getNationColors } from "../../runtime/assets.js";
import { reduceMotionEnabled } from "../../runtime/mapSettings.js";
import { getWorldPlaceIndex, subscribeWorldPlaceIndex } from "../../runtime/placeSearch.js";
import { useRuntimeState } from "../../runtime/useRuntimeState.js";
import { useWorldState } from "./useWorldState.js";
import { createOwnerRgbResolver, ownerDisplayCss } from "./ownerColors.js";
import { globeTransitionOpacity, subsolarPoint } from "./globeSunMath.js";
import { drawSpaceScene, releaseSpaceScene, spaceHitAt, spaceObjectsOf } from "./spaceScene.js";
import { LAUNCH_REACHED_ORBIT_EVENT } from "./strikeScene.js";
import { onFeatureSelected } from "../Selection/Features";
import { setMapBody } from "../../runtime/mapBody.js";
import { openSpace } from "../Space/openSpace.js";
import { drawOnGlobe, fleetsOnGlobe } from "../Space/ships/overLand.js";
import { HIS_SPACE, useHisSpaceMarkers } from "../Space/useHisSpace.js";

// How near a launch site a new thing in orbit must have gone up from for that launch to be its own (degrees).
const LAUNCH_NEAR_DEG = 4;
// A press that moves further than this before it lets go was a drag, not a click (px).
const CLICK_SLOP_PX = 5;

const MOVING_FRAME_MS = 1000 / 15;
const CAPS_URL = Object.freeze({ moon: "/moon/caps.jpg", mars: "/mars/caps.jpg" });
const UNOWNED = "rgb(235, 240, 255)";
const NO_FLEETS = [];
const selectHisSpace = (world) => world?.hisSpace;
const selectDate = (game) => String(game?.gameDate ?? "").slice(0, 10);
const placesNow = () => getWorldPlaceIndex().polities;

const SpaceLayer = ({ active, body = "earth" }) => {
  const { current: map } = useMap();
  const { markers: built, polityOverrides } = useWorldState();
  // (And what he put up himself: Space/useHisSpace.js.)
  const own = useHisSpaceMarkers();
  const markers = useMemo(() => (own.length ? [...(built ?? []), ...own] : built), [built, own]);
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
  // The body's polar caps picture, once loaded.
  const [caps, setCaps] = useState(null);
  useEffect(() => {
    setCaps(null);
    const url = CAPS_URL[body];
    if (!url || typeof Image === "undefined") return undefined;
    let cancelled = false;
    const image = new Image();
    image.onload = () => { if (!cancelled) setCaps(image); };
    image.onerror = () => console.warn(`[space] The ${body}'s polar caps could not be loaded.`);
    image.src = url;
    return () => { cancelled = true; };
  }, [body]);
  // His fleets over a country, and their pictures once there is one.
  const hisSpace = useRuntimeState("world", selectHisSpace);
  const date = useRuntimeState("game", selectDate) || "";
  const places = useSyncExternalStore(subscribeWorldPlaceIndex, placesNow, placesNow);
  const fleets = useMemo(() => (active && body === "earth" && date && hisSpace?.age?.fleets?.length ? fleetsOnGlobe({ hisSpace }, date, places) : NO_FLEETS), [active, body, date, hisSpace, places]);
  const [ships, setShips] = useState(null);
  const anyFleet = fleets.length > 0;
  useEffect(() => {
    if (!anyFleet) return undefined;
    let cancelled = false;
    void import("../Space/ships/pictures.js").then((all) => all.shipPictures()).then((made) => { if (!cancelled) setShips(made); });
    return () => { cancelled = true; };
  }, [anyFleet]);
  const latest = useRef(null);
  latest.current = { objects, colourOf, markers, body, caps, fleets, ships };
  // What has been seen in orbit (null until the first look, so nothing pulses on opening a game),
  // and when each new thing arrived (ms).
  const seenRef = useRef(null);
  const arrivedRef = useRef({});
  const hitsRef = useRef([]);
  useEffect(() => {
    const forget = () => { seenRef.current = null; arrivedRef.current = {}; };
    window.addEventListener("oh:active-game-changed", forget);
    return () => window.removeEventListener("oh:active-game-changed", forget);
  }, []);
  useEffect(() => {
    const now = Date.now();
    const orbiting = objects.filter((object) => object.body === "orbit" && !object.debris);
    if (seenRef.current) {
      for (const object of orbiting) if (!seenRef.current.has(object.id)) arrivedRef.current[object.id] = now;
    }
    seenRef.current = new Set(orbiting.map((object) => object.id));
  }, [objects]);
  // A launch reached orbit: what went up near where it left from pulses as it arrives.
  useEffect(() => {
    const reached = (event) => {
      const from = event?.detail?.from;
      if (!Array.isArray(from)) return;
      const now = Date.now();
      for (const object of latest.current.objects) {
        if (object.body !== "orbit" || object.debris) continue;
        // (One of his own by its name; any other by where it left from.)
        if (String(event.detail.id ?? "").startsWith("his-launch:")) { if (object.id.startsWith(`${HIS_SPACE}${event.detail.id.slice(11)}`)) arrivedRef.current[object.id] = now; continue; }
        if (Math.abs(object.lat - from[1]) <= LAUNCH_NEAR_DEG && Math.abs((((object.lng - from[0]) % 360) + 540) % 360 - 180) <= LAUNCH_NEAR_DEG) {
          arrivedRef.current[object.id] = now;
        }
      }
    };
    window.addEventListener(LAUNCH_REACHED_ORBIT_EVENT, reached);
    return () => window.removeEventListener(LAUNCH_REACHED_ORBIT_EVENT, reached);
  }, []);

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
      const { objects: shown, colourOf: colour, body: world, caps: poles, fleets: flying, ships: pictures } = latest.current;
      const still = reduceMotionEnabled();
      const now = Date.now();
      const arrivals = {};
      if (!still) {
        for (const [id, at] of Object.entries(arrivedRef.current)) {
          const age = (now - at) / 1000;
          if (age < 4) arrivals[id] = age;
          else delete arrivedRef.current[id];
        }
      }
      const mapCanvas = mapInstance.getCanvas();
      // (MapLibre 6 keeps the camera's transform to itself, as GlobeEffects.jsx reads it.)
      const transform = mapInstance._camera?.transform;
      const pixelRatio = Math.min(1.5, window.devicePixelRatio || 1);
      hitsRef.current = drawSpaceScene({
        canvas,
        body: world,
        caps: poles,
        arrivals,
        matrix: transform?.modelViewProjectionMatrix,
        cameraPosition: transform?.cameraPosition,
        width: mapCanvas.clientWidth,
        height: mapCanvas.clientHeight,
        opacity: globeTransitionOpacity(transform?.getProjectionDataForCustomLayer?.(true)?.projectionTransition),
        objects: shown,
        colourOf: colour,
        seconds: still ? 0 : now / 1000,
        date: new Date(),
        sun: subsolarPoint(),
        pixelRatio,
      });
      // (Where the map itself puts a place, so that a fleet stays over its country however near he comes, when the globe has become flat.)
      if (flying.length && transform) {
        const at = (lng, lat) => (transform.isLocationOccluded?.({ lng, lat }) ? null : mapInstance.project([lng, lat]));
        hitsRef.current.push(...drawOnGlobe(canvas.getContext("2d"), flying, { at, ships: pictures, seconds: still ? null : now / 1000, ratio: pixelRatio }));
      }
    };
    mapInstance.on("render", draw);
    const moving = window.setInterval(() => {
      if (document.visibilityState === "hidden" || reduceMotionEnabled()) return;
      if (latest.current.body === "earth" && (latest.current.objects.some((object) => object.body === "orbit") || hitsRef.current.some((hit) => hit.fleet))) draw();
    }, MOVING_FRAME_MS);
    const handleContextLost = () => releaseSpaceScene(canvas);
    const mapCanvas = mapInstance.getCanvas();
    mapCanvas.addEventListener("webglcontextlost", handleContextLost);
    // Clicks on what is drawn here, caught before the map has them (capture, on
    // the map's own box); a drag that ends here is not a click.
    const container = mapInstance.getContainer?.();
    let pressed = null;
    const press = (event) => { pressed = { x: event.clientX, y: event.clientY }; };
    const click = (event) => {
      if (pressed && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > CLICK_SLOP_PX) return;
      const box = mapCanvas.getBoundingClientRect();
      const hit = spaceHitAt(hitsRef.current, event.clientX - box.left, event.clientY - box.top);
      if (!hit) return;
      event.stopPropagation();
      event.preventDefault();
      if (hit.fleet) {
        openSpace({ craft: hit.fleet });
        return;
      }
      if (hit.body) {
        setMapBody(hit.body);
        return;
      }
      const marker = (latest.current.markers ?? []).find((entry) => String(entry?.id ?? "") === hit.id || String(entry?.name ?? "") === hit.id);
      if (!marker) return;
      if (marker.his) { openSpace({ place: "orbit" }); return; }
      onFeatureSelected({
        source: "marker",
        id: marker.id,
        name: marker.name,
        kind: marker.kind,
        ownerCode: marker.ownerCode,
        note: marker.note || "",
        lng: Number(marker.lng),
        lat: Number(marker.lat),
      });
    };
    // The pointer says what can be clicked.
    const hover = (event) => {
      const box = mapCanvas.getBoundingClientRect();
      const over = Boolean(spaceHitAt(hitsRef.current, event.clientX - box.left, event.clientY - box.top));
      if (over) {
        mapCanvas.style.cursor = "pointer";
        mapCanvas.dataset.ohSpaceCursor = "1";
      } else if (mapCanvas.dataset.ohSpaceCursor) {
        mapCanvas.style.cursor = "";
        delete mapCanvas.dataset.ohSpaceCursor;
      }
    };
    container?.addEventListener("pointerdown", press, true);
    container?.addEventListener("click", click, true);
    container?.addEventListener("pointermove", hover, true);
    draw();
    return () => {
      disposed = true;
      container?.removeEventListener("pointerdown", press, true);
      container?.removeEventListener("click", click, true);
      container?.removeEventListener("pointermove", hover, true);
      hitsRef.current = [];
      mapInstance.off("render", draw);
      window.clearInterval(moving);
      mapCanvas.removeEventListener("webglcontextlost", handleContextLost);
      releaseSpaceScene(canvas);
    };
  }, [active, map]);

  // What is up there changed: drawn again at once (and said in the console, to tell a drawing that fails from nothing to draw).
  useEffect(() => {
    if (active && map && body !== "earth") (map.getMap?.() ?? map).triggerRepaint?.();
  }, [active, map, body, caps]);
  useEffect(() => {
    if (!active || !map || body !== "earth") return;
    console.info(`[space] ${objects.length} structure(s) in space to draw on the globe.`);
    (map.getMap?.() ?? map).triggerRepaint?.();
  }, [active, map, objects, colourOf, body]);
  useEffect(() => {
    if (active && map && body === "earth") (map.getMap?.() ?? map).triggerRepaint?.();
  }, [active, map, body, fleets, ships]);

  return null;
};

export default SpaceLayer;
