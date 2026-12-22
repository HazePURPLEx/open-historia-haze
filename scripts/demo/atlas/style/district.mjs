// Invented estuary, in arbitrary 100 m units. Only the test camera coordinates are real.
// Build the same MVT layers as the pack, without network, saves or archive registration.
import { GeoJSONVT } from "@maplibre/geojson-vt";
import { fromGeojsonVt } from "@maplibre/vt-pbf";

const { sin, cos, abs, floor } = Math;
const noise = (i, j) => {
  const n = sin(i * 137.7 + j * 39.61) * 41291;
  return n - floor(n);
};
const point = (x, y) => [
  -0.106 + (x + 2.6 * sin(y / 8) + 1.7 * cos((y + x) / 6) - 0.24 * y) / 694,
  51.506 + (y + 1.9 * sin(x / 6) + 1.2 * sin((y - x) / 5) + 0.24 * x) / 1113,
];
const river = x => 0.4 * x + 5 * sin(x / 9) + 1.4 * cos(x / 4);
const strip = (a, b, f, step = 1) => Array.from({ length: floor((b - a) / step) + 1 }, (_, i) => f(a + i * step));
const box = (x, y, w, h) => [point(x, y), point(x + w, y), point(x + w, y + h), point(x, y + h)];

export function district() {
  const layers = {};
  const add = (id, kind, points, attrs = {}, line = false) => {
    (layers[id] ??= []).push({ type: "Feature", properties: { kind, ...attrs },
      geometry: line ? { type: "LineString", coordinates: points }
        : { type: "Polygon", coordinates: [[...points, points[0]]] } });
  };
  const road = (kind, path, attrs) => add("roads", kind, path, attrs, true);
  add("earth", "earth", box(-260, -225, 520, 450));
  const bank = s => strip(-185, 185, x => point(x, river(x) + s * (1.51 + 0.28 * cos(x / 4))), 0.25);
  add("water", "river", [...bank(-1), ...bank(1).reverse()]);
  for (let x = -145; x <= 145; x++) {
    const major = x % 7 === 0;
    const kind = major ? "major_road" : "minor_road";
    const y0 = river(x);
    const vertical = y => point(x, y);
    const horizontal = y => point(y, x);
    // Stagger side streets and let some end at the next avenue.
    if (major || noise(x, 1) > 0.2) road(kind, strip(-118, 118, vertical));
    if (major || noise(x, 2) > 0.32) road(kind, strip(-145, 145, horizontal));
    if (major) road(kind, strip(y0 - 2.3, y0 + 2.3, vertical, 0.2), { is_bridge: true, layer: 1 });
    if (x % 3 === 0) {
      for (let y = -111; y < 111; y += 3) {
        const n = noise(x, y);
        if (n < 0.22) add("landuse", n < 0.07 ? "wood" : "park", box(x, y, 1 + n * 7, 1.9));
        else if (n > 0.7) add("landuse", n > 0.85 ? "commercial" : "school", box(x, y, 3, 3));
      }
    }
  }
  for (let x = -150; x < 150; x += 35) {
    const y = 18 + 35 * Math.floor(noise(7, x) * 3 - 1);
    add("landuse", "park", box(x, y, 8, 5));
    add("landcover", "wood", box(x - 8, y + 1, 5, 3));
    road("path", [point(x, y), point(x + 4, y + 2), point(x + 8, y + 5)]);
  }
  for (const side of [-1, 1]) road("major_road", strip(-165, 165, x => point(x, river(x) + 2.1 * side), 0.25));
  for (const offset of [-56, -19, 13, 55]) {
    const route = t => point(offset + 0.51 * t + 4 * sin(t / 12), t);
    const track = strip(-105, 105, route, 0.5);
    road("rail", track);
    const cross = track.findIndex(([lng, lat]) => lat > 51.506 + (lng + 0.106) * 0.23);
    road("rail", track.slice(cross - 22, cross + 22), { is_bridge: true, layer: 2 });
  }
  road("major_road", [point(-4, -4), point(6, -6)], { is_tunnel: true });
  // Footprints only around the two close cameras. Keep the fixture small.
  for (let x = -9; x < 82; x++) for (let y = -8; y < 70; y++) {
    if (abs(y + 0.5 - river(x)) < 2.5 || noise(3 * floor(x / 3), 3 * floor(y / 3)) < 0.22) continue;
    const cols = 2 + floor(noise(x, y) * 4);
    for (let col = 0; col < cols; col++) {
      for (const row of [0, 1]) {
        const h = 0.18 + noise(x + row, y + col) * 0.22;
        add("buildings", "building", box(x + 0.09 + 0.84 * col / cols,
          y + (row ? 0.91 - h : 0.09), 0.84 / cols - 0.024, h));
      }
    }
  }
  const indexes = Object.entries(layers).map(([id, features]) =>
    [id, new GeoJSONVT({ type: "FeatureCollection", features }, { maxZoom: 15, indexMaxZoom: 7, tolerance: 1 })]);
  return (z, x, y) => {
    const tile = {};
    for (const [id, index] of indexes) {
      if (id === "buildings" && z < 13) continue;
      const data = index.getTile(z, x, y);
      if (data?.features.length) tile[id] = data;
    }
    return fromGeojsonVt(tile, { version: 2 });
  };
}
