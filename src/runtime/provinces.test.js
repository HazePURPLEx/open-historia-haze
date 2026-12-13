import { test } from "node:test";
import assert from "node:assert/strict";
import { applyProvinceOps, boxArea, normalizeProvinces, provinceView, readProvinceLines, regionOfPoint, skipProvincesBlock, advisorProvincesBlock, unrestWord, withoutProvinceLines } from "./provinces.js";

const catalog = [
  { id: "by", name: "Bavaria", bounds: [[9, 47], [13, 50]], lng: 11, lat: 48.5 },
  { id: "be", name: "Berlin", bounds: [[13, 52], [13.8, 52.7]], lng: 13.4, lat: 52.5 },
  { id: "at", name: "Tyrol", bounds: [[10, 46.6], [12.9, 47.6]], lng: 11.4, lat: 47.2 },
];
const holderOf = (id) => ({ by: "Germany", be: "Germany", at: "Austria" })[id];

test("lines are read, and filed against exact names only", () => {
  const ops = readProvinceLines("Done.\n[PROVINCE] Bavaria | unrest: +30 | development: 7 | terrain: mountains | resource: +salt | note: farmers strike");
  assert.equal(ops[0].region, "Bavaria");
  assert.equal(withoutProvinceLines("Done.\n[PROVINCE] Bavaria | unrest: +30"), "Done.");
  const regionIdOf = (text) => catalog.find((r) => r.name === text || r.id === text)?.id ?? "";
  const done = applyProvinceOps({}, [...ops, ...readProvinceLines("[PROVINCE] Narnia | unrest: 50")], { date: "2026-01-01", regionIdOf });
  assert.deepEqual(done.provinces, { by: { development: 7, terrain: "mountains", resources: ["salt"], unrest: 30, note: "farmers strike", updated: "2026-01-01" } });
  const again = applyProvinceOps(done.provinces, readProvinceLines("province | Bavaria | unrest: -50 | resource: -salt | terrain: swamp", { tagged: false }), { regionIdOf });
  assert.equal(again.provinces.by.unrest, undefined);
  assert.equal(again.provinces.by.resources, undefined);
  assert.equal(again.provinces.by.terrain, "mountains");
});

test("the card's province: population shared by size, structures where they stand, the rest as kept", () => {
  const world = { provinces: { by: { unrest: 65 } }, markers: [{ name: "Ramstein", kind: "airbase", ownerCode: "United States", lng: 11.2, lat: 48 }, { name: "Far", lng: 0, lat: 0 }] };
  const cities = [{ name: "Berlin", population: 3600000, capital: true, lng: 13.4, lat: 52.5 }, { name: "Munich", population: 1500000, lng: 11.6, lat: 48.1 }];
  const view = provinceView(world, "by", { catalog, cities, holderOf, populationOf: (c) => (c === "Germany" ? 84000000 : null) });
  const berlin = provinceView(world, "be", { catalog, cities, holderOf, populationOf: (c) => (c === "Germany" ? 84000000 : null) });
  // Each holds its own city and part of the countryside; the two make the whole country.
  assert.ok(view.population > 1500000 && berlin.population > 3600000);
  assert.equal(view.population + berlin.population, 84000000);
  // Berlin, small but the capital and a big city, is developed; the story's figure would win.
  assert.equal(berlin.development, 8);
  assert.equal(view.development, 7);
  assert.equal(view.unrestWord, "Rioting");
  assert.deepEqual(view.structures.map((s) => s.name), ["Ramstein"]);
  assert.equal(provinceView(world, "nowhere", { catalog }), null);
  assert.equal(regionOfPoint(catalog, 11.3, 47.3), "at");
});

test("the AI is told the unrest there is and the lines to write", () => {
  assert.match(advisorProvincesBlock({ by: { unrest: 65 } }, { nameOf: () => "Bavaria" }), /Unrest: Bavaria 65 \(Rioting\)/);
  assert.match(skipProvincesBlock({}), /No province is in unrest/);
  assert.match(skipProvincesBlock({}), /province \| <region name/);
  assert.equal(unrestWord(85), "In revolt");
  assert.deepEqual(normalizeProvinces({ x: { updated: "2026-01-01" } }), {});
});

import { provinceLookups } from "./provincesFiling.js";

test("a region is found by its exact id, its name where only one region has it, or Name (Country)", () => {
  const cat = [{ id: "g1", name: "Georgia", bakedOwner: "United States" }, { id: "g2", name: "Georgia", bakedOwner: "Georgia" }, { id: "by", name: "Bavaria", bakedOwner: "Germany" }];
  const { regionIdOf } = provinceLookups({ regionOwnershipOverrides: {} }, cat);
  assert.equal(regionIdOf("bavaria"), "by");
  assert.equal(regionIdOf("Georgia"), "");
  assert.equal(regionIdOf("Georgia (United States)"), "g1");
  assert.equal(regionIdOf("g2"), "g2");
  assert.equal(regionIdOf("Narnia"), "");
});

test("a small crowded region is its city and a little more, not a share by size", () => {
  // London and the Highlands among a country of 144 regions (the UK's count on the bundled map).
  const rows = [{ id: "london", bounds: [[-0.5, 51.3], [0.3, 51.7]], lng: -0.1, lat: 51.5 }, { id: "highland", bounds: [[-7, 56.5], [-3, 58.6]], lng: -5, lat: 57.5 },
    ...Array.from({ length: 142 }, (_, at) => ({ id: `r${at}`, bounds: [[-3 + (at % 12) * 0.3, 50 + Math.floor(at / 12) * 0.3], [-2.7 + (at % 12) * 0.3, 50.3 + Math.floor(at / 12) * 0.3]] }))];
  const cities = [{ name: "London", population: 8380700, capital: true, lng: -0.12, lat: 51.5 }, { name: "Inverness", population: 47000, lng: -4.2, lat: 57.48 }];
  const holderOf = () => "United Kingdom";
  const view = (id) => provinceView({}, id, { catalog: rows, cities, holderOf, populationOf: () => 67000000 });
  assert.ok(view("london").population > 8380700, "London is at least its city");
  // (With only two cities listed nearly the whole country is countryside; the real map lists 2,527.)
  assert.ok(view("highland").population < view("london").population / 3);
  assert.equal(view("london").development, 8);
});
