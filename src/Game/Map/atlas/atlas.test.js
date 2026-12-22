/*! Open Historia — tests of the Living Atlas. AGPL-3.0-or-later. */
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { expression, latest, validateStyleMin } from "@maplibre/maplibre-gl-style-spec";
import { COUNTRY_STOPS, atlasWorldPaint, deepened } from "./style/buildAtlasStyle.js";
import { STREETS_FROM, streetLayers } from "./style/streets.js";
import { FAR_SOURCE, HEIGHTS_SOURCE, STREETS_SOURCE, STREETS_URL, atlasAvailable } from "./host/source.js";
import { mountAtlas } from "./host/mount.js";

globalThis.requestAnimationFrame ??= (fn) => setTimeout(fn, 0);
globalThis.cancelAnimationFrame ??= (id) => clearTimeout(id);
const tick = (ms = 5) => new Promise((resolve) => setTimeout(resolve, ms));

// As much of MapLibre's map as the Atlas asks for.
function fakeMap(zoom = 13) {
  const layers = [], sources = new Map(), heard = new Map();
  return {
    style: {}, zoom, layers, sources,
    loaded: true, setZoom(next) { zoom = next; },
    getZoom: () => zoom, isStyleLoaded: () => true, isSourceLoaded() { return this.loaded; },
    getLayer: (id) => layers.find((layer) => layer.id === id),
    addLayer(layer) { assert.ok(!layer.source || sources.has(layer.source), layer.id); layers.push(layer); },
    removeLayer(id) { layers.splice(layers.findIndex((layer) => layer.id === id), 1); },
    getSource: (id) => sources.get(id), addSource: (id, source) => sources.set(id, source), removeSource: (id) => sources.delete(id),
    getLayoutProperty: (id, name) => layers.find((layer) => layer.id === id)?.layout?.[name],
    setLayoutProperty(id, name, value) { const layer = layers.find((one) => one.id === id); layer.layout = { ...layer.layout, [name]: value }; },
    getStyle: () => ({ layers }), getLayersOrder: () => layers.map(({ id }) => id), moveLayer() {},
    on: (name, fn) => heard.set(name, fn), off: (name, fn) => heard.get(name) === fn && heard.delete(name),
    fire: (name, event) => heard.get(name)?.(event), heard,
  };
}
const mounted = (options = {}, map = fakeMap(options.zoom)) => {
  const states = [], events = new EventTarget();
  let online = options.online ?? true;
  const answer = { ok: true, asked: 0 };
  const unmount = mountAtlas(map, { ask: async () => { answer.asked += 1; return answer.ok; }, silence: 40, late: 10, retryAfter: 30, heightTiles: "https://example.test/{z}/{x}/{y}.png", reducedMotion: false,
    report: (state) => states.push(state), isOnline: () => online, events });
  return { map, states, unmount, answer, network(on) { online = on; events.dispatchEvent(new Event(on ? "online" : "offline")); } };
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

test("the far heights lie under the near ones, so a tile not yet come is never the deep sea's colour", async () => {
  const { map, unmount } = mounted();
  await tick();
  const ids = map.layers.map(({ id }) => id), after = (one, two) => assert.ok(ids.indexOf(one) >= 0 && ids.indexOf(one) < ids.indexOf(two), `${one} under ${two}`);
  after("atlas-ocean", "atlas-heights-far");
  after("atlas-heights-far", "atlas-heights");
  after("atlas-water", "atlas-depths-far");
  after("atlas-depths-far", "atlas-depths");
  after("atlas-depths-far", "atlas-caspian");
  const far = map.getSource(FAR_SOURCE), near = map.getSource(HEIGHTS_SOURCE);
  assert.deepEqual(far.tiles, near.tiles);
  // The whole of it, levels 0 to 3, has to fit in the cache of a small window (MapLibre: tiles in view, times five).
  assert.ok(far.maxzoom <= 3);
  // Too coarse for a steep coast close in.
  assert.equal(atlasWorldPaint().depthsFar["color-relief-opacity"].at(-1), 0);
  unmount();
});

test("the usual map's pictures, hidden under the Atlas, are not fetched while it is on, and come back after", async () => {
  const map = fakeMap();
  map.sources.set("photo", { type: "raster" });
  map.layers.push({ id: "photo", type: "raster", source: "photo" }, { id: "off", type: "raster", source: "photo", layout: { visibility: "none" } });
  const { unmount, network } = mounted({}, map);
  const seen = (id) => map.getLayoutProperty(id, "visibility");
  await tick();
  assert.equal(seen("photo"), "none");
  assert.notEqual(seen("atlas-heights-far"), "none");
  network(false);
  await tick();
  assert.equal(seen("photo"), "none");
  unmount();
  assert.equal(seen("photo"), "visible");
  assert.equal(seen("off"), "none");
});

test("until the water comes, shallow sea is sea and low ground is ground", () => {
  const made = expression.createExpression(atlasWorldPaint().heightsFar["color-relief-color"], "paint.color-relief-color", latest["paint_color-relief"]["color-relief-color"]);
  assert.equal(made.result, "success");
  const at = (elevation) => made.value.evaluate({ zoom: 3, elevation });
  assert.ok(at(-100).b > at(-100).r);
  assert.ok(at(-5).r > at(-5).b);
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

test("a tile or two lost are gaps; three in a row are the network", async () => {
  const { map, states, unmount } = mounted();
  const drop = () => map.fire("error", { sourceId: STREETS_SOURCE, tile: {}, error: new Error("Failed to fetch") });
  await tick();
  drop(); drop();
  map.fire("sourcedata", { sourceId: STREETS_SOURCE, tile: {} });
  drop(); drop();
  await tick();
  assert.equal(states.at(-1), "streets");
  drop();
  await tick();
  assert.equal(states.at(-1), "offline");
  unmount();
});

test("a server that never answers is offline, and one that is slow is not", async () => {
  const slow = fakeMap();
  slow.loaded = false;
  const waiting = mounted({}, slow);
  for (let i = 0; i < 5; i += 1) { await tick(20); slow.fire("sourcedata", { sourceId: STREETS_SOURCE, tile: {} }); }
  assert.equal(waiting.states.at(-1), "loading");
  slow.loaded = true;
  slow.fire("idle");
  await tick();
  assert.equal(waiting.states.at(-1), "streets");
  waiting.unmount();
  const dead = fakeMap();
  dead.loaded = false;
  const { states, answer, unmount } = mounted({}, dead);
  answer.ok = false;
  await tick(80);
  assert.equal(states.at(-1), "offline");
  unmount();
});

test("asked again, the world map stays up until there is an answer", async () => {
  const { map, states, answer, unmount } = mounted();
  await tick();
  answer.ok = false;
  map.fire("error", { sourceId: STREETS_SOURCE, error: new Error("Failed to fetch") });
  await tick(60);
  assert.ok(answer.asked >= 1);
  assert.deepEqual([...new Set(states.slice(states.indexOf("offline")))], ["offline"]);
  answer.ok = true;
  await tick(150);
  assert.equal(states.at(-1), "streets");
  unmount();
});

test("zoomed in before the streets have come, the countries' colours are asked back", async () => {
  const map = fakeMap(4);
  const { states, unmount } = mounted({}, map);
  await tick();
  assert.equal(states.at(-1), "world");
  map.loaded = false;
  map.setZoom(13);
  map.fire("moveend");
  await tick(25);
  assert.equal(states.at(-1), "loading");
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

test("whose maps they are: on the map for five seconds, and always in Settings", async () => {
  const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
  const credits = await read("./host/AtlasCredits.jsx");
  for (const owed of ["https://www.openstreetmap.org/copyright", "© OpenStreetMap contributors", "https://www.openmaptiles.org/", "© OpenMapTiles"]) {
    assert.ok(credits.includes(owed), owed);
  }
  const control = await read("./host/AtlasControl.jsx");
  assert.match(control, /CREDIT_MS = 5000/);
  assert.match(control, /<AtlasCredits \/>/);
  assert.match(await read("../../GameUI/settings.jsx"), /<AtlasCredits \/>/);
});
