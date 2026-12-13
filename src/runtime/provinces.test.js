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

import { provinceEffects, TERRAIN_DEFENCE } from "./provinces.js";

test("provinces move their countries: development raised, resources held, unrest", () => {
  const regions = ["a", "b", "c", "d"];
  const populationOf = () => 1000;
  const countries = { Land: { regions, populationOf, baseDevelopmentOf: () => 5 } };
  // A quarter of the people in a province raised 4 points: +0.4 x 0.25 x 4 = 0.4 points a year; oil +0.15.
  const up = provinceEffects({ a: { development: 9 }, b: { resources: ["oil"] } }, { countries, days: 365 });
  assert.equal(up.effects.Land.growth, 0.55);
  assert.ok(Math.abs(up.effects.Land.gdpFactor - 1.0055) < 1e-9);
  assert.equal(up.effects.Land.stability, 0);
  // A quarter of the people in full revolt for a month: growth -1, stability -3.
  const down = provinceEffects({ c: { unrest: 100 } }, { countries, days: 30 });
  assert.equal(down.effects.Land.growth, -1);
  assert.equal(down.effects.Land.stability, -3);
  assert.equal(down.provinces.c.revolt, 1);
  // Calm, nothing set: no effect at all.
  assert.deepEqual(provinceEffects({}, { countries, days: 30 }).effects, {});
  assert.ok(TERRAIN_DEFENCE.mountains > TERRAIN_DEFENCE.plains);
});

test("a province long in revolt is told as breaking away", () => {
  let provinces = { c: { unrest: 95 } };
  for (let skip = 0; skip < 3; skip += 1) provinces = provinceEffects(provinces, { countries: {}, days: 30 }).provinces;
  assert.equal(provinces.c.revolt, 3);
  assert.match(skipProvincesBlock(provinces, { nameOf: () => "Catalonia" }), /BREAKING AWAY: Catalonia \(in revolt 3 periods running\)/);
  assert.equal(provinceEffects({ c: { unrest: 50, revolt: 3 } }, { countries: {}, days: 30 }).provinces.c.revolt, undefined);
});

import { applyProvinceEffects } from "./provincesFiling.js";

test("a skip moves the GDP and stability of a country whose provinces the story touched, and no other", () => {
  const catalog = [{ id: "a", name: "A", bakedOwner: "Land", bounds: [[0, 0], [1, 1]] }, { id: "b", name: "B", bakedOwner: "Land", bounds: [[1, 0], [2, 1]] }, { id: "c", name: "C", bakedOwner: "Other", bounds: [[2, 0], [3, 1]] }];
  const world = {
    provinces: { a: { unrest: 100 } },
    countryStats: { Land: { stability: 60, population: { total: 2000 }, economy: { gdp: 1000000 } }, Other: { stability: 60, economy: { gdp: 500 } } },
  };
  const { world: next, notes } = applyProvinceEffects(world, { days: 365, catalog, cities: [] });
  // Half the people in full revolt for a year: growth -2 (GDP x 0.98), stability -0.5 x 12 x 12.17 months.
  assert.equal(next.countryStats.Land.economy.gdp, 980000);
  // (Stability falls 73 points over the year, and stops at 0.)
  assert.equal(next.countryStats.Land.stability, 0);
  assert.equal(applyProvinceEffects(world, { days: 30, catalog, cities: [] }).world.countryStats.Land.stability, 54);
  assert.deepEqual(next.countryStats.Other, world.countryStats.Other);
  assert.equal(next.provinces.a.revolt, 1);
  assert.equal(notes.length, 1);
});

import { provinceCharacter } from "./provinces.js";

test("what is built gives a province its character: fortified, industrial or urban", () => {
  assert.equal(provinceCharacter({ structures: [{ family: "military" }, { family: "military" }] }), "fortified");
  assert.equal(provinceCharacter({ structures: [{ family: "military", strategic: true }, { family: "industry-science" }, { family: "resource" }] }), "fortified");
  assert.equal(provinceCharacter({ structures: [{ family: "industry-science" }, { family: "resource" }] }), "industrial");
  assert.equal(provinceCharacter({ structures: [{ family: "industry-science" }, { family: "resource", status: "destroyed" }] }), "");
  assert.equal(provinceCharacter({ biggestCity: 8000000 }), "urban");
  assert.equal(provinceCharacter({ development: 8 }), "urban");
  assert.equal(provinceCharacter({ structures: [{ family: "military" }] }), "");
});
