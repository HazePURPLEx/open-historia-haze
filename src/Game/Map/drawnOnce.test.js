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
  assert.deepEqual(drawn(under), ["MapFillProbe", "MapRecords", "SeasonLayers", "GroundIce", "WarRoomLayers", "WarRoomMarks", "TransportLayers", "StrikeLayers", "SeaBattleLayers", "FrontWeatherLayers", "AirLayers", "UnitPopup"]);
  assert.match(under, /<SeasonLayers afar \/>/);
  assert.match(under, /<FrontWeatherLayers afar \/>/);
});

test("any other game has every layer and card it had", () => {
  assert.deepEqual(drawn(other), ["MapFillProbe", "Nations", "SeasonLayers", "IceLayers", "WarGeographyLayers", "Cities", "MarkersLayer", "LifeLayers", "WarRoomLayers", "WarRoomMarks", "FrontLayers", "WarRoomTools", "TransportLayers", "StrikeLayers", "SeaBattleLayers", "FrontWeatherLayers", "AirLayers", "Units", "FrostLayer", "GlobeEffects", "SpaceLayer", "RegionPopup", "CountryInfoPanel", "UnitPopup", "FeaturePopup"]);
  assert.doesNotMatch(other, / afar/);
});
