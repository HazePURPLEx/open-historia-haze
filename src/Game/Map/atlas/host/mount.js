/*! Open Historia — the Living Atlas beneath and over the political map. AGPL-3.0-or-later. */
import { atlasWorldPaint } from "../style/buildAtlasStyle.js";
import { SEA, STREETS_FROM, streetLayers } from "../style/streets.js";
import { enforceMapLayerOrder, ABOVE_FILLS } from "../../mapLayerOrder.js";
import { FAR_SOURCE, HEIGHTS_SOURCE, STREETS_SOURCE, STREETS_URL } from "./source.js";

// No answer for this long, while some is waited for, is none.
const SILENCE_MS = 10_000;
// Zoomed in this long with no streets yet, the countries' colours are put back until there are.
const LATE_MS = 1200;
// So many tiles lost one after another are the network's fault; fewer are gaps.
const LOST_IN_A_ROW = 3;
// Lost, the streets are asked for again: after this, then twice as long each time they fail, to a most.
const RETRY_MS = 20_000;
const RETRY_MOST_MS = 300_000;

// Whether the street server answers.
const answers = () => fetch(STREETS_URL, { cache: "no-store", signal: AbortSignal.timeout(SILENCE_MS) }).then(({ ok }) => ok, () => false);

// The world as seen from afar, kept beneath the heights at every zoom. Zooming asks for new tiles at each step and drops
// those not yet come, and MapLibre shows nothing where it holds neither the tile nor the ones inside it: without this
// the land was the colour of the deep sea until its heights arrived. All its tiles, 85, fit in the map's cache.
const FAR_ZOOM = 3;

// From afar the heights have holes in the Caspian, in blocks: its middle is one colour until they are whole.
const CASPIAN = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[
  [48, 43], [48.7, 42], [49.6, 41], [50.6, 40.6], [50, 39.8], [49.6, 39], [49.2, 38.3], [50.1, 37.6], [51.2, 37], [53.4, 37.1],
  [53.6, 38], [53, 39], [52.6, 40], [52.4, 41], [52.2, 42], [51.1, 43], [50, 44.2], [48, 44], [48, 43]]] } };

