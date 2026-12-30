/*! Open Historia — country-focused skip fallback regression tests. AGPL-3.0-or-later (see LICENSE). */
import test from "node:test";
import assert from "node:assert/strict";
import { lifeCountries, requireLifeCountryScope, resolveLifeCountryScope } from "./lifeFocus.js";

test("cold map or absent owner resolver still uses the recorded custom-scenario country", () => {
  const world = { person: { home: "Republic of Juniper" } };
  assert.deepEqual(lifeCountries(world), ["Republic of Juniper"]);
  assert.deepEqual(lifeCountries(world, { ownerAt: () => { throw new Error("map not ready"); } }), ["Republic of Juniper"]);
});

test("resolved home leads, with relevant visited countries and no duplicates", () => {
  assert.deepEqual(resolveLifeCountryScope({
    mappedHome: "North Shore", recordedHome: "Old Home", found: ["north shore", "South Shore", "SOUTH SHORE"],
  }), ["North Shore", "South Shore"]);
  assert.deepEqual(resolveLifeCountryScope({ recordedHome: "North Shore", found: ["South Shore"] }), ["North Shore", "South Shore"]);
});

test("life scope never invents a country from a location and refuses fully unresolved skips", () => {
  const world = { schedule: { settings: { home: "Unknown City" } } };
  assert.deepEqual(lifeCountries(world), []);
  assert.throws(() => requireLifeCountryScope(lifeCountries(world)), /home country.*No time was advanced/);
  assert.deepEqual(requireLifeCountryScope(["North Shore"]), ["North Shore"]);
});

test("a company in a town the map's own list leaves out counts to the country its address names", async () => {
  const { readFileSync } = await import("node:fs"), places = await import("../../runtime/placeSearch.js"), { townListRead } = await import("../PoliticalMap/towns.js"), { primeCustomRegionCatalog } = await import("../../runtime/assets.js");
  const file = readFileSync(new URL("../../../public/maps/towns.json", import.meta.url), "utf8"), before = globalThis.fetch, point = (name, lng, lat) => ({ type: "Feature", geometry: { type: "Point", coordinates: [lng, lat] }, properties: { name, owner: name } });
  globalThis.fetch = async () => ({ ok: true, json: async () => JSON.parse(file) });
  try {
    assert.ok(await townListRead());
    places.publishCustomCityIndex({ type: "FeatureCollection", features: [point("Cambridge", 0.12, 52.2), point("London", -0.12, 51.5)] });
    places.publishPolityIndex([point("Canada", -100, 60), point("United Kingdom", -2.4, 55)]);
    const box = (name, country, [west, south, east, north]) => ({ type: "Feature", geometry: { type: "Polygon", coordinates: [[[west, south], [east, south], [east, north], [west, north], [west, south]]] }, properties: { id: name, name, country, owner: country } });
    primeCustomRegionCatalog({ type: "FeatureCollection", features: [box("Ontario", "Canada", [-95, 42, -75, 56]), box("East of England", "United Kingdom", [-1, 51, 2, 53])] });
    const world = { person: { home: "United Kingdom" }, character: { businesses: [{ name: "The Shop", location: "Cambridge, Canada" }] } };
    const ownerAt = (lng, lat) => (lat > 48 && lng > -10 && lng < 2 ? { owner: "United Kingdom" } : lng < -60 && lat > 42 ? { owner: "Canada" } : null);
    assert.deepEqual(lifeCountries(world, { from: "2016-01-01", to: "2016-01-07", ownerAt }), ["United Kingdom", "Canada"]);
  } finally { globalThis.fetch = before; places.publishCustomCityIndex(null); places.publishPolityIndex(null); }
});
