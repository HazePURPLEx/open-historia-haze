import test from "node:test";
import assert from "node:assert/strict";
import { createExpression, featureFilter, validateStyleMin } from "@maplibre/maplibre-gl-style-spec";
import { atlasTint, atlasWorldPaint, buildAtlasStyle } from "./buildAtlasStyle.js";

const pack = Object.freeze({ id: "atlas-isle-1", schema: "protomaps-basemaps-v4" });
const view = buildAtlasStyle({ sources: Object.freeze([pack]) });
const layer = name => view.layers.find(l => l.id === "atlas-" + pack.id + "-" + name);
const value = (exp, zoom) => createExpression(exp, "layers[0].paint.fill-opacity").value.evaluate({ zoom });
const matches = (name, properties, type = 2) =>
  featureFilter(layer(name).filter, "layers[0].filter").filter({ zoom: 15 }, { type, properties });

test("missing, disabled and unknown packs leave the base and political context", () => {
  for (const sources of [undefined, null, {}, [null, {}, { ...pack, id: " " }, { ...pack, schema: "v5" }]]) {
    const result = buildAtlasStyle({ sources });
    assert.deepEqual(result.layers, []);
    assert.ok(value(result.politicalOpacity, 16) > 0);
  }
});

test("pure, unique, flat and geometry only across repeated and adjacent sources", () => {
  const sources = [pack, pack, { ...pack, id: "atlas-coast-2" }];
  const { layers } = buildAtlasStyle({ sources });
  assert.deepEqual(layers, buildAtlasStyle({ sources }).layers);
  assert.equal(layers.length, view.layers.length * 2);
  assert.equal(new Set(layers.map(l => l.id)).size, layers.length);
  for (const l of layers) {
    assert.ok(l.id.startsWith("atlas-" + l.source + "-"));
    assert.ok(["fill", "line"].includes(l.type));
    assert.ok(["earth", "landuse", "landcover", "buildings", "water", "roads"].includes(l["source-layer"]));
  }
});

test("the pinned style spec accepts every layer and all host paint overrides", () => {
  const { relief, border, internal } = atlasWorldPaint();
  const errors = validateStyleMin({
    version: 8,
    sources: {
      [pack.id]: { type: "vector", url: "pmtiles:///assets/atlas/isle.pmtiles" },
      texture: { type: "raster", tiles: ["http://localhost/{z}/{x}/{y}.jpg"] },
      game: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
    },
    layers: [
      { id: "relief", type: "raster", source: "texture", paint: relief },
      { id: "ownership", type: "fill", source: "game", paint: { "fill-opacity": view.politicalOpacity } },
      { id: "national", type: "line", source: "game", paint: border },
      { id: "internal", type: "line", source: "game", paint: internal },
      ...view.layers,
    ],
  });
  assert.deepEqual(errors.map(e => e.message), []);
});

test("ownership fades continuously, with no time animation needed for reduced motion", () => {
  let last = 1;
  for (let z = 2.25; z <= 16; z += 0.125) {
    const alpha = value(view.politicalOpacity, z);
    assert.ok(alpha >= 0 && alpha <= last);
    last = alpha;
  }
  assert.equal(last, 0);
  assert.equal(atlasWorldPaint({ reducedMotion: true }).relief["raster-fade-duration"], 0);
  assert.equal(atlasWorldPaint({ fonts: { country: "Custom" } }).country.family, "Custom");
  assert.notEqual(atlasTint(Object.freeze([230, 90, 80])), atlasTint([80, 90, 230]));
});

test("tunnels, surface routes and raised roads use exclusive grades in draw order", () => {
  const order = ["tunnel", "ground-casing", "ground-street", "water", "bridge-casing",
    "bridge-street", "bridge-rail", "flyover-street"];
  const indices = order.map(id => view.layers.indexOf(layer(id)));
  assert.ok(indices.every((n, i) => n >= 0 && (!i || n > indices[i - 1])));
  const cases = [
    [{ is_tunnel: true, is_bridge: true }, "tunnel"], [{ is_bridge: false }, "ground-street"],
    [{ is_bridge: true }, "bridge-street"], [{ layer: "2" }, "flyover-street"],
  ];
  for (const [fields, expected] of cases) {
    assert.deepEqual(["tunnel", "ground-street", "bridge-street", "flyover-street"]
      .filter(id => matches(id, { kind: "major_road", ...fields })), [expected]);
  }
  assert.ok(matches("bridge-rail", { kind: "rail", is_bridge: true }));
  assert.ok(!matches("ground-street", { kind: "ferry" }));
});

test("building parts, points, tunnel waterways and imported names are suppressed", () => {
  assert.ok(matches("footprints", { kind: "building" }, 3));
  assert.ok(!matches("footprints", { kind: "building_part" }, 3));
  assert.ok(!matches("footprints", { kind: "building" }, 1));
  assert.ok(!matches("channel", { kind: "stream", is_tunnel: true }));
  assert.ok(!JSON.stringify(view.layers).includes('"name"'));
});

test("first loaded zoom shows water, land and main roads before the street view", () => {
  for (const id of ["earth", "landuse", "water"]) {
    assert.ok(value(layer(id).paint["fill-opacity"], 9) > 0.4, id);
  }
  const opacity = createExpression(layer("ground-street").paint["line-opacity"], "layers[0].paint.line-opacity").value;
  const at = (zoom, kind) => opacity.evaluate({ zoom }, { type: 2, properties: { kind } });
  assert.ok(at(9, "major_road") > 0.5);
  assert.equal(at(9, "minor_road"), 0);
  assert.ok(at(12, "minor_road") > 0.9);
  assert.equal(value(layer("footprints").paint["fill-opacity"], 13), 0);
  assert.ok(value(layer("footprints").paint["fill-opacity"], 16) > 0.9);
});
