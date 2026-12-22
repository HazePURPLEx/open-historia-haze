/*! Open Historia — how him and his world are drawn on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The sources and layers of LifeLayers.jsx, as plain map style: the component draws them, and a test page can load
// them into the map library as they are (no React), so what is checked is what the game draws.
import { LIFE_NAME_PIXELS, LIFE_RING_SLOTS } from "../../runtime/lifeOnMap.js";

// Where his things near him are shown one by one; further out they are counted on his marker. One past the zoom the
// counts of his other things part at (clusterMaxZoom), so both part together.
export const NEAR_FROM_ZOOM = 9;
// His things at his door (lifeOnMap.js AT_HIS_DOOR_KM: a college, a club, the river) are set round him in a ring until
// the map is close enough to tell them apart, then each at its own spot.
export const NEAR_PART_ZOOM = 14;
// Those further off but near him stand where they are; a few streets from each other, they are counted together until
// the map has a badge's room between them.
export const AROUND_PART_ZOOM = 11;
// A count on his marker: up and to the right of it, in pixels.
export const COUNT_AT = [15, -15];
export const HIM_COLOUR = "#f2c14e";
export const INK = "#14181f";
export const NAME_FONT = ["Open Sans Semibold", "Arial Unicode MS Bold"];
// The sources a count belongs to, for a click to part it.
export const CLUSTER_SOURCES = Object.freeze({ "life-clusters": "life-things-source", "life-around-clusters": "life-around-source" });

// Where a thing's badge and name go, by its ring slot (runtime/lifeOnMap.js LIFE_RING_SLOTS): looked up here, as the
// map passes a feature's arrays on as text.
const bySlot = (pick, otherwise) => ["match", ["get", "slot"], ...LIFE_RING_SLOTS.flatMap((place) => [place.slot, ["literal", pick(place)]]), ["literal", otherwise]];
// Where a name may go, first choice first: in a ring only outward, away from its middle; on a spot of its own to the
// right, else the left, below or above, so two people a few streets apart are both named and neither name lies on the
// other's badge.
const BESIDE = [1.35, 0];
const NAME_AT = bySlot(({ slot, nameAnchor, nameOffset }) => (slot ? [nameAnchor, nameOffset]
  : ["left", BESIDE, "right", [-BESIDE[0], 0], "top", [0, 1.4], "bottom", [0, -1.4]]), ["top", [0, 1.4]]);
// A badge and its name, one symbol: the badge drawn whatever else is there and holding its place; the name outside it,
// away from the middle of its ring (runtime/lifeOnMap.js), from the zoom `named`, and left out where it would cover
// another badge or name. (A name in a layer of its own was blocked by every badge, its own among them, and never shown:
// HazePURPLEx's screenshot of his parents in Coventry, two stars and no names, 2026-12-13.)
const badgeLayout = (named) => ({
  "icon-image": ["concat", "life-", ["get", "kind"]],
  "icon-size": ["interpolate", ["linear"], ["zoom"], 3, 0.8, 8, 1, 12, 1.2],
  "icon-offset": bySlot((place) => place.offset, [0, 0]),
  "icon-allow-overlap": true,
  "icon-ignore-placement": false,
  "text-field": ["step", ["zoom"], "", named, ["get", "name"]],
  "text-font": NAME_FONT,
  "text-size": LIFE_NAME_PIXELS,
  "text-variable-anchor-offset": NAME_AT,
  "text-justify": "auto",
  "text-max-width": 9,
  "text-optional": true,
});
const NAME_PAINT = { "text-color": "#f7f4ec", "text-halo-color": "rgba(10, 12, 16, 0.9)", "text-halo-width": 1.4 };
const CLUSTER_PAINT = {
  "circle-color": INK,
  "circle-radius": ["interpolate", ["linear"], ["get", "point_count"], 2, 12, 10, 16],
  "circle-stroke-color": "#f4efe4",
  "circle-stroke-width": 2,
};
const CLUSTER_COUNT_LAYOUT = { "text-field": ["to-string", ["get", "point_count"]], "text-font": NAME_FONT, "text-size": 12, "text-allow-overlap": true };
const COUNTED = ["has", "point_count"];
const ONE = ["!", ["has", "point_count"]];

// The sources, for `data` (runtime/lifeOnMap.js lifeFeatures): { id: source options }.
export const lifeSources = (data) => ({
  "life-things-source": { type: "geojson", data: data.things, cluster: true, clusterRadius: 34, clusterMaxZoom: 8 },
  // His things near him, never counted with the rest (further out, on his marker): each where it is, and those at his
  // door round him, then each at its spot.
  "life-around-source": { type: "geojson", data: data.around, cluster: true, clusterRadius: 28, clusterMaxZoom: AROUND_PART_ZOOM - 1 },
  "life-ring-source": { type: "geojson", data: data.nearRing },
  "life-near-source": { type: "geojson", data: data.nearHim },
  "life-him-source": { type: "geojson", data: data.him },
});

// The layers, each with its source, in the order they are drawn.
export const LIFE_LAYERS = Object.freeze([
  { id: "life-clusters", source: "life-things-source", type: "circle", filter: COUNTED, paint: CLUSTER_PAINT },
  { id: "life-clusters-count", source: "life-things-source", type: "symbol", filter: COUNTED, layout: CLUSTER_COUNT_LAYOUT, paint: { "text-color": "#f4efe4" } },
  { id: "life-things", source: "life-things-source", type: "symbol", filter: ONE, layout: badgeLayout(7), paint: NAME_PAINT },
  { id: "life-around-clusters", source: "life-around-source", type: "circle", minzoom: NEAR_FROM_ZOOM, filter: COUNTED, paint: CLUSTER_PAINT },
  { id: "life-around-clusters-count", source: "life-around-source", type: "symbol", minzoom: NEAR_FROM_ZOOM, filter: COUNTED, layout: CLUSTER_COUNT_LAYOUT, paint: { "text-color": "#f4efe4" } },
  { id: "life-around", source: "life-around-source", type: "symbol", minzoom: NEAR_FROM_ZOOM, filter: ONE, layout: badgeLayout(NEAR_FROM_ZOOM + 1), paint: NAME_PAINT },
  { id: "life-near-ring", source: "life-ring-source", type: "symbol", minzoom: NEAR_FROM_ZOOM, maxzoom: NEAR_PART_ZOOM, layout: badgeLayout(NEAR_FROM_ZOOM + 1), paint: NAME_PAINT },
  { id: "life-near-things", source: "life-near-source", type: "symbol", minzoom: NEAR_PART_ZOOM, layout: badgeLayout(NEAR_PART_ZOOM), paint: NAME_PAINT },
  { id: "life-him-halo", source: "life-him-source", type: "circle", paint: { "circle-color": HIM_COLOUR, "circle-opacity": 0.22, "circle-radius": ["interpolate", ["linear"], ["zoom"], 2, 15, 10, 22] } },
  { id: "life-him", source: "life-him-source", type: "circle", paint: { "circle-color": HIM_COLOUR, "circle-radius": ["interpolate", ["linear"], ["zoom"], 2, 9, 10, 13], "circle-stroke-color": INK, "circle-stroke-width": 2.5 } },
  { id: "life-him-initial", source: "life-him-source", type: "symbol", layout: { "text-field": ["get", "initial"], "text-font": NAME_FONT, "text-size": ["interpolate", ["linear"], ["zoom"], 2, 11, 10, 15], "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": INK } },
  {
    id: "life-him-label", source: "life-him-source", type: "symbol", minzoom: 3,
    layout: { "text-field": ["case", ["==", ["get", "away"], 1], ["concat", ["get", "where"], " (away)"], ["get", "where"]], "text-font": NAME_FONT, "text-size": 12, "text-offset": [0, 2.6], "text-anchor": "top", "text-allow-overlap": true },
    paint: { "text-color": HIM_COLOUR, "text-halo-color": "rgba(10, 12, 16, 0.92)", "text-halo-width": 1.6 },
  },
  // How many of his things are near him, on his marker's shoulder, while they are not shown one by one.
  { id: "life-him-count", source: "life-him-source", type: "circle", maxzoom: NEAR_FROM_ZOOM, filter: [">", ["get", "near"], 0], paint: { "circle-color": INK, "circle-radius": 8.5, "circle-stroke-color": "#f4efe4", "circle-stroke-width": 1.5, "circle-translate": COUNT_AT } },
  { id: "life-him-count-text", source: "life-him-source", type: "symbol", maxzoom: NEAR_FROM_ZOOM, filter: [">", ["get", "near"], 0], layout: { "text-field": ["to-string", ["get", "near"]], "text-font": NAME_FONT, "text-size": 10.5, "text-allow-overlap": true, "text-ignore-placement": true }, paint: { "text-color": "#f4efe4", "text-translate": COUNT_AT } },
]);
export const LIFE_LAYER_IDS = Object.freeze(LIFE_LAYERS.map((layer) => layer.id));
