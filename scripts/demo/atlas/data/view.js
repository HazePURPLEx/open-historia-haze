// Standalone geometry diagnostic only. Astra 2 owns presentation in the game.
import { Map as MapLibre } from "maplibre-gl";
import { configureMapRuntime, ensurePmtilesProtocol } from "../../../../src/Game/Map/mapLibreSetup.js";
import { registerPmtilesArchive, primePmtilesArchive } from "../../../../src/runtime/assets.js";
import { resolveAtlasSource } from "../../../../src/Game/Map/atlas/data/resolveAtlasSource.js";

configureMapRuntime();
const protocol = ensurePmtilesProtocol();
const base = { id: "paper", type: "background", paint: { "background-color": "#f1eee5" } };
function geometry(source) {
  const kind = (...values) => ["in", "kind", ...values];
  const layer = (id, name, filter, paint) => ({
    id, source, "source-layer": name, filter, type: paint["fill-color"] ? "fill" : "line", paint,
  });
  const line = (color, width) => ({ "line-color": color, "line-width": width });
  const road = kind("highway", "major_road", "minor_road", "path");
  const widths = extra => ["interpolate", ["linear"], ["zoom"],
    9, 0.4 + extra, 12, 1.1 + extra, 16, 5 + extra];
  return [
    layer("green", "landuse", kind("park", "garden", "grass", "wood", "recreation_ground", "pitch"),
      { "fill-color": "#b5d29e" }),
    layer("blocks", "buildings", kind("building"), { "fill-color": "#d9cbbb" }),
    layer("water", "water", ["==", "$type", "Polygon"], { "fill-color": "#82bed5" }),
    layer("streams", "water", ["==", "$type", "LineString"], line("#82bed5", 2)),
    layer("tunnel", "roads", ["==", "is_tunnel", true],
      { ...line("#998f85", 1), "line-dasharray": [3, 3] }),
    layer("rail", "roads", ["all", kind("rail"), ["!has", "is_tunnel"]], line("#918781", 1.2)),
    layer("edge", "roads", ["all", road, ["!has", "is_tunnel"]], line("#c6bfb0", widths(1.3))),
    layer("road", "roads", ["all", road, ["!has", "is_tunnel"]], line("#fffef9", widths(0))),
    layer("main", "roads", ["all", kind("highway", "major_road"), ["!has", "is_tunnel"]],
      line("#e1ae62", widths(0.4))),
    layer("bridge", "roads", ["all", road, ["==", "is_bridge", true]], line("#fff5d3", widths(0))),
  ];
}

const idle = map => new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("No idle event")), 30000);
  map.once("idle", () => { clearTimeout(timer); resolve(); });
});

// A disposable loopback origin stands in for the future installer. The game
// sweeps unrelated Cache Storage buckets on startup. Keep this test separate.
async function storedArchive(key, bytes) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("atlas-proof", 1);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("files", bytes ? "readwrite" : "readonly");
      const files = tx.objectStore("files");
      const op = bytes ? files.put(bytes, key) : files.get(key);
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => { db.close(); resolve(op.result); };
    };
  });
}
window.stage = async key => storedArchive(key, await (await fetch(key)).arrayBuffer());

window.probe = async (pack, mode, views) => {
  const start = performance.now();
  const { sources: [source] } = resolveAtlasSource({
    enabled: true, packs: [pack], viewport: pack.bounds, zoom: 12,
  });
  const key = source.url.slice("pmtiles://".length);
  const archive = mode === "range" ? registerPmtilesArchive(key)
    : primePmtilesArchive(key, await storedArchive(key));
  if (protocol.get(key) !== archive) throw new Error("Unregistered PMTiles archive");
  const read = async () => {
    const [lon, lat] = views[0].center;
    const z = views[0].zoom;
    const x = Math.floor((lon + 180) / 360 * 2 ** z);
    const y = Math.floor((1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) * 2 ** (z - 1));
    const tile = await archive.getZxy(z, x, y);
    if (!tile?.data.byteLength) throw new Error("Missing camera tile");
    return tile.data.byteLength;
  };
  const bytes = await read();
  const first = performance.now();
  if (await read() !== bytes) throw new Error("Repeat differs");
  const repeat = performance.now();
  return { first: first - start, repeat: repeat - first, bytes };
};

window.render = async (pack, views) => {
  const errors = [];
  const map = new MapLibre({
    container: "map", ...views[0], pitch: 0, bearing: 0, interactive: false, fadeDuration: 0,
    style: { version: 8, sources: {}, layers: [base] }, attributionControl: false,
  });
  map.on("error", e => errors.push(e.error.message));
  await idle(map);
  const { sources: [source] } = resolveAtlasSource({
    enabled: true, packs: [pack], viewport: map.getBounds().toArray().flat(), zoom: map.getZoom(),
  });
  const preview = window.atlasPreview;
  const layers = preview ? preview.buildAtlasStyle({ sources: [source] }).layers : geometry(source.id);
  map.addSource(source.id, { type: "vector", url: source.url, attribution: source.attribution });
  for (const layer of layers) map.addLayer(layer);
  document.querySelector("footer").innerHTML = source.attribution + " · Protomaps / Natural Earth";
  window.visit = async ({ center, zoom, id }) => {
    document.querySelector("header").textContent = id + "  /  z" + zoom + "  ·  Atlas data check";
    map.jumpTo({ center, zoom });
    await idle(map);
    if (errors.length) throw new Error(errors.join(", "));
    const counts = {};
    for (const feature of map.queryRenderedFeatures()) {
      const id = feature.layer.id;
      counts[id] = (counts[id] || 0) + 1;
    }
    if (!preview) return counts;
    const count = name => counts["atlas-" + source.id + "-" + name] || 0;
    return {
      road: count("ground-street"), green: count("landuse"), water: count("water"),
      rail: count("ground-rail"), bridge: count("bridge-street"), tunnel: count("tunnel"),
      blocks: count("footprints"),
    };
  };
  window.detach = async () => {
    for (const layer of layers) map.removeLayer(layer.id);
    map.removeSource(source.id);
    await idle(map);
    const ok = !map.getSource(source.id) && map.getStyle().layers.length === 1 && map.isStyleLoaded();
    map.remove();
    return ok;
  };
};
