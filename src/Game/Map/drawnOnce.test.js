// One map, point 5 (docs/integration/one-map/drawn-once.md): under the flat map the world map draws the ground and nothing that map draws itself; any
// other game keeps every layer it had.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const scene = readFileSync(new URL("./MapScene.jsx", import.meta.url), "utf8");
const from = scene.indexOf("  if (flat) {"), to = scene.indexOf("\n  }\n", from);
const under = scene.slice(from, to), other = scene.slice(to);
const drawn = (text) => [...text.matchAll(/<([A-Z]\w+)/g)].map(([, name]) => name);

test("under the flat map there are no countries, towns, marks, people, units, fronts or old cards", () => {
  assert.ok(from > 0 && to > from);
  assert.deepEqual(drawn(under), ["SeasonLayers", "GroundIce", "WarRoomLayers", "WarRoomMarks", "TransportLayers", "SeaBattleLayers", "FrontWeatherLayers", "AirLayers", "UnitPopup"]);
  assert.match(under, /<SeasonLayers afar \/>/);
  assert.match(under, /<FrontWeatherLayers afar \/>/);
});

test("what the world map knew is read beside it, once, by the page", () => {
  const page = readFileSync(new URL("../GameUI/main.jsx", import.meta.url), "utf8"), records = readFileSync(new URL("./MapRecords.jsx", import.meta.url), "utf8");
  assert.doesNotMatch(scene, /<MapRecords/); assert.match(page, /flat\.can && <PageGuard[^>]*><Suspense[^>]*><LazyMapRecords \/>/); assert.doesNotMatch(records, /maplibre/);
});

test("any other game has every layer and card it had", () => {
  assert.deepEqual(drawn(other), ["Nations", "SeasonLayers", "IceLayers", "WarGeographyLayers", "Cities", "MarkersLayer", "LifeLayers", "WarRoomLayers", "WarRoomMarks", "FrontLayers", "WarRoomTools", "TransportLayers", "StrikeLayers", "SeaBattleLayers", "FrontWeatherLayers", "AirLayers", "Units", "FrostLayer", "GlobeEffects", "SpaceLayer", "RegionPopup", "CountryInfoPanel", "UnitPopup", "FeaturePopup"]);
  assert.doesNotMatch(other, / afar/);
});

test("in a game with the flat map the world map sleeps until something only it draws is looked at", () => {
  const needed = readFileSync(new URL("./worldMapNeeded.js", import.meta.url), "utf8");
  const needs = new Function(`return ${/needsWorldMap = ([^;]+);/.exec(needed)[1]}`)(), flat = { can: true, shown: true, ground: false };
  assert.equal(needs(flat), false); assert.equal(needs({ ...flat, ground: true }), true); assert.equal(needs({ ...flat, can: false }), true); assert.equal(needs({ ...flat, shown: false }), true);
  assert.equal(needs(flat, { units: true }), true); assert.equal(needs(flat, { room: true }), true);
  const app = readFileSync(new URL("../../App.jsx", import.meta.url), "utf8"); assert.match(app, /useWorldMapNeeded\(\) \? <WorldMap \{\.\.\.props\} \/> : null/);
});
