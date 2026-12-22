/*! Open Historia — local detail beneath the existing political map. AGPL-3.0-or-later. */
import { atlasView, checkLocalPack } from "./coverage.js";
import { buildAtlasStyle, atlasWorldPaint } from "../style/buildAtlasStyle.js";
import { enforceMapLayerOrder } from "../../mapLayerOrder.js";

// Ease in the land tint to avoid a hard rectangle at the first pack zoom.
// Streets and rivers remain visible at z9. Keep the old map under gaps.
export function cityLayers(sources) {
  return buildAtlasStyle({ sources }).layers.map(layer => {
    if (!Array.isArray(layer.paint["fill-opacity"]) || !["earth", "landuse", "landcover"].includes(layer["source-layer"])) return layer;
    const opacity = layer.paint["fill-opacity"].slice();
    opacity[4] = 0;
    return { ...layer, paint: { ...layer.paint, "fill-opacity": opacity } };
  });
}

export function mountAtlas(map, { packs, register, report, reducedMotion, probe = checkLocalPack }) {
  const request = new AbortController();
  const verified = [];
  const active = new Map();
  const failed = new Set();
  const world = atlasWorldPaint({ reducedMotion });
  let frame, pending = packs.length;
  const live = () => !request.signal.aborted && !!map.style;

  function drop(id) {
    const layers = active.get(id) || [];
    active.delete(id);
    if (!map.style) return;
    for (const layer of layers.slice().reverse()) if (map.getLayer(layer.id)) map.removeLayer(layer.id);
    if (map.getSource(id)) map.removeSource(id);
  }

  function relief() {
    if (!map.getSource("atlas-relief")) {
      map.addSource("atlas-relief", { type: "raster", tileSize: 256, maxzoom: 3,
        tiles: ["/offline-relief/{z}/{y}/{x}.jpg"], attribution: "Relief: NOAA/NCEI ETOPO1" });
    }
    if (!map.getLayer("atlas-ocean")) map.addLayer({ id: "atlas-ocean", type: "background",
      paint: { "background-color": world.ocean, "background-opacity": ["interpolate", ["linear"], ["zoom"], 2, 0.95, 6, 0.75, 9, 0] } });
    if (!map.getLayer("atlas-relief")) map.addLayer({ id: "atlas-relief", type: "raster", source: "atlas-relief", paint: world.relief });
  }

  function settle() {
    frame = 0;
    if (!live() || !map.isStyleLoaded()) return;
    const { sources, inside } = atlasView(verified.filter(pack => !failed.has("atlas-" + pack.assetKey)),
      map.getBounds().toArray().flat(), map.getZoom());
    let changed = !map.getLayer("atlas-relief");
    relief();
    for (const id of active.keys()) {
      if (!sources.some(s => s.id === id) || !map.getSource(id) || active.get(id).some(layer => !map.getLayer(layer.id))) drop(id);
    }
    for (const source of sources) {
      if (active.has(source.id)) continue;
      const layers = cityLayers([source]);
      try {
        register(source.url.slice("pmtiles://".length));
        active.set(source.id, layers);
        map.addSource(source.id, { type: "vector", url: source.url, bounds: source.bounds,
          minzoom: source.minZoom, maxzoom: source.maxZoom, attribution: source.attribution });
        for (const layer of layers) map.addLayer(layer);
        changed = true;
      } catch {
        failed.add(source.id);
        drop(source.id);
      }
    }
    if (changed) enforceMapLayerOrder(map);
    if (!active.size) {
      report(pending ? "checking" : failed.size ? "error" : verified.length ? "outside" : "missing");
      return;
    }
    // Descriptor validity says nothing about current viewport content.
    // A sparse archive, a pending tile or half a city keeps the base visible.
    const loaded = sources.every(s => active.has(s.id) && map.isSourceLoaded(s.id));
    const visible = loaded && sources.some(s => map.queryRenderedFeatures({
      layers: active.get(s.id).filter(layer => ["water", "roads", "buildings"].includes(layer["source-layer"])).map(layer => layer.id),
    }).length > 0);
    report(!loaded ? "loading" : !visible ? "sparse" : inside ? "covered" : "partial");
  }

  function schedule() {
    if (!frame && live()) frame = requestAnimationFrame(settle);
  }
  function onError(event) {
    if (active.has(event.sourceId)) {
      failed.add(event.sourceId);
      report("error");
      schedule();
    }
  }
  function move() {
    if (active.size) report("loading");
  }
  const events = { load: schedule, "style.load": schedule, idle: schedule, moveend: schedule, movestart: move, error: onError };
  for (const [name, fn] of Object.entries(events)) map.on(name, fn);
  schedule();
  for (const pack of packs) {
    probe(pack, request.signal).then(ok => {
      if (ok && !request.signal.aborted) verified.push(pack);
    }).catch(() => { /* Missing local files are optional. */ }).finally(() => {
      pending--;
      schedule();
    });
  }
  return () => {
    request.abort();
    cancelAnimationFrame(frame);
    for (const [name, fn] of Object.entries(events)) map.off(name, fn);
    for (const id of active.keys()) drop(id);
    if (map.style) {
      for (const id of ["atlas-relief", "atlas-ocean"]) if (map.getLayer(id)) map.removeLayer(id);
      if (map.getSource("atlas-relief")) map.removeSource("atlas-relief");
    }
  };
}
