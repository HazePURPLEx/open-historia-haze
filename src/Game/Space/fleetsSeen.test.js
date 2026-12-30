/*! Open Historia — his fleets where they are seen: over the planets and over the countries © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import assert from "node:assert/strict";
import test from "node:test";
import { fewOf } from "./ships/formation.js";
import { drawOnGlobe, fleetsOnGlobe } from "./ships/overLand.js";
import { doingSaid, fleetsIn } from "./spaceView.js";
import { fleetsOf } from "../../runtime/space/age/fleets.js";

const DAY = "2030-01-01", ships = { cruiser: 5 };
const world = { hisSpace: { on: DAY, age: { fleets: [
  { id: "fleet-1", name: "Red Sails", colour: "red", ships, at: "earth", order: { do: "guard", to: "France", from: "earth" } },
  { id: "fleet-2", name: "The Long Watch", colour: "blue", ships, at: "earth", leg: { from: "earth", to: "mars", left: "2029-12-30", due: "2030-01-04", engine: "torch" } },
  { id: "fleet-3", name: "Home Fleet", colour: "gold", ships, at: "earth" },
] } } };

test("each fleet is where its orders have it that day, and says so", () => {
  const [guard, going, idle] = fleetsIn(world, DAY);
  assert.deepEqual([guard.at, guard.flying, guard.over, guard.says], ["earth", false, "France", "Over France"]);
  assert.deepEqual([going.at, going.flying, going.over], ["", true, ""]); assert.match(going.says, /^To Mars, there in 3 days$/);
  assert.deepEqual([idle.at, idle.says], ["earth", "Waiting for you"]);
  // On the day it is due it stands at the end of its road.
  assert.equal(fleetsIn(world, "2030-01-04")[1].at, "mars");
  assert.equal(fewOf(ships).length, 3);
});

test("a fleet told to fight a country says that the war there has ended, once it has", () => {
  const war = { id: "w", title: "Mine", status: "active", own: true, sideA: ["My army"], sideB: ["France"], startedDate: "2029-06-01", fight: { on: DAY } }, on = (wars) => ({ regionOwnershipOverrides: { a: "France" }, wars, hisSpace: { on: DAY, age: { fleets: [{ id: "fleet-1", name: "Red Sails", ships, at: "earth", order: { do: "fight", to: "France", on: "2029-06-01", war: true } }] } } }), says = (world) => doingSaid(world, fleetsOf(world)[0], DAY);
  assert.equal(says(on([])), "Fighting France"); assert.equal(says(on([war])), "Fighting France");
  assert.equal(says(on([{ ...war, status: "ended", endedDate: "2029-12-01" }])), "Over France, where the war has ended");
  // (An older war that ended before he said so has nothing to do with it.)
  assert.equal(says(on([{ ...war, status: "ended", endedDate: "2028-12-01" }])), "Fighting France");
});

test("at the pirates' star his warships take their base, and don't wait for him", () => {
  const at = (more) => ({ hisSpace: { on: DAY, age: { fleets: [{ id: "fleet-1", name: "One", ships: { cruiser: 1 }, at: "p:sirius:1", order: { do: "go", to: "p:sirius:1" } }, { id: "fleet-2", name: "Two", ships: { freighter: 1 }, at: "p:sirius:1", order: { do: "go", to: "p:sirius:1" } }], ...more } } });
  assert.deepEqual(fleetsIn(at({ pirates: { since: "2029-01-01", base: "sirius", found: "2029-06-01" } }), DAY).map(({ says }) => says), ["Taking the pirates' base", "Waiting for you"]);
  assert.deepEqual(fleetsIn(at({ farPirates: { since: "2029-01-01", base: "sirius", found: "2029-06-01" } }), DAY).map(({ says }) => says), ["Taking the pirates' base", "Waiting for you"]);
  // (While it isn't known where they live, the line gives nothing away.)
  assert.deepEqual(fleetsIn(at({ pirates: { since: "2029-01-01", base: "sirius" } }), DAY).map(({ says }) => says), ["Waiting for you", "Waiting for you"]);
  assert.deepEqual(fleetsIn(at({}), DAY).map(({ says }) => says), ["Waiting for you", "Waiting for you"]);
});

// --- On the 3D globe ------------------------------------------------------------------------------------------------------------------------------
const PLACES = [{ owner: "France", lng: 2, lat: 47 }, { owner: "Spain", lng: -4, lat: 40 }];
// A pen that keeps what is written and which pictures are laid down.
const penOf = () => { const said = [], laid = []; return { said, laid, beginPath() {}, arc() {}, fill() {}, strokeText() {}, fillText: (text) => said.push(text), drawImage: (...one) => laid.push(one) }; };
const flat = (per) => (lng, lat) => ({ x: 500 + lng * per, y: 500 - lat * per }), pictures = { sizeOf: () => 1, picture: () => ({ canvas: {}, share: 1.5 }) };

test("on the globe a fleet is over the country it guards, and nowhere else", () => {
  const over = fleetsOnGlobe(world, DAY, PLACES); assert.deepEqual(over.map(({ id, spot }) => [id, spot]), [["fleet-1", [2, 47]]]);
  assert.deepEqual(fleetsOnGlobe(world, DAY, []), []); assert.deepEqual(fleetsOnGlobe({ hisSpace: {} }, DAY, PLACES), []);
});
test("one ship from far off and the fleet from near, its name with it, and a press on it is its own", () => {
  const over = fleetsOnGlobe(world, DAY, PLACES), far = penOf(), near = penOf(), [hit] = drawOnGlobe(far, over, { at: flat(5), ships: pictures });
  assert.equal(far.laid.length, 1); assert.deepEqual(far.said, ["Red Sails"]); assert.equal(hit.fleet, "fleet-1"); assert.ok(hit.r >= 16 && hit.y < flat(5)(2, 47).y);
  drawOnGlobe(near, over, { at: flat(24), ships: pictures }); assert.equal(near.laid.length, 5);
});
test("nothing of it round the back of the globe, and a light in its colour where ships can't be drawn", () => {
  const over = fleetsOnGlobe(world, DAY, PLACES), pen = penOf(); assert.deepEqual(drawOnGlobe(pen, over, { at: () => null, ships: pictures }), []); assert.equal(pen.said.length, 0);
  assert.equal(drawOnGlobe(pen, over, { at: flat(5), ships: null }).length, 1); assert.equal(pen.laid.length, 0); assert.equal(pen.said.length, 1);
});
