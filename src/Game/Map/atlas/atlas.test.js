/*! Open Historia — tests of the Living Atlas. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import test from "node:test";
import { expression, latest, validateStyleMin } from "@maplibre/maplibre-gl-style-spec";
import { COUNTRY_STOPS, atlasWorldPaint, deepened } from "./style/buildAtlasStyle.js";
import { STREETS_FROM, streetLayers } from "./style/streets.js";
import { HEIGHTS_SOURCE, STREETS_SOURCE, STREETS_URL, atlasAvailable } from "./host/source.js";
import { mountAtlas } from "./host/mount.js";

globalThis.requestAnimationFrame ??= (fn) => setTimeout(fn, 0);
globalThis.cancelAnimationFrame ??= (id) => clearTimeout(id);
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

// As much of MapLibre's map as the Atlas asks for.
function fakeMap(zoom = 13) {
  const layers = [], sources = new Map(), heard = new Map();
  return {
    style: {}, zoom, layers, sources,
    getZoom: () => zoom, isStyleLoaded: () => true, isSourceLoaded: () => true,
    getLayer: (id) => layers.find((layer) => layer.id === id),
    addLayer(layer) { assert.ok(!layer.source || sources.has(layer.source), layer.id); layers.push(layer); },
    removeLayer(id) { layers.splice(layers.findIndex((layer) => layer.id === id), 1); },
    getSource: (id) => sources.get(id), addSource: (id, source) => sources.set(id, source), removeSource: (id) => sources.delete(id),
    getStyle: () => ({ layers }), getLayersOrder: () => layers.map(({ id }) => id), moveLayer() {},
    on: (name, fn) => heard.set(name, fn), off: (name, fn) => heard.get(name) === fn && heard.delete(name),
    fire: (name, event) => heard.get(name)?.(event), heard,
  };
}
const mounted = (options = {}, map = fakeMap(options.zoom)) => {
  const states = [], events = new EventTarget();
  let online = options.online ?? true;
  const unmount = mountAtlas(map, { heightTiles: "https://example.test/{z}/{x}/{y}.png", reducedMotion: false,
    report: (state) => states.push(state), isOnline: () => online, events });
  return { map, states, unmount, network(on) { online = on; events.dispatchEvent(new Event(on ? "online" : "offline")); } };
};

test("every layer is one MapLibre takes, and the streets carry no names and no borders", async () => {
  const { map, unmount } = mounted();
  await tick();
  const errors = validateStyleMin({ version: 8, sources: Object.fromEntries(map.sources), layers: map.layers });
  assert.deepEqual(errors.map(({ message }) => message), []);
  const streets = streetLayers("s");
  assert.ok(streets.every(({ type }) => type !== "symbol"));
  const read = new Set(streets.map((layer) => layer["source-layer"]));
  assert.ok(!read.has("boundary") && !read.has("place") && !read.has("poi"));
  unmount();
});

test("the water is over the countries from the first zoom, and the streets only close in", () => {
  const layers = streetLayers("s");
  assert.equal(layers.find(({ id }) => id === "atlas-water").minzoom, 0);
  assert.ok(layers.filter((layer) => layer["source-layer"] === "transportation").every(({ minzoom }) => minzoom >= STREETS_FROM));
});

test("a country's colour is deepened in range, and what is clear stays clear", () => {
  const paint = (color) => {
    const made = expression.createExpression(deepened(["literal", color]), latest.paint_fill["fill-color"]);
    assert.equal(made.result, "success");
    return made.value.evaluate({ zoom: 3 }, { type: 3, properties: {} });
  };
  const spread = ({ r, g, b }) => Math.max(r, g, b) - Math.min(r, g, b);
  assert.ok(spread(paint("#8a7f99")) > (0x99 - 0x7f) / 255);
  assert.ok(paint("#ff0000").r <= 1);
  assert.equal(paint("rgba(0, 0, 0, 0)").a, 0);
});

test("the countries' colours are strong from afar, gone among streets, and stay where there are none", () => {
  assert.ok(COUNTRY_STOPS.streets[0][1] >= 0.7);
  assert.equal(COUNTRY_STOPS.streets.at(-1)[1], 0);
  assert.ok(COUNTRY_STOPS.world.at(-1)[1] >= 0.4);
  assert.equal(atlasWorldPaint({ online: true }).relief["raster-opacity"], 0);
});

test("streets come from one address with no key, for the whole world", async () => {
  const { map, states, unmount } = mounted();
  await tick();
  assert.deepEqual(map.getSource(STREETS_SOURCE), { type: "vector", url: STREETS_URL });
  assert.equal(states.at(-1), "streets");
  unmount();
  assert.deepEqual([map.layers.length, map.sources.size, map.heard.size], [0, 0, 0]);
});

test("streets that cannot be had leave the world map, and come back with the network", async () => {
  const { map, states, unmount, network } = mounted();
  await tick();
  map.fire("error", { sourceId: STREETS_SOURCE, error: new Error("Failed to fetch") });
  await tick();
  assert.equal(states.at(-1), "offline");
  assert.deepEqual(map.layers.map(({ id }) => id), ["atlas-ocean", "atlas-relief"]);
  network(true);
  await tick();
  assert.equal(states.at(-1), "streets");
  network(false);
  await tick();
  assert.equal(states.at(-1), "offline");
  assert.equal(map.getSource(STREETS_SOURCE), undefined);
  unmount();
});

test("one missing tile, or another source's fault, is not offline", async () => {
  const { map, states, unmount } = mounted();
  await tick();
  map.fire("error", { sourceId: STREETS_SOURCE, tile: {}, error: { status: 404 } });
  map.fire("error", { sourceId: HEIGHTS_SOURCE, error: new Error("Failed to fetch") });
  await tick();
  assert.equal(states.at(-1), "streets");
  unmount();
});

test("begun with no network, nothing is asked of it", async () => {
  const { map, states, unmount } = mounted({ online: false });
  await tick();
  assert.equal(states.at(-1), "offline");
  assert.deepEqual([...map.sources.keys()], ["atlas-relief"]);
  unmount();
});

test("offered on the flat political Earth alone", () => {
  const earth = { builtInMap: "fault-lines-2014-v1", fictional: false, background: false, globe: false, body: "earth", mode: "political", builtin: true };
  assert.equal(atlasAvailable(earth), true);
  for (const change of [{ fictional: true }, { background: true }, { globe: true }, { body: "mars" }, { mode: "diplomatic" }, { builtInMap: null }]) {
    assert.equal(atlasAvailable({ ...earth, ...change }), false);
  }
});