// Under the countries' colours: the sea, the ground's own shape and colour, and land for the streets to stand on. Over
// them, under the borders and every name: the water and its depths, the hills' shade and the streets.
// `report`: "loading", "streets" (they are there), "world" (too far out for any) or "offline" (they cannot be had: the
// world map stays, and they are asked for again when the network comes back, or a while later).
export function mountAtlas(map, { heightTiles, report, reducedMotion, isOnline = () => navigator.onLine !== false, events = globalThis, ask = answers, silence = SILENCE_MS, late = LATE_MS, retryAfter = RETRY_MS }) {
  let done = false, frame = 0, retry = 0, silent = 0, tardy = 0, lost = 0, pause = retryAfter, state = "", offline = !isOnline();
  const say = (next) => { state = next; report(next); };
  const live = () => !done && !!map.style;
  const streets = streetLayers(STREETS_SOURCE).map((layer) => ({ ...layer, metadata: ABOVE_FILLS }));
  const ground = streets.findIndex(({ id }) => id === "atlas-water") + 1;

  const world = () => {
    const paint = atlasWorldPaint({ reducedMotion, online: !offline });
    return [
      { id: "atlas-ocean", type: "background", paint: { "background-color": paint.ocean } },
      { id: "atlas-relief", type: "raster", source: "atlas-relief", paint: paint.relief },
      ...(offline ? [] : [
        { id: "atlas-heights-far", type: "color-relief", source: FAR_SOURCE, paint: paint.heightsFar },
        { id: "atlas-heights", type: "color-relief", source: HEIGHTS_SOURCE, paint: paint.heights },
        { id: "atlas-land", type: "background", paint: paint.land },
        ...streets.slice(0, ground),
        { id: "atlas-depths-far", type: "color-relief", source: FAR_SOURCE, maxzoom: 5, paint: paint.depthsFar, metadata: ABOVE_FILLS },
        { id: "atlas-depths", type: "color-relief", source: HEIGHTS_SOURCE, paint: paint.depths, metadata: ABOVE_FILLS },
        { id: "atlas-hills", type: "hillshade", source: HEIGHTS_SOURCE, paint: paint.hills, metadata: ABOVE_FILLS },
        { id: "atlas-caspian", type: "fill", source: "atlas-caspian", maxzoom: 5, paint: { "fill-color": SEA }, metadata: ABOVE_FILLS },
        ...streets.slice(ground),
      ]),
    ];
  };
  const ids = ["atlas-ocean", "atlas-relief", "atlas-heights-far", "atlas-heights", "atlas-land", "atlas-depths-far", "atlas-depths", "atlas-hills", "atlas-caspian", ...streets.map(({ id }) => id)];

  // The usual map's own pictures lie under all of this, where none can be seen: not shown, they are not fetched either,
  // and the Atlas's tiles come sooner. Asked again at each draw, as a new base style brings them back shown.
  const covered = new Set();
  function cover() {
    const order = map.getLayersOrder();
    for (const id of order.slice(0, order.indexOf("atlas-ocean"))) {
      if (!["raster", "hillshade"].includes(map.getLayer(id)?.type) || map.getLayoutProperty(id, "visibility") === "none") continue;
      map.setLayoutProperty(id, "visibility", "none");
      covered.add(id);
    }
  }
  function uncover() {
    if (map.style) for (const id of covered) if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "visible");
    covered.clear();
  }

  function clear() {
    if (!map.style) return;
    for (const id of [...ids].reverse()) if (map.getLayer(id)) map.removeLayer(id);
    for (const id of ["atlas-relief", "atlas-caspian", FAR_SOURCE, HEIGHTS_SOURCE, STREETS_SOURCE]) if (map.getSource(id)) map.removeSource(id);
  }

  function draw() {
    if (!map.getSource("atlas-relief")) {
      map.addSource("atlas-relief", { type: "raster", tileSize: 256, maxzoom: 3,
        tiles: ["/offline-relief/{z}/{y}/{x}.jpg"], attribution: "Relief: NOAA/NCEI ETOPO1" });
    }
    if (!offline) {
      if (!map.getSource(FAR_SOURCE)) {
        map.addSource(FAR_SOURCE, { type: "raster-dem", encoding: "terrarium", tileSize: 256, maxzoom: FAR_ZOOM, tiles: [heightTiles] });
      }
      if (!map.getSource(HEIGHTS_SOURCE)) {
        map.addSource(HEIGHTS_SOURCE, { type: "raster-dem", encoding: "terrarium", tileSize: 256, maxzoom: 12, tiles: [heightTiles] });
      }
      if (!map.getSource("atlas-caspian")) map.addSource("atlas-caspian", { type: "geojson", data: CASPIAN });
      if (!map.getSource(STREETS_SOURCE)) map.addSource(STREETS_SOURCE, { type: "vector", url: STREETS_URL });
    }
    const missing = world().filter(({ id }) => !map.getLayer(id));
    for (const layer of missing) map.addLayer(layer);
    if (missing.length) enforceMapLayerOrder(map);
    cover();
  }

  const waiting = () => live() && !offline && !map.isSourceLoaded(STREETS_SOURCE);
  // Asked, and nothing heard: looked at once more a moment later, as a busy page hears its answers late.
  function listen() {
    clearTimeout(silent);
    silent = setTimeout(() => { silent = setTimeout(() => { silent = 0; if (waiting()) lose(); }, silence / 20); }, silence);
  }

  function settle() {
    frame = 0;
    if (!live() || !map.isStyleLoaded()) return;
    draw();
    if (offline) return say("offline");
    const there = map.isSourceLoaded(STREETS_SOURCE);
    if (!there && !silent) listen();
    if (map.getZoom() < STREETS_FROM) return say("world");
    // Once they have been seen they count as there: a pan's next tiles are on their way.
    if (there) return say("streets");
    if (state === "world" && !tardy) {
      tardy = setTimeout(() => { tardy = 0; if (waiting() && state === "world" && map.getZoom() >= STREETS_FROM) say("loading"); }, late);
    }
  }
  const schedule = () => { if (!frame && live()) frame = requestAnimationFrame(settle); };

  function turn(next) {
    if (done || offline === next) return;
    offline = next;
    lost = 0;
    clearTimeout(silent);
    silent = 0;
    clear();
    schedule();
  }
  // Asked first and drawn after, so the world map stays up while there is still no answer.
  async function again() {
    clearTimeout(retry);
    if (done || !offline || !isOnline()) return;
    const there = await ask();
    if (done || !offline) return;
    if (there) turn(false);
    else later();
  }
  function later() {
    clearTimeout(retry);
    retry = setTimeout(again, pause);
    pause = Math.min(pause * 2, RETRY_MOST_MS);
  }
  function lose() {
    turn(true);
    later();
  }
  // A tile that is lost is a gap; several in a row, the source itself failing, or no network at all, is offline.
  function failed(event) {
    if (event?.sourceId !== STREETS_SOURCE || offline) return;
    if (event.tile) {
      const status = Number(event.error?.status) || 0;
      if (status >= 400 && status < 500) return;
      lost += 1;
      if (lost < LOST_IN_A_ROW && isOnline()) return;
    }
    lose();
  }
  function arrived(event) {
    if (event?.sourceId !== STREETS_SOURCE || offline) return;
    if (event.tile) { lost = 0; pause = retryAfter; }
    if (silent) listen();
    schedule();
  }
  const back = () => again();
  const gone = () => { clearTimeout(retry); turn(true); };

  const heard = { load: schedule, "style.load": schedule, idle: schedule, moveend: schedule, sourcedata: arrived, error: failed };
  for (const [name, fn] of Object.entries(heard)) map.on(name, fn);
  events.addEventListener?.("online", back);
  events.addEventListener?.("offline", gone);
  say("loading");
  schedule();
  return () => {
    done = true;
    for (const timer of [retry, silent, tardy]) clearTimeout(timer);
    cancelAnimationFrame(frame);
    for (const [name, fn] of Object.entries(heard)) map.off(name, fn);
    events.removeEventListener?.("online", back);
    events.removeEventListener?.("offline", gone);
    clear();
    uncover();
  };
}
