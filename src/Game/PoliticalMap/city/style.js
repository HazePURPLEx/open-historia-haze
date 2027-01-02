/*! Open Historia — how a city looks from above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pale streets on a stone ground, plain buildings standing as high as they are, green parks and blue water: the Atlas's own tiles (Map/atlas/host/source.js), drawn for looking
// across and not straight down. One light from the side. Nothing glows, and no colour runs into another.
import { STREETS_URL } from "../../Map/atlas/host/source.js";
import { ramp } from "../../Map/atlas/style/streets.js";

export const TILES = "city-tiles", BUILDINGS = "city-buildings", PLACES = "city-places", LIFE = "city-life", PINS = "city-pins", PLOT = "city-plot-land", HIM = "city-him";
const GROUND = "#c9cdd1", STREET = "#eef0f1", PARK = "#6fa873", WOOD = "#5c9464", WATER = "#4b93b8", SKY = "#b9cddb", AWAY = "#c3d0d9", GOLD = "#ffc04a", INK = "#14181f";
const KIND = ["get", "class"], AREA = ["==", ["geometry-type"], "Polygon"], LINE = ["==", ["geometry-type"], "LineString"], has = (list) => ["in", KIND, ["literal", list]];
const NOTHING = { type: "FeatureCollection", features: [] };
// A street is as wide as it is on the ground, so that it keeps between its houses however near he is.
const LANES = [[["motorway", "trunk"], 21], ["primary", 16], ["secondary", 13], ["tertiary", 11], [["minor", "busway"], 8], ["service", 4.5]], PATH = 2.5;
const across = (pixels) => ["match", KIND, ...LANES.flatMap(([kind, metres]) => [kind, metres * pixels]), PATH * pixels];
const WIDTH = ["interpolate", ["exponential", 2], ["zoom"], 12, across(0.11), 14, across(0.36), 20, across(21.5)];
const HIGH = ["max", 3, ["to-number", ["get", "render_height"], 6]];

export const cityStyle = () => ({
  version: 8,
  sources: {
    [TILES]: { type: "vector", url: STREETS_URL },
    ...Object.fromEntries([PLACES, LIFE, PINS, PLOT, HIM].map((name) => [name, { type: "geojson", data: NOTHING }])),
  },
  light: { anchor: "map", position: [1.4, 215, 42], color: "#ffffff", intensity: 0.42 },
  sky: { "sky-color": SKY, "horizon-color": AWAY, "fog-color": AWAY, "fog-ground-blend": 0.55, "horizon-fog-blend": 0.6, "sky-horizon-blend": 0.5, "atmosphere-blend": 0 },
  layers: [
    { id: "city-ground", type: "background", paint: { "background-color": GROUND } },
    { id: "city-green", type: "fill", source: TILES, "source-layer": "landcover", filter: ["all", AREA, has(["grass", "wood", "wetland"])], paint: { "fill-color": ["match", KIND, "wood", WOOD, PARK] } },
    { id: "city-pitch", type: "fill", source: TILES, "source-layer": "landuse", filter: ["all", AREA, has(["cemetery", "pitch", "playground", "zoo", "theme_park"])], paint: { "fill-color": "#83b685" } },
    { id: "city-park", type: "fill", source: TILES, "source-layer": "park", filter: ["all", AREA, ["!=", KIND, "protected_area"]], paint: { "fill-color": PARK, "fill-opacity": 0.55 } },
    { id: "city-water", type: "fill", source: TILES, "source-layer": "water", filter: ["all", AREA, ["!=", ["get", "brunnel"], "tunnel"]], paint: { "fill-color": WATER } },
    { id: "city-rail", type: "line", source: TILES, "source-layer": "transportation", minzoom: 12.5, filter: ["all", LINE, ["!=", ["get", "brunnel"], "tunnel"], has(["rail"])], paint: { "line-color": "#9da4ab", "line-width": ramp(12, 0.8, 16, 4) } },
    { id: "city-streets", type: "line", source: TILES, "source-layer": "transportation", filter: ["all", LINE, ["!=", ["get", "brunnel"], "tunnel"], has(["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "service", "busway", "path"])], layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": STREET, "line-width": WIDTH, "line-opacity": ["interpolate", ["linear"], ["zoom"], 12, ["match", KIND, ["service", "path"], 0, 1], 13.5, 1] } },
    { id: "city-plot", type: "fill", source: PLOT, paint: { "fill-color": ["match", ["get", "is"], "over", "#ffffff", GOLD], "fill-opacity": ["match", ["get", "is"], "open", 0.55, 0.35] } },
    { id: BUILDINGS, type: "fill-extrusion", source: TILES, "source-layer": "building", minzoom: 12.6, filter: ["!=", ["get", "hide_3d"], true],
      paint: {
        "fill-extrusion-color": ["interpolate", ["linear"], HIGH, 0, "#b4bac0", 25, "#a9b1b9", 70, "#9aa6b1", 200, "#8b9aa8"],
        // (They grow out of the ground as he comes near.)
        "fill-extrusion-height": ramp(12.6, 0, 13.6, HIGH), "fill-extrusion-base": ramp(12.6, 0, 13.6, ["to-number", ["get", "render_min_height"], 0]),
        "fill-extrusion-opacity": 1, "fill-extrusion-vertical-gradient": true,
      } },
    { id: "city-plot-line", type: "line", source: PLOT, paint: { "line-color": ["match", ["get", "is"], "own", GOLD, "#ffffff"], "line-width": ["match", ["get", "is"], "over", 1.5, 3] } },
    { id: PLACES, type: "symbol", source: PLACES, minzoom: 13.4, layout: {
      "icon-image": ["concat", "place-", ["get", "kind"], ["case", ["boolean", ["get", "open"], false], "-open", ""]], "icon-padding": ramp(13.4, 16, 15, 9, 16.5, 3), "symbol-sort-key": ["get", "after"], "icon-anchor": "bottom",
      "text-field": ["step", ["zoom"], "", 15.2, ["get", "name"]], "text-font": ["Figtree"], "text-size": 12, "text-anchor": "top", "text-offset": [0, 0.15], "text-optional": true, "text-max-width": 9,
    }, paint: { "text-color": "#ffffff", "text-halo-color": INK, "text-halo-width": 1.6 } },
    ...[LIFE, PINS].map((id) => ({ id, type: "symbol", source: id, layout: {
      "icon-image": ["get", "icon"], "icon-allow-overlap": true, "icon-ignore-placement": false, "icon-anchor": "bottom", "text-field": ["get", "name"], "text-font": ["Figtree"], "text-size": 13, "text-anchor": "top", "text-offset": [0, 0.15], "text-optional": true, "text-max-width": 10,
    }, paint: { "text-color": "#ffffff", "text-halo-color": INK, "text-halo-width": 1.8 } })),
    // (He takes no room from the place he is at.)
    { id: HIM, type: "symbol", source: HIM, layout: { "icon-image": "him", "icon-allow-overlap": true, "icon-ignore-placement": true } },
  ],
});
