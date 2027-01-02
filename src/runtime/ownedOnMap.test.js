/*! Open Historia — tests for everything he owns, on the map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Run the tests: node --test src/runtime/ownedOnMap.test.js
// With the game's own map and towns, and forty things of his (docs/integration/one-map/plan.md, job 4).
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { latOf, lngOf, placeOf, readShapes } from "../Game/PoliticalMap/geometry.js";
import { buildModel, provinceAt as provinceOn } from "../Game/PoliticalMap/model.js";
import { characterSheetText, normalizeCharacter } from "./character.js";
import { lifeOnMap, lifePlacesOf, placeFinder, unplacedBlock } from "./lifeOnMap.js";
import { ownedOnMap } from "./ownedOnMap.js";
import { withBusinessAt } from "./placeProperty.js";
import { buildCityPlaceEntries, buildCustomCityIndex, buildMarkerPlaceEntries } from "./placeSearch.js";
import { provinceTable, tableProvince } from "./regions/provinces.js";
import { meetSupplier, suppliersOf } from "./turf/suppliers.js";

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const model = buildModel(readShapes(read("../../public/maps/fate-provinces.json")), provinceTable().map((one) => ({ id: one.id, country: one.from, name: one.name, areas: one.areas, holder: one.from })), { people: (id) => tableProvince(id).people }), cities = buildCustomCityIndex(read("../../server/seed/bundled/rise-to-power/assets/cities.geojson"));
const provinceAt = (lng, lat) => provinceOn(model, ...placeOf(lng, lat), 8)?.id || "", centreOf = (id) => { const at = model.province.get(id)?.shape.name; return at ? { lng: lngOf(at[0]), lat: latOf(at[1]) } : null; };
const DATE = "2016-03-04", BRIGHTON = { lng: -0.14, lat: 50.83 };
const finderOf = (world) => placeFinder({ entries: [...buildMarkerPlaceEntries(world.markers || []), ...buildCityPlaceEntries(cities, {})], remembered: world.character.places });
const owned = (world) => ownedOnMap(world, { date: DATE, find: finderOf(world), provinceAt, centreOf, cities, player: "Nat Bryce" });
const world = (more = {}, sheet = {}) => ({ person: { home: "United Kingdom" }, schedule: { settings: { home: "London" }, entries: [], away: [] }, circle: { people: [] }, ...more, character: { places: [], possessions: [], businesses: [], ...sheet } });
const house = { id: "house", name: "Brighton house", category: "Properties", location: "Brighton", ...BRIGHTON };
const one = (rows, name) => rows.find((row) => row.name === name);
const near = (row, at, far = 0.2) => Boolean(row) && Math.hypot(row.lng - at.lng, row.lat - at.lat) < far;

test("a car kept at a property of his stands there, and nobody is asked where that is (B-460)", () => {
  const w = world({}, { possessions: [house, { id: "jag", name: "Jaguar", category: "Vehicles", location: "Brighton house" }, { name: "Lake house", category: "Properties", location: "Oxford" }, { id: "mini", name: "Mini", category: "Vehicles", location: "Lake house" }, { id: "van", name: "Van", category: "Vehicles" }], businesses: [{ name: "Beach hire", location: "Brighton house" }] }), { things, waiting } = owned(w);
  assert.ok(near(one(things, "Jaguar"), BRIGHTON, 0.001)); assert.equal(one(things, "Jaguar").id, "jag");
  assert.ok(near(one(lifeOnMap(w, DATE, finderOf(w)).things, "Jaguar"), BRIGHTON, 0.001)); assert.equal(unplacedBlock(lifeOnMap(w, DATE, finderOf(w)).unplaced), "");
  assert.ok(near(one(things, "Beach hire"), BRIGHTON, 0.001));
  assert.deepEqual(waiting.map((row) => [row.kind, row.name]), [["home", "Lake house"], ["vehicle", "Van"]], "a home he hasn't put down, and a car nobody has said the place of");
});
test("a town is looked for in his own country first, and a far bigger one abroad is meant all the same (B-461)", () => {
  const at = (location, home = "United Kingdom") => { const row = one(owned({ ...world({}, { businesses: [{ name: "Firm", location }] }), person: { home } }).things, "Firm"); return row ? provinceAt(row.lng, row.lat) : ""; };
  assert.equal(at("Birmingham"), "United Kingdom|West Midlands"); assert.equal(at("Birmingham", "United States"), "United States|Alabama"); assert.equal(at("Newcastle"), "United Kingdom|North East"); assert.equal(at("Newcastle, Australia"), provinceAt(151.7167, -32.9327));
  assert.equal(at("Jewellery Quarter, Birmingham"), "United Kingdom|West Midlands"); assert.match(at("Boston"), /^United States\|/); assert.match(at("Perth"), /^Australia\|/); assert.match(at("Paris"), /^France\|/); assert.match(at("Rome"), /^Italy\|/); assert.equal(at("Manchester"), provinceAt(-2.27, 53.48)); assert.equal(at("Nowhere at all"), "");
});
test("a business he runs from home is where he lives till he moves it, one in a property of his is there, and one abroad is in its country", () => {
  const w = world({ ventures: { ventures: [{ id: "tube", name: "Nat Builds", kind: "youtube", stage: "growing" }, { id: "beans", name: "Beans", kind: "cafe", stage: "growing" }, { id: "de", name: "Beans Germany", kind: "cafe", stage: "launched", country: "Germany", place: "Bavaria", branchOf: "beans" }, { id: "her", name: "Her shop", kind: "store", stage: "growing", owner: "Mia Stone" }, { id: "app", name: "Botly", kind: "app", stage: "growing", owner: "Bryce Robotics" }, { id: "old", name: "Old", kind: "cafe", stage: "closed" }] } },
    { possessions: [{ ...house, usedBy: "Beans", use: "Café" }], businesses: [{ id: "firm", name: "Bryce Robotics" }] }), { things, waiting } = owned(w), london = { lng: -0.12, lat: 51.5 };
  assert.deepEqual(things.filter((row) => row.kind === "business").map((row) => row.name).sort(), ["Beans", "Beans Germany", "Bryce Robotics", "Nat Builds"]); assert.deepEqual(waiting, []);
  assert.ok(near(one(things, "Bryce Robotics"), london)); assert.ok(near(one(things, "Nat Builds"), london)); assert.ok(near(one(things, "Beans"), BRIGHTON, 0.001));
  assert.equal(provinceAt(one(things, "Beans Germany").lng, one(things, "Beans Germany").lat), "Germany|Bavaria"); assert.deepEqual([one(things, "Beans").look, one(things, "Beans").venture, one(things, "Brighton house").look], ["cafe", true, "cafe"]);
  const spot = { lng: -1.5, lat: 53.8, town: "Leeds", atSea: false }, moved = withBusinessAt(withBusinessAt(w, "firm", spot), "tube", spot), after = owned(moved).things;
  assert.ok(near(one(after, "Bryce Robotics"), spot, 0.001)); assert.ok(near(one(after, "Nat Builds"), spot, 0.001)); assert.equal(moved.character.businesses[0].location, "Leeds");
});
test("his robots and what is built in his name are on it; another's, what is in space and what was destroyed are not", () => {
  const w = world({ markers: [{ id: "b", name: "Fort Bryce", kind: "outpost", family: "military", ownerCode: "Nat Bryce", lng: 10, lat: 50 }, { id: "l", name: "The lab", kind: "lab", family: "industry-science", ownerCode: "Bryce Robotics", lng: 11, lat: 50 }, { id: "x", name: "Not his", kind: "port", ownerCode: "Germany", lng: 12, lat: 50 }, { id: "g", name: "Gone", kind: "outpost", ownerCode: "Nat Bryce", status: "destroyed", lng: 13, lat: 50 }, { id: "s", name: "Eye", kind: "satellite", family: "space", ownerCode: "Nat Bryce", lng: 14, lat: 50 }] },
    { possessions: [house], businesses: [{ name: "Bryce Robotics", location: "London" }], builds: [{ id: "guards", name: "Guards", size: "robot", status: "ready", worker: true, count: 4, job: { what: "Guarding", place: "Brighton house" } }, { id: "lost", name: "Scouts", size: "robot", status: "ready", worker: true, count: 2, job: { what: "Looking", place: "Zzyzx hollow" } }, { id: "with", name: "Butler", size: "robot", status: "ready", worker: true }] }), { things, waiting } = owned(w);
  assert.deepEqual(things.filter((row) => row.kind === "structure").map((row) => [row.id, row.look]), [["b", "base"], ["l", "lab"]]);
  const guards = one(things, "Guards"); assert.deepEqual([guards.kind, guards.look, guards.count, guards.id], ["robot", "robots", 4, "guards"]); assert.ok(near(guards, BRIGHTON, 0.001)); assert.ok(near(one(things, "Butler"), { lng: -0.12, lat: 51.5 }));
  assert.deepEqual(waiting, [{ kind: "robot", look: "robots", id: "lost", name: "Scouts" }]);
});
test("its icon is the one on its record, never one read from its name", () => {
  const w = world({}, { possessions: [{ ...house, name: "The boat house" }, { name: "Dock", category: "Properties", homeKind: "warehouse", ...BRIGHTON }, { name: "Sea Bee", category: "Vehicles", location: "Brighton", icon: "boat" }, { name: "Plane", category: "Vehicles", location: "Brighton" }, { name: "Spire", category: "Properties", homeKind: "warehouse", icon: "Tower", ...BRIGHTON }, { name: "Odd", category: "Vehicles", location: "Brighton", icon: "submarine" }] }), { things } = owned(w);
  assert.deepEqual(things.map((row) => [row.name, row.look]), [["The boat house", "home"], ["Dock", "warehouse"], ["Sea Bee", "boat"], ["Plane", ""], ["Spire", "tower"], ["Odd", ""]]);
  const plain = { ...w.character, possessions: w.character.possessions.map(({ icon, ...item }) => item) }; assert.equal(characterSheetText(normalizeCharacter(w.character), { secrets: true }), characterSheetText(normalizeCharacter(plain), { secrets: true }), "his AI is told nothing of it");
});
test("with forty things of his, his AI is asked about no more and told of no more countries than without them", () => {
  const sheet = { places: [{ name: "The mews", near: "London", lng: -0.15, lat: 51.52 }], possessions: [house, ...["Paris", "Madrid", "Oxford", "Leeds"].map((town, n) => ({ name: `Flat ${n}`, category: "Properties", location: town, lng: [2.35, -3.7, -1.25, -1.55][n], lat: [48.85, 40.42, 51.75, 53.8][n] })), ...Array.from({ length: 10 }, (_, n) => ({ name: `Car ${n}`, category: "Vehicles", location: ["London", "Flat 0", "Manchester", "Brighton house", "the far barn"][n % 5] }))],
    businesses: Array.from({ length: 6 }, (_, n) => ({ name: `Firm ${n}`, location: ["London", "Birmingham", "Paris", "", "Leeds", "Manchester"][n] })), studies: [], jobs: [] }, bare = world({ circle: { people: [{ name: "Mia Stone", group: "friend", where: "London" }] } }, sheet);
  const full = { ...bare, character: { ...sheet, builds: Array.from({ length: 6 }, (_, n) => ({ id: `r${n}`, name: `Squad ${n}`, size: "robot", status: "ready", worker: true, count: 3, job: { what: "Guarding", place: ["Rome", "Tokyo", "Cairo", "London", "Lagos", "nowhere known"][n] } })) }, markers: Array.from({ length: 6 }, (_, n) => ({ id: `m${n}`, name: `Site ${n}`, kind: "site", ownerCode: "Nat Bryce", lng: 20 + n * 9, lat: 10 })), ventures: { ventures: ["Germany", "Japan", "Brazil", "Kenya", "India", "Canada", "Mexico"].map((country, n) => ({ id: `v${n}`, name: `Beans ${country}`, kind: "cafe", stage: "launched", country })) } };
  const find = finderOf(bare), { things, waiting } = owned(full); assert.ok(things.length + waiting.length >= 40, `${things.length} and ${waiting.length}`); assert.equal(things.filter((row) => row.kind === "business" && row.venture).length, 7);
  assert.equal(unplacedBlock(lifeOnMap(full, DATE, find).unplaced), unplacedBlock(lifeOnMap(bare, DATE, find).unplaced)); assert.deepEqual(lifePlacesOf(full, DATE, "2016-04-04", find), lifePlacesOf(bare, DATE, "2016-04-04", find));
  assert.deepEqual(waiting.map((row) => row.name), ["Car 4", "Car 9", "Squad 5"], "and what isn't placed is listed");
});
test("a supplier he has met is in their own town with an icon of their own, and nobody is asked where that is", () => {
  let w = world(); assert.deepEqual(owned(w).things.filter((row) => row.look === "supplier"), []);
  for (const { id } of suppliersOf(w)) w = meetSupplier(w, id, DATE).world;
  assert.deepEqual(lifePlacesOf(w, DATE, "2016-04-04", finderOf(w)), lifePlacesOf(world(), DATE, "2016-04-04", finderOf(w)), "and their countries are not told of to his AI");
  const { things, waiting } = owned(w); assert.deepEqual(waiting, []); assert.equal(unplacedBlock(lifeOnMap(w, DATE, finderOf(w)).unplaced), "");
  for (const { name, country } of suppliersOf(w)) { const row = one(things, name); assert.equal(row.look, "supplier"); assert.match(provinceAt(row.lng, row.lat), new RegExp(`^${country}\\|`)); }
});
test("a place bought in a city stands on the map at its own door, a part of one as well", () => {
  const pub = { id: "place-pub", name: "The Lamb", kind: "bar", stage: "growing", country: "United Kingdom", place: "London", sites: 1, lng: -0.05, lat: 51.54 }, gym = { ...pub, id: "place-gym", name: "Iron Yard", kind: "other", stake: 25, lng: -0.12, lat: 51.5 };
  const { things, waiting } = owned(world({ ventures: { ventures: [pub, gym] } }));
  for (const row of [pub, gym]) { const at = one(things, row.name); assert.deepEqual([at.kind, at.id, at.lng, at.lat, at.spot, at.venture], ["business", row.id, row.lng, row.lat, true, true]); }
  assert.equal(waiting.length, 0);
});
