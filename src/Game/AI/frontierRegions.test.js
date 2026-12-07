/*! Open Historia — the regions on each border, for the time skip: tests © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run: node --test src/Game/AI/frontierRegions.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { buildFrontierRegionsText, FRONTIER_PER_SIDE } from "./regionVocab.js";

// A map like a city-named scenario's (2026-12-07): Amarillo and Dallas face Oklahoma's towns.
const square = (id, name, country, west, south) => ({ id, name, country, bounds: [[west, south], [west + 1, south + 1]] });
const rows = [
  square("1", "Amarillo", "Gran Latina", 0, 0),
  square("2", "Dallas", "Gran Latina", 1, 0),
  square("3", "Houston", "Gran Latina", 1, -2),
  square("4", "Oklahoma City", "Pan-African Republic", 0, 1),
  square("5", "Lawton", "Pan-African Republic", 1, 1),
  square("6", "Gulf", "", 2, -2),
];

test("each border is written once, with the regions on each side by their map names", () => {
  const touching = new Map([["1", new Set(["2", "4"])], ["2", new Set(["1", "5", "3"])], ["3", new Set(["2", "6"])], ["4", new Set(["1", "5"])], ["5", new Set(["2", "4"])]]);
  const text = buildFrontierRegionsText(rows, {}, { touching });
  assert.match(text, /^Borders between powers, with the regions on each side by their names on this map\./);
  assert.match(text, /never with a river, a range, a valley or a state the map does not name/);
  assert.match(text, /A region taken is a regionControlOps control line/);
  assert.match(text, /\n- Gran Latina \| Pan-African Republic: Gran Latina's Amarillo, Dallas; Pan-African Republic's Lawton, Oklahoma City$/);
  assert.doesNotMatch(text, /Houston/, "not on the border");
  // Owned as the game now holds it.
  const moved = buildFrontierRegionsText(rows, { 1: "Pan-African Republic" }, { touching });
  assert.match(moved, /Gran Latina's Dallas; Pan-African Republic's Amarillo, Lawton/);
});

test("a power ending in s takes an apostrophe, a long side is cut, and the powers in view come first", () => {
  const many = Array.from({ length: FRONTIER_PER_SIDE + 3 }, (_, index) => square(`u${index}`, `Town ${String(index).padStart(2, "0")}`, "United States", index, 5));
  const other = Array.from({ length: FRONTIER_PER_SIDE + 3 }, (_, index) => square(`r${index}`, `Burg ${String(index).padStart(2, "0")}`, "Royal Commonwealth", index, 6));
  const far = [square("x1", "Alpha", "Aland", 100, 100), square("x2", "Beta", "Borduria", 101, 100)];
  const text = buildFrontierRegionsText([...many, ...other, ...far], {}, { firstOwners: new Set(["aland"]) });
  const lines = text.split("\n").slice(1);
  assert.match(lines[0], /^- Aland \| Borduria:/, "the power in view first");
  assert.match(text, /United States' Town 00/);
  assert.match(text, /\(\+3 more\)/);
});

test("the time skip's world summary carries it", () => {
  const context = readFileSync(new URL("./promptContext.js", import.meta.url), "utf8");
  assert.equal((context.match(/buildFrontierRegionsText\(regionRows, world\.regionOwnershipOverrides/g) || []).length, 2);
  assert.equal((context.match(/\.\.\.\(frontiers \? \["", frontiers\] : \[\]\),/g) || []).length, 2);
});
