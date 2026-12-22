import { Map, setWorkerUrl, setWorkerCount } from "/lib/maplibre-gl.mjs";
import { atlasWorldPaint, buildAtlasStyle, ramp } from "/style/buildAtlasStyle.js";

setWorkerUrl("/lib/maplibre-gl-worker.mjs");
setWorkerCount(2);
const city = location.search.includes("district");
const source = { id: "fixture", schema: "protomaps-basemaps-v4" };
const { layers, politicalOpacity, labelRules } = buildAtlasStyle({ sources: city ? [source] : [] });
const { ocean, relief, internal, border, country, city: capital } = atlasWorldPaint();
const url = path => location.origin + path;
const game = Object.fromEntries(["regions", "borders", "cities", "countries"].map(id =>
  [id, { type: "geojson", data: url("/" + id), maxzoom: 6 }]));
const surface = [
  { id: "sea", type: "background", paint: { "background-color": ocean } },
  { id: "relief", source: "relief", type: "raster", paint: relief },
];
const politics = [
  { id: "countries", type: "fill", source: "regions",
    paint: { "fill-antialias": false, "fill-color": ["get", "tint"], "fill-opacity": politicalOpacity } },
  ...[true, false].map(local => ({ id: local ? "districts" : "national", type: "line", source: "borders",
    filter: ["==", ["get", "internal"], local], paint: local ? internal : border })),
  { id: "names", type: "symbol", source: "countries", maxzoom: labelRules.countryFade[1],
    layout: { "text-field": ["get", "name"], "text-font": [country.family], "text-max-width": 30,
      "text-size": ["interpolate", ["linear"], ["get", "span"], 16, country.minSize, 44, country.maxSize],
      "text-letter-spacing": country.tracking, "text-padding": country.padding,
      "symbol-sort-key": ["-", 180, ["get", "span"]] },
    paint: { "text-color": country.ink, "text-halo-color": country.halo, "text-halo-width": 1.55,
      "text-halo-blur": 0.85, "text-opacity": ramp(labelRules.countryFade[0], 1, labelRules.countryFade[1], 0) } },
  { id: "capitals", type: "symbol", source: "cities", minzoom: labelRules.cityFade[0],
    layout: { "text-field": ["get", "city"], "text-font": [capital.family], "text-size": 17, "text-padding": 6 },
    paint: { "text-color": capital.ink, "text-halo-color": capital.halo, "text-halo-width": 1.3,
      "text-opacity": ramp(labelRules.cityFade[0], 0, labelRules.cityFade[1], 1) } },
];
const style = {
  version: 8,
  "font-faces": { Cinzel: url("/fonts/cinzel-latin-normal.woff2"),
    "EB Garamond": url("/fonts/eb-garamond-latin-normal.woff2") },
  sources: {
    relief: { type: "raster", tiles: [url("/relief/{z}/{y}/{x}.jpg")], tileSize: 256, maxzoom: 3 },
    ...(city ? { fixture: { type: "vector", tiles: [url("/tiles/{z}/{x}/{y}.pbf")], minzoom: 9, maxzoom: 15 } } : game),
  },
  layers: [...surface, ...(city ? layers : politics)],
};
const map = new Map({ container: "map", style, ...window.initial, pitch: 0, bearing: 0,
  attributionControl: false, fadeDuration: 0, interactive: false });
map.on("error", e => console.error(e.error?.stack || e.error || e));
window.scene = map;
window.ready = map.once("idle").then(() => true);
