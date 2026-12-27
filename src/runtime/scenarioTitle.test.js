// Run: node --test src/runtime/scenarioTitle.test.js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { titleWithoutVersion } from "./scenarioTitle.js";

test("a title loses its version and nothing else", () => {
  assert.equal(titleWithoutVersion("Fate: Rise to Power 1.2"), "Fate: Rise to Power");
  assert.equal(titleWithoutVersion("Fate (adult sandbox) 2.0"), "Fate (adult sandbox)");
  assert.equal(titleWithoutVersion("Old World v1.10.3 "), "Old World");
  for (const name of ["Modern Day", "Modern Day 2016", "1.2", "Rome 218 BC", ""]) assert.equal(titleWithoutVersion(name), name);
});

test("the bar inside a game shows it over the player and the day", () => {
  const bar = fs.readFileSync(new URL("../Game/GameUI/libraryBar.jsx", import.meta.url), "utf8");
  assert.match(bar, /title=\{barTitle\}>\{barTitle\}<\/div>\s+<div [^\n]+>\{barLine\}<\/div>/);
});
