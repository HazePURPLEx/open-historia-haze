import { Map, MercatorCoordinate, setWorkerUrl, setWorkerCount } from "/lib/maplibre-gl.mjs";
import { atlasWorldPaint, buildAtlasStyle, ramp } from "/style/buildAtlasStyle.js";

setWorkerUrl("/lib/maplibre-gl-worker.mjs");
setWorkerCount(2);
const { center, zoom, pack } = JSON.parse(decodeURIComponent(location.hash.slice(1)));
const city = zoom >= 9;
const source = pack || { id: "fixture", schema: "protomaps-basemaps-v4" };
window.sourceId = source.id;
const credit = document.createElement("div");
credit.style.cssText = "position:fixed;right:0;bottom:0;background:#ffffffe6;color:#18313d;padding:3px 6px;font:11px sans-serif";
credit.textContent = city && !pack ? "Synthetic district" : "Relief · NOAA/NCEI ETOPO1";
if (pack) {
  const link = document.createElement("a");
  link.href = "https://www.openstreetmap.org/copyright";
  link.textContent = "© OpenStreetMap contributors";
  credit.replaceChildren(link, " · Natural Earth · Protomaps · NOAA/NCEI");
}
document.body.append(credit);
const { layers, politicalOpacity, labelRules } = buildAtlasStyle({ sources: city ? [source] : [] });
const { ocean, relief, internal, border, country, city: capital } = atlasWorldPaint();
const url = path => location.origin + path;
const game = Object.fromEntries(["regions", "borders", "cities", "countries"].map(id =>
  [id, { type: "geojson", data: url("/" + id), maxzoom: 6 }]));
const surface = [
  { id: "sea", type: "background", paint: { "background-color": ocean } },
  { id: "relief", source: "relief", type: "raster", paint: relief },
];
// This harness has no live polity renderer. Reject labels that would be cut by a screen edge.
function labelFit() {
  const camera = MercatorCoordinate.fromLngLat(center);
  const pixels = 512 * 2 ** zoom;
  const bottom = camera.y + (innerHeight / 2 - country.maxSize) / pixels;
  const top = camera.y - (innerHeight / 2 - country.maxSize) / pixels;
  const lat = y => new MercatorCoordinate(0, y).toLngLat().lat;
  return ["all", [">", ["get", "lat"], lat(bottom)], ["<", ["get", "lat"], lat(top)],
    ["<", ["+", ["*", ["abs", ["-", ["get", "lng"], center[0]]], pixels / 360],
      ["*", ["length", ["get", "name"]], country.maxSize * 0.55]], innerWidth / 2 - country.padding]];
}
const politics = [
  { id: "countries", type: "fill", source: "regions",
    paint: { "fill-antialias": false, "fill-color": ["get", "tint"], "fill-opacity": politicalOpacity } },
  ...[true, false].map(local => ({ id: local ? "districts" : "national", type: "line", source: "borders",
    filter: ["==", ["get", "internal"], local], paint: local ? internal : border })),
  { id: "names", type: "symbol", source: "countries", filter: labelFit(), maxzoom: labelRules.countryFade[1],
    layout: { "text-field": ["get", "name"], "text-font": [country.family], "text-max-width": 30,
      "text-size": ["interpolate", ["linear"], ["get", "span"], 16, country.minSize, 44, country.maxSize],
      "text-letter-spacing": country.tracking, "text-padding": country.padding,
      "symbol-sort-key": ["-", 180, ["get", "span"]] },
    paint: { "text-color": country.ink, "text-halo-color": country.halo, "text-halo-width": 1.15,
      "text-halo-blur": 1.05, "text-opacity": ramp(labelRules.countryFade[0], 1, labelRules.countryFade[1], 0) } },
  { id: "capitals", type: "symbol", source: "cities", minzoom: labelRules.cityFade[0],
    layout: { "text-field": ["get", "city"], "text-font": [capital.family], "text-size": 18, "text-padding": 6 },
    paint: { "text-color": capital.ink, "text-halo-color": capital.halo, "text-halo-width": 1.3,
      "text-opacity": ramp(labelRules.cityFade[0], 0, labelRules.cityFade[1], 1) } },
];
const style = {
  version: 8,
  "font-faces": { Cinzel: url("/fonts/cinzel-latin-normal.woff2"),
    "EB Garamond": url("/fonts/eb-garamond-latin-normal.woff2") },
  sources: {
    relief: { type: "raster", tiles: [url("/relief/{z}/{y}/{x}.jpg")], tileSize: 256, maxzoom: 3 },
    ...(zoom <= 9 ? game : {}),
    ...(city ? { [source.id]: { type: "vector", tiles: [url("/tiles/{z}/{x}/{y}.pbf")],
      ...(pack ? { bounds: pack.bounds, minzoom: pack.minzoom, maxzoom: pack.maxzoom } : { minzoom: 9, maxzoom: 15 }) } } : {}),
  },
  layers: [...surface, ...(zoom <= 9 ? politics : []), ...layers],
};
const map = new Map({ container: "map", style, center, zoom, pitch: 0, bearing: 0,
  attributionControl: false, fadeDuration: 0, interactive: false });
map.on("error", e => console.error(e.error?.stack || e.error || e));
if (!city) map.on("resize", () => {
  if (map.getLayer("names")) map.setFilter("names", labelFit());
});
window.scene = map;
window.ready = map.once("idle").then(() => true);
