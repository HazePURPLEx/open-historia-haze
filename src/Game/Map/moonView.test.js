/*! Open Historia — the Moon view: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/Map/moonView.test.js
//
// The pure parts are run; how the map is wired to them is read from its source.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

import { MOON_BASE_LAYER_ID, moonBaseFeatures } from "./moonFeatures.js";
import { surfacePlaceOf } from "../../runtime/spaceSurface.js";
import { EARTH_RETURN_MS, MAP_BODIES, getMapBody, onEarthThen, setMapBody } from "../../runtime/mapBody.js";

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

test("the map shows the Earth, the Moon or Mars, the Earth unless another is picked", () => {
  assert.deepEqual([...MAP_BODIES], ["earth", "moon", "mars"]);
  assert.equal(getMapBody(), "earth");
  assert.equal(setMapBody("moon"), "moon");
  assert.equal(setMapBody("mars"), "mars");
  assert.equal(setMapBody("venus"), "earth", "a world the map does not have is the Earth");
});

test("wired: the Moon's own surface is the map, nothing of the Earth's is drawn on it, and the key is beside the map modes", () => {
  const world = read("./World.jsx");
  assert.match(world, /if \(onMoon\) return buildBodyStyle\(body\);/);
  assert.match(world, /const mapInstanceKey = onMoon\n\s*\? `\$\{body\}:\$\{projection\}`/, "another world is a map of its own, remounted");
  assert.match(world, /terrainEnabled && online && !effectiveCustomBg && !effectiveBgDeclared && !onMoon/, "no Earth relief on the Moon");
  assert.match(world, /url: surface\.url,\n\s*coordinates: imageQuad\(null, \{ globe: false \}\),/, "the picture is in the map's own projection, flat and globe alike");
  assert.match(world, /mars: Object\.freeze\(\{ url: "\/mars\/mars\.jpg"/);
  assert.ok(fs.existsSync(new URL("../../../public/moon/moon.jpg", import.meta.url)), "the Moon's picture ships");
  assert.ok(fs.existsSync(new URL("../../../public/moon/CREDITS.txt", import.meta.url)), "and is credited");
  assert.ok(fs.existsSync(new URL("../../../public/mars/mars.jpg", import.meta.url)), "and Mars's");
  assert.ok(fs.existsSync(new URL("../../../public/mars/CREDITS.txt", import.meta.url)), "credited too");
  const scene = read("./MapScene.jsx");
  const moon = scene.slice(scene.indexOf('if (body === "moon" || body === "mars")'), scene.indexOf("return (\n    <>\n      {fillProbeEnabled"));
  assert.match(moon, /<MoonLayer body=\{body\} \/>/);
  assert.match(moon, /<GlobeEffects active=\{isGlobe\} lit=\{false\} \/>/, "the stars, but no Earth day and night on the Moon");
  assert.doesNotMatch(moon, /<Nations|<Units|<Cities|<MarkersLayer/);
  // The space layer draws only this body's poles there (and the Moon's Earth), never the Earth's orbits.
  assert.match(moon, /<SpaceLayer active=\{isGlobe\} body=\{body\} \/>/);
  const selector = read("../GameUI/MapModeSelector.jsx");
  assert.match(selector, /\[\["moon", "Moon", "The Moon", MoonIcon\], \["mars", "Mars", "Mars", MarsIcon\]\]/);
  assert.match(selector, /onClick=\{\(\) => setMapBody\(body === key \? "earth" : key\)\}/);
  assert.match(selector, /const setMode = \(mode\) => \{\n\s*setMapBody\("earth"\);/, "the Earth's maps take the map back from the Moon");
  const layer = read("./MoonLayer.jsx");
  assert.match(layer, /onFeatureSelected\(\{ source: "marker"/, "a base opens its card as any structure does");
});

test("each base claims a circle round it, larger once working and larger again for a strategic one; two powers' overlap is contested and striped", async () => {
  const { CLAIM_KM, MOON_RADIUS_KM, claimRadiusKm, claimRing, contestedRing, hatchLines, moonClaimFeatures } = await import("./moonFeatures.js");
  assert.equal(claimRadiusKm(base("a", { status: "under_construction" })), CLAIM_KM.building);
  assert.equal(claimRadiusKm(base("a")), CLAIM_KM.active);
  assert.equal(claimRadiusKm(base("a", { strategic: true })), CLAIM_KM.active + CLAIM_KM.strategic);
  // A ring is its radius from its base all round.
  const ring = claimRing([10, -65], 160);
  const angle = (a, b) => {
    const r = Math.PI / 180;
    const h = Math.sin(((b[1] - a[1]) * r) / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(((b[0] - a[0]) * r) / 2) ** 2;
    return 2 * Math.asin(Math.sqrt(h));
  };
  for (const place of ring) assert.ok(Math.abs(angle([10, -65], place) * MOON_RADIUS_KM - 160) < 0.5);
  // Two that meet share ground; two far apart do not.
  const near = { centre: [5, -66], km: 250 };
  assert.ok(contestedRing(near, { centre: [14, -63], km: 160 }));
  assert.equal(contestedRing(near, { centre: [120, -20], km: 160 }), null);
  const markers = [
    base("Selene", { surface: { lng: 5, lat: -66 }, strategic: true }),
    base("Artemis", { ownerCode: "United States", surface: { lng: 14, lat: -63 } }),
    base("Second", { surface: { lng: 7, lat: -65 } }),
    base("Far", { ownerCode: "Celestial Republic", surface: { lng: -120, lat: -60 } }),
    base("Nobody's", { ownerCode: "", surface: { lng: 6, lat: -65 } }),
  ];
  const { claims, contested } = moonClaimFeatures(markers, () => "rgb(1, 2, 3)");
  assert.deepEqual(claims.features.map((feature) => feature.properties.id), ["Selene", "Artemis", "Second", "Far"], "one without an owner claims nothing");
  const areas = contested.features.filter((feature) => feature.geometry.type === "Polygon");
  assert.equal(areas.length, 2, "Selene and Second each meet Artemis; a power's own claims never contest each other");
  assert.ok(areas.every((feature) => /United States/.test(feature.properties.owners)));
  assert.ok(contested.features.some((feature) => feature.geometry.type === "MultiLineString" && feature.properties.hatch === 1), "striped");
  assert.ok(hatchLines(areas[0].geometry.coordinates[0]).length > 2);
});

test("Mars: its bases and claims are drawn on it as the Moon's are on the Moon, on its own larger globe", async () => {
  const { moonClaimFeatures, BODY_RADIUS_KM } = await import("./moonFeatures.js");
  const mars = (id, extra = {}) => ({ ...base(id), kind: "mars base", ...extra });
  const markers = [mars("Ares", { surface: { lng: 10, lat: 5 } }), mars("Olympus", { ownerCode: "United States", surface: { lng: 13, lat: 6 } }), base("Selene")];
  assert.deepEqual(moonBaseFeatures(markers, undefined, "mars").features.map((feature) => feature.properties.name), ["Ares", "Olympus"]);
  assert.deepEqual(moonBaseFeatures(markers).features.map((feature) => feature.properties.name), ["Selene"], "the Moon's own, on the Moon");
  const { claims, contested } = moonClaimFeatures(markers, undefined, "mars");
  assert.equal(claims.features.length, 2);
  assert.ok(contested.features.length > 0, "3° apart on Mars, about 180 km, the two 160 km claims meet");
  assert.ok(BODY_RADIUS_KM.mars > BODY_RADIUS_KM.moon);
});

// "the claims are hard to see on Mars" and "can the Game Master put a base where he clicks" (2026-12-07).
test("a claim's edge has a pale line under it, and the Game Master's click on the Moon or Mars places a base there", () => {
  const layer = read("./MoonLayer.jsx");
  const halo = layer.indexOf('id="moon-claims-halo"');
  assert.ok(halo > 0 && halo < layer.indexOf('id="moon-claims-edge"'), "under the edge");
  assert.match(layer, /if \(interceptBodyClick\(\{ lngLat: event\.lngLat, body \}\)\) return;/);
  const cheats = read("../GameUI/cheats.jsx");
  assert.match(cheats, /if \(props\?\.body && !offEarthRef\.current\) return false;/, "no other tool takes a click off the Earth");
  assert.match(cheats, /\.\.\.\(props\.body \? \{ surface: \{ lng, lat \} \} : \{\}\)/);
  assert.match(cheats, /\}, \{ offEarth: Boolean\(onBody\) \}\);/);
});

// "the event camera on the Moon or Mars" (2026-12-07): an event's own camera does not fly the Moon's
// view to a place on the Earth; a place the player asks to see takes the map back to the Earth first.
test("the event camera stays still off the Earth, and a place asked for goes back to the Earth first", async () => {
  setMapBody("moon");
  let flown = 0;
  assert.equal(onEarthThen(() => { flown += 1; }), undefined);
  assert.equal(getMapBody(), "earth");
  assert.equal(flown, 0, "not before the Earth is back");
  await new Promise((resolve) => setTimeout(resolve, EARTH_RETURN_MS + 20));
  assert.equal(flown, 1);
  onEarthThen(() => { flown += 1; });
  assert.equal(flown, 2, "on the Earth already: at once");
  const time = read("../GameUI/time.jsx");
  assert.match(time, /if \(getMapBody\(\) !== "earth"\) \{\s*if \(!asked \|\| !bounds\) return;/);
  assert.match(read("../GameUI/search.jsx"), /onEarthThen\(\(\) => \{/);
});
