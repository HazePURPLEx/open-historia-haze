import test from "node:test";
import assert from "node:assert/strict";
import { isAtlasPack, resolveAtlasSource } from "./resolveAtlasSource.js";
import { fixture } from "../../../../../scripts/demo/atlas/data/fixture.js";
import london from "../../../../../scripts/demo/atlas/data/london.json" with { type: "json" };

const resolve = (packs, viewport = [1, 1, 2, 2], zoom = 14) =>
  resolveAtlasSource({ packs, viewport, zoom, enabled: true });

test("disabled, absent and malformed registrations safely return no sources", () => {
  assert.equal(resolveAtlasSource().state, "off");
  assert.equal(resolveAtlasSource({ enabled: false, packs: [london] }).state, "off");
  assert.equal(resolve([]).state, "missing");
  for (const packs of [null, {}, [null], [false], [{}]]) {
    assert.deepEqual(resolve(packs), { state: "error", sources: [], reason: "invalid-packs" });
  }
});

test("reject untrusted paths, HTML, metadata, bounds, placeholder sizes and digests", () => {
  const bad = [
    { version: 2 }, { schema: "unknown" }, { revision: "<build>" }, { bytes: 0 }, { bytes: Infinity },
    { bytes: 129.5 }, { sha256: "0".repeat(64) }, { sha256: "abc" }, { sha256: "CD".repeat(32) },
    { assetKey: "https://example.org" }, { id: "../x", assetKey: "../x-20261221" },
    { attribution: "" }, { attribution: london.attribution + "<script>" },
    { bounds: [2, 1, 1, 2] }, { bounds: [-190, 1, 4, 2] }, { bounds: [1, 1, 2, 90] },
    { bounds: Array(4) }, { bounds: [1, 1, 2, NaN] }, { minZoom: 16 }, { maxZoom: 16 },
    { minZoom: 1.2 }, { minZoom: -1 },
  ];
  for (const patch of bad) assert.equal(isAtlasPack({ ...london, ...patch }), false, JSON.stringify(patch));
});

test("London overzooms at street scale, returns only local fields and copies bounds", () => {
  const pack = Object.freeze({ ...london, bounds: Object.freeze([...london.bounds]), url: "https://invalid" });
  const result = resolve([pack], [-0.06, 51.54, -0.05, 51.55], 16);
  assert.deepEqual(result, { state: "ready", sources: [{
    id: "atlas-london-20261221", url: "pmtiles:///assets/atlas/london-20261221.pmtiles",
    bounds: london.bounds, minZoom: 9, maxZoom: 15, schema: london.schema, attribution: london.attribution,
  }], reason: null });
  assert.notEqual(result.sources[0].bounds, pack.bounds);
});

test("uncovered, touching, partial and invalid cameras", () => {
  assert.equal(resolve([london]).state, "missing");
  assert.equal(resolve([london], [-1, 51, -0.35, 52]).state, "missing");
  assert.equal(resolve([london], [-1, 51, 1, 52], 8.99).state, "missing");
  assert.equal(resolve([london], [-1, 51, 1, 52], 9).state, "ready");
  for (const bounds of [[], null, [1, 2, 1, 3], [1, 5, 2, 4], [0, NaN, 1, 2]]) {
    assert.equal(resolve([london], bounds).state, "error");
  }
  assert.equal(resolve([london], london.bounds, NaN).state, "error");
});

test("latest registration wins before intersection and conflicting bytes fail closed", () => {
  const a = fixture(), newer = fixture("island", a.bounds, "20260202");
  for (const order of [[a, newer, newer], [newer, a]]) {
    assert.deepEqual(resolve(order).sources.map(s => s.id), ["atlas-island-20260202"]);
  }
  assert.equal(resolve([a, { ...newer, bounds: [4, 4, 5, 5] }]).state, "missing");
  assert.equal(resolve([a, { ...a, bytes: 55555 }]).state, "error");
  assert.equal(resolve([a, { ...newer, sha256: "bad" }]).state, "ready");
});

test("no duplicate road tiles at shared edges, deterministic winner and distinct tile-aligned packs", () => {
  const left = fixture("a"), right = fixture("b", [2, 1, 3, 2]);
  for (const order of [[left, right], [right, left]]) {
    assert.deepEqual(resolve(order, [1, 1, 3, 2]).sources.map(s => s.id), ["atlas-a-20260101"]);
    assert.deepEqual(resolve(order, [1.9, 1, 3, 2]).sources.map(s => s.id), ["atlas-b-20260101"]);
  }
  assert.equal(resolve([left, fixture("copy")]).sources.length, 1);
  const pair = [fixture("west", [-1, 1, 0, 2]), fixture("east", [0, 1, 1, 2])];
  assert.equal(resolve(pair, [-1, 1, 1, 2]).sources.length, 2);
});

test("wrapped, unwrapped, repeated and whole world queries select each source once", () => {
  const packs = [fixture("a", [179, -18, 180, -17]), fixture("b", [-180, -18, -179, -17]), london];
  for (const [west, east] of [[179, -179], [179, 181], [-181, -179], [539, 541]]) {
    assert.equal(resolve(packs, [west, -18, east, -17]).sources.length, 2);
  }
  assert.equal(resolve(packs, [-400, -90, 400, 90]).sources.length, 3);
});
