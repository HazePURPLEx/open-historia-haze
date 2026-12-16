import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cityPlacer } from "./promptContext.js";

// HazePURPLEx's log, 2026-12-08: a skip with lookups asked find_city for 16 cities, four rounds of four, to learn
// which region each was in and who held it, each round sending the whole prompt again (656,000 tokens for one week).
// The city list now says it.
const square = (west, south, east, north) => ({ type: "Polygon", coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]] });
const shapes = { type: "FeatureCollection", features: [
  { type: "Feature", properties: { id: "tx-1" }, geometry: square(-96, 29, -95, 30) },
  { type: "Feature", properties: { id: "ca-1" }, geometry: { type: "MultiPolygon", coordinates: [square(-119, 33, -118, 34.5).coordinates] } },
] };
const regions = [
  { id: "tx-1", name: "Houston", country: "United States" },
  { id: "ca-1", name: "Los Angeles", country: "United States" },
  { id: "nowhere", name: "No Shape", country: "Gran Latina" },
];

test("a city is placed in the region whose shape holds it, held by whoever holds that region now", () => {
  const place = cityPlacer(regions, shapes, { "tx-1": "Gran Latina" });
  assert.deepEqual(place(-95.37, 29.76), { region: "Houston", owner: "Gran Latina" }, "taken by the override, not the map's first owner");
  assert.deepEqual(place(-118.24, 34.05), { region: "Los Angeles", owner: "United States" });
  assert.equal(place(-80, 40), null, "in no region's shape");
  assert.equal(cityPlacer(regions, null, {}), null, "no shapes at hand: no places, and the list is as it was");
});

test("the skip's city list gives each city its region and holder, and says to look a city up only when it is missing", () => {
  const context = read("./promptContext.js");
  assert.match(context, /const where = place\?\.region \? `; region \$\{place\.region\}, held by \$\{place\.owner \|\| "nobody"\}` : "";/);
  assert.match(context, /const place = cityPlacer\(cityRegions, shapes, bundle\.world\?\.regionOwnershipOverrides\);\n[\s\S]{0,300}result\.citiesSummary = await buildCityCatalogText\(bundle\.world, \{ place, within \}\);/);
  // A city the game renamed is listed by its name now.
  assert.match(context, /const named = \(name\) => normalizeString\(world\?\.cityRenames\?\.\[normalizeString\(name\)\.toLowerCase\(\)\]\) \|\| name;/);
  const prompts = JSON.parse(read("./defaultPrompts.json"));
  for (const task of ["jumpForward", "autoJumpForward"]) {
    assert.match(prompts.tasks[task], /each with its region and who holds it now: an event's place "city: <name>, country: <holder>"[^]*Look a city up only when it is not here\./);
  }
});

test("the lookup rules take a region's name from the city list and every power's from the briefing", () => {
  const rules = read("./lookupTools.js");
  assert.match(rules, /take the region's exact name from a city's line under \[City Coordinates\]/);
  assert.match(rules, /find_city only for a city that is not under \[City Coordinates\]/);
  assert.match(rules, /every power is named in the briefing; list_powers only for one it does not name\./);
});

function read(file) { return readFileSync(new URL(file, import.meta.url), "utf8"); }
