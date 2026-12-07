/*! Open Historia — the Moon view: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Map/moonView.test.js
//
// The pure parts are run; how the map is wired to them is read from its source.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { MOON_BASE_LAYER_ID, moonBaseFeatures } from "./moonFeatures.js";
import { surfacePlaceOf } from "../../runtime/spaceSurface.js";
import { MAP_BODIES, getMapBody, setMapBody } from "../../runtime/mapBody.js";

const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const base = (id, extra = {}) => ({ id, name: id, kind: "moon base", family: "space", ownerCode: "New Republica", lng: -118, lat: 34, status: "active", ...extra });

test("the Moon view draws the world's Moon bases where they stand on the Moon, and nothing else", () => {
  const data = moonBaseFeatures([
    base("Selene"),
    base("Building", { status: "under_construction" }),
    base("Plan", { status: "planned" }),
    base("Gone", { status: "destroyed" }),
    { id: "sat", name: "Aether-1", kind: "satellite", family: "space", lng: 1, lat: 1 },
    { id: "hq", name: "HQ", kind: "military base", lng: 1, lat: 1 },
  ], () => "rgb(1, 2, 3)");
  assert.deepEqual(data.features.map((feature) => feature.properties.name), ["Selene", "Building"]);
  assert.deepEqual(data.features[0].geometry.coordinates, [surfacePlaceOf(base("Selene")).lng, surfacePlaceOf(base("Selene")).lat]);
  assert.equal(data.features[0].properties.rgb, "rgb(1, 2, 3)");
  assert.equal(data.features[1].properties.faint, 1, "one still being built is fainter");
  assert.ok(MOON_BASE_LAYER_ID);
});

test("the map shows the Earth or the Moon, the Earth unless the Moon is picked", () => {
  assert.deepEqual([...MAP_BODIES], ["earth", "moon"]);
  assert.equal(getMapBody(), "earth");
  assert.equal(setMapBody("moon"), "moon");
  assert.equal(setMapBody("mars"), "earth", "a world the map does not have is the Earth");
});

test("wired: the Moon's own surface is the map, nothing of the Earth's is drawn on it, and the key is beside the map modes", () => {
  const world = read("./World.jsx");
  assert.match(world, /if \(onMoon\) return buildMoonStyle\(\);/);
  assert.match(world, /const mapInstanceKey = onMoon\n\s*\? `moon:\$\{projection\}`/, "another world is a map of its own, remounted");
  assert.match(world, /terrainEnabled && online && !effectiveCustomBg && !effectiveBgDeclared && !onMoon/, "no Earth relief on the Moon");
  assert.match(world, /url: MOON_IMAGE_URL,\n\s*coordinates: imageQuad\(null, \{ globe: false \}\),/, "the picture is in the map's own projection, flat and globe alike");
  assert.ok(fs.existsSync(new URL("../../../public/moon/moon.jpg", import.meta.url)), "the Moon's picture ships");
  assert.ok(fs.existsSync(new URL("../../../public/moon/CREDITS.txt", import.meta.url)), "and is credited");
  const scene = read("./MapScene.jsx");
  const moon = scene.slice(scene.indexOf('if (body === "moon")'), scene.indexOf("return (\n    <>\n      {fillProbeEnabled"));
  assert.match(moon, /<MoonLayer \/>/);
  assert.match(moon, /<GlobeEffects active=\{isGlobe\} lit=\{false\} \/>/, "the stars, but no Earth day and night on the Moon");
  assert.doesNotMatch(moon, /<Nations|<Units|<Cities|<MarkersLayer|<SpaceLayer/);
  const selector = read("../GameUI/MapModeSelector.jsx");
  assert.match(selector, /onClick=\{\(\) => setMapBody\(onMoon \? "earth" : "moon"\)\}/);
  assert.match(selector, /const setMode = \(mode\) => \{\n\s*setMapBody\("earth"\);/, "the Earth's maps take the map back from the Moon");
  const layer = read("./MoonLayer.jsx");
  assert.match(layer, /onFeatureSelected\(\{ source: "marker"/, "a base opens its card as any structure does");
});
