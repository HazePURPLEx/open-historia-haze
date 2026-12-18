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
