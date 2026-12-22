/*! Open Historia — Living Atlas cartography, AGPL-3.0-or-later. */
// Streets, water and land use from the OpenMapTiles schema (OpenFreeMap). Geometry only: no place, road or shop
// names, and no borders, which are the game's own.
export const ramp = (...stops) => ["interpolate", ["linear"], ["zoom"], ...stops];

export const STREETS_FROM = 9;
export const WATER = "#237E9C";
export const SEA = "#3889A5";

export function streetLayers(source) {
  const layers = [];
  const add = (name, type, dataset, paint, { filter, minzoom = STREETS_FROM, maxzoom, layout } = {}) => {
    layers.push({
      id: "atlas-" + name, type, source, "source-layer": dataset, minzoom, ...(maxzoom && { maxzoom }), paint,
      ...(filter && { filter }), ...(layout && { layout }),
    });
  };
  const kind = ["get", "class"];
  const polygon = ["==", ["geometry-type"], "Polygon"];
  const line = ["==", ["geometry-type"], "LineString"];
  const has = (list) => ["in", kind, ["literal", list]];
  const under = ["==", ["get", "brunnel"], "tunnel"];

  // What the ground is, from the first zoom of the streets on.
  const ground = ramp(9, 0, 10, 0.55, 12, 0.96);
  add("built", "fill", "landuse", {
    "fill-color": ["match", kind,
      ["residential", "suburb", "quarter", "neighbourhood"], "#CDC3B2",
      ["industrial", "commercial", "retail", "railway", "garages", "military"], "#BFB4A6",
      ["school", "university", "college", "kindergarten", "hospital", "library"], "#D2BEA9",
      ["cemetery", "pitch", "playground", "stadium", "track", "zoo", "theme_park"], "#9DB67C",
      "rgba(0,0,0,0)"],
    "fill-opacity": ground,
  }, { filter: polygon });
  add("cover", "fill", "landcover", {
    "fill-color": ["match", kind, "wood", "#567C53", "grass", "#8AAB67", "farmland", "#C9C795", "wetland", "#8FA98C",
      "sand", "#E6D5A6", "rock", "#B9B0A2", "ice", "#EEF3F4", "rgba(0,0,0,0)"],
    "fill-opacity": ["interpolate", ["linear"], ["zoom"], 9, 0, 10, 0.6, 12, 0.94],
  }, { filter: polygon });

  add("tunnel", "line", "transportation", {
    "line-color": "#877F76", "line-width": ramp(11, 0, 13, 1.1, 16, 3), "line-opacity": 0.6, "line-dasharray": [2, 2],
  }, { filter: ["all", line, under, has(["motorway", "trunk", "primary", "secondary", "tertiary", "minor", "rail"])], minzoom: 11 });

  // The sea and every river and lake: from the whole world in, over the countries' colours, so the coast is as sharp
  // as the map is close. The sea's depths are laid over it (atlasWorldPaint).
  add("water", "fill", "water", { "fill-color": ["match", kind, "ocean", SEA, WATER] },
    { filter: ["all", polygon, ["!", under]], minzoom: 0 });
  add("shore", "line", "water", {
    "line-color": "#8CC7CE", "line-width": ramp(2, 0.4, 6, 0.9, 12, 1.6, 16, 4),
    "line-opacity": ramp(2, 0.25, 6, 0.5, 12, 0.55), "line-blur": 0.8,
  }, { filter: ["all", polygon, ["!", under]], minzoom: 0 });
  add("channel", "line", "waterway", {
    "line-color": WATER, "line-width": ["interpolate", ["exponential", 1.4], ["zoom"],
      4, ["match", kind, "river", 0.4, 0], 9, ["match", kind, "river", 1.1, ["canal"], 0.7, 0.2], 16, ["match", kind, "river", 9, "canal", 7, 2.5]],
    "line-opacity": ramp(4, 0.45, 8, 0.9),
  }, { filter: ["all", line, ["!", under]], minzoom: 4, layout: { "line-cap": "round", "line-join": "round" } });
  add("pier", "fill", "transportation", { "fill-color": "#CEBFA7" }, { filter: ["all", polygon, has(["pier"])], minzoom: 12 });
  add("pier-line", "line", "transportation", { "line-color": "#CEBFA7", "line-width": ramp(12, 0.6, 16, 5) },
    { filter: ["all", line, has(["pier"])], minzoom: 12 });
  add("runway", "line", "aeroway", { "line-color": "#DDD7CB",
    "line-width": ["interpolate", ["exponential", 1.6], ["zoom"], 10, ["match", kind, "runway", 1.2, 0.3], 16, ["match", kind, "runway", 40, 12]] },
  { filter: ["all", line, has(["runway", "taxiway"])], minzoom: 10 });
  add("footprints", "fill", "building", {
    "fill-color": "#AC9F90", "fill-outline-color": "#938677", "fill-opacity": ramp(13, 0, 14, 0.58, 15.5, 0.96),
  }, { minzoom: 13 });

  const level = ["to-number", ["get", "layer"], 0];
  const bridge = ["==", ["get", "brunnel"], "bridge"];
  const main = ["primary", "secondary"];
  const fast = ["motorway", "trunk"];
  const local = ["tertiary", "minor"];
  const street = has([...fast, ...main, ...local, "service", "track", "path", "busway"]);
  const rail = has(["rail", "transit"]);
  const width = (extra) => {
    const size = (one, two, three, four) => ["match", kind, fast, one + extra, main, two + extra, local, three + extra, four + extra];
    return ramp(9, size(1.2, 0.8, 0, 0), 12, size(2.85, 2.1, 1.02, 0.32), 14, size(5, 3.9, 1.95, 0.85), 16, size(13, 10, 6, 2.5));
  };
  const seen = (one, two, three) => ["match", kind, [...fast, ...main, "rail"], one, local, two, three];
  const roads = (name, scope, raised) => {
    const draw = (suffix, filter, paint) => add(name + "-" + suffix, "line", "transportation", {
      "line-opacity": ramp(9, seen(0.55, 0, 0), 10, seen(0.84, 0.3, 0), 12, seen(0.96, 0.96, 0.2), 14, 1), ...paint,
    }, { filter: ["all", line, scope, filter], layout: { "line-cap": raised ? "butt" : "round", "line-join": "round", "line-sort-key": level } });
    draw("casing", street, { "line-width": width(raised ? 1.9 : 0.95), "line-color": raised ? "#514D45" : "#978C7E" });
    draw("street", street, { "line-width": width(0), "line-color": ["match", kind, fast, "#FFF2C5", main, "#FFFAE8", "#F6F1DD"] });
    draw("rail", rail, { "line-width": ramp(9, 0.45, 12, 1.35, 16, 4.2), "line-color": "#544F4A" });
    draw("sleepers", rail, { "line-width": ramp(11, 0, 14, 0.85, 16, 1.6), "line-color": "#EADFCB", "line-dasharray": [3, 3] });
  };
  // Grade by grade: a deck is whole, rail and all, before the next is drawn over it.
  roads("ground", ["all", ["!", under], ["!", bridge]], false);
  roads("bridge", ["all", bridge, ["<", level, 2]], true);
  roads("flyover", ["all", bridge, [">=", level, 2]], true);
  return layers;
}
