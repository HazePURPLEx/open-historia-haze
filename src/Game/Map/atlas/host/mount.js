/*! Open Historia — the Living Atlas beneath and over the political map. AGPL-3.0-or-later. */
import { atlasWorldPaint } from "../style/buildAtlasStyle.js";
import { SEA, STREETS_FROM, streetLayers } from "../style/streets.js";
import { enforceMapLayerOrder, ABOVE_FILLS } from "../../mapLayerOrder.js";
import { HEIGHTS_SOURCE, STREETS_SOURCE, STREETS_URL } from "./source.js";

const RETRY_MS = 20_000;

// From afar the heights have holes in the Caspian, in blocks: its middle is one colour until they are whole.
const CASPIAN = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[
  [48, 43], [48.7, 42], [49.6, 41], [50.6, 40.6], [50, 39.8], [49.6, 39], [49.2, 38.3], [50.1, 37.6], [51.2, 37], [53.4, 37.1],
  [53.6, 38], [53, 39], [52.6, 40], [52.4, 41], [52.2, 42], [51.1, 43], [50, 44.2], [48, 44], [48, 43]]] } };

// Under the countries' colours: the sea, the ground's own shape and colour, and land for the streets to stand on. Over
// them, under the borders and every name: the water and its depths, the hills' shade and the streets.
// `report`: "loading", "streets" (they are there), "world" (too far out for any) or "offline" (they cannot be had: the
// world map stays, and they are asked for again when the network comes back, or a while later).
export function mountAtlas(map, { heightTiles, report, reducedMotion, isOnline = () => navigator.onLine !== false, events = globalThis }) {
  let done = false, frame = 0, retry = 0, offline = !isOnline();
  const live = () => !done && !!map.style;
  const streets = streetLayers(STREETS_SOURCE).map((layer) => ({ ...layer, metadata: ABOVE_FILLS }));
  const ground = streets.findIndex(({ id }) => id === "atlas-water") + 1;

  const world = () => {
    const paint = atlasWorldPaint({ reducedMotion, online: !offline });
    return [
      { id: "atlas-ocean", type: "background", paint: { "background-color": paint.ocean } },
      { id: "atlas-relief", type: "raster", source: "atlas-relief", paint: paint.relief },
      ...(offline ? [] : [
        { id: "atlas-heights", type: "color-relief", source: HEIGHTS_SOURCE, paint: paint.heights },
        { id: "atlas-land", type: "background", paint: paint.land },
        ...streets.slice(0, ground),
        { id: "atlas-depths", type: "color-relief", source: HEIGHTS_SOURCE, paint: paint.depths, metadata: ABOVE_FILLS },
        { id: "atlas-hills", type: "hillshade", source: HEIGHTS_SOURCE, paint: paint.hills, metadata: ABOVE_FILLS },
        { id: "atlas-caspian", type: "fill", source: "atlas-caspian", maxzoom: 5, paint: { "fill-color": SEA }, metadata: ABOVE_FILLS },
        ...streets.slice(ground),
      ]),
    ];
  };
  const ids = ["atlas-ocean", "atlas-relief", "atlas-heights", "atlas-land", "atlas-depths", "atlas-hills", "atlas-caspian", ...streets.map(({ id }) => id)];

  function clear() {
    if (!map.style) return;
    for (const id of [...ids].reverse()) if (map.getLayer(id)) map.removeLayer(id);
    for (const id of ["atlas-relief", "atlas-caspian", HEIGHTS_SOURCE, STREETS_SOURCE]) if (map.getSource(id)) map.removeSource(id);
  }

  function draw() {
    if (!map.getSource("atlas-relief")) {
      map.addSource("atlas-relief", { type: "raster", tileSize: 256, maxzoom: 3,
        tiles: ["/offline-relief/{z}/{y}/{x}.jpg"], attribution: "Relief: NOAA/NCEI ETOPO1" });
    }
    if (!offline) {
      if (!map.getSource(HEIGHTS_SOURCE)) {
        map.addSource(HEIGHTS_SOURCE, { type: "raster-dem", encoding: "terrarium", tileSize: 256, maxzoom: 12, tiles: [heightTiles] });
      }
      if (!map.getSource("atlas-caspian")) map.addSource("atlas-caspian", { type: "geojson", data: CASPIAN });
      if (!map.getSource(STREETS_SOURCE)) map.addSource(STREETS_SOURCE, { type: "vector", url: STREETS_URL });
    }
    const missing = world().filter(({ id }) => !map.getLayer(id));
    for (const layer of missing) map.addLayer(layer);
    if (missing.length) enforceMapLayerOrder(map);
  }

  function settle() {
    frame = 0;
    if (!live() || !map.isStyleLoaded()) return;
    draw();
    if (offline) return report("offline");
    if (map.getZoom() < STREETS_FROM) return report("world");
    // Once they have been seen they count as there: a pan's next tiles are on their way.
    if (map.isSourceLoaded(STREETS_SOURCE)) report("streets");
  }
  const schedule = () => { if (!frame && live()) frame = requestAnimationFrame(settle); };

  function turn(next) {
    if (done || offline === next) return;
    offline = next;
    clear();
    schedule();
  }
  // One tile that is missing is a gap; the source itself failing, or tiles with no network under them, is offline.
  function failed(event) {
    if (event?.sourceId !== STREETS_SOURCE || offline) return;
    const status = Number(event.error?.status) || 0;
    if (event.tile && status >= 400 && status < 500) return;
    turn(true);
    clearTimeout(retry);
    retry = setTimeout(() => { if (isOnline()) turn(false); }, RETRY_MS);
  }
  const back = () => turn(false);
  const gone = () => turn(true);

  const heard = { load: schedule, "style.load": schedule, idle: schedule, moveend: schedule, error: failed };
  for (const [name, fn] of Object.entries(heard)) map.on(name, fn);
  events.addEventListener?.("online", back);
  events.addEventListener?.("offline", gone);
  report("loading");
  schedule();
  return () => {
    done = true;
    clearTimeout(retry);
    cancelAnimationFrame(frame);
    for (const [name, fn] of Object.entries(heard)) map.off(name, fn);
    events.removeEventListener?.("online", back);
    events.removeEventListener?.("offline", gone);
    clear();
  };
}
