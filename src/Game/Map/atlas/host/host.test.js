/*! Open Historia — Living Atlas integration checks. AGPL-3.0-or-later. */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { atlasAvailable, atlasStops, atlasView, checkLocalPack } from "./coverage.js";
import { mountAtlas } from "./mount.js";

const london = JSON.parse(readFileSync(new URL("../../../../../scripts/demo/atlas/data/london.json", import.meta.url)));
const city = [-0.12, 51.50, -0.08, 51.52];

test("only the supported flat political Earth view offers Atlas", () => {
  const settings = { builtInMap: "fault-lines-2014-v1", mode: "political", builtin: true, body: "earth" };
  assert.equal(atlasAvailable(settings), true);
  for (const change of [{ body: "moon" }, { body: "mars" }, { globe: true }, { background: {} },
    { fictional: true }, { mode: "diplomatic" }, { builtin: false }, { builtInMap: null }]) {
    assert.equal(atlasAvailable({ ...settings, ...change }), false);
  }
});

test("the entire viewport must fit before clearing political colour", () => {
  assert.equal(atlasView([london], city, 8).sources.length, 0);
  assert.equal(atlasView([london], [-1, 51.5, 0, 52], 10).inside, false);
  const view = atlasView([london], city, 16);
  assert.equal(view.inside, true);
  assert.equal(atlasStops(view.sources).at(-1)[1], 0);
  assert.ok(atlasStops([]).at(-1)[1] > 0);
});

test("a local pack needs a real partial response, exact extent and v3 header", async () => {
  const simulate = (status, bytes, data) => checkLocalPack(london, undefined, async (url, init) => {
    assert.equal(url, "/assets/atlas/london-20261221.pmtiles");
    assert.equal(init.headers.Range, "bytes=0-7");
    return new Response(data, { status, headers: { "Content-Range": "bytes 0-7/" + bytes } });
  });
  assert.equal(await simulate(206, london.bytes, "PMTiles\x03"), true);
  assert.equal(await simulate(206, london.bytes, "PMTiles\x02"), false);
  assert.equal(await simulate(206, 8, "PMTiles\x03"), false);
  assert.equal(await simulate(200, london.bytes, "<html>"), false);
});

function fixture(t) {
  let frame;
  globalThis.requestAnimationFrame = fn => { frame = fn; return 1; };
  globalThis.cancelAnimationFrame = () => { frame = null; };
  t.after(() => { delete globalThis.requestAnimationFrame; delete globalThis.cancelAnimationFrame; });
  const layers = new Map([["regions-fill", {}]]);
  const sources = new Map();
  const listeners = new Map();
  const map = {
    style: {}, bounds: city, zoom: 12, loaded: false, features: [],
    getBounds: () => ({ toArray: () => map.bounds }), getZoom: () => map.zoom,
    isStyleLoaded: () => true, isSourceLoaded: () => map.loaded, queryRenderedFeatures: () => map.features,
    getSource: id => sources.get(id), addSource: (id, spec) => sources.set(id, spec), removeSource: id => sources.delete(id),
    getLayer: id => layers.get(id), addLayer: layer => layers.set(layer.id, layer), removeLayer: id => layers.delete(id),
    getLayersOrder: () => [...layers.keys()],
    moveLayer: id => { const item = layers.get(id); layers.delete(id); layers.set(id, item); },
    on: (name, fn) => listeners.set(name, fn), off: name => listeners.delete(name),
    async tick(event = "idle", data) { await new Promise(resolve => setImmediate(resolve)); listeners.get(event)?.(data); frame?.(); },
  };
  const start = (probe = async () => true) => mountAtlas(map, { packs: [london], probe, register: () => {}, report: value => { map.state = value; } });
  return { start, map, listeners, sources };
}

test("five cycles keep existing layers, distinguish partial or sparse data and release listeners", async t => {
  const { start, map, sources, listeners } = fixture(t);
  for (let i = 0; i < 5; i++) {
    const stop = start();
    map.bounds = city;
    map.loaded = false;
    map.features = [];
    await map.tick();
    assert.equal(map.state, "loading");
    assert.equal(map.getLayersOrder().at(-1), "regions-fill");
    map.loaded = true;
    await map.tick();
    assert.equal(map.state, "sparse");
    map.features = [{}];
    await map.tick();
    assert.equal(map.state, "covered");
    map.bounds = [-1, 51.5, 0, 52];
    await map.tick("moveend");
    assert.equal(map.state, "partial");
    await map.tick("error", { sourceId: "atlas-london-20261221" });
    assert.equal(map.state, "error");
    assert.equal(sources.size, 1);
    stop();
    assert.deepEqual(map.getLayersOrder(), ["regions-fill"]);
    assert.equal(sources.size + listeners.size, 0);
  }
});

test("an absent pack or late response cannot add streets to a different game", async t => {
  const { start, map, sources } = fixture(t);
  const stop = start(async () => false);
  await map.tick();
  assert.equal(map.state, "missing");
  stop();
  let finish;
  const leave = start(() => new Promise(resolve => { finish = resolve; }));
  leave();
  finish(true);
  await map.tick();
  assert.equal(sources.size, 0);
  assert.deepEqual(map.getLayersOrder(), ["regions-fill"]);
});
