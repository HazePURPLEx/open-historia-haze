import test from "node:test";
import assert from "node:assert/strict";

import { filterToRenderedRegions } from "./promptContext.js";

test("a map's own regions stay in its catalog whatever their ids look like; the stock world's rows it does not use go", () => {
  const catalog = [
    { id: "CHN.1_1", name: "Anhui", country: "Qing Empire", custom: true },
    { id: "CHN.2_1", name: "Beijing", country: "China" },
    { id: "reg_abc", name: "Manchuria", country: "Qing Empire", custom: true },
    { id: "MNG.1_1", name: "Arkhangai", country: "Mongolia" },
  ];
  const world = { customRegions: true, regionOwnershipOverrides: { "MNG.1_1": "Bogd Khanate" } };
  assert.deepEqual(filterToRenderedRegions(catalog, world).map((region) => region.id), ["CHN.1_1", "reg_abc", "MNG.1_1"]);
  assert.equal(filterToRenderedRegions(catalog, { customRegions: false }).length, 4);
});

// HazePURPLEx's scenario (2026-12-08): a map of the old United States told the AI "Ghana [15 regions]", China, India
// and Pakistan, and "the map has 3398 regions": stock rows whose ids are not GID-shaped passed as the map's own.
test("on a map that draws its own regions, a stock row it neither draws nor owns goes whatever its id looks like", () => {
  const catalog = [
    { id: "380", name: "Shreveport", country: "United States", custom: true },
    { id: "GH.AF", name: "Ahafo", country: "Ghana" },
    { id: "3123", name: "Hong Kong", country: "China" },
    { id: "IND.13_1", name: "Jammu and Kashmir", country: "India" },
    { id: "PAK.1_1", name: "Azad Kashmir", country: "Pakistan" },
  ];
  const world = { customRegions: true, regionOwnershipOverrides: { 380: "United States", "PAK.1_1": "Gran Latina" } };
  assert.deepEqual(filterToRenderedRegions(catalog, world).map((region) => region.id), ["380", "PAK.1_1"]);
  // A world painted over the stock map with no regions of its own keeps its irregular rows, as before.
  const painted = { customRegions: true, regionOwnershipOverrides: { "IND.13_1": "Raj" } };
  assert.deepEqual(filterToRenderedRegions(catalog.slice(1), painted).map((region) => region.id), ["GH.AF", "3123", "IND.13_1"]);
});

test("the region count the AI is told is the count of the regions on the map", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("./promptContext.js", import.meta.url), "utf8");
  assert.match(source, /result\.numberOfRegions = String\(filterToRenderedRegions\(regionCatalog, bundle\.world\)\.length\);/);
});
