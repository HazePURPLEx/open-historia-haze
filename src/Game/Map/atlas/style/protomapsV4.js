/*! Open Historia — Living Atlas cartography, AGPL-3.0-or-later. */
// Restrict the adapter to geometry. No external place, POI, address or boundary layers.
export function protomapsV4(source, ramp) {
  const layers = [];
  const add = (name, type, dataset, paint, filter, minzoom = 9, layout) => {
    layers.push({
      id: "atlas-" + source.id + "-" + name, type, source: source.id,
      "source-layer": dataset, minzoom, paint,
      ...(filter && { filter }), ...(layout && { layout }),
    });
  };
  const kind = ["get", "kind"];
  const polygon = ["==", ["geometry-type"], "Polygon"];
  const line = ["==", ["geometry-type"], "LineString"];
  const water = "#237E9C";
  const land = ramp(9, 0.58, 10, 0.8, 11.5, 1);
  const nature = ["match", kind,
    ["wood", "forest"], "#567C53", ["scrub", "orchard"], "#75965C",
    ["grass", "grassland", "meadow", "park", "garden", "recreation_ground", "golf_course",
      "nature_reserve", "cemetery", "national_park", "pitch"], "#8AAB67",
    ["sand", "beach"], "#E6D5A6", ["industrial", "commercial", "railway"], "#B6ACA1",
    "residential", "#C6BBAA",
    ["school", "university", "hospital"], "#CCB4A1", "rgba(0,0,0,0)"];
  add("earth", "fill", "earth", { "fill-color": ramp(9, "#D8D0BC", 12, "#C7BCAB", 15, "#D8D0BC"), "fill-opacity": land }, polygon);
  for (const dataset of ["landcover", "landuse"]) {
    add(dataset, "fill", dataset, { "fill-color": nature, "fill-opacity": ramp(9, 0.48, 10, 0.72, 12, 0.96) }, polygon);
  }
  add("footprints", "fill", "buildings", {
    "fill-color": "#AC9F90", "fill-outline-color": "#938677",
    "fill-opacity": ramp(13, 0, 14, 0.58, 15.5, 0.96),
  }, ["all", polygon, ["==", kind, "building"]], 13);

  const flag = key => ["in", ["to-string", ["get", key]], ["literal", ["true", "yes", "1"]]];
  const rail = ["==", kind, "rail"];
  const street = ["in", kind, ["literal", ["highway", "major_road", "minor_road", "path", "other"]]];
  const level = ["to-number", ["get", "layer"], 0];
  const tunnel = flag("is_tunnel");
  const bridge = ["all", ["!", tunnel], ["any", flag("is_bridge"), [">", level, 0]]];
  const width = extra => {
    const size = (express, main, local, path) => ["match", kind,
      "highway", express + extra, "major_road", main + extra,
      "minor_road", local + extra, path + extra];
    return ramp(9, size(1.2, 0.8, 0, 0), 12, size(2.85, 2.1, 1.02, 0.32),
      14, size(5, 3.9, 1.95, 0.85), 16, size(13, 10, 6, 2.5));
  };
  const roads = (name, scope, raised) => {
    const draw = (suffix, filter, paint) => add(name + "-" + suffix, "line", "roads", {
      "line-opacity": ramp(9, ["match", kind, ["highway", "major_road", "rail"], 0.68, 0],
        10, ["match", kind, ["highway", "major_road", "rail"], 0.84, 0],
        12, ["match", kind, ["path", "other"], 0.2, 0.96], 14, 1),
      ...paint,
    }, ["all", line, scope, filter], 9, {
      "line-cap": raised ? "butt" : "round", "line-join": "round", "line-sort-key": level,
    });
    draw("casing", street, { "line-width": width(raised ? 1.9 : 0.95),
      "line-color": raised ? "#514D45" : "#978C7E" });
    draw("street", street, { "line-width": width(0),
      "line-color": ["match", kind, "highway", "#FFF2C5", "major_road", "#FFFAE8", "#F6F1DD"] });
    draw("rail", rail, { "line-width": ramp(9, 0.45, 12, 1.35, 16, 4.2), "line-color": "#544F4A" });
    draw("sleepers", rail, { "line-width": ramp(11, 0, 14, 0.85, 16, 1.6),
      "line-color": "#EADFCB", "line-dasharray": [3, 3] });
  };
  add("tunnel", "line", "roads", {
    "line-color": "#877F76", "line-width": ramp(11, 0, 13, 1.1, 16, 3),
    "line-opacity": 0.6, "line-dasharray": [2, 2],
  }, ["all", line, tunnel, ["any", rail, street]], 11);
  roads("ground", ["all", ["!", tunnel], ["!", bridge]], false);
  add("bank", "line", "water", {
    "line-color": "#E6D7AD", "line-width": ramp(9, 0, 12, 2.5, 16, 5),
  }, polygon);
  add("water", "fill", "water", { "fill-color": water, "fill-opacity": ramp(9, 0.84, 10, 1) }, polygon);
  add("shore", "line", "water", {
    "line-color": "#55A5AE", "line-width": ramp(9, 0, 12, 1.6, 16, 4),
    "line-opacity": ramp(9, 0, 12, 0.58), "line-blur": 1.2,
  }, polygon);
  add("channel", "line", "water", {
    "line-color": water, "line-width": ramp(9, 0, 12, 1, 16, 5),
  }, ["all", line, ["!", tunnel]]);
  add("pier", "fill", "landuse", { "fill-color": "#CEBFA7" }, ["all", polygon, ["==", kind, "pier"]], 12);
  // Complete a deck (including rail) before drawing the next grade over it.
  roads("bridge", ["all", bridge, ["<", level, 2]], true);
  roads("flyover", ["all", bridge, [">=", level, 2]], true);
  return layers;
}
